import { describe, expect, it } from 'vitest'
import { LEVELS } from '../../config/levels'
import { BASKET_RADIUS, createGameState, FIELD_HALF_SIZE, stepGame } from './catch-game-components/gameSimulation'
import { createObstacles, createSkyLayout, createWallLayout } from './catch-game-components/sceneryLayout'
import { SVG_SCENERY_KINDS } from './catch-game-components/svgSceneryAtlas'

describe('level scenery', () => {
  it('configures walls and skies on every level and the requested themed scenery', () => {
    for (const level of LEVELS) {
      expect(level.scenery.wall.length).toBeGreaterThan(0)
      expect(level.scenery.sky.length).toBeGreaterThan(0)
    }
    expect(LEVELS.find((level) => level.basket.style === 'champagne')?.scenery).toMatchObject({
      floor: 'tablecloth', wall: ['silhouette'], obstacles: ['champagneGlass'],
    })
    expect(LEVELS.find((level) => level.basket.style === 'sleigh')?.scenery).toMatchObject({
      floor: 'snow',
      wall: ['tree', 'house', 'svgHouse', 'svgSantaHouse', 'svgTree', 'svgChristmasTree'],
      sky: ['svgStar', 'svgMoon', 'svgCloud'],
    })
  })

  it('accepts and places every SVG illustration in walls and skies', () => {
    for (const kind of SVG_SCENERY_KINDS) {
      expect(createWallLayout([kind]).every((item) => item.kind === kind)).toBe(true)
      const sky = createSkyLayout([kind])
      expect(sky.length).toBeGreaterThan(0)
      expect(sky.every((item) => item.kind === kind && item.y > 0)).toBe(true)
      for (const item of sky) expect(Math.hypot(item.x, item.y, item.z)).toBeCloseTo(65)
    }
    const configured = LEVELS.flatMap((level) => [...level.scenery.wall, ...level.scenery.sky])
    for (const kind of SVG_SCENERY_KINDS) expect(configured).toContain(kind)
    expect(createSkyLayout(['svgMoon', 'svgMoon'])).toHaveLength(1)
  })

  it('places walls on two rings facing the center and the sky on a hemisphere', () => {
    const walls = createWallLayout(['tree', 'house'])
    expect(new Set(walls.map(({ x, z }) => Math.round(Math.hypot(x, z))))).toEqual(new Set([12, 16]))
    for (const wall of walls) {
      expect(Math.sin(wall.rotation)).toBeCloseTo(-wall.x / Math.hypot(wall.x, wall.z))
      expect(Math.cos(wall.rotation)).toBeCloseTo(-wall.z / Math.hypot(wall.x, wall.z))
    }
    const sky = createSkyLayout(['star', 'moon'])
    expect(sky.filter((item) => item.kind === 'moon')).toHaveLength(1)
    expect(sky.filter((item) => item.kind === 'star')).toHaveLength(48)
    for (const item of sky) {
      expect(item.y).toBeGreaterThan(0)
      expect(Math.hypot(item.x, item.y, item.z)).toBeCloseTo(65)
    }
    expect(createWallLayout([])).toEqual([])
    expect(createSkyLayout([])).toEqual([])
  })

  it('places obstacles away from the player, each other and the edge', () => {
    let value = 0
    const obstacles = createObstacles(['champagneGlass'], () => (value++ * 0.37) % 1)
    expect(obstacles).toHaveLength(4)
    for (const [index, obstacle] of obstacles.entries()) {
      const distance = Math.hypot(obstacle.x, obstacle.z)
      expect(distance).toBeGreaterThan(BASKET_RADIUS + obstacle.radius)
      expect(distance + obstacle.radius).toBeLessThan(FIELD_HALF_SIZE)
      for (const other of obstacles.slice(index + 1)) {
        expect(Math.hypot(obstacle.x - other.x, obstacle.z - other.z)).toBeGreaterThan(obstacle.radius + other.radius + 2 * BASKET_RADIUS)
      }
    }
    expect(createObstacles([], () => 0)).toEqual([])
  })

  it('prevents the basket from crossing obstacles while allowing it to move away', () => {
    const state = createGameState()
    const obstacles = [{ x: 3, z: 0, radius: 0.4 }]
    stepGame(state, 1, { x: 1, z: 0 }, () => 0.5, 100, ['droplet'], [], undefined, BASKET_RADIUS, 'circle', obstacles)
    expect(state.basket.x).toBeCloseTo(1.5)
    stepGame(state, 0.1, { x: 1, z: 0 }, () => 0.5, 100, ['droplet'], [], undefined, BASKET_RADIUS, 'circle', obstacles)
    expect(state.basket.x).toBeCloseTo(1.5)
    stepGame(state, 0.1, { x: -1, z: 0 }, () => 0.5, 100, ['droplet'], [], undefined, BASKET_RADIUS, 'circle', obstacles)
    expect(state.basket.x).toBeCloseTo(0.7)
  })
})
