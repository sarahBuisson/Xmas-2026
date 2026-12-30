export type BasketStyle = 'gift' | 'sleigh' | 'stocking' | 'glass' | 'champagne' | 'oven' | 'snowball' | 'plate' | 'tree' | 'mug'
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
  | 'pouletRoti'
  | 'snowball'
  | 'snowmanHead'
  | 'snowmanBranch'
  | 'carrot'
  | 'hat'
  | 'scarf'
  | 'marshmallow'

export interface MelodyEvent {
  note: number
  lane?: number
}

export interface SpawnBurst {
  min: number
  max: number
}

export type WallObjectKind = 'silhouette' | 'tree' | 'house' | import('./svgSceneryAtlas').SvgSceneryKind
export type SkyObjectKind = 'star' | 'moon' | import('./svgSceneryAtlas').SvgSceneryKind
export type ObstacleKind = 'champagneGlass'
export type GroundStyle = 'default' | 'tablecloth' | 'snow'

export interface LevelDefinition {
  id: number
  fieldShape: import('./gameSimulation').FieldShape
  isSnowLevel?: boolean
  name: string
  intro: string
  completionMessage: string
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
  // Present on levels where caught droplets fill the basket with liquid.
  liquid?: {
    dropFlatness: number
    color: string
    opacity: number
  }
  melody: MelodyEvent[]
  ambience: import('../../../config/ambience').AmbienceName
  scenery: {
    background: string
    ground: string
    grid: string
    gridFade: string
    floor: GroundStyle
    wall: WallObjectKind[]
    sky: SkyObjectKind[]
    obstacles: ObstacleKind[]
  }
  music: import('../../../config/christmasMusic').LevelMusic & {
    instrument: import('../../../config/instruments').InstrumentName
  }
}
