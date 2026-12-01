import { BASKET_HEIGHT } from './gameSimulation'

export const CHAMPAGNE_FOOT_RADIUS = 0.5
export const CHAMPAGNE_FOOT_HEIGHT = 0.06
export const CHAMPAGNE_STEM_RADIUS = 0.05
export const CHAMPAGNE_BOWL_BOTTOM_Y = 0.42
export const CHAMPAGNE_BOWL_RADIUS = 0.8
export const CHAMPAGNE_WALL_THICKNESS = 0.1

const BOWL_HEIGHT = BASKET_HEIGHT - CHAMPAGNE_BOWL_BOTTOM_Y
const ROUNDED_HEIGHT = 0.4
const ROUNDED_STEPS = 6

// Inner radius of the bowl at a height above its lowest point: a quarter ellipse for the rounded bottom, then straight walls.
export function getChampagneBowlRadius(heightAboveBottom: number): number {
  if (heightAboveBottom <= 0) return 0
  if (heightAboveBottom >= ROUNDED_HEIGHT) return CHAMPAGNE_BOWL_RADIUS
  const remaining = 1 - heightAboveBottom / ROUNDED_HEIGHT
  return CHAMPAGNE_BOWL_RADIUS * Math.sqrt(1 - remaining ** 2)
}

// Inner profile of the bowl as [radius, heightAboveBottom] points, from the bottom to the rim.
export function getChampagneBowlProfile(): [number, number][] {
  const profile: [number, number][] = []
  for (let step = 0; step <= ROUNDED_STEPS; step++) {
    const height = ROUNDED_HEIGHT * step / ROUNDED_STEPS
    profile.push([getChampagneBowlRadius(height), height])
  }
  profile.push([CHAMPAGNE_BOWL_RADIUS, BOWL_HEIGHT])
  return profile
}

// Objects resting on the foot or stem are below the bowl and must not count as caught.
export function isAboveChampagneBowlBottom(y: number): boolean {
  return y >= CHAMPAGNE_BOWL_BOTTOM_Y + 0.1
}
