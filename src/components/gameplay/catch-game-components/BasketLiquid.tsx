import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { DoubleSide, LatheGeometry, PlaneGeometry, Vector2 } from 'three'
import type { Mesh } from 'three'
import type { RapierRigidBody } from '@react-three/rapier'
import { GROUND_Y, OBJECT_RADIUS } from './gameSimulation'
import type { GameState } from './gameSimulation'
import {
  getLiquidFillHeight,
  getLiquidProfile,
  getLiquidSurfaceHeight,
} from './liquid'
import type { LiquidShape, SphereObstacle } from './liquid'
import { countCaughtDroplets, isCaughtDroplet } from './liquidObjects'

const SURFACE_GRID_SIZE = 6
const BODY_SEGMENTS = 32
// Rebuilding the body is only worth it once the liquid height visibly changed.
const BODY_REBUILD_THRESHOLD = 0.002

interface BasketLiquidProps {
  game: { current: GameState }
  objectBodies: { current: Map<number, RapierRigidBody> }
  dropFlatness: number
  color: string
  opacity: number
  shape: LiquidShape
}

// Square grid squeezed into a unit disc so the top surface can be displaced vertex by vertex.
function createSurfaceGeometry(): PlaneGeometry {
  const geometry = new PlaneGeometry(2, 2, SURFACE_GRID_SIZE, SURFACE_GRID_SIZE)
  const positions = geometry.attributes.position
  for (let index = 0; index < positions.count; index++) {
    const x = positions.getX(index)
    const y = positions.getY(index)
    const length = Math.hypot(x, y)
    const squareToDisc = length > 0 ? Math.max(Math.abs(x), Math.abs(y)) / length : 0
    positions.setXY(index, x * squareToDisc, y * squareToDisc)
  }
  geometry.rotateX(-Math.PI / 2)
  return geometry
}

function createBodyGeometry(shape: LiquidShape, height: number): LatheGeometry {
  const points = getLiquidProfile(shape, height).map(([radius, y]) => new Vector2(radius, y))
  return new LatheGeometry(points, BODY_SEGMENTS)
}

export function BasketLiquid({ game, objectBodies, dropFlatness, color, opacity, shape }: BasketLiquidProps) {
  const body = useRef<Mesh>(null)
  const surface = useRef<Mesh>(null)
  const surfaceGeometry = useMemo(() => createSurfaceGeometry(), [])
  const liquidHeight = useRef(0)
  const builtBodyHeight = useRef(-1)

  useEffect(() => () => body.current?.geometry.dispose(), [])

  useFrame((_, delta) => {
    if (!body.current || !surface.current) return

    const dropletCount = countCaughtDroplets(game.current.caughtObjects)
    const targetHeight = getLiquidFillHeight(dropletCount, dropFlatness, shape.maxHeight)
    liquidHeight.current += (targetHeight - liquidHeight.current) * Math.min(delta * 6, 1)
    const height = liquidHeight.current
    const baseHeight = shape.bottomY + height

    if (Math.abs(height - builtBodyHeight.current) > BODY_REBUILD_THRESHOLD) {
      body.current.geometry.dispose()
      body.current.geometry = createBodyGeometry(shape, height)
      builtBodyHeight.current = height
    }
    body.current.position.y = shape.bottomY

    // The surface disc follows the liquid width, which changes with height in a rounded glass.
    const surfaceRadius = Math.max(shape.radiusAt(height), 0.001)
    surface.current.scale.set(surfaceRadius, 1, surfaceRadius)

    const basket = game.current.basket
    const obstacles: SphereObstacle[] = []
    for (const object of game.current.objects) {
      const objectBody = object.caught && !isCaughtDroplet(object) ? objectBodies.current.get(object.id) : undefined
      if (!objectBody) continue
      const position = objectBody.translation()
      obstacles.push({
        x: position.x - basket.x,
        y: position.y - GROUND_Y,
        z: position.z - basket.z,
        radius: OBJECT_RADIUS,
      })
    }

    const geometry = surface.current.geometry
    const positions = geometry.attributes.position
    for (let index = 0; index < positions.count; index++) {
      const worldX = positions.getX(index) * surfaceRadius
      const worldZ = positions.getZ(index) * surfaceRadius
      positions.setY(index, getLiquidSurfaceHeight(worldX, worldZ, baseHeight, obstacles))
    }
    positions.needsUpdate = true
    geometry.computeVertexNormals()

    const visible = dropletCount > 0
    body.current.visible = visible
    surface.current.visible = visible
  })

  return (
    <>
      <mesh ref={body} visible={false}>
        <bufferGeometry />
        <meshStandardMaterial color={color} transparent opacity={opacity} roughness={0.1} side={DoubleSide} />
      </mesh>
      <mesh ref={surface} geometry={surfaceGeometry} visible={false}>
        <meshStandardMaterial color={color} transparent opacity={opacity} roughness={0.1} side={DoubleSide} />
      </mesh>
    </>
  )
}
