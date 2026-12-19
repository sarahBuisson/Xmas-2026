import { describe, expect, it } from 'vitest'
import { BASKET_HEIGHT, BASKET_RADIUS } from './catch-game-components/gameSimulation'
import { WALL_HALF_HEIGHT } from './catch-game-components/basketDimensions'
import {
  getGiftFlapTransform,
  getHingeMotionTarget,
  getOvenDoorTransform,
  OVEN_DOOR_ANGLE,
  OVEN_DOOR_HINGE_Y,
  OVEN_DOOR_MAX_ANGLE,
  OVEN_DOOR_OUTER_EDGE,
} from './catch-game-components/basketHingeMotion'
import { GIFT_FLAP_LENGTH, GIFT_FLAP_OUTER_EDGE, GIFT_FLAP_THICKNESS } from './catch-game-components/giftDimensions'

describe('basket hinge motion', () => {
  it('uses actual movement speed and remains bounded', () => {
    expect(getHingeMotionTarget(0, 0, 1 / 60)).toBe(0)
    expect(getHingeMotionTarget(0.08, 0, 0.02)).toBeCloseTo(0.5)
    expect(getHingeMotionTarget(1, 1, 0.02)).toBe(1)
    expect(getHingeMotionTarget(1, 1, 0)).toBe(0)
  })

  it('keeps both gift flaps attached and within the field footprint', () => {
    for (const motion of [0, 0.5, 1]) {
      for (const side of [-1, 1]) {
        const flap = getGiftFlapTransform(side, motion)
        const hingeX = flap.x - side * Math.cos(flap.rotation) * GIFT_FLAP_LENGTH / 2
        const hingeY = flap.y - side * Math.sin(flap.rotation) * GIFT_FLAP_LENGTH / 2
        expect(hingeX).toBeCloseTo(side * BASKET_RADIUS)
        expect(hingeY).toBeCloseTo(BASKET_HEIGHT)
        expect(Math.abs(flap.x) + Math.cos(flap.rotation) * GIFT_FLAP_LENGTH / 2 +
          Math.abs(Math.sin(flap.rotation)) * GIFT_FLAP_THICKNESS / 2).toBeLessThanOrEqual(GIFT_FLAP_OUTER_EDGE)
      }
    }
  })

  it('keeps the oven door ajar and attached while it opens with movement', () => {
    for (const motion of [0, 0.5, 1]) {
      const door = getOvenDoorTransform(motion)
      expect(-door.rotation).toBeGreaterThanOrEqual(OVEN_DOOR_ANGLE)
      expect(-door.rotation).toBeLessThanOrEqual(OVEN_DOOR_MAX_ANGLE)
      expect(door.x + Math.sin(door.rotation) * WALL_HALF_HEIGHT).toBeCloseTo(BASKET_RADIUS)
      expect(door.y - Math.cos(door.rotation) * WALL_HALF_HEIGHT).toBeCloseTo(OVEN_DOOR_HINGE_Y)
      expect(door.x + Math.sin(-door.rotation) * WALL_HALF_HEIGHT + 0.14).toBeLessThanOrEqual(OVEN_DOOR_OUTER_EDGE + 1e-10)
    }
    expect(getOvenDoorTransform(1).rotation).toBeLessThan(getOvenDoorTransform(0).rotation)
  })
})
