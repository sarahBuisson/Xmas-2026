import { BASKET_RADIUS } from './gameSimulation'

export const GIFT_FLAP_LENGTH = 0.65
export const GIFT_FLAP_THICKNESS = 0.08
export const GIFT_FLAP_ANGLE = 0.45
export const GIFT_FLAP_HALF_WIDTH = BASKET_RADIUS
export const GIFT_FLAP_OUTER_EDGE = BASKET_RADIUS + Math.hypot(GIFT_FLAP_LENGTH, GIFT_FLAP_THICKNESS / 2)
