import { afterEach, describe, expect, it, vi } from 'vitest'
import { startLevelMusic } from '../../services/game/levelMusic'

describe('level music', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('plays each note for its configured number of beats and stops the loop', async () => {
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

    const player = await startLevelMusic({
      title: 'Test',
      bpm: 120,
      notes: [{ frequency: 440, beats: 2 }, { frequency: 523.25, beats: 0.5 }],
    })
    expect(frequencies).toEqual([440])
    await vi.advanceTimersByTimeAsync(999)
    expect(frequencies).toEqual([440])
    await vi.advanceTimersByTimeAsync(1)
    expect(frequencies).toEqual([440, 523.25])
    await vi.advanceTimersByTimeAsync(250)
    expect(frequencies).toEqual([440, 523.25, 440])
    player.playNote(659.25)
    expect(peaks).toEqual([0.03, 0.0001, 0.03, 0.0001, 0.03, 0.0001, 0.1, 0.0001])
    player.stop()
    await vi.advanceTimersByTimeAsync(2000)
    expect(frequencies).toHaveLength(4)
    expect(close).toHaveBeenCalledOnce()
  })
})
