import { describe, expect, it } from 'vitest'
import { createScarfGeometry } from './scarfGeometry'

describe('scarf ribbon geometry', () => {
  it('forms a curved, crossed ribbon within the size of a falling object', () => {
    const geometry = createScarfGeometry()
    const positions = geometry.getAttribute('position')
    geometry.computeBoundingBox()

    expect(positions.count).toBe(388)
    expect(geometry.index?.count).toBe(2316)
    expect(geometry.boundingBox!.min.y).toBeLessThan(-0.2)
    expect(geometry.boundingBox!.max.y).toBeGreaterThan(0.2)
    expect(geometry.boundingBox!.max.x - geometry.boundingBox!.min.x).toBeLessThan(0.5)
    expect(geometry.boundingBox!.min.z).toBeLessThan(0)
    expect(geometry.boundingBox!.max.z).toBeGreaterThan(0)

    const crossingDepths: number[] = []
    let minCurvature = 0
    for (let index = 0; index < positions.count; index += 4) {
      const x = (positions.getX(index) + positions.getX(index + 1)) / 2
      const y = (positions.getY(index) + positions.getY(index + 1)) / 2
      const depth = (positions.getZ(index) + positions.getZ(index + 2)) / 2
      const width = Math.hypot(
        positions.getX(index) - positions.getX(index + 1),
        positions.getY(index) - positions.getY(index + 1),
      )
      expect(width).toBeCloseTo(0.105)
      expect(positions.getZ(index) - positions.getZ(index + 2)).toBeCloseTo(0.018)
      minCurvature = Math.min(minCurvature, depth)
      if (Math.abs(x) < 0.015 && y < 0 && y > -0.15) {
        crossingDepths.push(depth)
      }
    }
    expect(minCurvature).toBeLessThan(-0.05)
    expect(crossingDepths.some((depth) => depth < 0)).toBe(true)
    expect(crossingDepths.some((depth) => depth > 0)).toBe(true)
    geometry.dispose()
  })
})
