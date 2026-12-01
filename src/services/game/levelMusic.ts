export interface LevelMusicPlayer {
  playNote: (frequency: number) => void
  stop: () => void
}

export async function startLevelMusic(): Promise<LevelMusicPlayer> {
  const context = new AudioContext()
  await context.resume()

  const voices = new Set<OscillatorNode>()
  const playFrequency = (frequency: number, duration: number, volume: number) => {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    const now = context.currentTime
    oscillator.type = 'triangle'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.025)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    oscillator.connect(gain)
    gain.connect(context.destination)
    voices.add(oscillator)
    oscillator.addEventListener('ended', () => voices.delete(oscillator), { once: true })
    oscillator.start(now)
    oscillator.stop(now + duration + 0.02)
  }
  return {
    playNote: (frequency) => playFrequency(frequency, 0.3, 0.1),
    stop: () => {
      for (const voice of voices) voice.stop()
      void context.close()
    },
  }
}
