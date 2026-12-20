import { describe, expect, it } from 'vitest'
import { DoubleSide, Mesh, MeshBasicMaterial, OrthographicCamera, Scene, TextureLoader, WebGLRenderer } from 'three'
import artworkUrl from '../../../assets/objets-noel.svg'
import artwork from '../../../assets/objets-noel.svg?raw'
import { getSvgSceneryGeometry, getSvgSceneryTexture } from './svgSceneryResources'
import { getSvgSceneryTile, SVG_SCENERY_GROUPS, SVG_SCENERY_KINDS } from './svgSceneryAtlas'

describe('SVG scenery atlas', () => {
  it('keeps every illustration inside its own tile and maps its geometry to that tile', () => {
    const parsed = new DOMParser().parseFromString(artwork, 'image/svg+xml')
    expect(parsed.querySelector('parsererror')).toBeNull()
    const svg = document.importNode(parsed.documentElement, true)
    document.body.appendChild(svg)
    try {
      for (const kind of SVG_SCENERY_KINDS) {
        const group = svg.querySelector<SVGGElement>(`#${SVG_SCENERY_GROUPS[kind]}`)
        expect(group).not.toBeNull()
        if (!group) throw new Error(`Missing SVG group: ${kind}`)
        const box = group.getBBox()
        const transform = group.transform.baseVal.consolidate()
        if (!transform) throw new Error(`Missing SVG transform: ${kind}`)
        const tile = getSvgSceneryTile(kind)
        expect(box.x + transform.matrix.e).toBeGreaterThanOrEqual(tile.x)
        expect(box.y + transform.matrix.f).toBeGreaterThanOrEqual(tile.y)
        expect(box.x + box.width + transform.matrix.e).toBeLessThanOrEqual(tile.x + tile.size)
        expect(box.y + box.height + transform.matrix.f).toBeLessThanOrEqual(tile.y + tile.size)

        const geometry = getSvgSceneryGeometry(kind)
        const uv = geometry.getAttribute('uv')
        expect(uv.getX(0)).toBeCloseTo(tile.x / 1200)
        expect(uv.getY(0)).toBeCloseTo(1 - tile.y / 1600)
        expect(uv.getX(3)).toBeCloseTo((tile.x + tile.size) / 1200)
        expect(uv.getY(3)).toBeCloseTo(1 - (tile.y + tile.size) / 1600)
        expect(getSvgSceneryGeometry(kind)).toBe(geometry)
      }
    } finally {
      svg.remove()
    }
  })

  it('loads the SVG as an image with a visible illustration on every transparent tile', async () => {
    const image = new Image()
    image.src = artworkUrl
    await image.decode()
    expect(image.naturalWidth).toBe(1200)
    expect(image.naturalHeight).toBe(1600)
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas 2D context is unavailable')
    context.drawImage(image, 0, 0)
    for (const kind of SVG_SCENERY_KINDS) {
      const { x, y, size } = getSvgSceneryTile(kind)
      const pixels = context.getImageData(x, y, size, size).data
      let visiblePixels = 0
      for (let index = 3; index < pixels.length; index += 4) {
        if (pixels[index] > 0) visiblePixels++
      }
      expect(visiblePixels, kind).toBeGreaterThan(100)
      expect(pixels[3], kind).toBe(0)
    }
  })

  it('renders each tile with the correct orientation and colors in WebGL', async () => {
    const source = await new TextureLoader().loadAsync(artworkUrl)
    const texture = getSvgSceneryTexture(source)
    expect(getSvgSceneryTexture(source)).toBe(texture)
    const canvas = document.createElement('canvas')
    canvas.width = 1200
    canvas.height = 1600
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas 2D context is unavailable')
    context.drawImage(source.image, 0, 0)
    const renderer = new WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true })
    renderer.setSize(300, 300)
    const camera = new OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 10)
    camera.position.z = 1
    const scene = new Scene()
    const material = new MeshBasicMaterial({ map: texture, transparent: true, alphaTest: 0.01, side: DoubleSide, toneMapped: false })
    const mesh = new Mesh(getSvgSceneryGeometry('svgStar'), material)
    scene.add(mesh)
    try {
      for (const kind of SVG_SCENERY_KINDS) {
        mesh.geometry = getSvgSceneryGeometry(kind)
        renderer.render(scene, camera)
        const pixels = new Uint8Array(300 * 300 * 4)
        renderer.getContext().readPixels(0, 0, 300, 300, renderer.getContext().RGBA, renderer.getContext().UNSIGNED_BYTE, pixels)
        const tile = getSvgSceneryTile(kind)
        const expected = context.getImageData(tile.x, tile.y, tile.size, tile.size).data
        let checked = 0
        for (let y = 5; y < 300; y += 10) {
          for (let x = 5; x < 300; x += 10) {
            const sourceIndex = (y * 300 + x) * 4
            if (expected[sourceIndex + 3] !== 255) continue
            const actualIndex = ((299 - y) * 300 + x) * 4
            for (let channel = 0; channel < 3; channel++) {
              expect(Math.abs(pixels[actualIndex + channel] - expected[sourceIndex + channel]), kind).toBeLessThan(12)
            }
            checked++
          }
        }
        expect(checked, kind).toBeGreaterThan(3)
      }
    } finally {
      material.dispose()
      renderer.dispose()
      texture.dispose()
      source.dispose()
    }
  })
})
