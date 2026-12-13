import { afterEach, describe, expect, it, vi } from 'vitest'
import { startLevelMusic } from '../../services/game/levelMusic'
import { INSTRUMENTS } from '../../config/instruments'
import type { InstrumentName } from '../../config/instruments'

describe('level music', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('uses the configured timbre only when playing a note and stops all active voices', async () => {
    vi.useFakeTimers()
    const frequencies: number[] = []
    const peaks: number[] = []
    const waveforms: string[] = []
    const stop = vi.fn()
    const close = vi.fn()
    const oscillator = () => ({
      type: '',
      frequency: { value: 0 },
      connect: vi.fn(),
      disconnect: vi.fn(),
      addEventListener: vi.fn(),
      start: vi.fn(function (this: { frequency: { value: number }; type: string }) {
        frequencies.push(this.frequency.value)
        waveforms.push(this.type)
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
        disconnect: vi.fn(),
      })
    }
    vi.stubGlobal('AudioContext', FakeAudioContext)
    vi.stubGlobal('window', globalThis)

    const instrumentNames = Object.keys(INSTRUMENTS) as InstrumentName[]
    for (const name of instrumentNames) {
      frequencies.length = 0
      peaks.length = 0
      waveforms.length = 0
      stop.mockClear()
      close.mockClear()
      const player = await startLevelMusic(name)
      await vi.advanceTimersByTimeAsync(5000)
      expect(frequencies).toEqual([])
      player.playNote(440)
      const instrument = INSTRUMENTS[name]
      expect(frequencies).toEqual(instrument.partials.map((partial) => 440 * partial.ratio))
      expect(waveforms).toEqual(instrument.partials.map((partial) => partial.type))
      expect(peaks).toEqual(instrument.partials.flatMap((partial) => [instrument.volume * partial.gain, 0.0001]))
      player.stop()
      await vi.advanceTimersByTimeAsync(2000)
      expect(frequencies).toHaveLength(instrument.partials.length)
      expect(stop).toHaveBeenCalledTimes(instrument.partials.length * 2)
      expect(close).toHaveBeenCalledOnce()
    }
  })
})
