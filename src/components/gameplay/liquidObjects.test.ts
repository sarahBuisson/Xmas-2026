import { describe, expect, it } from 'vitest'
import { captureObject, createGameState } from './catch-game-components/gameSimulation'
import type { GameObject } from './catch-game-components/gameSimulation'
import { countCaughtDroplets, isCaughtDroplet } from './catch-game-components/liquidObjects'
import { getLiquidFillHeight } from './catch-game-components/liquid'

function object(id: number, kind: GameObject['kind']): GameObject {
  return { id, kind, color: '#ffffff', x: 0, y: 0, z: 0, rotation: [0, 0, 0], grounded: false, caught: false, fallingOff: false }
}

describe('liquid basket objects', () => {
  it('only counts caught droplets toward the liquid height', () => {
    const game = createGameState()
    game.objects = [object(1, 'cookie'), object(2, 'marshmallow'), object(3, 'droplet'), object(4, 'droplet')]
    captureObject(game, 1)
    captureObject(game, 2)
    expect(countCaughtDroplets(game.caughtObjects)).toBe(0)
    captureObject(game, 3)
    captureObject(game, 4)
    expect(countCaughtDroplets(game.caughtObjects)).toBe(2)
    expect(getLiquidFillHeight(countCaughtDroplets(game.caughtObjects), 0.35))
      .toBe(getLiquidFillHeight(2, 0.35))
    expect(isCaughtDroplet(game.objects[2])).toBe(true)
    expect(isCaughtDroplet(game.objects[0])).toBe(false)
    expect(isCaughtDroplet(object(5, 'droplet'))).toBe(false)
  })
})
