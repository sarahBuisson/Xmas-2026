export interface LevelMusicPlayer {
  playNote: (frequency: number) => void
  stop: () => void
}

export async function startLevelMusic(instrumentName: InstrumentName): Promise<LevelMusicPlayer> {
  const context = new AudioContext()
  try {
    await context.resume()
  } catch (error) {
    void context.close()
    throw error
  }

  const voices = new Set<OscillatorNode>()
  const instrument = INSTRUMENTS[instrumentName]
  const playFrequency = (frequency: number) => {
    const now = context.currentTime
    for (const partial of instrument.partials) {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = partial.type
      oscillator.frequency.value = frequency * partial.ratio
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(instrument.volume * partial.gain, now + instrument.attack)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + instrument.decay)
      oscillator.connect(gain)
      gain.connect(context.destination)
      voices.add(oscillator)
      oscillator.addEventListener('ended', () => {
        voices.delete(oscillator)
        oscillator.disconnect()
        gain.disconnect()
      }, { once: true })
      oscillator.start(now)
      oscillator.stop(now + instrument.decay + 0.02)
    }
  }
  return {
    playNote: playFrequency,
    stop: () => {
      for (const voice of voices) voice.stop()
      void context.close()
    },
  }
}
import { INSTRUMENTS } from '../../config/instruments'
import type { InstrumentName } from '../../config/instruments'
