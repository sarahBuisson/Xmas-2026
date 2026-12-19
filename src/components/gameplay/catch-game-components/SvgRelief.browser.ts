import type { ReactElement } from 'react'
import { Vector3 } from 'three'
import type { ExtrudeGeometry } from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import type { SVGResult } from 'three/examples/jsm/loaders/SVGLoader.js'
import { describe, expect, it, vi } from 'vitest'
import cookies from '../../../assets/cookies.svg?raw'
import { SvgRelief } from './SvgRelief'

const loader = vi.hoisted(() => ({ svg: undefined as SVGResult | undefined }))

vi.mock('@react-three/fiber', () => ({
  useLoader: () => loader.svg,
}))

type Mesh = ReactElement<{
  geometry: ExtrudeGeometry
  children: ReactElement<{ opacity?: number; transparent?: boolean; depthWrite?: boolean; silhouette?: boolean }>
}>

function meshes(result: ReturnType<typeof SvgRelief>): Mesh[] {
  const children = (result as ReactElement<{ children: (Mesh | null)[] }>).props.children
  return children.filter((child): child is Mesh => child !== null)
}

function parseSvg(source: string): SVGResult {
  const svg = new SVGLoader().parse(source)
  loader.svg = svg
  return svg
}

const sample = `
  <svg xmlns="http://www.w3.org/2000/svg">
    <g id="art">
      <path d="M10 20 H30 V30 H10 Z" fill="#ff0000" fill-opacity="0.5" opacity="0.5"/>
      <path d="M15 22 H20 V27 H15 Z" fill="#00ff00"/>
      <path d="M0 0 H100 V100 Z" fill="none"/>
    </g>
  </svg>
`

const selectGroup = (svg: Element) => svg.querySelector('#art')
const getDepth = (_element: Element, index: number) => 0.1 + index * 0.1
const props = { fileName: 'sample.svg', selectGroup, getDepth, size: 2 }

describe('SvgRelief', () => {
  it('creates centered, scaled and layered geometry for filled paths', () => {
    parseSvg(sample)
    const result = meshes(SvgRelief(props))

    expect(result).toHaveLength(2)
    const firstGeometry = result[0].props.geometry
    firstGeometry.computeBoundingBox()
    const bounds = firstGeometry.boundingBox!
    const size = bounds.getSize(new Vector3())
    const center = bounds.getCenter(new Vector3())
    expect(size.x).toBeCloseTo(2)
    expect(size.y).toBeCloseTo(1)
    expect(size.z).toBeCloseTo(0.1)
    expect(center.x).toBeCloseTo(0)
    expect(center.y).toBeCloseTo(0)
    expect(center.z).toBeCloseTo(0)
    expect(result[0].props.children.props).toMatchObject({
      opacity: 0.25,
      transparent: true,
      depthWrite: false,
    })
    expect(result[1].props.children.props).toMatchObject({
      opacity: 1,
      transparent: false,
      depthWrite: true,
    })
    expect(meshes(SvgRelief(props))[0].props.geometry).toBe(firstGeometry)
    expect(meshes(SvgRelief({ ...props, size: 1 }))[0].props.geometry).not.toBe(firstGeometry)
  })

  it('renders only the chosen silhouette and rejects an invalid selection', () => {
    parseSvg(sample)
    const result = meshes(SvgRelief({
      ...props,
      silhouette: true,
      selectSilhouette: (group) => group.querySelectorAll('path')[1],
    }))
    expect(result).toHaveLength(1)
    expect(result[0].props.children.props.silhouette).toBe(true)
    expect(result[0].props.geometry.boundingBox?.getSize(new Vector3()).z).toBeCloseTo(0.2)
    expect(() => SvgRelief({
      ...props,
      silhouette: true,
      selectSilhouette: () => null,
    })).toThrow('Unable to select a silhouette')
  })

  it('reports invalid group, size, depth and empty artwork', () => {
    parseSvg(sample)
    expect(() => SvgRelief({ ...props, selectGroup: () => null })).toThrow('Unable to select a group')
    expect(() => SvgRelief({ ...props, selectGroup: () => document.createElement('g') })).toThrow('Unable to select a group')
    for (const size of [0, -1, NaN, Infinity]) {
      expect(() => SvgRelief({ ...props, size })).toThrow('SVG relief size must be positive')
    }
    for (const depth of [0, -1, NaN, Infinity]) {
      expect(() => SvgRelief({ ...props, getDepth: () => depth })).toThrow('Invalid SVG relief depth')
    }
    expect(() => SvgRelief({
      ...props,
      selectGroup: (svg) => svg.querySelector('path[fill="none"]'),
    })).toThrow('no filled elements')
  })

  it('builds every cookie variant and its selected silhouette from the real SVG', () => {
    const svg = parseSvg(cookies)
    const root = svg.xml instanceof Element ? svg.xml : svg.xml.documentElement
    expect(root.children).toHaveLength(15)

    for (let index = 0; index < 15; index++) {
      const cookieProps = {
        fileName: 'cookies.svg',
        selectGroup: (root: Element) => root.children[index],
        selectSilhouette: (group: Element) => group.querySelectorAll('path')[index === 10 ? 53 : 0],
        getDepth: (_element: Element, layer: number, count: number) => 0.06 + 0.012 * layer / Math.max(1, count - 1),
        size: 0.48,
      }
      const relief = meshes(SvgRelief(cookieProps))
      const silhouette = meshes(SvgRelief({ ...cookieProps, silhouette: true }))
      expect(relief.length).toBeGreaterThan(0)
      expect(silhouette).toHaveLength(1)
      expect(relief.some((mesh) => mesh.props.geometry === silhouette[0].props.geometry)).toBe(true)
    }
  })
})
