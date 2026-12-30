import { describe, expect, it } from 'vitest'
import { summarizeCaughtObjects } from './catch-game-components/caughtSummary'
import type { GameObject } from './catch-game-components/gameSimulation'
import type { FallingObjectKind } from './catch-game-components/levelTypes'

function caught(id: number, kind: FallingObjectKind, color = '#ff6584'): GameObject {
  return { id, kind, color, x: 0, y: 0, z: 0, rotation: [0, 0, 0], grounded: false, caught: true, fallingOff: false }
}

describe('summarizeCaughtObjects', () => {
  it('counts each kind and details different colors and cookie designs', () => {
    const summary = summarizeCaughtObjects([
      caught(0, 'teddy'),
      caught(1, 'teddy', '#78dbff'),
      caught(2, 'teddy'),
      caught(3, 'cookie'),
      caught(18, 'cookie'),
      caught(4, 'cookie'),
    ])

    expect(summary).toEqual([
      { kind: 'teddy', label: 'Teddy bear', count: 3, variations: [{ name: 'pink', count: 2 }, { name: 'blue', count: 1 }] },
      { kind: 'cookie', label: 'Cookie', count: 3, variations: [{ name: 'design 4', count: 2 }, { name: 'design 5', count: 1 }] },
    ])
  })

  it('gives no detail when objects of a kind look the same', () => {
    const summary = summarizeCaughtObjects([
      caught(0, 'bell'),
      caught(1, 'bell'),
      caught(2, 'toyBlock'),
      caught(3, 'toyBlock', '#78dbff'),
    ])

    expect(summary.map((line) => line.variations)).toEqual([[], []])
  })

  it('labels snowman heads and branch arms without color variations', () => {
    expect(summarizeCaughtObjects([
      caught(0, 'snowmanHead'),
      caught(1, 'snowmanBranch'),
      caught(2, 'snowmanBranch', '#78dbff'),
    ])).toEqual([
      { kind: 'snowmanHead', label: 'Snowman head', count: 1, variations: [] },
      { kind: 'snowmanBranch', label: 'Branch arm', count: 2, variations: [] },
    ])
  })

  it('summarizes roast chickens without random color variations', () => {
    expect(summarizeCaughtObjects([
      caught(0, 'pouletRoti'),
      caught(1, 'pouletRoti', '#78dbff'),
    ])).toEqual([
      { kind: 'pouletRoti', label: 'Roast chicken', count: 2, variations: [] },
    ])
  })

  it('labels parcels as gifts', () => {
    expect(summarizeCaughtObjects([caught(0, 'parcel')])).toEqual([
      { kind: 'parcel', label: 'Gift', count: 1, variations: [] },
    ])
  })
})
