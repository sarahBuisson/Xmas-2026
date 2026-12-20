export const SVG_SCENERY_KINDS = [
  'svgStar',
  'svgMoon',
  'svgCloud',
  'svgHouse',
  'svgSantaHouse',
  'svgTree',
  'svgChristmasTree',
  'svgCupboard',
  'svgWindow',
  'svgSilhouette',
  'svgTable',
  'svgArmchair',
  'svgFireplace',
] as const

export type SvgSceneryKind = typeof SVG_SCENERY_KINDS[number]

export const SVG_SCENERY_GROUPS: Record<SvgSceneryKind, string> = {
  svgStar: 'etoile',
  svgMoon: 'lune',
  svgCloud: 'nuage',
  svgHouse: 'maison',
  svgSantaHouse: 'maison-pere-noel',
  svgTree: 'sapin',
  svgChristmasTree: 'sapin-noel',
  svgCupboard: 'placard',
  svgWindow: 'fenetre',
  svgSilhouette: 'silhouette',
  svgTable: 'table',
  svgArmchair: 'fauteuil',
  svgFireplace: 'cheminee',
}

export function isSvgSceneryKind(kind: string): kind is SvgSceneryKind {
  return SVG_SCENERY_KINDS.some((svgKind) => svgKind === kind)
}

export function getSvgSceneryTile(kind: SvgSceneryKind) {
  const index = SVG_SCENERY_KINDS.indexOf(kind)
  if (kind === 'svgFireplace') {
    return { x: 1250, y: 1240, size: 300 }
  }
  return { x: 50 + index % 3 * 400, y: 40 + Math.floor(index / 3) * 400, size: 300 }
}
