import { describe, expect, it } from 'vitest'
import { Quaternion, Vector3 } from 'three'
import {
  BASKET_RADIUS,
  captureObject,
  createGameState,
  FIELD_HALF_SIZE,
  getBurstSize,
  resolveObjectNote,
  getSpawnPosition,
  getWarningScale,
  isOutsideField,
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
import { applySnowMark, getSnowballRadius, getSnowVertexPosition, MAX_SNOW_HEIGHT, MAX_SNOWBALL_RADIUS, rollSnowball, SNOW_BASE_HEIGHT, SNOW_RESOLUTION, SNOW_TRACK_RADIUS_FACTOR } from './catch-game-components/snow'
import { getBasketTilt } from './catch-game-components/basketTiltMath'

describe('catch game simulation', () => {
  it('normalizes diagonal movement and keeps the basket inside the field', () => {
    const state = createGameState()
    stepGame(state, 0.5, { x: 1, z: 1 })
    expect(Math.hypot(state.basket.x, state.basket.z)).toBeCloseTo(4)
    stepGame(state, 10, { x: 1, z: 0 })
    expect(state.basket.x).toBeCloseTo(FIELD_HALF_SIZE - BASKET_RADIUS)
  })

  it('uses the configured shape for each field', () => {
    expect(LEVELS.map((level) => level.fieldShape)).toEqual([
      'square', 'circle', 'square', 'circle', 'square', 'circle', 'square', 'circle',
    ])
    expect(isOutsideField(5, 5, 'square')).toBe(false)
    expect(isOutsideField(5, 5, 'circle')).toBe(true)
    expect(isOutsideField(6.2, 0, 'circle', 0.25)).toBe(false)
    expect(isOutsideField(6.3, 0, 'circle', 0.25)).toBe(true)
  })

  it('keeps the basket and spawned objects inside a circular field', () => {
    const state = createGameState()
    const radius = 1.6
    stepGame(state, 10, { x: 1, z: 1 }, () => 0.99, 1, ['toyBlock'], [
      { note: 440, lane: 5 },
      { note: 440, lane: -5 },
    ], undefined, radius, 'circle')
    const limit = FIELD_HALF_SIZE - radius
    expect(Math.hypot(state.basket.x, state.basket.z)).toBeCloseTo(limit)
    for (const object of state.objects) {
      expect(Math.hypot(object.x, object.z)).toBeLessThanOrEqual(limit + 1e-10)
    }

    const square = createGameState()
    stepGame(square, 10, { x: 1, z: 1 }, () => 0.99, 1, ['toyBlock'], [], undefined, radius)
    expect(square.basket.x).toBeCloseTo(limit)
    expect(square.basket.z).toBeCloseTo(limit)
    expect(Math.hypot(square.basket.x, square.basket.z)).toBeGreaterThan(limit)
  })

  it('leans the basket in the direction of movement and stays upright at rest', () => {
    expect(getBasketTilt(0, 0, 0.05)).toEqual({ x: 0, z: -0 })
    expect(getBasketTilt(0.4, 0, 0.05).z).toBeCloseTo(-0.12)
    expect(getBasketTilt(0, 0.4, 0.05).x).toBeCloseTo(0.12)
    expect(getBasketTilt(-10, 0, 0.05).z).toBe(0.12)
    expect(getBasketTilt(1, 1, 0)).toEqual({ x: 0, z: 0 })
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

  it('advances the melody once for each catch or missed landing', () => {
    const state = createGameState()
    const melody = [
      { note: 523.25, lane: -2 },
      { note: 659.25, lane: 2 },
    ]

    stepGame(state, 4, { x: 0, z: 0 }, () => 0.5, 1, ['toyBlock'], melody)
    expect(state.nextSpawnIndex).toBe(4)
    state.objects[0].grounded = true
    expect(resolveObjectNote(state, state.objects[0], melody)).toBe(523.25)
    state.objects[1].fallingOff = true
    expect(captureObject(state, 1)).toBe(false)
    expect(captureObject(state, 2)).toBe(true)
    expect(resolveObjectNote(state, state.objects[2], melody)).toBe(659.25)
    expect(captureObject(state, 2)).toBe(false)
    expect(captureObject(state, 3)).toBe(true)
    expect(resolveObjectNote(state, state.objects[3], melody)).toBe(523.25)
    expect(captureObject(state, 0)).toBe(true)
    expect(resolveObjectNote(state, state.objects[0], melody)).toBeNull()
    expect(state.nextNoteIndex).toBe(3)
    expect(() => resolveObjectNote(state, state.objects[1], [])).toThrow()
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

  it('loads nine hand-authored levels with distinct environments and baskets', () => {
    expect(LEVELS).toHaveLength(9)
    expect(LEVELS.map((level) => level.basket.style)).toEqual(['tree', 'mug', 'champagne', 'gift', 'sleigh', 'stocking', 'oven', 'snowball', 'plate'])
    expect(LEVELS[0].intro).toBe("Ho no, it's the first december and our christmas tree isn't ready yet! Quick, grabe some ornement !")
    expect(LEVELS[1].name).toBe('hotChocolat')
    expect(LEVELS[1].intro).toBe("Oh no, it's already cold outside and we haven't made coco yeat! Quick, prepare a mug !")
    expect(LEVELS[1].objects).toEqual(['droplet', 'cookie', 'marshmallow'])
    expect(LEVELS[1].liquid?.color).toBe('#6b3e2e')
    expect(new Set(LEVELS.map((level) => level.scenery.background)).size).toBe(9)
    expect(new Set(LEVELS.map((level) => level.music.title)).size).toBeGreaterThanOrEqual(4)
    expect(LEVELS.map((level) => level.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
    expect(LEVELS.every((level) => level.melody.length > 0)).toBe(true)
    expect(LEVELS.every((level) => level.intro.length > 0 && level.objects.length > 0)).toBe(true)
  })

  it('spawns cookies for the plate level', () => {
    const level = LEVELS.find((entry) => entry.basket.style === 'plate')!
    const state = createGameState()
    stepGame(state, level.spawnInterval * 2, { x: 0, z: 0 }, () => 0.5, level.spawnInterval, level.objects, level.melody)
    expect(state.objects.map((object) => object.kind)).toEqual(['cookie', 'cookie'])
  })

  it('spawns and captures roast chicken in the oven level', () => {
    const level = LEVELS.find((entry) => entry.basket.style === 'oven')!
    const index = level.objects.indexOf('pouletRoti')
    expect(index).toBeGreaterThanOrEqual(0)
    const state = createGameState()
    const random = () => (index + 0.5) / level.objects.length
    stepGame(state, level.spawnInterval, { x: 0, z: 0 }, random, level.spawnInterval, level.objects, level.melody)
    expect(state.objects[0].kind).toBe('pouletRoti')
    expect(captureObject(state, state.objects[0].id)).toBe(true)
    expect(state.caughtObjects[0].kind).toBe('pouletRoti')
  })

  it('assigns Christmas melodies to background music and captured objects', () => {
    const titles = LEVELS.map((level) => level.music.title)
    expect(titles).toContain('Vive le vent')
    expect(titles).toContain('Mon beau sapin')
    expect(titles).toContain('Douce nuit')
    expect(LEVELS.every((level) =>
      level.music.bpm > 0 &&
      level.music.notes.every((note) => note.frequency > 0 && note.beats > 0) &&
      level.melody.length === level.music.notes.length &&
      level.melody.every((event, index) => event.note === level.music.notes[index].frequency),
    )).toBe(true)
    expect(LEVELS.find((level) => level.music.title === 'Vive le vent')?.music.notes.slice(0, 3))
      .toEqual([{ frequency: 659.25, beats: 1 }, { frequency: 659.25, beats: 1 }, { frequency: 659.25, beats: 2 }])
  })

  it('grows the snowball for snowball catches and keeps its full radius inside the field', () => {
    const level = LEVELS.find((entry) => entry.basket.style === 'snowball')!
    expect(level.objects).toEqual(['snowball', 'snowball', 'snowball', 'carrot', 'hat', 'scarf', 'snowmanHead', 'snowmanBranch'])
    expect(getSnowballRadius(0)).toBeCloseTo(BASKET_RADIUS)
    expect(getSnowballRadius(1)).toBeGreaterThan(getSnowballRadius(0))
    expect(getSnowballRadius(1000)).toBe(MAX_SNOWBALL_RADIUS)

    const state = createGameState()
    state.basket.x = FIELD_HALF_SIZE - BASKET_RADIUS
    stepGame(state, 0, { x: 0, z: 0 }, Math.random, 1, level.objects, level.melody, undefined, MAX_SNOWBALL_RADIUS)
    expect(state.basket.x).toBeCloseTo(FIELD_HALF_SIZE - MAX_SNOWBALL_RADIUS)
  })

  it('spawns and captures snowman heads and branch arms in the snowball level', () => {
    const level = LEVELS.find((entry) => entry.basket.style === 'snowball')!
    for (const kind of ['snowmanHead', 'snowmanBranch'] as const) {
      const state = createGameState()
      const index = level.objects.indexOf(kind)
      expect(index).toBeGreaterThanOrEqual(0)
      const random = () => (index + 0.5) / level.objects.length
      stepGame(state, level.spawnInterval, { x: 0, z: 0 }, random, level.spawnInterval, level.objects, level.melody)
      expect(state.objects[0].kind).toBe(kind)
      expect(captureObject(state, state.objects[0].id)).toBe(true)
      expect(state.caughtObjects[0].kind).toBe(kind)
      expect(state.score).toBe(1)
    }
  })

  it('rolls the snowball and its accessories in proportion to movement and radius', () => {
    const rotation = new Quaternion()
    rollSnowball(rotation, Math.PI / 2, 0, 1)
    const top = new Vector3(0, 1, 0).applyQuaternion(rotation)
    expect(top.x).toBeCloseTo(1)
    expect(top.y).toBeCloseTo(0)
    rollSnowball(rotation, -Math.PI / 2, 0, 1)
    expect(new Vector3(0, 1, 0).applyQuaternion(rotation).y).toBeCloseTo(1)

    const largerBall = new Quaternion()
    rollSnowball(largerBall, Math.PI / 2, 0, 2)
    expect(new Vector3(0, 1, 0).applyQuaternion(largerBall).y).toBeCloseTo(Math.SQRT1_2)
  })

  it('leaves persistent tracks and accumulates missed snow on the ground', () => {
    const heights = new Float32Array((SNOW_RESOLUTION + 1) ** 2).fill(SNOW_BASE_HEIGHT)
    const center = (SNOW_RESOLUTION / 2) * (SNOW_RESOLUTION + 1) + SNOW_RESOLUTION / 2
    applySnowMark(heights, { x: 0, z: 0, radius: 0.7, kind: 'track' })
    const trackHeight = heights[center]
    expect(trackHeight).toBeLessThan(SNOW_BASE_HEIGHT)
    applySnowMark(heights, { x: 4, z: 4, radius: 0.48, kind: 'deposit' })
    expect(heights[center]).toBe(trackHeight)
    applySnowMark(heights, { x: 0, z: 0, radius: 0.48, kind: 'deposit' })
    expect(heights[center]).toBeGreaterThan(trackHeight)
    const firstDepositHeight = heights[center]
    applySnowMark(heights, { x: 0, z: 0, radius: 0.48, kind: 'deposit' })
    expect(heights[center]).toBeGreaterThan(firstDepositHeight)
    for (let i = 0; i < 10; i++) {
      applySnowMark(heights, { x: 0, z: 0, radius: 0.48, kind: 'deposit' })
    }
    expect(heights[center]).toBeCloseTo(MAX_SNOW_HEIGHT)
  })

  it('supports tracks and accumulation on circular snow fields', () => {
    const corner = getSnowVertexPosition(0, 0, 'circle')
    expect(Math.hypot(corner.x, corner.z)).toBeCloseTo(FIELD_HALF_SIZE)
    const edge = getSnowVertexPosition(SNOW_RESOLUTION, SNOW_RESOLUTION / 2, 'circle')
    expect(edge.x).toBeCloseTo(FIELD_HALF_SIZE)
    const heights = new Float32Array((SNOW_RESOLUTION + 1) ** 2).fill(SNOW_BASE_HEIGHT)
    const center = (SNOW_RESOLUTION / 2) * (SNOW_RESOLUTION + 1) + SNOW_RESOLUTION / 2
    applySnowMark(heights, { x: 0, z: 0, radius: 0.7, kind: 'deposit' }, 'circle')
    expect(heights[center]).toBeGreaterThan(SNOW_BASE_HEIGHT)
  })

  it('deposits three times as much snow and clears a wider, deeper track', () => {
    for (const shape of ['square', 'circle'] as const) {
      const heights = new Float32Array((SNOW_RESOLUTION + 1) ** 2).fill(SNOW_BASE_HEIGHT)
      const center = (SNOW_RESOLUTION / 2) * (SNOW_RESOLUTION + 1) + SNOW_RESOLUTION / 2
      applySnowMark(heights, { x: 0, z: 0, radius: 0.7, kind: 'deposit' }, shape)
      expect(heights[center] - SNOW_BASE_HEIGHT).toBeCloseTo(0.18 * 3)
      applySnowMark(heights, { x: 0, z: 0, radius: BASKET_RADIUS * SNOW_TRACK_RADIUS_FACTOR, kind: 'track' }, shape)
      expect(heights[center]).toBeCloseTo(0)
      const point = getSnowVertexPosition(SNOW_RESOLUTION / 2 + 7, SNOW_RESOLUTION / 2, shape)
      expect(point.x).toBeGreaterThan(BASKET_RADIUS * 0.72)
      expect(heights[center + 7]).toBeLessThan(SNOW_BASE_HEIGHT)
    }
  })

  it('fills the liquid proportionally to caught drops and caps it at full', () => {
    const hotChocolateLevel = LEVELS.find((level) => level.basket.style === 'mug')!
    const champagneLevel = LEVELS.find((level) => level.basket.style === 'champagne')!
    expect(hotChocolateLevel.liquid?.dropFlatness).toBe(0.35)
    expect(hotChocolateLevel.liquid?.color).toBe('#6b3e2e')
    expect(champagneLevel.liquid?.color).toBe('#f5d547')
    expect(champagneLevel.liquid?.opacity).toBeLessThan(hotChocolateLevel.liquid?.opacity ?? 1)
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
