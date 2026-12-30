import type { ReactElement, ReactNode } from 'react'
import { Vector3 } from 'three'
import type { BufferGeometry, ExtrudeGeometry, Shape } from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import type { SVGResult } from 'three/examples/jsm/loaders/SVGLoader.js'
import { describe, expect, it, vi } from 'vitest'
import cookies from '../../../assets/cookies.svg?raw'
import objects from '../../../assets/objets-noel.svg?raw'
import { ExtrudedSvg } from '../../../../packages/three/ExtrudedSvg/src/ExtrudedSvg'

const loader = vi.hoisted(() => ({ svg: undefined as SVGResult | undefined }))
vi.mock('@react-three/fiber', () => ({ useLoader: () => loader.svg }))

type Mesh = ReactElement<{ geometry: ExtrudeGeometry; scale?: number[] }>
type Layer = ReactElement<{ children: [Mesh, Mesh | false] }>

function layers(result: ReturnType<typeof ExtrudedSvg>): Layer[] {
  const children = (result as ReactElement<{ children: (Layer | null)[] }>).props.children
  return children.filter((child): child is Layer => child !== null)
}

function parseSvg(source: string): SVGResult {
  const svg = new SVGLoader().parse(source)
  loader.svg = svg
  return svg
}

const sample = `<svg xmlns="http://www.w3.org/2000/svg"><g id="art">
  <path d="M10 20 H30 V30 H10 Z" fill="red"/>
  <path d="M15 22 H20 V27 H15 Z" fill="green"/>
  <path d="M0 0 H100 V100 Z" fill="none"/>
</g></svg>`
const process = (_shapes: Shape[], index: number) => ({ depth: 0.1 + index * 0.1, bevelEnabled: false })
const props = { svgPath: 'sample.svg', idInSvg: 'art', customProcess: process, size: 2 }

describe('ExtrudedSvg', () => {
  it('centers and caches extruded paths and supports symmetric meshes', () => {
    parseSvg(sample)
    const result = layers(ExtrudedSvg({ ...props, symmetric: true }))
    expect(result).toHaveLength(2)
    const [mesh, mirror] = result[0].props.children
    mesh.props.geometry.computeBoundingBox()
    const bounds = mesh.props.geometry.boundingBox!
    expect(bounds.getSize(new Vector3()).toArray()).toEqual([2, 1, expect.closeTo(0.1)])
    expect(bounds.getCenter(new Vector3()).toArray()).toEqual([0, 0, 0])
    expect(mirror && mirror.props.geometry).toBe(mesh.props.geometry)
    expect(mirror && mirror.props.scale).toEqual([1, 1, -1])
    expect(layers(ExtrudedSvg(props))[0].props.children[0].props.geometry).toBe(mesh.props.geometry)
    expect(layers(ExtrudedSvg({ ...props, size: 1 }))[0].props.children[0].props.geometry).not.toBe(mesh.props.geometry)
  })

  it('reports invalid selections and geometry options', () => {
    parseSvg(sample)
    expect(() => ExtrudedSvg({ ...props, idInSvg: 'missing' })).toThrow('Unable to select a group')
    expect(() => ExtrudedSvg({ ...props, size: 0 })).toThrow('size must be positive')
    expect(() => ExtrudedSvg({ ...props, customProcess: () => ({ depth: -1 }) })).toThrow('Invalid extrusion depth')
  })

  it('extrudes the unfilled star outline only when requested', () => {
    parseSvg(objects)
    const starProps = { ...props, idInSvg: 'etoile', size: 0.54 }
    expect(() => ExtrudedSvg(starProps)).toThrow('no filled elements')
    const star = layers(ExtrudedSvg({ ...starProps, includeUnfilled: true }))
    expect(star).toHaveLength(1)
    const geometry = star[0].props.children[0].props.geometry
    geometry.computeBoundingBox()
    const bounds = geometry.boundingBox!
    const size = bounds.getSize(new Vector3())
    expect(Math.max(size.x, size.y)).toBeCloseTo(0.54)
    expect(size.z).toBeCloseTo(0.1)
    expect(bounds.getCenter(new Vector3()).length()).toBeCloseTo(0)
    expect(() => ExtrudedSvg(starProps)).toThrow('no filled elements')
  })

  it('places strokes on both faces with and without size normalization', () => {
    parseSvg('<svg xmlns="http://www.w3.org/2000/svg"><g id="art"><path d="M0 0 H10 V10 H0 Z" fill="red" stroke="white" stroke-width="1"/></g></svg>')
    for (const size of [undefined, 2]) {
      const result = ExtrudedSvg({ ...props, size, includeStrokes: true, doubleSidedStrokes: true })
      const layer = (result.props.children as ReactElement<{ children: ReactNode[] }>[])[0]
      const strokeGroup = layer.props.children[2] as ReactElement<{ children: ReactElement<{ geometry: BufferGeometry; position?: number[] }>[] }>
      const [front, back] = strokeGroup.props.children
      const geometry = front.props.geometry
      expect(back.props.geometry).toBe(geometry)
      geometry.computeBoundingBox()
      const frontZ = geometry.boundingBox!.min.z
      const backZ = -frontZ + (back.props.position?.[2] ?? 0)
      expect(frontZ).toBeCloseTo(size === undefined ? 0.1 : 0.05, 4)
      expect(backZ).toBeCloseTo(size === undefined ? 0 : -0.05, 4)
    }
  })

  it('builds every cookie and retains its silhouette geometry', () => {
    const svg = parseSvg(cookies)
    const root = svg.xml instanceof Element ? svg.xml : svg.xml.documentElement
    expect(root.children).toHaveLength(15)
    for (let index = 0; index < 15; index++) {
      const cookieProps = {
        svgPath: 'cookies.svg',
        selectGroup: (element: Element) => element.children[index],
        customProcess: (_shapes: Shape[], layer: number, _svg: SVGResult, count: number) => ({
          depth: 0.06 + 0.012 * layer / Math.max(1, count - 1),
          bevelEnabled: false,
          curveSegments: 12,
        }),
        size: 0.48,
      }
      const normal = layers(ExtrudedSvg(cookieProps))
      const silhouette = layers(ExtrudedSvg({
        ...cookieProps,
        selectVisible: (element, group) => element === group.querySelectorAll('path')[index === 10 ? 53 : 0],
      }))
      expect(normal.length).toBeGreaterThan(0)
      expect(silhouette).toHaveLength(1)
      expect(normal.some((layer) => layer.props.children[0].props.geometry === silhouette[0].props.children[0].props.geometry)).toBe(true)
    }
  })
})
