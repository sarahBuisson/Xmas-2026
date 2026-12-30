import { describe, expect, it } from 'vitest'
import { getDefaultControlMode } from './catch-game-components/defaultControlMode'

describe('default control mode', () => {
  it('uses mobile controls for a coarse primary pointer', () => {
    expect(getDefaultControlMode(true)).toBe('mobile')
  })

  it('uses mouse controls for a fine or unavailable primary pointer', () => {
    expect(getDefaultControlMode(false)).toBe('mouse')
  })
})
