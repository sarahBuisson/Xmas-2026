export interface InstrumentPartial {
  type: OscillatorType
  ratio: number
  gain: number
}

export interface Instrument {
  attack: number
  decay: number
  volume: number
  partials: readonly InstrumentPartial[]
}

export const INSTRUMENTS = {
  flute: {
    attack: 0.06, decay: 0.4, volume: 0.1,
    partials: [{ type: 'sine', ratio: 1, gain: 1 }, { type: 'sine', ratio: 2, gain: 0.08 }],
  },
  bell: {
    attack: 0.005, decay: 0.9, volume: 0.08,
    partials: [{ type: 'sine', ratio: 1, gain: 1 }, { type: 'sine', ratio: 2.76, gain: 0.3 }, { type: 'sine', ratio: 5.4, gain: 0.12 }],
  },
  carillon: {
    attack: 0.004, decay: 1.4, volume: 0.07,
    partials: [
      { type: 'sine', ratio: 0.5, gain: 0.25 },
      { type: 'sine', ratio: 1, gain: 1 },
      { type: 'sine', ratio: 2, gain: 0.35 },
      { type: 'sine', ratio: 2.4, gain: 0.18 },
      { type: 'sine', ratio: 3, gain: 0.12 },
    ],
  },
  musicBox: {
    attack: 0.005, decay: 0.55, volume: 0.09,
    partials: [{ type: 'sine', ratio: 1, gain: 1 }, { type: 'sine', ratio: 3, gain: 0.2 }, { type: 'sine', ratio: 4.2, gain: 0.1 }],
  },
  trumpet: {
    attack: 0.035, decay: 0.32, volume: 0.07,
    partials: [{ type: 'sawtooth', ratio: 1, gain: 1 }, { type: 'sine', ratio: 2, gain: 0.15 }],
  },
  clarinet: {
    attack: 0.045, decay: 0.4, volume: 0.07,
    partials: [{ type: 'square', ratio: 1, gain: 1 }, { type: 'sine', ratio: 3, gain: 0.12 }],
  },
  guitar: {
    attack: 0.008, decay: 0.42, volume: 0.08,
    partials: [{ type: 'triangle', ratio: 1, gain: 1 }, { type: 'sine', ratio: 2, gain: 0.2 }],
  },
  violin: {
    attack: 0.09, decay: 0.65, volume: 0.055,
    partials: [
      { type: 'sawtooth', ratio: 1, gain: 1 },
      { type: 'sine', ratio: 2, gain: 0.3 },
      { type: 'sine', ratio: 3, gain: 0.15 },
    ],
  },
  celesta: {
    attack: 0.012, decay: 0.65, volume: 0.09,
    partials: [{ type: 'sine', ratio: 1, gain: 1 }, { type: 'sine', ratio: 2, gain: 0.3 }, { type: 'sine', ratio: 4, gain: 0.1 }],
  },
} as const satisfies Record<string, Instrument>

export type InstrumentName = keyof typeof INSTRUMENTS

export function isInstrumentName(value: unknown): value is InstrumentName {
  return typeof value === 'string' && Object.hasOwn(INSTRUMENTS, value)
}
