import { INSTRUMENTS } from '../../config/instruments'
import type { Instrument, InstrumentName } from '../../config/instruments'
import type { LevelMusic } from '../../config/christmasMusic'

const MISSED_NOTE_VOLUME = 0.35

export interface LevelMusicPlayer {
  resume: () => Promise<void>
  playNote: (frequency: number) => void
  playMissedNote: (frequency: number) => void
  playMelody: (music: LevelMusic) => Promise<boolean>
  stop: () => void
}

export async function startLevelMusic(instrumentName: InstrumentName): Promise<LevelMusicPlayer> {
  const player = createLevelMusic(instrumentName)
  try {
    await player.resume()
    return player
  } catch (error) {
    player.stop()
    throw error
  }
}

export function createLevelMusic(instrumentName: InstrumentName): LevelMusicPlayer {
  const context = new AudioContext()
  const voices = new Set<OscillatorNode>()
  const instrument = INSTRUMENTS[instrumentName]
  const missedInstrument = INSTRUMENTS[instrumentName === 'clarinet' ? 'flute' : 'clarinet']
  let stopped = false
  let melodyTimer: ReturnType<typeof setTimeout> | null = null
  let finishMelody: ((completed: boolean) => void) | null = null

  const playFrequency = (
    frequency: number,
    timbre: Instrument,
    startTime = context.currentTime,
    volume = 1,
  ) => {
    if (stopped) return
    for (const partial of timbre.partials) {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = partial.type
      oscillator.frequency.value = frequency * partial.ratio
      gain.gain.setValueAtTime(0.0001, startTime)
      gain.gain.exponentialRampToValueAtTime(timbre.volume * partial.gain * volume, startTime + timbre.attack)
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + timbre.decay)
      oscillator.connect(gain)
      gain.connect(context.destination)
      voices.add(oscillator)
      oscillator.addEventListener('ended', () => {
        voices.delete(oscillator)
        oscillator.disconnect()
        gain.disconnect()
      }, { once: true })
      oscillator.start(startTime)
      oscillator.stop(startTime + timbre.decay + 0.02)
    }
  }
  return {
    resume: () => context.resume(),
    playNote: (frequency) => playFrequency(frequency, instrument),
    playMissedNote: (frequency) => playFrequency(frequency, missedInstrument, context.currentTime, MISSED_NOTE_VOLUME),
    playMelody: (music) => {
      if (stopped) return Promise.resolve(false)
      if (finishMelody) throw new Error('The melody is already playing.')
      let duration = 0
      const startTime = context.currentTime
      for (const note of music.notes) {
        playFrequency(note.frequency, instrument, startTime + duration)
        duration += note.beats * 60 / music.bpm
      }
      return new Promise<boolean>((resolve) => {
        finishMelody = resolve
        melodyTimer = setTimeout(() => {
          melodyTimer = null
          finishMelody = null
          resolve(true)
        }, duration * 1000)
      })
    },
    stop: () => {
      if (stopped) return
      stopped = true
      if (melodyTimer !== null) clearTimeout(melodyTimer)
      finishMelody?.(false)
      finishMelody = null
      for (const voice of voices) voice.stop()
      void context.close()
    },
  }
}
