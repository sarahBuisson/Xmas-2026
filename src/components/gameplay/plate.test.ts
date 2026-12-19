import { createRequire } from 'node:module'
import { beforeAll, describe, expect, it } from 'vitest'
import type { RapierContext } from '@react-three/rapier'
import { BASKET_INTERIOR_RADIUS } from './catch-game-components/basketDimensions'
import { isWithinBasket } from './catch-game-components/basketPhysics'
import { captureObject, createGameState, OBJECT_RADIUS, stepGame } from './catch-game-components/gameSimulation'
import {
  PLATE_BASE_HEIGHT,
  PLATE_RIM_RADIUS,
  PLATE_SENSOR_CENTER_Y,
  PLATE_SENSOR_HALF_HEIGHT,
} from './catch-game-components/plateDimensions'

const requireFromRapier = createRequire(createRequire(import.meta.url).resolve('@react-three/rapier'))
const RAPIER: RapierContext['rapier'] = requireFromRapier('@dimforge/rapier3d-compat')

beforeAll(async () => {
  await RAPIER.init()
})

describe('cookie plate', () => {
  it('detects and scores a cookie falling into the plate only once', () => {
    const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 })
    const events = new RAPIER.EventQueue(true)
    const plate = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased())
    world.createCollider(
      RAPIER.ColliderDesc.cylinder(PLATE_BASE_HEIGHT / 2, PLATE_RIM_RADIUS)
        .setTranslation(0, PLATE_BASE_HEIGHT / 2, 0),
      plate,
    )
    const sensor = world.createCollider(
      RAPIER.ColliderDesc.cylinder(PLATE_SENSOR_HALF_HEIGHT, BASKET_INTERIOR_RADIUS)
        .setTranslation(0, PLATE_SENSOR_CENTER_Y, 0)
        .setSensor(true)
        .setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS),
      plate,
    )
    const cookie = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 3, 0))
    world.createCollider(RAPIER.ColliderDesc.ball(OBJECT_RADIUS), cookie)

    const game = createGameState()
    stepGame(game, 1, { x: 0, z: 0 }, () => 0.5, 1, ['cookie'])
    let catches = 0
    for (let frame = 0; frame < 180; frame++) {
      world.step(events)
      events.drainCollisionEvents((first, second, started) => {
        if (started && (first === sensor.handle || second === sensor.handle)) {
          const position = cookie.translation()
          if (isWithinBasket(position.x, position.z, game.basket, 'plate') && captureObject(game, 0)) catches++
        }
      })
    }

    expect(catches).toBe(1)
    expect(game.score).toBe(1)
    expect(cookie.translation().y).toBeGreaterThan(PLATE_BASE_HEIGHT)
    expect(isWithinBasket(BASKET_INTERIOR_RADIUS + 0.01, 0, game.basket, 'plate')).toBe(false)
    events.free()
    world.free()
  })
})
