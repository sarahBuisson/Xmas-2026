import { BASKET_HEIGHT, BASKET_OPENING_RADIUS } from './gameSimulation'
import { CHAMPAGNE_BOWL_BOTTOM_Y, getChampagneBowlRadius } from './champagneGlass'
import type { BasketStyle } from './levelTypes'

export const LIQUID_COLOR = '#4fc3f7'
export const LIQUID_BOTTOM_Y = 0.24
export const LIQUID_MAX_HEIGHT = BASKET_HEIGHT - LIQUID_BOTTOM_Y - 0.05

export const DROPLET_RADIUS = 0.17

export interface LiquidShape {
  bottomY: number
  maxHeight: number
  // Radius of the liquid at a height above its lowest point
  radiusAt: (heightAboveBottom: number) => number
}

const CYLINDER_LIQUID_RADIUS = BASKET_OPENING_RADIUS - 0.03

const CYLINDER_LIQUID_SHAPE: LiquidShape = {
  bottomY: LIQUID_BOTTOM_Y,
  maxHeight: LIQUID_MAX_HEIGHT,
  radiusAt: () => CYLINDER_LIQUID_RADIUS,
}

const CHAMPAGNE_LIQUID_SHAPE: LiquidShape = {
  bottomY: CHAMPAGNE_BOWL_BOTTOM_Y,
  maxHeight: BASKET_HEIGHT - CHAMPAGNE_BOWL_BOTTOM_Y - 0.05,
  radiusAt: (height) => Math.max(getChampagneBowlRadius(height) - 0.02, 0),
}

export function getLiquidShape(style: BasketStyle): LiquidShape {
  return style === 'champagne' ? CHAMPAGNE_LIQUID_SHAPE : CYLINDER_LIQUID_SHAPE
}

// Side wall of the liquid as [radius, height] points from its bottom up to `height`.
export function getLiquidProfile(shape: LiquidShape, height: number, steps = 12): [number, number][] {
  const profile: [number, number][] = []
  for (let step = 0; step <= steps; step++) {
    const stepHeight = height * step / steps
    profile.push([shape.radiusAt(stepHeight), stepHeight])
  }
  return profile
}

// Height gained by the liquid for one caught drop, as if the drop were flattened to `flatness` of its diameter.
export function getLiquidRisePerDrop(flatness: number): number {
  return DROPLET_RADIUS * 2 * flatness
}

export function getLiquidFillHeight(caughtDrops: number, flatness: number, maxHeight = LIQUID_MAX_HEIGHT): number {
  return Math.min(caughtDrops * getLiquidRisePerDrop(flatness), maxHeight)
}

export interface SphereObstacle {
  x: number
  y: number
  z: number
  radius: number
}

// The liquid never goes below its base height, but rises over the highest object stacked under each point.
export function getLiquidSurfaceHeight(
  x: number,
  z: number,
  baseHeight: number,
  obstacles: SphereObstacle[],
): number {
  let height = baseHeight
  for (const obstacle of obstacles) {
    const horizontalDistance = Math.hypot(x - obstacle.x, z - obstacle.z)
    if (horizontalDistance >= obstacle.radius) continue
    const top = obstacle.y + Math.sqrt(obstacle.radius ** 2 - horizontalDistance ** 2)
    height = Math.max(height, top)
  }
  return height
}
