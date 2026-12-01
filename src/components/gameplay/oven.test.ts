import { beforeAll, describe, expect, it } from 'vitest'
import RAPIER from '@dimforge/rapier3d-compat'
import { BASKET_HEIGHT, OBJECT_RADIUS } from './catch-game-components/gameSimulation'
import { createOvenTopGeometry, OVEN_TOP_HOLE_CENTERS, OVEN_TOP_HOLE_RADIUS } from './catch-game-components/ovenDimensions'

describe('oven top', () => {
  beforeAll(async () => {
    await RAPIER.init()
  })

  it('lets objects through all four holes but blocks the solid top', () => {
    const geometry = createOvenTopGeometry()
    const positions = geometry.getAttribute('position')
    const vertices = new Float32Array(positions.array)
    const indices = Uint32Array.from({ length: positions.count }, (_, index) => index)
    geometry.dispose()

    expect(OVEN_TOP_HOLE_CENTERS).toHaveLength(4)
    expect(OVEN_TOP_HOLE_RADIUS).toBeGreaterThan(OBJECT_RADIUS)
    const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 })
    world.createCollider(RAPIER.ColliderDesc.trimesh(vertices, indices))
    const bodies = [...OVEN_TOP_HOLE_CENTERS, [0, 0]].map(([x, z]) => {
      const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, 3, z))
      world.createCollider(RAPIER.ColliderDesc.ball(OBJECT_RADIUS), body)
      return body
    })
    for (let step = 0; step < 90; step++) world.step()
    for (const body of bodies.slice(0, 4)) {
      expect(body.translation().y).toBeLessThan(BASKET_HEIGHT - OBJECT_RADIUS)
    }
    expect(bodies[4].translation().y).toBeGreaterThan(BASKET_HEIGHT)
    world.free()
  })
})
