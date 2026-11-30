import { describe, expect, it } from 'vitest'
import {
  BASKET_RADIUS,
  captureObject,
  createGameState,
  FIELD_HALF_SIZE,
  getBurstSize,
  getSpawnPosition,
  getWarningScale,
  OBJECT_SPAWN_HEIGHT,
  stepGame,
} from './catch-game-components/gameSimulation'
import { LEVELS } from '../../config/levels'
import { calculateCatchScore } from './catch-game-components/scoring'
import { getLiquidFillHeight, getLiquidRisePerDrop, getLiquidShape, getLiquidSurfaceHeight, LIQUID_MAX_HEIGHT } from './catch-game-components/liquid'
import {
  CHAMPAGNE_BOWL_RADIUS,
  getChampagneBowlProfile,
  isAboveChampagneBowlBottom,
} from './catch-game-components/champagneGlass'

describe('catch game simulation', () => {
  it('normalizes diagonal movement and keeps the basket inside the field', () => {
    const state = createGameState()
    stepGame(state, 0.5, { x: 1, z: 1 })
    expect(Math.hypot(state.basket.x, state.basket.z)).toBeCloseTo(4)
    stepGame(state, 10, { x: 1, z: 0 })
    expect(state.basket.x).toBeCloseTo(FIELD_HALF_SIZE - BASKET_RADIUS)
  })

  it('spawns physical objects at the configured interval', () => {
    const toyLevel = LEVELS.find((level) => level.basket.style === 'gift')!
    const state = createGameState()
    const beforeSpawn = stepGame(state, 0.99, { x: 0, z: 0 }, () => 0.5)
    expect(beforeSpawn.objectsChanged).toBe(false)
    expect(state.objects).toHaveLength(0)

    const afterSpawn = stepGame(
      state,
      0.01,
      { x: 0, z: 0 },
      () => 0.5,
      toyLevel.spawnInterval,
      toyLevel.objects,
    )
    expect(afterSpawn.objectsChanged).toBe(true)
    expect(state.objects).toHaveLength(1)
    expect(state.objects[0]).toMatchObject({
      id: 0,
      x: 0,
      y: OBJECT_SPAWN_HEIGHT,
      z: 0,
      rotation: [Math.PI, Math.PI, Math.PI],
      kind: 'teddy',
      caught: false,
    })
  })

  it('drops liquid in streaks of 3 to 5 from the same spot', () => {
    expect(getBurstSize({ min: 3, max: 5 }, () => 0)).toBe(3)
    expect(getBurstSize({ min: 3, max: 5 }, () => 0.99)).toBe(5)

    const state = createGameState()
    let call = 0
    const random = () => (call++ * 0.37 + 0.11) % 1
    stepGame(state, 7, { x: 0, z: 0 }, random, 1, ['droplet'], [], { min: 3, max: 3 })
    const positions = state.objects.map(({ x, z }) => `${x},${z}`)
    expect(state.objects).toHaveLength(7)
    expect(new Set(positions.slice(0, 3)).size).toBe(1)
    expect(positions[3]).not.toBe(positions[2])
    expect(new Set(positions.slice(3, 6)).size).toBe(1)
  })

  it('assigns the configured melody note to each spawn, looping the pattern', () => {
    const state = createGameState()
    const melody = [
      { note: 523.25, lane: -2 },
      { note: 659.25, lane: 2 },
    ]

    stepGame(state, 2, { x: 0, z: 0 }, () => 0.5, 1, ['toyBlock'], melody)

    expect(state.objects).toHaveLength(2)
    expect(state.objects.map(({ melodyNote }) => melodyNote)).toEqual([523.25, 659.25])
    expect(state.nextMelodyIndex).toBe(2)
  })

  it('spawns each object 50% closer to the previous one than its target position', () => {
    expect(getSpawnPosition(null, { x: 4, z: 2 })).toEqual({ x: 4, z: 2 })
    expect(getSpawnPosition({ x: -2, z: 2 }, { x: 2, z: -2 })).toEqual({ x: 0, z: 0 })

    const state = createGameState()
    const melody = [{ note: 440, lane: -2 }, { note: 440, lane: 2 }]
    stepGame(state, 2, { x: 0, z: 0 }, () => 0.5, 1, ['toyBlock'], melody)
    expect(state.objects.map(({ x }) => x)).toEqual([-2, 0])
  })

  it('captures an object once while retaining it for continued physics simulation', () => {
    const state = createGameState()
    stepGame(state, 1, { x: 0, z: 0 }, () => 0.5)

    expect(captureObject(state, 0)).toBe(true)
    expect(captureObject(state, 0)).toBe(false)
    expect(state.score).toBe(1)
    expect(state.objects).toHaveLength(1)
    expect(state.objects[0].caught).toBe(true)
    expect(state.caughtObjects).toEqual([state.objects[0]])
  })

  it('does not capture an object that is missing or already falling off', () => {
    const state = createGameState()
    stepGame(state, 1, { x: 0, z: 0 }, () => 0.5)
    state.objects[0].fallingOff = true

    expect(captureObject(state, 0)).toBe(false)
    expect(captureObject(state, 1)).toBe(false)
    expect(state.score).toBe(0)
    expect(state.caughtObjects).toHaveLength(0)
  })

  it('scales the warning silhouette from small at spawn to enlarged at landing', () => {
    expect(getWarningScale(OBJECT_SPAWN_HEIGHT)).toBeCloseTo(0.06)
    expect(getWarningScale(3)).toBeGreaterThan(getWarningScale(OBJECT_SPAWN_HEIGHT))
    expect(getWarningScale(0.25)).toBeCloseTo(1.3)
  })

  it('awards a combo multiplier every five consecutive catches within three seconds', () => {
    expect(calculateCatchScore(0, Number.POSITIVE_INFINITY)).toEqual({
      combo: 1,
      multiplier: 1,
      points: 100,
    })
    expect(calculateCatchScore(4, 2.9)).toEqual({
      combo: 5,
      multiplier: 2,
      points: 200,
    })
    expect(calculateCatchScore(4, 3.1)).toEqual({
      combo: 1,
      multiplier: 1,
      points: 100,
    })
  })

  it('loads six hand-authored levels with distinct environments, baskets, objects, and music', () => {
    expect(LEVELS).toHaveLength(6)
    expect(LEVELS.map((level) => level.basket.style)).toEqual(['glass', 'champagne', 'gift', 'sleigh', 'stocking', 'oven'])
    expect(new Set(LEVELS.map((level) => level.scenery.background)).size).toBe(6)
    expect(new Set(LEVELS.map((level) => level.music.notes.join(','))).size).toBe(6)
    expect(LEVELS.map((level) => level.id)).toEqual([1, 2, 3, 4, 5, 6])
    expect(LEVELS.every((level) => level.melody.length > 0)).toBe(true)
    expect(LEVELS.every((level) => level.intro.length > 0 && level.objects.length > 0)).toBe(true)
  })

  it('fills the liquid proportionally to caught drops and caps it at full', () => {
    expect(LEVELS[0].liquid?.dropFlatness).toBe(0.5)
    expect(getLiquidRisePerDrop(0.5)).toBeCloseTo(0.17)
    expect(getLiquidFillHeight(2, 0.5)).toBeCloseTo(0.34)
    expect(getLiquidFillHeight(100, 0.5)).toBe(LIQUID_MAX_HEIGHT)
  })

  it('shapes the champagne liquid with a rounded bottom that widens up to the rim', () => {
    const champagne = getLiquidShape('champagne')
    expect(champagne.radiusAt(0)).toBe(0)
    expect(champagne.radiusAt(0.1)).toBeLessThan(champagne.radiusAt(0.3))
    expect(champagne.radiusAt(champagne.maxHeight)).toBeLessThanOrEqual(CHAMPAGNE_BOWL_RADIUS)
    expect(getChampagneBowlProfile()[0]).toEqual([0, 0])
    expect(isAboveChampagneBowlBottom(0.3)).toBe(false)
    expect(isAboveChampagneBowlBottom(0.7)).toBe(true)
  })

  it('raises the liquid surface only over objects stacked above its base height', () => {
    const stackedDrop = { x: 0, y: 0.8, z: 0, radius: 0.25 }
    expect(getLiquidSurfaceHeight(0, 0, 0.5, [stackedDrop])).toBeCloseTo(1.05)
    expect(getLiquidSurfaceHeight(0.5, 0, 0.5, [stackedDrop])).toBe(0.5)
    expect(getLiquidSurfaceHeight(0, 0, 0.5, [{ ...stackedDrop, y: 0.1 }])).toBe(0.5)
  })
})
