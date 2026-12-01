import { BASKET_RADIUS, FIELD_HALF_SIZE } from './gameSimulation'
import type { FieldShape } from './gameSimulation'
import { Quaternion, Vector3 } from 'three'

export const SNOW_RESOLUTION = 100
export const SNOW_BASE_HEIGHT = 0.12
export const MAX_SNOW_HEIGHT = SNOW_BASE_HEIGHT + (1 - SNOW_BASE_HEIGHT) * 3
export const MAX_SNOWBALL_RADIUS = 1.8
export const SNOW_TRACK_RADIUS_FACTOR = 0.95
export const SNOW_DEPOSIT_HEIGHT = 0.54
export const SNOW_TRACK_DEPTH = 0.12

export function getSnowballRadius(snowballsCaught: number): number {
  return Math.min(MAX_SNOWBALL_RADIUS, Math.cbrt(BASKET_RADIUS ** 3 + snowballsCaught * 0.13))
}

export function rollSnowball(rotation: Quaternion, dx: number, dz: number, radius: number): void {
  const distance = Math.hypot(dx, dz)
  if (distance === 0) return

  const axis = new Vector3(dz / distance, 0, -dx / distance)
  const step = new Quaternion().setFromAxisAngle(axis, distance / radius)
  rotation.premultiply(step).normalize()
}

export type SnowMark = {
  x: number
  z: number
  radius: number
  kind: 'track' | 'deposit'
}

export function getSnowVertexPosition(column: number, row: number, shape: FieldShape): { x: number; z: number } {
  const x = column / SNOW_RESOLUTION * 2 - 1
  const z = row / SNOW_RESOLUTION * 2 - 1
  if (shape === 'circle') {
    return {
      x: FIELD_HALF_SIZE * x * Math.sqrt(1 - z * z / 2),
      z: FIELD_HALF_SIZE * z * Math.sqrt(1 - x * x / 2),
    }
  }
  return { x: x * FIELD_HALF_SIZE, z: z * FIELD_HALF_SIZE }
}

// Heights are stored in the same row order as a Three.js PlaneGeometry.
export function applySnowMark(heights: Float32Array, mark: SnowMark, shape: FieldShape = 'square'): void {
  const size = FIELD_HALF_SIZE * 2
  const spacing = size / SNOW_RESOLUTION
  const extent = mark.radius * (mark.kind === 'track' ? 1.25 : 1)
  const minColumn = shape === 'circle' ? 0 : Math.max(0, Math.floor((mark.x - extent + FIELD_HALF_SIZE) / spacing))
  const maxColumn = shape === 'circle' ? SNOW_RESOLUTION : Math.min(SNOW_RESOLUTION, Math.ceil((mark.x + extent + FIELD_HALF_SIZE) / spacing))
  const minRow = shape === 'circle' ? 0 : Math.max(0, Math.floor((mark.z - extent + FIELD_HALF_SIZE) / spacing))
  const maxRow = shape === 'circle' ? SNOW_RESOLUTION : Math.min(SNOW_RESOLUTION, Math.ceil((mark.z + extent + FIELD_HALF_SIZE) / spacing))

  for (let row = minRow; row <= maxRow; row++) {
    for (let column = minColumn; column <= maxColumn; column++) {
      const { x, z } = getSnowVertexPosition(column, row, shape)
      const distance = Math.hypot(x - mark.x, z - mark.z) / mark.radius
      const index = row * (SNOW_RESOLUTION + 1) + column
      if (mark.kind === 'deposit' && distance < 1) {
        heights[index] = Math.min(MAX_SNOW_HEIGHT, heights[index] + SNOW_DEPOSIT_HEIGHT * (1 - distance * distance))
      } else if (mark.kind === 'track' && distance < 1) {
        const depth = SNOW_TRACK_DEPTH * (1 - distance * distance)
        heights[index] = Math.min(heights[index], SNOW_BASE_HEIGHT - depth)
      } else if (mark.kind === 'track' && distance < 1.25) {
        heights[index] = Math.max(heights[index], SNOW_BASE_HEIGHT + 0.025 * (1 - Math.abs(distance - 1.125) / 0.125))
      }
    }
  }
}
