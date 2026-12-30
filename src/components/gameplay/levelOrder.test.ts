import { describe, expect, it } from 'vitest'
import { LEVELS } from '../../config/levels'

describe('level order', () => {
  it('omits the stocking level and numbers the remaining levels consecutively', () => {
    expect(LEVELS.map(({ id }) => id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    expect(LEVELS.map(({ basket }) => basket.style)).toEqual([
      'tree', 'mug', 'champagne', 'gift', 'sleigh', 'oven', 'snowball', 'plate',
    ])
  })
})
