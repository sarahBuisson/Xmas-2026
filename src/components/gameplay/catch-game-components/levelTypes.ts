export type BasketStyle = 'gift' | 'sleigh' | 'stocking' | 'glass' | 'champagne' | 'oven' | 'snowball'
export type FallingObjectKind =
  | 'droplet'
  | 'toyBlock'
  | 'teddy'
  | 'spinningTop'
  | 'parcel'
  | 'bell'
  | 'star'
  | 'gumdrop'
  | 'candyCane'
  | 'candy'
  | 'cookie'
  | 'tomato'
  | 'bread'
  | 'snowball'
  | 'carrot'
  | 'hat'
  | 'scarf'

export interface MelodyEvent {
  note: number
  lane?: number
}

export interface SpawnBurst {
  min: number
  max: number
}

export interface LevelDefinition {
  id: number
  fieldShape: import('./gameSimulation').FieldShape
  name: string
  intro: string
  durationSeconds: number
  spawnInterval: number
  basket: {
    style: BasketStyle
    color: string
    trimColor: string
  }
  objects: FallingObjectKind[]
  // Consecutive objects falling from the same spot, as a streak of min to max
  spawnBurst?: SpawnBurst
  // Present on levels where caught objects fill the basket with liquid instead of piling up
  liquid?: {
    dropFlatness: number
  }
  melody: MelodyEvent[]
  scenery: {
    background: string
    ground: string
    grid: string
    gridFade: string
  }
  music: import('../../../config/christmasMusic').LevelMusic & {
    instrument: import('../../../config/instruments').InstrumentName
  }
}
