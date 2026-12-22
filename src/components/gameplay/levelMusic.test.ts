import { afterEach, describe, expect, it, vi } from 'vitest'
import { createLevelMusic, startLevelMusic } from '../../services/game/levelMusic'
import { INSTRUMENTS, isInstrumentName } from '../../config/instruments'
import type { InstrumentName } from '../../config/instruments'

describe('level music', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('accepts violin as a configured instrument', () => {
    expect(isInstrumentName('violin')).toBe(true)
    expect(INSTRUMENTS.violin.attack).toBeLessThan(INSTRUMENTS.violin.decay)
  })

  it('accepts carillon as a configured instrument', () => {
    expect(isInstrumentName('carillon')).toBe(true)
    expect(INSTRUMENTS.carillon.attack).toBeLessThan(INSTRUMENTS.carillon.decay)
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

  it('can retry a blocked audio resume without waiting for the first attempt', async () => {
    let attempts = 0
    const close = vi.fn()
    class FakeAudioContext {
      resume = vi.fn(() => ++attempts === 1 ? new Promise<void>(() => {}) : Promise.resolve())
      close = close
    }
    vi.stubGlobal('AudioContext', FakeAudioContext)
    const player = createLevelMusic('flute')
    void player.resume()
    await expect(player.resume()).resolves.toBeUndefined()
    expect(attempts).toBe(2)
    player.stop()
    expect(close).toHaveBeenCalledOnce()
  })

  it('schedules the complete melody at its tempo and can cancel the preview', async () => {
    vi.useFakeTimers()
    const starts: number[] = []
    const frequencies: number[] = []
    const close = vi.fn()
    class FakeAudioContext {
      currentTime = 10
      destination = {}
      resume = vi.fn().mockResolvedValue(undefined)
      close = close
      createOscillator = () => ({
        type: '',
        frequency: { value: 0 },
        connect: vi.fn(),
        disconnect: vi.fn(),
        addEventListener: vi.fn(),
        start: vi.fn(function (this: { frequency: { value: number } }, time: number) {
          starts.push(time)
          frequencies.push(this.frequency.value)
        }),
        stop: vi.fn(),
      })
      createGain = () => ({
        gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
        disconnect: vi.fn(),
      })
    }
    vi.stubGlobal('AudioContext', FakeAudioContext)
    const player = await startLevelMusic('flute')
    const music = {
      title: 'test',
      bpm: 120,
      notes: [{ frequency: 440, beats: 1 }, { frequency: 660, beats: 2 }],
    }
    const preview = player.playMelody(music)
    expect(starts).toEqual([10, 10, 10.5, 10.5])
    expect(frequencies).toEqual([440, 880, 660, 1320])
    let completed = false
    void preview.then(() => { completed = true })
    await vi.advanceTimersByTimeAsync(1499)
    expect(completed).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(await preview).toBe(true)

    const cancelled = player.playMelody(music)
    player.stop()
    expect(await cancelled).toBe(false)
    player.stop()
    expect(close).toHaveBeenCalledOnce()
  })

  it('uses a different instrument for missed notes for every level instrument', async () => {
    const waveforms: string[] = []
    const peaks: number[] = []
    class FakeAudioContext {
      currentTime = 0
      destination = {}
      resume = vi.fn().mockResolvedValue(undefined)
      close = vi.fn()
      createOscillator = () => ({
        type: '',
        frequency: { value: 0 },
        connect: vi.fn(),
        disconnect: vi.fn(),
        addEventListener: vi.fn(),
        start: vi.fn(function (this: { type: string }) { waveforms.push(this.type) }),
        stop: vi.fn(),
      })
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
    for (const name of Object.keys(INSTRUMENTS) as InstrumentName[]) {
      waveforms.length = 0
      peaks.length = 0
      const player = await startLevelMusic(name)
      player.playMissedNote(440)
      const expected = INSTRUMENTS[name === 'clarinet' ? 'flute' : 'clarinet']
      expect(waveforms).toEqual(expected.partials.map((partial) => partial.type))
      expect(peaks).toEqual(expected.partials.flatMap((partial) => [expected.volume * partial.gain * 0.35, 0.0001]))
      expect(peaks[0]).toBeLessThan(INSTRUMENTS[name].volume)
      player.stop()
    }
  })
})
