import { CuboidCollider, CylinderCollider } from '@react-three/rapier'
import type { IntersectionEnterPayload } from '@react-three/rapier'
import { BASKET_INTERIOR_RADIUS, WALL_SEGMENTS } from './basketDimensions'
import {
  PLATE_BASE_HEIGHT,
  PLATE_RIM_HEIGHT,
  PLATE_RIM_RADIUS,
  PLATE_SENSOR_CENTER_Y,
  PLATE_SENSOR_HALF_HEIGHT,
} from './plateDimensions'

export function PlateColliders({ onIntersectionEnter, debug }: {
  onIntersectionEnter: (payload: IntersectionEnterPayload) => void
  debug: boolean
}) {
  return (
    <>
      <CylinderCollider
        args={[PLATE_BASE_HEIGHT / 2, PLATE_RIM_RADIUS]}
        position={[0, PLATE_BASE_HEIGHT / 2, 0]}
        friction={0.9}
        restitution={0.05}
      />
      {Array.from({ length: WALL_SEGMENTS }, (_, index) => {
        const angle = index * Math.PI * 2 / WALL_SEGMENTS
        return (
          <CuboidCollider
            key={index}
            args={[PLATE_RIM_RADIUS * Math.tan(Math.PI / WALL_SEGMENTS), 0.08, 0.08]}
            position={[Math.sin(angle) * PLATE_RIM_RADIUS, PLATE_RIM_HEIGHT, Math.cos(angle) * PLATE_RIM_RADIUS]}
            rotation={[0, angle, 0]}
            friction={0.8}
            restitution={0.05}
          />
        )
      })}
      <CylinderCollider
        args={[PLATE_SENSOR_HALF_HEIGHT, BASKET_INTERIOR_RADIUS]}
        position={[0, PLATE_SENSOR_CENTER_Y, 0]}
        sensor
        onIntersectionEnter={onIntersectionEnter}
      />
      {debug && (
        <mesh position={[0, PLATE_SENSOR_CENTER_Y, 0]}>
          <cylinderGeometry args={[BASKET_INTERIOR_RADIUS, BASKET_INTERIOR_RADIUS, PLATE_SENSOR_HALF_HEIGHT * 2, 32, 1, true]} />
          <meshBasicMaterial color="#65f0c3" wireframe transparent opacity={0.6} depthWrite={false} />
        </mesh>
      )}
    </>
  )
}
