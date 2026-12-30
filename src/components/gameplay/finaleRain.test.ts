import { describe, expect, it } from 'vitest'
import { LEVELS } from '../../config/levels'
import { FIELD_HALF_SIZE, GROUND_Y } from './catch-game-components/gameSimulation'
import { createFinaleRainPositions, FINALE_DURATION, FINALE_FALL_SPEED, FINALE_GIANT_FALL_DURATION, FINALE_GIANT_SCALE, FINALE_RAIN_COUNT, FINALE_RAIN_DURATION } from './catch-game-components/finaleRain'

describe('finale rain', () => {
  it('places objects randomly at varied heights within each field', () => {
    for (const shape of ['square', 'circle'] as const) {
      let state = 42
      const random = () => {
        state = (state * 16807) % 2147483647
        return state / 2147483647
      }
      const positions = createFinaleRainPositions(shape, random)
      expect(positions).toHaveLength(FINALE_RAIN_COUNT)
      expect(new Set(positions.map(({ y }) => y)).size).toBe(FINALE_RAIN_COUNT)
      expect(new Set(positions.map(({ x, z }) => `${x},${z}`)).size).toBe(FINALE_RAIN_COUNT)
      for (const { x, y, z } of positions) {
        expect(Math.abs(x)).toBeLessThanOrEqual(FIELD_HALF_SIZE)
        expect(Math.abs(z)).toBeLessThanOrEqual(FIELD_HALF_SIZE)
        if (shape === 'circle') expect(Math.hypot(x, z)).toBeLessThanOrEqual(FIELD_HALF_SIZE)
        expect(y).toBeGreaterThan(GROUND_Y)
        expect(y - FINALE_FALL_SPEED * FINALE_RAIN_DURATION).toBeLessThan(GROUND_Y)
      }
    }
  })

  it('reserves time for the 50-times-larger final object after the rain', () => {
    expect(FINALE_GIANT_SCALE).toBe(50)
    expect(FINALE_DURATION).toBeGreaterThan(FINALE_RAIN_DURATION + FINALE_GIANT_FALL_DURATION)
  })

  it('sets every level duration to 30 seconds', () => {
    expect(LEVELS.length).toBeGreaterThan(0)
    expect(LEVELS.every((level) => level.durationSeconds === 30)).toBe(true)
  })
})
