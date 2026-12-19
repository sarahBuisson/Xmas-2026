import { MathUtils } from 'three'
import { BASKET_HEIGHT, BASKET_RADIUS } from './gameSimulation'
import { WALL_HALF_HEIGHT } from './basketDimensions'
import { GIFT_FLAP_ANGLE, GIFT_FLAP_LENGTH } from './giftDimensions'

export const OVEN_DOOR_ANGLE = 0.16
export const OVEN_DOOR_MAX_ANGLE = 0.28
export const OVEN_DOOR_HINGE_Y = 0.2
export const OVEN_DOOR_OUTER_EDGE = BASKET_RADIUS +
  (BASKET_HEIGHT - OVEN_DOOR_HINGE_Y) * Math.sin(OVEN_DOOR_MAX_ANGLE) + 0.14

export function getHingeMotionTarget(dx: number, dz: number, delta: number): number {
  if (delta <= 0) return 0
  return MathUtils.clamp(Math.hypot(dx, dz) / (8 * delta), 0, 1)
}

export function getGiftFlapTransform(side: number, motion: number) {
  const angle = GIFT_FLAP_ANGLE + motion * 0.12
  return {
    x: side * (BASKET_RADIUS + Math.cos(angle) * GIFT_FLAP_LENGTH / 2),
    y: BASKET_HEIGHT - Math.sin(angle) * GIFT_FLAP_LENGTH / 2,
    rotation: -side * angle,
  }
}

export function getOvenDoorTransform(motion: number) {
  const angle = OVEN_DOOR_ANGLE + motion * (OVEN_DOOR_MAX_ANGLE - OVEN_DOOR_ANGLE)
  return {
    x: BASKET_RADIUS + Math.sin(angle) * WALL_HALF_HEIGHT,
    y: OVEN_DOOR_HINGE_Y + Math.cos(angle) * WALL_HALF_HEIGHT,
    rotation: -angle,
  }
}
