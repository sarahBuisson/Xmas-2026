import { AMBIENCES } from '../../config/ambience'
import type { AmbienceName } from '../../config/ambience'

export interface LevelAmbiencePlayer {
  ready: Promise<void>
  stop: () => void
}

export function startLevelAmbience(name: AmbienceName, onError: () => void): LevelAmbiencePlayer {
  const { source, volume } = AMBIENCES[name]
  const audio = new Audio(source)
  audio.loop = true
  audio.volume = volume
  audio.addEventListener('error', onError)
  const ready = audio.play()

  return {
    ready,
    stop: () => {
      audio.removeEventListener('error', onError)
      audio.pause()
      audio.currentTime = 0
    },
  }
}
