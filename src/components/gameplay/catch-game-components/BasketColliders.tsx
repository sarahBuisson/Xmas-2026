import {
  CuboidCollider,
  CylinderCollider,
} from '@react-three/rapier'
import type { ReactNode, RefObject } from 'react'
import { BASKET_HEIGHT, BASKET_OPENING_RADIUS, BASKET_RADIUS, OBJECT_RADIUS } from './gameSimulation'
import {
  BASKET_INTERIOR_RADIUS,
  WALL_CENTER_RADIUS,
  WALL_CENTER_Y,
  WALL_HALF_HEIGHT,
  WALL_HALF_WIDTH,
  WALL_SEGMENTS,
  WALL_THICKNESS,
} from './basketDimensions'
import type { BasketStyle } from './levelTypes'
import { ChampagneGlassColliders } from './ChampagneGlassColliders'
import { OvenColliders } from './OvenColliders'
import { HingeCollider } from './HingeCollider'
import { PlateColliders } from './PlateColliders'
import type { IntersectionEnterPayload } from '@react-three/rapier'

interface BasketCollidersProps {
  style: BasketStyle
  onIntersectionEnter: (payload: IntersectionEnterPayload) => void
  debug: boolean
  hingeMotion: RefObject<number>
}

export function BasketColliders({
  style,
  onIntersectionEnter,
  debug,
  hingeMotion,
}: BasketCollidersProps): ReactNode {
  if (style === 'plate') {
    return <PlateColliders onIntersectionEnter={onIntersectionEnter} debug={debug} />
  }
  if (style === 'champagne') {
    return <ChampagneGlassColliders onIntersectionEnter={onIntersectionEnter} />
  }

  if (style === 'oven') {
    return <OvenColliders onIntersectionEnter={onIntersectionEnter} hingeMotion={hingeMotion} />
  }

  if (style === 'gift') {
    return (
      <>
        <CuboidCollider
          args={[BASKET_RADIUS - WALL_THICKNESS, 0.12, BASKET_RADIUS - WALL_THICKNESS]}
          position={[0, 0.12, 0]}
          friction={0.9}
          restitution={0.05}
        />
        <CuboidCollider
          args={[BASKET_RADIUS, WALL_HALF_HEIGHT, WALL_THICKNESS / 2]}
          position={[0, WALL_CENTER_Y, -BASKET_RADIUS]}
          friction={0.8}
          restitution={0.05}
        />
        <CuboidCollider
          args={[BASKET_RADIUS, WALL_HALF_HEIGHT, WALL_THICKNESS / 2]}
          position={[0, WALL_CENTER_Y, BASKET_RADIUS]}
          friction={0.8}
          restitution={0.05}
        />
        <CuboidCollider
          args={[WALL_THICKNESS / 2, WALL_HALF_HEIGHT, BASKET_RADIUS]}
          position={[-BASKET_RADIUS, WALL_CENTER_Y, 0]}
          friction={0.8}
          restitution={0.05}
        />
        {[-1, 1].map((side) => (
          <HingeCollider
            key={`flap-${side}`}
            side={side}
            motion={hingeMotion}
          />
        ))}
        <CuboidCollider
          args={[WALL_THICKNESS / 2, WALL_HALF_HEIGHT, BASKET_RADIUS]}
          position={[BASKET_RADIUS, WALL_CENTER_Y, 0]}
          friction={0.8}
          restitution={0.05}
        />
        <CuboidCollider
          args={[BASKET_INTERIOR_RADIUS, BASKET_HEIGHT / 2, BASKET_INTERIOR_RADIUS]}
          position={[0, BASKET_HEIGHT / 2, 0]}
          sensor
          onIntersectionEnter={onIntersectionEnter}
        />
        {debug && (
          <mesh position={[0, WALL_CENTER_Y, 0]}>
            <boxGeometry args={[BASKET_RADIUS * 2, BASKET_HEIGHT - 0.2, BASKET_RADIUS * 2]} />
            <meshBasicMaterial color="#65f0c3" wireframe transparent opacity={0.6} depthWrite={false} />
          </mesh>
        )}
      </>
    )
  }

  return (
    <>
      <CylinderCollider
        args={[0.12, WALL_CENTER_RADIUS]}
        position={[0, 0.12, 0]}
        friction={0.9}
        restitution={0.05}
      />
      {Array.from({ length: WALL_SEGMENTS }, (_, index) => {
        const angle = index * Math.PI * 2 / WALL_SEGMENTS
        return (
          <CuboidCollider
            key={index}
            args={[WALL_HALF_WIDTH, WALL_HALF_HEIGHT, WALL_THICKNESS / 2]}
            position={[
              Math.sin(angle) * WALL_CENTER_RADIUS,
              WALL_CENTER_Y,
              Math.cos(angle) * WALL_CENTER_RADIUS,
            ]}
            rotation={[0, angle, 0]}
            friction={0.8}
            restitution={0.05}
          />
        )
      })}
      <CylinderCollider
        args={[WALL_HALF_HEIGHT + OBJECT_RADIUS, BASKET_OPENING_RADIUS - OBJECT_RADIUS]}
        position={[0, WALL_CENTER_Y, 0]}
        sensor
        onIntersectionEnter={onIntersectionEnter}
      />
      {debug && (
        <mesh position={[0, WALL_CENTER_Y, 0]}>
          <cylinderGeometry args={[BASKET_OPENING_RADIUS, BASKET_OPENING_RADIUS, BASKET_HEIGHT - 0.2, 32, 1, true]} />
          <meshBasicMaterial color="#65f0c3" wireframe transparent opacity={0.6} depthWrite={false} />
        </mesh>
      )}
    </>
  )
}
