import {
  BallCollider,
  RigidBody,
} from '@react-three/rapier'
import { useCallback } from 'react'
import { ObjectVisual } from './ObjectVisual'
import { OBJECT_RADIUS } from './gameSimulation'
import type { GameObject } from './gameSimulation'
import type { RapierRigidBody } from '@react-three/rapier'

export function PhysicsObject({
  object,
  onBodyRef,
  visible = true,
}: {
  object: GameObject
  onBodyRef: (id: number, body: RapierRigidBody | null) => void
  visible?: boolean
}) {
  const setBodyRef = useCallback((body: RapierRigidBody | null) => {
    onBodyRef(object.id, body)
  }, [object.id, onBodyRef])

  return (
    <RigidBody
      ref={setBodyRef}
      position={[object.x, object.y, object.z]}
      rotation={object.rotation}
      colliders={false}
      type="dynamic"
      userData={{ gameObjectId: object.id }}
      ccd
      linearDamping={0.15}
      angularDamping={0.2}
    >
      <BallCollider args={[OBJECT_RADIUS]} restitution={0.55} friction={0.45} />
      <group visible={visible}>
        <ObjectVisual kind={object.kind} color={object.color} />
      </group>
    </RigidBody>
  )
}
