import {
  BallCollider,
  RigidBody,
} from '@react-three/rapier'
import { useCallback } from 'react'
import { ObjectVisual } from './ObjectVisual'
import { OBJECT_RADIUS } from './gameSimulation'
import { OBJECT_ANGULAR_DAMPING, OBJECT_LINEAR_DAMPING } from './groundRoll'
import type { GameObject } from './gameSimulation'
import type { RapierRigidBody } from '@react-three/rapier'

export function PhysicsObject({
  object,
  onBodyRef,
  liquidColor,
  liquidOpacity,
  visible = true,
}: {
  object: GameObject
  onBodyRef: (id: number, body: RapierRigidBody | null) => void
  liquidColor?: string
  liquidOpacity?: number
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
      linearDamping={OBJECT_LINEAR_DAMPING}
      angularDamping={OBJECT_ANGULAR_DAMPING}
    >
      <BallCollider args={[OBJECT_RADIUS]} restitution={0.55} friction={0.45} />
      <group visible={visible}>
        <ObjectVisual
          kind={object.kind}
          color={object.color}
          liquidColor={liquidColor}
          liquidOpacity={liquidOpacity}
          variant={object.id}
        />
      </group>
    </RigidBody>
  )
}
