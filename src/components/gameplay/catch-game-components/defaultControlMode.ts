import type { GameControlMode } from './GameScene'

export function getDefaultControlMode(hasCoarsePointer: boolean): GameControlMode {
  return hasCoarsePointer ? 'mobile' : 'mouse'
}
