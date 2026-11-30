import rawLevels from './levels.json'
import type { LevelDefinition } from './levelTypes'

const basketStyles = new Set(['gift', 'sleigh', 'stocking', 'glass'])
const objectKinds = new Set<string>([
  'droplet',
  'toyBlock',
  'teddy',
  'spinningTop',
  'parcel',
  'bell',
  'star',
  'gumdrop',
  'candyCane',
  'candy',
])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isStringRecord(value: unknown, keys: string[]): boolean {
  return isRecord(value) && keys.every((key) => typeof value[key] === 'string')
}

function isLevelDefinition(value: unknown): value is LevelDefinition {
  return isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    typeof value.intro === 'string' &&
    typeof value.durationSeconds === 'number' &&
    value.durationSeconds > 0 &&
    typeof value.spawnInterval === 'number' &&
    value.spawnInterval > 0 &&
    isRecord(value.basket) &&
    typeof value.basket.style === 'string' &&
    basketStyles.has(value.basket.style) &&
    typeof value.basket.color === 'string' &&
    typeof value.basket.trimColor === 'string' &&
    Array.isArray(value.objects) &&
    (value.liquid === undefined ||
      (isRecord(value.liquid) && typeof value.liquid.dropsToFill === 'number' && value.liquid.dropsToFill > 0)) &&
    value.objects.length > 0 &&
    value.objects.every((kind) => typeof kind === 'string' && objectKinds.has(kind)) &&
    isStringRecord(value.scenery, ['background', 'ground', 'grid', 'gridFade']) &&
    isRecord(value.music) &&
    typeof value.music.bpm === 'number' &&
    value.music.bpm > 0 &&
    Array.isArray(value.music.notes) &&
    value.music.notes.length > 0 &&
    value.music.notes.every((note) => typeof note === 'number' && note > 0) &&
    Array.isArray(value.melody) &&
    value.melody.length > 0 &&
    value.melody.every((event) =>
      isRecord(event) &&
      typeof event.note === 'number' &&
      event.note > 0 &&
      (event.lane === undefined || (typeof event.lane === 'number' && Math.abs(event.lane) <= 5))
    )
}

export const LEVELS: LevelDefinition[] = rawLevels.map((value, index) => {
  if (!isLevelDefinition(value)) {
    throw new Error(`Invalid level configuration at index ${index}.`)
  }
  return value
})
