import { FIELD_HALF_SIZE, GROUND_Y } from './gameSimulation'
import type { FieldShape } from './gameSimulation'

export const FINALE_RAIN_COUNT = 96
export const FINALE_RAIN_DURATION = 4.5
export const FINALE_GIANT_FALL_DURATION = 2
export const FINALE_GIANT_PAUSE_DURATION = 1
export const FINALE_GIANT_SCALE = 20
export const FINALE_DURATION = FINALE_RAIN_DURATION + FINALE_GIANT_FALL_DURATION + FINALE_GIANT_PAUSE_DURATION
export const FINALE_FALL_SPEED = 4
const MIN_START_HEIGHT = 2
const MAX_START_HEIGHT = GROUND_Y + FINALE_FALL_SPEED * (FINALE_RAIN_DURATION - 0.1)

export function createFinaleRainPositions(shape: FieldShape, random: () => number = Math.random) {
  return Array.from({ length: FINALE_RAIN_COUNT }, () => {
    let x: number
    let z: number
    if (shape === 'circle') {
      const angle = random() * Math.PI * 2
      const radius = Math.sqrt(random()) * FIELD_HALF_SIZE
      x = Math.cos(angle) * radius
      z = Math.sin(angle) * radius
    } else {
      x = (random() * 2 - 1) * FIELD_HALF_SIZE
      z = (random() * 2 - 1) * FIELD_HALF_SIZE
    }
    return { x, y: MIN_START_HEIGHT + random() * (MAX_START_HEIGHT - MIN_START_HEIGHT), z }
  })
}
