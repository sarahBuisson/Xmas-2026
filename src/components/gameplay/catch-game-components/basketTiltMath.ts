import { MathUtils } from 'three'

const MAX_TILT = 0.12
const FULL_TILT_SPEED = 8

export function getBasketTilt(dx: number, dz: number, delta: number): { x: number; z: number } {
  if (delta <= 0) return { x: 0, z: 0 }
  const scale = MAX_TILT / (FULL_TILT_SPEED * delta)
  return {
    x: MathUtils.clamp(dz * scale, -MAX_TILT, MAX_TILT),
    z: MathUtils.clamp(-dx * scale, -MAX_TILT, MAX_TILT),
  }
}
