import { useLoader } from '@react-three/fiber'
import { createElement, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { Texture, TextureLoader } from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { expect, it, vi } from 'vitest'
import artworkUrl from '../../../assets/objets-noel.svg'
import { SvgScenery } from './SvgScenery'
import { getSvgSceneryTexture } from './svgSceneryResources'

vi.mock('./svgSceneryResources', async (importOriginal) => {
  const original = await importOriginal<typeof import('./svgSceneryResources')>()
  return { ...original, getSvgSceneryTexture: vi.fn(original.getSvgSceneryTexture) }
})

function LoadedSvgThenScenery() {
  useLoader(SVGLoader, artworkUrl)
  return createElement(SvgScenery, { kind: 'svgStar', size: 1 })
}

it('loads a texture even when the same file was already loaded as SVG shapes', async () => {
  useLoader.preload(TextureLoader, 'data:,unused')
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    root.render(createElement(Suspense, { fallback: null }, createElement(LoadedSvgThenScenery)))
    await vi.waitFor(() => expect(getSvgSceneryTexture).toHaveBeenCalled(), { timeout: 5000 })
    expect(vi.mocked(getSvgSceneryTexture).mock.calls[0][0]).toBeInstanceOf(Texture)
  } finally {
    root.unmount()
  }
})
