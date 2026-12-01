import { BallCollider } from '@react-three/rapier'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Group, MathUtils, Quaternion, Vector3 } from 'three'
import { ObjectVisual } from './ObjectVisual'
import { getBasketTilt } from './basketTiltMath'
import { rollSnowball } from './snow'
import type { IntersectionEnterPayload } from '@react-three/rapier'
import type { GameObject, GameState } from './gameSimulation'
import type { RefObject } from 'react'

export interface SnowAccessory {
  object: GameObject
  direction: [number, number, number]
}

export function SnowballBasket({
  radius,
  accessories,
  game,
  rotation,
  visualRotation,
  onIntersectionEnter,
}: {
  radius: number
  accessories: SnowAccessory[]
  game: RefObject<GameState>
  rotation: RefObject<Quaternion>
  visualRotation: RefObject<Quaternion>
  onIntersectionEnter: (payload: IntersectionEnterPayload) => void
}) {
  const rollingGroup = useRef<Group>(null)
  const tiltGroup = useRef<Group>(null)
  const previousPosition = useRef({ x: 0, z: 0 })

  useFrame((_, rawDelta) => {
    const position = game.current.basket
    const dx = position.x - previousPosition.current.x
    const dz = position.z - previousPosition.current.z
    const delta = Math.min(rawDelta, 0.05)
    const tilt = getBasketTilt(dx, dz, delta)
    rollSnowball(rotation.current, dx, dz, radius)
    rollingGroup.current?.quaternion.copy(rotation.current)
    if (tiltGroup.current) {
      tiltGroup.current.rotation.x = MathUtils.damp(tiltGroup.current.rotation.x, tilt.x, 10, delta)
      tiltGroup.current.rotation.z = MathUtils.damp(tiltGroup.current.rotation.z, tilt.z, 10, delta)
      visualRotation.current.copy(tiltGroup.current.quaternion).multiply(rotation.current)
    }
    previousPosition.current = { x: position.x, z: position.z }
  })

  return (
    <>
      <BallCollider args={[radius]} position={[0, radius, 0]} sensor onIntersectionEnter={onIntersectionEnter} />
      <group ref={tiltGroup} position={[0, radius, 0]}>
        <group ref={rollingGroup}>
          <mesh>
            <sphereGeometry args={[radius, 40, 28]} />
            <meshStandardMaterial color="#f5fbff" roughness={0.9} />
          </mesh>
          {accessories.map(({ object, direction }) => {
            const normal = new Vector3(...direction)
            const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), normal)
            return (
              <group
                key={object.id}
                position={[normal.x * radius, normal.y * radius, normal.z * radius]}
                quaternion={rotation}
              >
                <ObjectVisual kind={object.kind} color={object.color} />
              </group>
            )
          })}
        </group>
      </group>
    </>
  )
}
