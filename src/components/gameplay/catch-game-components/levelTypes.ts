export type BasketStyle = 'gift' | 'sleigh' | 'stocking'
export type FallingObjectKind =
  | 'toyBlock'
  | 'teddy'
  | 'spinningTop'
  | 'parcel'
  | 'bell'
  | 'star'
  | 'gumdrop'
  | 'candyCane'
  | 'candy'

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
