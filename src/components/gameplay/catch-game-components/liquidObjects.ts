import type { GameObject } from './gameSimulation'

export function isCaughtDroplet(object: Pick<GameObject, 'kind' | 'caught'>): boolean {
  return object.caught && object.kind === 'droplet'
}

export function countCaughtDroplets(objects: readonly GameObject[]): number {
  return objects.filter(isCaughtDroplet).length
}
