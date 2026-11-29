export interface LevelMusic {
  bpm: number
  notes: number[]
}

export async function startLevelMusic(music: LevelMusic): Promise<() => void> {
  const context = new AudioContext()
  await context.resume()

  const voices = new Set<OscillatorNode>()
  let noteIndex = 0
  const playNote = () => {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    const now = context.currentTime
    oscillator.type = 'triangle'
    oscillator.frequency.value = music.notes[noteIndex % music.notes.length]
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.025)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28)
    oscillator.connect(gain)
    gain.connect(context.destination)
    voices.add(oscillator)
    oscillator.addEventListener('ended', () => voices.delete(oscillator), { once: true })
    oscillator.start(now)
    oscillator.stop(now + 0.3)
    noteIndex++
  }

  playNote()
  const timer = window.setInterval(playNote, 60_000 / music.bpm)
  return () => {
    window.clearInterval(timer)
    for (const voice of voices) voice.stop()
    void context.close()
  }
}
