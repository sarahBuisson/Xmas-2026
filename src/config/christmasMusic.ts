export interface MusicNote {
  frequency: number
  beats: number
}

export interface LevelMusic {
  title: string
  bpm: number
  notes: MusicNote[]
}

// Traditional melodies, arranged for the game's synthesized instrument.
export const CHRISTMAS_MUSIC: Record<string, LevelMusic> = {
  jingleBells: {
    title: 'Vive le vent',
    bpm: 132,
    notes: [
      { frequency: 659.25, beats: 1 }, { frequency: 659.25, beats: 1 }, { frequency: 659.25, beats: 2 },
      { frequency: 659.25, beats: 1 }, { frequency: 659.25, beats: 1 }, { frequency: 659.25, beats: 2 },
      { frequency: 659.25, beats: 1 }, { frequency: 783.99, beats: 1 }, { frequency: 523.25, beats: 1 },
      { frequency: 587.33, beats: 1 }, { frequency: 659.25, beats: 4 },
      { frequency: 698.46, beats: 1 }, { frequency: 698.46, beats: 1 }, { frequency: 698.46, beats: 1 },
      { frequency: 698.46, beats: 1 }, { frequency: 698.46, beats: 1 }, { frequency: 659.25, beats: 1 },
      { frequency: 659.25, beats: 1 }, { frequency: 659.25, beats: 0.5 }, { frequency: 659.25, beats: 0.5 },
      { frequency: 659.25, beats: 1 }, { frequency: 587.33, beats: 1 }, { frequency: 587.33, beats: 1 },
      { frequency: 659.25, beats: 1 }, { frequency: 587.33, beats: 2 }, { frequency: 783.99, beats: 2 },
    ],
  },
  christmasTree: {
    title: 'Mon beau sapin',
    bpm: 108,
    notes: [
      { frequency: 392, beats: 1 }, { frequency: 523.25, beats: 1.5 }, { frequency: 523.25, beats: 0.5 },
      { frequency: 523.25, beats: 1 }, { frequency: 587.33, beats: 1 }, { frequency: 659.25, beats: 2 },
      { frequency: 659.25, beats: 1 }, { frequency: 659.25, beats: 1 }, { frequency: 587.33, beats: 1 },
      { frequency: 659.25, beats: 1 }, { frequency: 523.25, beats: 2 },
      { frequency: 392, beats: 1 }, { frequency: 523.25, beats: 1.5 }, { frequency: 523.25, beats: 0.5 },
      { frequency: 523.25, beats: 1 }, { frequency: 587.33, beats: 1 }, { frequency: 659.25, beats: 2 },
      { frequency: 659.25, beats: 1 }, { frequency: 659.25, beats: 1 }, { frequency: 587.33, beats: 1 },
      { frequency: 659.25, beats: 1 }, { frequency: 523.25, beats: 2 },
    ],
  },
  silentNight: {
    title: 'Douce nuit',
    bpm: 96,
    notes: [
      { frequency: 392, beats: 1.5 }, { frequency: 440, beats: 0.5 }, { frequency: 392, beats: 1 },
      { frequency: 329.63, beats: 3 }, { frequency: 392, beats: 1.5 }, { frequency: 440, beats: 0.5 },
      { frequency: 392, beats: 1 }, { frequency: 329.63, beats: 3 }, { frequency: 587.33, beats: 2 },
      { frequency: 587.33, beats: 1 }, { frequency: 493.88, beats: 3 }, { frequency: 523.25, beats: 2 },
      { frequency: 523.25, beats: 1 }, { frequency: 392, beats: 3 },
    ],
  },
  weWishYou: {
    title: 'We Wish You a Merry Christmas',
    bpm: 132,
    notes: [
      { frequency: 392, beats: 1 }, { frequency: 523.25, beats: 1 }, { frequency: 523.25, beats: 0.5 },
      { frequency: 587.33, beats: 0.5 }, { frequency: 523.25, beats: 0.5 }, { frequency: 493.88, beats: 0.5 },
      { frequency: 440, beats: 1 }, { frequency: 440, beats: 1 }, { frequency: 440, beats: 1 },
      { frequency: 587.33, beats: 1 }, { frequency: 587.33, beats: 0.5 }, { frequency: 659.25, beats: 0.5 },
      { frequency: 587.33, beats: 0.5 }, { frequency: 523.25, beats: 0.5 }, { frequency: 493.88, beats: 1 },
      { frequency: 392, beats: 1 }, { frequency: 392, beats: 1 }, { frequency: 659.25, beats: 1 },
      { frequency: 659.25, beats: 0.5 }, { frequency: 698.46, beats: 0.5 }, { frequency: 659.25, beats: 0.5 },
      { frequency: 587.33, beats: 0.5 }, { frequency: 523.25, beats: 1 }, { frequency: 440, beats: 1 },
      { frequency: 392, beats: 0.5 }, { frequency: 392, beats: 0.5 }, { frequency: 440, beats: 1 },
      { frequency: 587.33, beats: 1 }, { frequency: 493.88, beats: 1 }, { frequency: 523.25, beats: 2 },
    ],
  },
}
