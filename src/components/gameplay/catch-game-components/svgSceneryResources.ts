import { PlaneGeometry, SRGBColorSpace } from 'three'
import type { Texture } from 'three'
import { getSvgSceneryTile } from './svgSceneryAtlas'
import type { SvgSceneryKind } from './svgSceneryAtlas'

const ATLAS_WIDTH = 1600
const ATLAS_HEIGHT = 1600
const geometries = new Map<SvgSceneryKind, PlaneGeometry>()
const textures = new WeakMap<Texture, Texture>()

export function getSvgSceneryGeometry(kind: SvgSceneryKind) {
  const cached = geometries.get(kind)
  if (cached) return cached

  const { x, y, size } = getSvgSceneryTile(kind)
  const geometry = new PlaneGeometry(1, 1)
  const uv = geometry.getAttribute('uv')
  for (let index = 0; index < uv.count; index++) {
    uv.setXY(index, (x + uv.getX(index) * size) / ATLAS_WIDTH, 1 - (y + (1 - uv.getY(index)) * size) / ATLAS_HEIGHT)
  }
  geometries.set(kind, geometry)
  return geometry
}

export function getSvgSceneryTexture(source: Texture) {
  const cached = textures.get(source)
  if (cached) return cached
console.log(source)
  const texture =  source.clone()
  texture.colorSpace = SRGBColorSpace
  texture.needsUpdate = true
  textures.set(source, texture)
  return texture
}
