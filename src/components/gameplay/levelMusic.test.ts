import { afterEach, describe, expect, it, vi } from 'vitest'
import { startLevelMusic } from '../../services/game/levelMusic'

describe('level music', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('stays silent until a note is played and stops all active voices', async () => {
    vi.useFakeTimers()
    const frequencies: number[] = []
    const peaks: number[] = []
    const stop = vi.fn()
    const close = vi.fn()
    const oscillator = () => ({
      type: '',
      frequency: { value: 0 },
      connect: vi.fn(),
      addEventListener: vi.fn(),
      start: vi.fn(function (this: { frequency: { value: number } }) {
        frequencies.push(this.frequency.value)
      }),
      stop,
    })
    class FakeAudioContext {
      currentTime = 0
      destination = {}
      resume = vi.fn().mockResolvedValue(undefined)
      close = close
      createOscillator = oscillator
      createGain = () => ({
        gain: {
          setValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn((value: number) => peaks.push(value)),
        },
        connect: vi.fn(),
      })
    }
    vi.stubGlobal('AudioContext', FakeAudioContext)
    vi.stubGlobal('window', globalThis)

    const player = await startLevelMusic()
    await vi.advanceTimersByTimeAsync(5000)
    expect(frequencies).toEqual([])
    player.playNote(659.25)
    expect(frequencies).toEqual([659.25])
    expect(peaks).toEqual([0.1, 0.0001])
    player.stop()
    await vi.advanceTimersByTimeAsync(2000)
    expect(frequencies).toHaveLength(1)
    expect(stop).toHaveBeenCalledTimes(2)
    expect(close).toHaveBeenCalledOnce()
  })
})
