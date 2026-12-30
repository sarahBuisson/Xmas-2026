import rawLevels from './levels.json'
import { CHRISTMAS_MUSIC } from './christmasMusic'
import { isInstrumentName } from './instruments'
import { isAmbienceName } from './ambience'
import { SVG_SCENERY_KINDS } from '../components/gameplay/catch-game-components/svgSceneryAtlas'
import type { InstrumentName } from './instruments'
import type { LevelDefinition } from './levelTypes'

const basketStyles = new Set(['gift', 'sleigh', 'stocking', 'glass', 'champagne', 'oven', 'snowball', 'plate', 'tree', 'mug'])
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
  'cookie',
  'tomato',
  'bread',
  'pouletRoti',
  'snowball',
  'snowmanHead',
  'snowmanBranch',
  'carrot',
  'hat',
  'scarf',
  'marshmallow',
])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isStringRecord(value: unknown, keys: string[]): boolean {
  return isRecord(value) && keys.every((key) => typeof value[key] === 'string')
}

function isKindArray(value: unknown, kinds: string[]): boolean {
  return Array.isArray(value) && value.every((kind) => typeof kind === 'string' && kinds.includes(kind))
}

type RawLevelDefinition = Omit<LevelDefinition, 'music' | 'melody'> & {
  music: { song: string; instrument: InstrumentName }
  melodyLanes: number[]
}

function isLevelDefinition(value: unknown): value is RawLevelDefinition {
  return isRecord(value) &&
    typeof value.id === 'number' &&
    (value.fieldShape === 'square' || value.fieldShape === 'circle') &&
    typeof value.name === 'string' &&
    typeof value.intro === 'string' &&
    typeof value.completionMessage === 'string' &&
    value.completionMessage.trim().length > 0 &&
    isAmbienceName(value.ambience) &&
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
    (value.spawnBurst === undefined ||
      (isRecord(value.spawnBurst) &&
        Number.isInteger(value.spawnBurst.min) && Number.isInteger(value.spawnBurst.max) &&
        (value.spawnBurst.min as number) >= 1 && (value.spawnBurst.max as number) >= (value.spawnBurst.min as number))) &&
    (value.liquid === undefined ||
      (isRecord(value.liquid) &&
        typeof value.liquid.dropFlatness === 'number' && value.liquid.dropFlatness > 0 &&
        typeof value.liquid.color === 'string' &&
        typeof value.liquid.opacity === 'number' && value.liquid.opacity > 0 && value.liquid.opacity <= 1)) &&
    value.objects.length > 0 &&
    value.objects.every((kind) => typeof kind === 'string' && objectKinds.has(kind)) &&
    isStringRecord(value.scenery, ['background', 'ground', 'grid', 'gridFade']) &&
    isRecord(value.scenery) &&
    typeof value.scenery.floor === 'string' &&
    ['default', 'tablecloth', 'snow'].includes(value.scenery.floor) &&
    isKindArray(value.scenery.wall, ['silhouette', 'tree', 'house', ...SVG_SCENERY_KINDS]) &&
    isKindArray(value.scenery.sky, ['star', 'moon', ...SVG_SCENERY_KINDS]) &&
    isKindArray(value.scenery.obstacles, ['champagneGlass']) &&
    isRecord(value.music) &&
    typeof value.music.song === 'string' &&
    Object.hasOwn(CHRISTMAS_MUSIC, value.music.song) &&
    isInstrumentName(value.music.instrument) &&
    Array.isArray(value.melodyLanes) &&
    value.melodyLanes.length > 0 &&
    value.melodyLanes.every((lane) => typeof lane === 'number' && Math.abs(lane) <= 5)
}

export const LEVELS: LevelDefinition[] = rawLevels.map((value, index) => {
  if (!isLevelDefinition(value)) {
    throw new Error(`Invalid level configuration at index ${index}.`)
  }
  const music = CHRISTMAS_MUSIC[value.music.song]
  const { melodyLanes, ...level } = value
  return {
    ...level,
    music: { ...music, instrument: value.music.instrument },
    melody: music.notes.map((note, noteIndex) => ({
      note: note.frequency,
      lane: melodyLanes[noteIndex % melodyLanes.length],
    })),
  }
})
