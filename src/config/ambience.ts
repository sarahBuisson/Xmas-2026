import crowd from '../assets/audio/crowd.mp3'
import fire from '../assets/audio/fire.mp3'
import water from '../assets/audio/water.mp3'
import wind from '../assets/audio/wind.mp3'

export const AMBIENCES = {
  crowd: { source: crowd, volume: 0.18 },
  fire: { source: fire, volume: 0.18 },
  water: { source: water, volume: 0.16 },
  wind: { source: wind, volume: 0.16 },
} as const

export type AmbienceName = keyof typeof AMBIENCES

export function isAmbienceName(value: unknown): value is AmbienceName {
  return typeof value === 'string' && Object.hasOwn(AMBIENCES, value)
}
