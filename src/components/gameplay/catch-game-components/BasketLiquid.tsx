import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { DoubleSide, PlaneGeometry } from 'three'
import type { Mesh } from 'three'
import type { RapierRigidBody } from '@react-three/rapier'
import { BASKET_OPENING_RADIUS, OBJECT_RADIUS } from './gameSimulation'
import type { GameState } from './gameSimulation'
import {
  getLiquidFillRatio,
  getLiquidSurfaceHeight,
  LIQUID_BOTTOM_Y,
  LIQUID_COLOR,
  LIQUID_MAX_HEIGHT,
} from './liquid'
import type { SphereObstacle } from './liquid'

const LIQUID_RADIUS = BASKET_OPENING_RADIUS - 0.03
const SURFACE_GRID_SIZE = 24

interface BasketLiquidProps {
  game: { current: GameState }
  objectBodies: { current: Map<number, RapierRigidBody> }
  dropsToFill: number
}

// Square grid squeezed into a disc so the top surface can be displaced vertex by vertex.
function createSurfaceGeometry(): PlaneGeometry {
  const geometry = new PlaneGeometry(2, 2, SURFACE_GRID_SIZE, SURFACE_GRID_SIZE)
  const positions = geometry.attributes.position
  for (let index = 0; index < positions.count; index++) {
    const x = positions.getX(index)
    const y = positions.getY(index)
    const length = Math.hypot(x, y)
    const squareToDisc = length > 0 ? Math.max(Math.abs(x), Math.abs(y)) / length : 0
    positions.setXY(index, x * squareToDisc * LIQUID_RADIUS, y * squareToDisc * LIQUID_RADIUS)
  }
  geometry.rotateX(-Math.PI / 2)
  return geometry
}

export function BasketLiquid({ game, objectBodies, dropsToFill }: BasketLiquidProps) {
  const body = useRef<Mesh>(null)
  const surface = useRef<Mesh>(null)
  const surfaceGeometry = useMemo(() => createSurfaceGeometry(), [])
  const baseRatio = useRef(0)

  useFrame((_, delta) => {
    if (!body.current || !surface.current) return

    const targetRatio = getLiquidFillRatio(game.current.caughtObjects.length, dropsToFill)
    baseRatio.current += (targetRatio - baseRatio.current) * Math.min(delta * 6, 1)
    const baseHeight = LIQUID_BOTTOM_Y + LIQUID_MAX_HEIGHT * baseRatio.current

    const basket = game.current.basket
    const obstacles: SphereObstacle[] = []
    for (const object of game.current.objects) {
      const objectBody = object.caught ? objectBodies.current.get(object.id) : undefined
      if (!objectBody) continue
      const position = objectBody.translation()
      obstacles.push({
        x: position.x - basket.x,
        y: position.y,
        z: position.z - basket.z,
        radius: OBJECT_RADIUS,
      })
    }

    const geometry = surface.current.geometry
    const positions = geometry.attributes.position
    for (let index = 0; index < positions.count; index++) {
      positions.setY(index, getLiquidSurfaceHeight(positions.getX(index), positions.getZ(index), baseHeight, obstacles))
    }
    positions.needsUpdate = true
    geometry.computeVertexNormals()

    const bodyHeight = Math.max(baseHeight - LIQUID_BOTTOM_Y, 0.001)
    body.current.scale.y = bodyHeight / LIQUID_MAX_HEIGHT
    body.current.position.y = LIQUID_BOTTOM_Y + bodyHeight / 2
    const visible = game.current.caughtObjects.length > 0
    body.current.visible = visible
    surface.current.visible = visible
  })

  return (
    <>
      <mesh ref={body} visible={false}>
        <cylinderGeometry args={[LIQUID_RADIUS, LIQUID_RADIUS, LIQUID_MAX_HEIGHT, 32, 1, true]} />
        <meshStandardMaterial color={LIQUID_COLOR} transparent opacity={0.8} roughness={0.1} side={DoubleSide} />
      </mesh>
      <mesh ref={surface} geometry={surfaceGeometry} visible={false}>
        <meshStandardMaterial color={LIQUID_COLOR} transparent opacity={0.8} roughness={0.1} side={DoubleSide} />
      </mesh>
    </>
  )
}
