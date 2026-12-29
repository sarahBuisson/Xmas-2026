import { BASKET_RADIUS, FIELD_HALF_SIZE } from './gameSimulation'
import { isSvgSceneryKind } from './svgSceneryAtlas'
import type { ObstacleKind, SkyObjectKind, WallObjectKind } from './levelTypes'

export interface ObstaclePlacement {
  kind: ObstacleKind
  x: number
  z: number
  radius: number
}

export function createObstacles(kinds: ObstacleKind[], random: () => number): ObstaclePlacement[] {
  if (kinds.length === 0) return []

  const count = 4
  const offset = random() * Math.PI * 2
  return Array.from({ length: count }, (_, index) => {
    const angle = offset + (index + (random() - 0.5) * 0.3) * Math.PI * 2 / count
    const distance = FIELD_HALF_SIZE - BASKET_RADIUS - 2.2 + random()
    return {
      kind: kinds[Math.floor(random() * kinds.length)],
      x: Math.cos(angle) * distance,
      z: Math.sin(angle) * distance,
      radius: 0.42,
    }
  })
}

export function createWallLayout(kinds: WallObjectKind[]) {
  if (kinds.length === 0) return []
  return [12, 16].flatMap((radius, ring) =>
    Array.from({ length: ring === 0 ? 16 : 20 }, (_, index) => {
      const count = ring === 0 ? 16 : 20
      const angle = (index + ring * 0.5) * Math.PI * 2 / count + radius
      return {
        kind: kinds[(index + ring+radius) % kinds.length],
        x: Math.sin(angle) * radius,
        z: Math.cos(angle) * radius,
        rotation: angle + Math.PI,
      }
    }),
  )
}

export function createSkyLayout(kinds: SkyObjectKind[]) {
  const stars = kinds.includes('star')
    ? Array.from({ length: 48 }, (_, index) => {
      const height = 0.16 + 0.79 * (index + 0.5) / 48
      const angle = index * Math.PI * (3 - Math.sqrt(5))
      const horizontal = Math.sqrt(1 - height * height)
      return { kind: 'star' as const, x: 65 * horizontal * Math.cos(angle), y: 65 * height, z: 65 * horizontal * Math.sin(angle) }
    })
    : []
  const traditional = kinds.includes('moon')
    ? [...stars, { kind: 'moon' as const, x: -30, y: 40, z: -Math.sqrt(65 ** 2 - 30 ** 2 - 40 ** 2) }]
    : stars
  const svgKinds = [...new Set(kinds.filter(isSvgSceneryKind))]
  const illustrations = svgKinds.flatMap((kind, kindIndex) => {
    const count = kind === 'svgMoon' ? 1 : kind === 'svgStar' ? 24 : 8
    return Array.from({ length: count }, (_, index) => {
      const height = count === 1 ? 0.62 : 0.25 + 0.6 * (index + 0.5) / count
      const angle = (index + kindIndex / Math.max(1, svgKinds.length)) * Math.PI * (3 - Math.sqrt(5))
      const horizontal = Math.sqrt(1 - height * height)
      return { kind, x: 65 * horizontal * Math.cos(angle), y: 65 * height, z: 65 * horizontal * Math.sin(angle) }
    })
  })
  return [...traditional, ...illustrations]
}
