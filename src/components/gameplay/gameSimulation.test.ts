import { describe, expect, it } from 'vitest'
import {
  BASKET_RADIUS,
  captureObject,
  createGameState,
  FIELD_HALF_SIZE,
  getWarningScale,
  OBJECT_SPAWN_HEIGHT,
  stepGame,
} from './catch-game-components/gameSimulation'
import { LEVELS } from '../../config/levels'
import { calculateCatchScore } from './catch-game-components/scoring'
import { getLiquidFillRatio, getLiquidSurfaceHeight } from './catch-game-components/liquid'

describe('catch game simulation', () => {
  it('normalizes diagonal movement and keeps the basket inside the field', () => {
    const state = createGameState()
    stepGame(state, 0.5, { x: 1, z: 1 })
    expect(Math.hypot(state.basket.x, state.basket.z)).toBeCloseTo(2)
    stepGame(state, 10, { x: 1, z: 0 })
    expect(state.basket.x).toBeCloseTo(FIELD_HALF_SIZE - BASKET_RADIUS)
  })

  it('spawns physical objects at the configured interval', () => {
    const state = createGameState()
    const beforeSpawn = stepGame(state, 0.99, { x: 0, z: 0 }, () => 0.5)
    expect(beforeSpawn.objectsChanged).toBe(false)
    expect(state.objects).toHaveLength(0)

    const afterSpawn = stepGame(
      state,
      0.01,
      { x: 0, z: 0 },
      () => 0.5,
      LEVELS[1].spawnInterval,
      LEVELS[1].objects,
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

  it('assigns the configured melody note and lane to each spawn, looping the pattern', () => {
    const state = createGameState()
    const melody = [
      { note: 523.25, lane: -2 },
      { note: 659.25, lane: 2 },
    ]

    stepGame(state, 2, { x: 0, z: 0 }, () => 0.5, 1, ['toyBlock'], melody)

    expect(state.objects).toHaveLength(2)
    expect(state.objects.map(({ melodyNote, x }) => [melodyNote, x])).toEqual([
      [523.25, -2],
      [659.25, 2],
    ])
    expect(state.nextMelodyIndex).toBe(2)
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

  it('loads four hand-authored levels with distinct environments, baskets, objects, and music', () => {
    expect(LEVELS).toHaveLength(4)
    expect(LEVELS.map((level) => level.basket.style)).toEqual(['glass', 'gift', 'sleigh', 'stocking'])
    expect(new Set(LEVELS.map((level) => level.scenery.background)).size).toBe(4)
    expect(new Set(LEVELS.map((level) => level.music.notes.join(','))).size).toBe(4)
    expect(LEVELS.every((level) => level.melody.length > 0)).toBe(true)
    expect(LEVELS.every((level) => level.intro.length > 0 && level.objects.length > 0)).toBe(true)
  })

  it('fills the liquid proportionally to caught drops and caps it at full', () => {
    expect(LEVELS[0].liquid?.dropsToFill).toBeGreaterThan(0)
    expect(getLiquidFillRatio(5, 20)).toBe(0.25)
    expect(getLiquidFillRatio(30, 20)).toBe(1)
  })

  it('raises the liquid surface only over objects stacked above its base height', () => {
    const stackedDrop = { x: 0, y: 0.8, z: 0, radius: 0.25 }
    expect(getLiquidSurfaceHeight(0, 0, 0.5, [stackedDrop])).toBeCloseTo(1.05)
    expect(getLiquidSurfaceHeight(0.5, 0, 0.5, [stackedDrop])).toBe(0.5)
    expect(getLiquidSurfaceHeight(0, 0, 0.5, [{ ...stackedDrop, y: 0.1 }])).toBe(0.5)
  })
})
