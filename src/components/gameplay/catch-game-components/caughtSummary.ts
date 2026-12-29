import { COOKIE_GROUP_COUNT } from './cookieVariants'
import { OBJECT_COLOR_NAMES } from './gameSimulation'
import type { GameObject } from './gameSimulation'
import type { FallingObjectKind } from './levelTypes'

const KIND_LABELS: Record<FallingObjectKind, string> = {
  droplet: 'Droplet',
  toyBlock: 'Toy block',
  teddy: 'Teddy bear',
  spinningTop: 'Spinning top',
  parcel: 'Parcel',
  bell: 'Bell',
  star: 'Star',
  gumdrop: 'Gumdrop',
  candyCane: 'Candy cane',
  candy: 'Candy',
  cookie: 'Cookie',
  tomato: 'Tomato',
  bread: 'Bread',
  pouletRoti: 'Roast chicken',
  snowball: 'Snowball',
  snowmanHead: 'Snowman head',
  snowmanBranch: 'Branch arm',
  carrot: 'Carrot',
  hat: 'Hat',
  scarf: 'Scarf',
  marshmallow: 'Marshmallow',
}

// The other kinds are always drawn the same way, whatever color they were spawned with.
const COLORED_KINDS = new Set<FallingObjectKind>([
  'teddy', 'spinningTop', 'parcel', 'bell', 'star', 'gumdrop', 'candyCane', 'candy',
])

export interface CaughtSummaryLine {
  kind: FallingObjectKind
  label: string
  count: number
  variations: { name: string; count: number }[]
}

export function summarizeCaughtObjects(objects: GameObject[]): CaughtSummaryLine[] {
  const kinds = [...new Set(objects.map((object) => object.kind))]

  return kinds.map((kind) => {
    const sameKind = objects.filter((object) => object.kind === kind)
    const variationCounts = new Map<string, number>()
    sameKind.forEach((object) => {
      const name = getVariationName(object)
      if (name !== null) variationCounts.set(name, (variationCounts.get(name) ?? 0) + 1)
    })
    // A single variation brings no information beyond the total.
    const variations = variationCounts.size > 1
      ? [...variationCounts].map(([name, count]) => ({ name, count }))
      : []

    return { kind, label: KIND_LABELS[kind], count: sameKind.length, variations }
  })
}

function getVariationName(object: GameObject): string | null {
  // Cookies are drawn from their id (see PhysicsObject), not from their color.
  if (object.kind === 'cookie') return `design ${object.id % COOKIE_GROUP_COUNT + 1}`
  if (COLORED_KINDS.has(object.kind)) return OBJECT_COLOR_NAMES[object.color] ?? object.color
  return null
}
