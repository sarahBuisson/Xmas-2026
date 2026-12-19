import { OBJECT_RADIUS } from './gameSimulation'
import type { RapierRigidBody } from '@react-three/rapier'

export const OBJECT_LINEAR_DAMPING = 0.15
export const OBJECT_ANGULAR_DAMPING = 0.2

const GROUND_ROLL_SPEED = 1.2
const GROUND_ROLL_DAMPING = 1.5

export function startGroundRoll(body: RapierRigidBody, random: () => number = Math.random): void {
  const angle = random() * Math.PI * 2
  const x = Math.cos(angle) * GROUND_ROLL_SPEED
  const z = Math.sin(angle) * GROUND_ROLL_SPEED
  const velocity = body.linvel()

  body.setLinearDamping(GROUND_ROLL_DAMPING)
  body.setAngularDamping(GROUND_ROLL_DAMPING)
  body.setLinvel({ x, y: velocity.y, z }, true)
  body.setAngvel({ x: z / OBJECT_RADIUS, y: 0, z: -x / OBJECT_RADIUS }, true)
}

export function resetObjectDamping(body: RapierRigidBody): void {
  body.setLinearDamping(OBJECT_LINEAR_DAMPING)
  body.setAngularDamping(OBJECT_ANGULAR_DAMPING)
}
