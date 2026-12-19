import { createRequire } from 'node:module'
import { beforeAll, describe, expect, it } from 'vitest'
import type { RapierContext } from '@react-three/rapier'
import { OBJECT_RADIUS } from './catch-game-components/gameSimulation'
import {
  OBJECT_ANGULAR_DAMPING,
  OBJECT_LINEAR_DAMPING,
  resetObjectDamping,
  startGroundRoll,
} from './catch-game-components/groundRoll'

// Resolve the same Rapier version used by the React physics integration.
const requireFromRapier = createRequire(createRequire(import.meta.url).resolve('@react-three/rapier'))
const RAPIER: RapierContext['rapier'] = requireFromRapier('@dimforge/rapier3d-compat')

beforeAll(async () => {
  await RAPIER.init()
})

describe('ground roll', () => {
  it.each([
    [0, 1, 0],
    [0.25, 0, 1],
    [0.5, -1, 0],
    [0.75, 0, -1],
  ])('rolls a short distance in the chosen direction and comes to rest', (random, directionX, directionZ) => {
    const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 })
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(10, 0.1, 10).setTranslation(0, -0.1, 0).setFriction(0.8),
    )
    const body = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic().setTranslation(0, OBJECT_RADIUS + 0.03, 0).setLinvel(0, -8, 0),
    )
    world.createCollider(
      RAPIER.ColliderDesc.ball(OBJECT_RADIUS).setRestitution(0.55).setFriction(0.45),
      body,
    )

    startGroundRoll(body, () => random)
    expect(body.linvel().y).toBeCloseTo(-8)
    expect(body.angvel().x).toBeCloseTo(directionZ * 1.2 / OBJECT_RADIUS)
    expect(body.angvel().z).toBeCloseTo(-directionX * 1.2 / OBJECT_RADIUS)

    for (let frame = 0; frame < 360; frame++) world.step()

    const position = body.translation()
    const distance = Math.hypot(position.x, position.z)
    expect(distance).toBeGreaterThan(0.4)
    expect(distance).toBeLessThan(1.5)
    expect(position.x * directionX + position.z * directionZ).toBeCloseTo(distance, 3)
    expect(Math.hypot(body.linvel().x, body.linvel().z)).toBeLessThan(0.03)
    expect(Math.hypot(body.angvel().x, body.angvel().z)).toBeLessThan(0.1)

    resetObjectDamping(body)
    expect(body.linearDamping()).toBeCloseTo(OBJECT_LINEAR_DAMPING)
    expect(body.angularDamping()).toBeCloseTo(OBJECT_ANGULAR_DAMPING)
    world.free()
  })
})
