import { describe, expect, it } from 'vitest'
import { LEVELS } from '../../config/levels'

describe('level completion messages', () => {
  it('provides a distinct non-empty message for each level', () => {
    const messages = LEVELS.map((level) => level.completionMessage)
    expect(messages.every((message) => message.trim().length > 0)).toBe(true)
    expect(new Set(messages).size).toBe(LEVELS.length)
    expect(LEVELS.find((level) => level.basket.style === 'mug')?.completionMessage).toContain('hot chocolate')
  })
})
