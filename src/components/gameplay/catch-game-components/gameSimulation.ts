export const FIELD_HALF_SIZE = 6
export const BASKET_RADIUS = 1.1
export const OBJECT_RADIUS = 0.25
export const BASKET_OPENING_RADIUS = BASKET_RADIUS - 0.12
export const BASKET_HEIGHT = 1.1
export const MAX_GROUND_OBJECTS = 30

const BASKET_LIMIT = FIELD_HALF_SIZE - BASKET_RADIUS
const SPEED = 4
const SPAWN_INTERVAL = 1
const COLORS = ['#ffcc4d', '#ff6584', '#78dbff', '#a88bff', '#79e2a2']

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
}

export interface GameState {
  basket: { x: number; z: number }
  objects: GameObject[]
  caughtObjects: GameObject[]
  score: number
  nextId: number
  spawnTimer: number
}

export function createGameState(): GameState {
  return {
    basket: { x: 0, z: 0 },
    objects: [],
    caughtObjects: [],
    score: 0,
    nextId: 0,
    spawnTimer: 0,
  }
}

export function getWarningScale(height: number): number {
  const progress = Math.max(0, Math.min(1, (7 - height) / (7 - OBJECT_RADIUS)))
  return 0.06 + progress * 1.24
}

export function stepGame(
  state: GameState,
  delta: number,
  movement: { x: number; z: number },
  random: () => number = Math.random,
  spawnInterval = SPAWN_INTERVAL,
  objectKinds: import('./levelTypes').FallingObjectKind[] = ['toyBlock', 'teddy', 'spinningTop'],
): { objectsChanged: boolean } {
  const length = Math.hypot(movement.x, movement.z)
  if (length > 0) {
    state.basket.x = clamp(
      state.basket.x + movement.x / length * SPEED * delta,
      -BASKET_LIMIT,
      BASKET_LIMIT,
    )
    state.basket.z = clamp(
      state.basket.z + movement.z / length * SPEED * delta,
      -BASKET_LIMIT,
      BASKET_LIMIT,
    )
  }

  let objectsChanged = false
  state.spawnTimer += delta
  while (state.spawnTimer >= spawnInterval) {
    state.spawnTimer -= spawnInterval
    state.objects.push({
      id: state.nextId++,
      x: (random() * 2 - 1) * (FIELD_HALF_SIZE - 1),
      y: 7,
      z: (random() * 2 - 1) * (FIELD_HALF_SIZE - 1),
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

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}
