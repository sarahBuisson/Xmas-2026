export type BasketStyle = 'gift' | 'sleigh' | 'stocking' | 'glass'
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

export interface MelodyEvent {
  note: number
  lane?: number
}

export interface LevelDefinition {
  id: number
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
  // Present on levels where caught objects fill the basket with liquid instead of piling up
  liquid?: {
    dropsToFill: number
  }
  melody: MelodyEvent[]
  scenery: {
    background: string
    ground: string
    grid: string
    gridFade: string
  }
  music: {
    bpm: number
    notes: number[]
  }
}
