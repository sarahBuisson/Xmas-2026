import { CHRISTMAS_MUSIC } from '../../config/christmasMusic'
import { createLevelMusic } from './levelMusic'
import type { LevelMusicPlayer } from './levelMusic'

export function startMenuMusic(
  onError: (error: unknown) => void,
  player: LevelMusicPlayer = createLevelMusic('carillon'),
  events: Pick<Window, 'addEventListener' | 'removeEventListener'> = window,
): () => void {
  let stopped = false
  let started = false

  const removeListeners = () => {
    events.removeEventListener('pointerdown', resume, true)
    events.removeEventListener('keydown', resume, true)
  }

  const playLoop = async () => {
    try {
      while (!stopped && await player.playMelody(CHRISTMAS_MUSIC.jingleBells)) {
        // The player schedules one complete melody at a time.
      }
    } catch (error) {
      if (!stopped) onError(error)
    }
  }

  const resume = () => {
    if (stopped || started) return
    try {
      void player.resume().then(() => {
        if (stopped || started) return
        started = true
        removeListeners()
        void playLoop()
      }).catch((error: unknown) => {
        if (!stopped && !started) onError(error)
      })
    } catch (error) {
      onError(error)
    }
  }

  events.addEventListener('pointerdown', resume, true)
  events.addEventListener('keydown', resume, true)
  resume()

  return () => {
    if (stopped) return
    stopped = true
    removeListeners()
    player.stop()
  }
}
