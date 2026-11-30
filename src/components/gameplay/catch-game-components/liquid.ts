import { BASKET_HEIGHT } from './gameSimulation'

export const LIQUID_COLOR = '#4fc3f7'
export const LIQUID_BOTTOM_Y = 0.24
export const LIQUID_MAX_HEIGHT = BASKET_HEIGHT - LIQUID_BOTTOM_Y - 0.05

export function getLiquidFillRatio(caughtDrops: number, dropsToFill: number): number {
  return Math.min(caughtDrops / dropsToFill, 1)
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
