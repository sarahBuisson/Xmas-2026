export interface LevelMusic {
  bpm: number
  notes: number[]
}

export interface LevelMusicPlayer {
  playNote: (frequency: number) => void
  stop: () => void
}

export async function startLevelMusic(music: LevelMusic): Promise<LevelMusicPlayer> {
  const context = new AudioContext()
  await context.resume()

  const voices = new Set<OscillatorNode>()
  let noteIndex = 0
  const playFrequency = (frequency: number) => {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    const now = context.currentTime
    oscillator.type = 'triangle'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.025)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28)
    oscillator.connect(gain)
    gain.connect(context.destination)
    voices.add(oscillator)
    oscillator.addEventListener('ended', () => voices.delete(oscillator), { once: true })
    oscillator.start(now)
    oscillator.stop(now + 0.3)
  }
  const playBackgroundNote = () => {
    playFrequency(music.notes[noteIndex % music.notes.length])
    noteIndex++
  }

  playBackgroundNote()
  const timer = window.setInterval(playBackgroundNote, 60_000 / music.bpm)
  return {
    playNote: playFrequency,
    stop: () => {
      window.clearInterval(timer)
      for (const voice of voices) voice.stop()
      void context.close()
    },
  }
}
