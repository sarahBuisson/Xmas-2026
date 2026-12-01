import { CuboidCollider, TrimeshCollider } from '@react-three/rapier'
import { useMemo } from 'react'
import type { IntersectionEnterPayload } from '@react-three/rapier'
import type { ReactNode } from 'react'
import { BASKET_HEIGHT, BASKET_RADIUS, OBJECT_RADIUS } from './gameSimulation'
import { BASKET_INTERIOR_RADIUS, WALL_CENTER_Y, WALL_HALF_HEIGHT } from './basketDimensions'
import {
  createOvenTopGeometry,
  OVEN_WALL_THICKNESS,
} from './ovenDimensions'

const WALLS: { position: [number, number, number]; halfSize: [number, number, number] }[] = [
  {
    position: [0, WALL_CENTER_Y, -BASKET_RADIUS],
    halfSize: [BASKET_RADIUS, WALL_HALF_HEIGHT, OVEN_WALL_THICKNESS / 2],
  },
  {
    position: [0, WALL_CENTER_Y, BASKET_RADIUS],
    halfSize: [BASKET_RADIUS, WALL_HALF_HEIGHT, OVEN_WALL_THICKNESS / 2],
  },
  {
    position: [-BASKET_RADIUS, WALL_CENTER_Y, 0],
    halfSize: [OVEN_WALL_THICKNESS / 2, WALL_HALF_HEIGHT, BASKET_RADIUS],
  },
  // The glass door is transparent but solid
  {
    position: [BASKET_RADIUS, WALL_CENTER_Y, 0],
    halfSize: [OVEN_WALL_THICKNESS / 2, WALL_HALF_HEIGHT, BASKET_RADIUS],
  },
]

export function OvenColliders({
  onIntersectionEnter,
}: {
  onIntersectionEnter: (payload: IntersectionEnterPayload) => void
}): ReactNode {
  const topCollider = useMemo((): [Float32Array, Uint32Array] => {
    const geometry = createOvenTopGeometry()
    const positions = geometry.getAttribute('position')
    const vertices = new Float32Array(positions.array)
    const indices = Uint32Array.from({ length: positions.count }, (_, index) => index)
    geometry.dispose()
    return [vertices, indices]
  }, [])
  const sensorTop = BASKET_HEIGHT - OBJECT_RADIUS - 0.06
  return (
    <>
      <CuboidCollider
        args={[BASKET_RADIUS - OVEN_WALL_THICKNESS, 0.12, BASKET_RADIUS - OVEN_WALL_THICKNESS]}
        position={[0, 0.12, 0]}
        friction={0.9}
        restitution={0.05}
      />
      {WALLS.map(({ position, halfSize }, index) => (
        <CuboidCollider key={index} args={halfSize} position={position} friction={0.8} restitution={0.05} />
      ))}
      <TrimeshCollider args={topCollider} friction={0.8} restitution={0.05} />
      <CuboidCollider
        args={[BASKET_INTERIOR_RADIUS, sensorTop / 2, BASKET_INTERIOR_RADIUS]}
        position={[0, sensorTop / 2, 0]}
        sensor
        onIntersectionEnter={onIntersectionEnter}
      />
    </>
  )
}
