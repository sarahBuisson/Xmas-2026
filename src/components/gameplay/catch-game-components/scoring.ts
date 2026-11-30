export const COMBO_WINDOW_SECONDS = 3
export const BASE_CATCH_SCORE = 100

export interface CatchScore {
  combo: number
  multiplier: number
  points: number
}

export function calculateCatchScore(previousCombo: number, secondsSincePreviousCatch: number): CatchScore {
  const combo = previousCombo > 0 && secondsSincePreviousCatch <= COMBO_WINDOW_SECONDS
    ? previousCombo + 1
    : 1
  const multiplier = Math.floor(combo / 5) + 1

  return {
    combo,
    multiplier,
    points: BASE_CATCH_SCORE * multiplier,
  }
}
