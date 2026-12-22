import { describe, expect, it } from 'vitest'
import { LEVELS } from '../../config/levels'
import { createBackgroundGroups, getBackgroundPosition } from '../menu/backgroundLayout'

describe('menu background', () => {
  it('creates a group of three to five objects from every level at different depths', () => {
    const groups = createBackgroundGroups(LEVELS)
    expect(groups.map((group) => group.levelId)).toEqual(LEVELS.map((level) => level.id))
    for (const [index, group] of groups.entries()) {
      expect(group.objects.length).toBeGreaterThanOrEqual(3)
      expect(group.objects.length).toBeLessThanOrEqual(5)
      expect(group.objects.every((object) => LEVELS[index].objects.includes(object.kind))).toBe(true)
    }
    expect(new Set(groups.map((group) => group.depth)).size).toBeGreaterThan(1)
  })

  it('moves each group from above to below the screen before restarting in another column', () => {
    const width = 20
    const height = 10
    const start = getBackgroundPosition(0, 10, 0, 0, width, height)
    const middle = getBackgroundPosition(5, 10, 0, 0, width, height)
    const end = getBackgroundPosition(9.999, 10, 0, 0, width, height)
    const next = getBackgroundPosition(10, 10, 0, 0, width, height)

    expect(start.y).toBeGreaterThan(height / 2 + 2)
    expect(middle.y).toBeCloseTo(0)
    expect(end.y).toBeLessThan(-height / 2 - 2)
    expect(next.y).toBe(start.y)
    expect(next.x).not.toBe(start.x)
  })
})
