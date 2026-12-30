import { Children, isValidElement } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { Box3, DoubleSide, Group, Mesh, MeshBasicMaterial, OrthographicCamera, Scene, Vector3, WebGLRenderer } from 'three'
import type { BufferGeometry, MeshBasicMaterialParameters } from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import type { SVGResult } from 'three/examples/jsm/loaders/SVGLoader.js'
import { describe, expect, it, vi } from 'vitest'
import artwork from '../../../assets/objets-noel.svg?raw'
import { ExtrudedSvg } from '../../../../packages/three/ExtrudedSvg/src/ExtrudedSvg'
import type { ExtrudedSvgProps } from '../../../../packages/three/ExtrudedSvg/src/ExtrudedSvg'
import { SvgScenery } from './SvgScenery'
import { SVG_SCENERY_GROUPS, SVG_SCENERY_KINDS } from './svgSceneryAtlas'

const loader = vi.hoisted(() => ({ svg: undefined as SVGResult | undefined }))
vi.mock('@react-three/fiber', () => ({ useLoader: () => loader.svg }))

type ElementProps = {
  children?: ReactNode
  geometry?: BufferGeometry
  scale?: number[]
}

function toThree(node: ReactNode, materials: MeshBasicMaterial[]): Group {
  const group = new Group()
  Children.forEach(node, (child) => {
    if (!isValidElement<ElementProps>(child)) return
    if (child.type === 'mesh') {
      const materialElement = child.props.children as ReactElement<MeshBasicMaterialParameters>
      const material = new MeshBasicMaterial(materialElement.props)
      materials.push(material)
      const mesh = new Mesh(child.props.geometry, material)
      if (child.props.scale) mesh.scale.fromArray(child.props.scale)
      group.add(mesh)
    } else {
      group.add(toThree(child.props.children, materials))
    }
  })
  return group
}

describe('extruded SVG scenery', () => {
  it('renders every selected SVG group from both sides with its original colors and strokes', () => {
    loader.svg = new SVGLoader().parse(artwork)
    const renderer = new WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true })
    renderer.setSize(128, 128)
    const camera = new OrthographicCamera(-0.6, 0.6, 0.6, -0.6, 0.1, 10)
    const materials: MeshBasicMaterial[] = []
    try {
      for (const kind of SVG_SCENERY_KINDS) {
        const scenery = SvgScenery({ kind, size: 4 })
        const extruded = scenery.props.children as ReactElement<ExtrudedSvgProps>
        expect(extruded.type).toBe(ExtrudedSvg)
        expect(extruded.props.idInSvg).toBe(SVG_SCENERY_GROUPS[kind])
        expect(extruded.props.scale).toBe(4)
        expect(extruded.props.includeStrokes).toBe(true)
        expect(extruded.props.doubleSidedStrokes).toBe(true)

        const model = ExtrudedSvg(extruded.props)
        const scene = new Scene()
        const object = toThree(model, materials)
        scene.add(object)
        const bounds = new Box3().setFromObject(object)
        const dimensions = bounds.getSize(new Vector3())
        expect(Math.max(dimensions.x, dimensions.y), kind).toBeCloseTo(1)
        expect(dimensions.z, kind).toBeGreaterThan(0)
        expect(object.children.length, kind).toBeGreaterThan(0)

        for (const z of [2, -2]) {
          camera.position.set(0, 0, z)
          camera.lookAt(0, 0, 0)
          renderer.render(scene, camera)
          const pixels = new Uint8Array(128 * 128 * 4)
          const gl = renderer.getContext()
          gl.readPixels(0, 0, 128, 128, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
          const visible = pixels.filter((_value, index) => index % 4 === 3 && pixels[index] > 0).length
          expect(visible, `${kind} at z=${z}`).toBeGreaterThan(20)
        }
      }

      const path = new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0 L1 1" stroke="#fff" stroke-opacity="0.5" opacity="0.8"/></svg>').paths[0]
      const stroke = SvgScenery({ kind: 'svgTree', size: 1 }).props.children.props.customStrokeMaterial!(
        [], 0, loader.svg, path,
      ) as ReactElement<MeshBasicMaterialParameters>
      expect(stroke.props.opacity).toBeCloseTo(0.4)
      expect(stroke.props.side).toBe(DoubleSide)
    } finally {
      materials.forEach((material) => material.dispose())
      renderer.dispose()
    }
  })

  it('keeps the outline-only star and the tree strokes instead of filling them', () => {
    loader.svg = new SVGLoader().parse(artwork)
    for (const kind of ['svgStar', 'svgTree'] as const) {
      const props = SvgScenery({ kind, size: 1 }).props.children.props as ExtrudedSvgProps
      const model = ExtrudedSvg(props)
      const materialList: MeshBasicMaterial[] = []
      const object = toThree(model, materialList)
      const geometries: BufferGeometry[] = []
      object.traverse((child) => {
        if (child instanceof Mesh) geometries.push(child.geometry)
      })
      const flat = geometries.filter((geometry) => {
        geometry.computeBoundingBox()
        return geometry.boundingBox!.getSize(new Vector3()).z === 0
      })
      expect(flat.length, kind).toBeGreaterThanOrEqual(2)
      if (kind === 'svgStar') expect(flat).toHaveLength(geometries.length)
      materialList.forEach((material) => material.dispose())
    }
  })
})
