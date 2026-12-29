import type { LevelDefinition } from '../gameplay/catch-game-components/levelTypes'

const DEPTHS = [0, -1, -3, -5]

const OBJECT_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [-0.5, 0.45], [0.4, 0.65], [0.75, -0.2], [-0.2, -0.4], [-0.85, -0.35],
]

export function createBackgroundGroups(levels: readonly LevelDefinition[]) {
  const eligibleLevels = levels
    .map((level, index) => ({ level, index, objects: level.objects.filter((kind) => kind !== 'droplet') }))
    .filter(({ objects }) => objects.length > 0)

  return eligibleLevels.map(({ level, index, objects }) => {
    return {
      levelId: level.id,
      depth: DEPTHS[index % DEPTHS.length],
      duration: 10 + index % 4 * 1.5,
      phase: index / levels.length,
      objects: OBJECT_OFFSETS.slice(0, 3 + index % 3).map(([offsetX, offsetY], objectIndex) => ({
        kind: objects[objectIndex % objects.length],
        color: objectIndex % 2 === 0 ? level.basket.color : level.basket.trimColor,
        variant: index * 5 + objectIndex,
        x: offsetX,
        y: offsetY,
        rotation: (index * 1.7 + objectIndex * 2.4) % (2 * Math.PI),
      })),
    }
  })
}

export function getBackgroundPosition(
  elapsed: number,
  duration: number,
  phase: number,
  index: number,
  width: number,
  height: number,
) {
  const progress = elapsed / duration + phase
  const cycle = Math.floor(progress)
  const fraction = progress - cycle
  const column = ((index * 5 + cycle * 3) % 17) / 16
  const margin = 2.5
  return {
    x: (column - 0.5) * Math.max(0, width - margin * 2),
    y: height / 2 + margin - fraction * (height + margin * 2),
  }
}
