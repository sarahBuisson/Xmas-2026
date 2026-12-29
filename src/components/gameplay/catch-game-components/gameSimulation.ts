export const FIELD_HALF_SIZE = 6
export const GROUND_Y = -2
export const BASKET_RADIUS = 1.1
export const OBJECT_RADIUS = 0.25
export const BASKET_OPENING_RADIUS = BASKET_RADIUS - 0.12
export const BASKET_HEIGHT = 1.1
export const MAX_GROUND_OBJECTS = 30
export const OBJECT_SPAWN_HEIGHT = 12
export type SpawnBurst = import('./levelTypes').SpawnBurst
// A new object falls this fraction of the way from the previous one toward its random target.
export const SPAWN_DISTANCE_FACTOR = 0.5
export type FieldShape = 'square' | 'circle'

export function isOutsideField(x: number, z: number, shape: FieldShape, margin = 0): boolean {
  const limit = FIELD_HALF_SIZE + margin
  return shape === 'circle'
    ? Math.hypot(x, z) > limit
    : Math.abs(x) > limit || Math.abs(z) > limit
}

export const BASKET_SPEED = 8
const SPAWN_INTERVAL = 1
export const OBJECT_COLOR_NAMES: Record<string, string> = {
  '#ffcc4d': 'yellow',
  '#ff6584': 'pink',
  '#78dbff': 'blue',
  '#a88bff': 'purple',
  '#79e2a2': 'green',
}
const COLORS = Object.keys(OBJECT_COLOR_NAMES)

export interface GameObject {
  id: number
  x: number
  y: number
  z: number
  rotation: [number, number, number]
  kind: import('./levelTypes').FallingObjectKind
  color: string
  grounded: boolean
  caught: boolean
  fallingOff: boolean
  notePlayed?: boolean
}

export interface GameState {
  basket: { x: number; z: number }
  objects: GameObject[]
  caughtObjects: GameObject[]
  score: number
  nextId: number
  nextSpawnIndex: number
  nextNoteIndex: number
  spawnTimer: number
  lastSpawn: { x: number; z: number } | null
  burstRemaining: number
}

export function createGameState(): GameState {
  return {
    basket: { x: 0, z: 0 },
    objects: [],
    caughtObjects: [],
    score: 0,
    nextId: 0,
    nextSpawnIndex: 0,
    nextNoteIndex: 0,
    spawnTimer: 0,
    lastSpawn: null,
    burstRemaining: 0,
  }
}

// Number of consecutive objects that share one spawn position, between min and max inclusive.
export function getBurstSize(burst: SpawnBurst, random: () => number): number {
  return burst.min + Math.floor(random() * (burst.max - burst.min + 1))
}

export function getSpawnPosition(
  previous: { x: number; z: number } | null,
  target: { x: number; z: number },
  distanceFactor = SPAWN_DISTANCE_FACTOR,
): { x: number; z: number } {
  if (!previous) return target
  return {
    x: previous.x + (target.x - previous.x) * distanceFactor,
    z: previous.z + (target.z - previous.z) * distanceFactor,
  }
}

export function getWarningScale(height: number): number {
  const progress = Math.max(0, Math.min(1, (OBJECT_SPAWN_HEIGHT - height) / (OBJECT_SPAWN_HEIGHT - OBJECT_RADIUS)))
  return 0.06 + progress * 1.24
}

export function stepGame(
  state: GameState,
  delta: number,
  movement: { x: number; z: number },
  random: () => number = Math.random,
  spawnInterval = SPAWN_INTERVAL,
  objectKinds: import('./levelTypes').FallingObjectKind[] = ['toyBlock', 'teddy', 'spinningTop'],
  melody: import('./levelTypes').MelodyEvent[] = [],
  spawnBurst?: SpawnBurst,
  basketRadius = BASKET_RADIUS,
  fieldShape: FieldShape = 'square',
  obstacles: ReadonlyArray<{ x: number; z: number; radius: number }> = [],
): { objectsChanged: boolean } {
  const startX = state.basket.x
  const startZ = state.basket.z
  const length = Math.hypot(movement.x, movement.z)
  if (length > 0) {
    state.basket.x += movement.x / length * BASKET_SPEED * delta
    state.basket.z += movement.z / length * BASKET_SPEED * delta
  }
  const basketLimit = FIELD_HALF_SIZE - basketRadius
  if (fieldShape === 'circle') {
    const distance = Math.hypot(state.basket.x, state.basket.z)
    if (distance > basketLimit) {
      state.basket.x *= basketLimit / distance
      state.basket.z *= basketLimit / distance
    }
  } else {
    state.basket.x = clamp(state.basket.x, -basketLimit, basketLimit)
    state.basket.z = clamp(state.basket.z, -basketLimit, basketLimit)
  }

  const moveX = state.basket.x - startX
  const moveZ = state.basket.z - startZ
  const moveLengthSquared = moveX * moveX + moveZ * moveZ
  let allowedFraction = 1
  if (moveLengthSquared > 0) {
    for (const obstacle of obstacles) {
      const offsetX = startX - obstacle.x
      const offsetZ = startZ - obstacle.z
      const approach = offsetX * moveX + offsetZ * moveZ
      if (approach >= 0) continue
      const radius = basketRadius + obstacle.radius
      const discriminant = approach * approach - moveLengthSquared *
        (offsetX * offsetX + offsetZ * offsetZ - radius * radius)
      if (discriminant < 0) continue
      const fraction = (-approach - Math.sqrt(discriminant)) / moveLengthSquared
      if (fraction < allowedFraction) allowedFraction = Math.max(0, fraction)
    }
  }
  state.basket.x = startX + moveX * allowedFraction
  state.basket.z = startZ + moveZ * allowedFraction

  let objectsChanged = false
  state.spawnTimer += delta
  while (state.spawnTimer >= spawnInterval) {
    state.spawnTimer -= spawnInterval
    const melodyEvent = melody.length > 0
      ? melody[state.nextSpawnIndex++ % melody.length]
      : { note: 440 }
    let spawnPosition: { x: number; z: number }
    if (state.burstRemaining > 0 && state.lastSpawn) {
      spawnPosition = state.lastSpawn
      state.burstRemaining--
    } else {
      const targetX = melodyEvent.lane ?? (random() * 2 - 1) * (FIELD_HALF_SIZE - 1)
      const x = fieldShape === 'circle' ? clamp(targetX, -basketLimit, basketLimit) : targetX
      const zLimit = fieldShape === 'circle'
        ? Math.sqrt(Math.max(0, basketLimit ** 2 - x ** 2))
        : FIELD_HALF_SIZE - 1
      spawnPosition = getSpawnPosition(state.lastSpawn, {
        x,
        z: (random() * 2 - 1) * zLimit,
      })
      state.burstRemaining = spawnBurst ? getBurstSize(spawnBurst, random) - 1 : 0
    }
    state.lastSpawn = spawnPosition
    state.objects.push({
      id: state.nextId++,
      x: spawnPosition.x,
      y: OBJECT_SPAWN_HEIGHT,
      z: spawnPosition.z,
      rotation: [random() * Math.PI * 2, random() * Math.PI * 2, random() * Math.PI * 2],
      kind: objectKinds[Math.floor(random() * objectKinds.length)],
      color: COLORS[Math.floor(random() * COLORS.length)],
      grounded: false,
      caught: false,
      fallingOff: false,
    })
    objectsChanged = true
  }

  return { objectsChanged }
}

export function captureObject(state: GameState, id: number): boolean {
  const object = state.objects.find((entry) => entry.id === id)
  if (!object || object.caught || object.fallingOff) return false

  object.caught = true
  state.caughtObjects.push(object)
  state.score++
  return true
}

export function resolveObjectNote(state: GameState, object: GameObject, melody: import('./levelTypes').MelodyEvent[]): number | null {
  if (object.notePlayed) return null
  if (melody.length === 0) throw new Error('A non-empty melody is required to play a note.')

  object.notePlayed = true
  return melody[state.nextNoteIndex++ % melody.length].note
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}
