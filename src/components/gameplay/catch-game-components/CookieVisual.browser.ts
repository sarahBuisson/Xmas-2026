import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import cookies from '../../../assets/cookies.svg?raw'
import { CookieVisual } from './CookieVisual'

interface ReliefProps {
  svgPath: string
  selectGroup: (svg: Element) => Element | null
  selectVisible: (element: Element, group: Element) => boolean
  customProcess: (shapes: unknown, index: number, svg: unknown, count: number) => { depth: number }
  size: number
  rotation: number[]
}

const relief = vi.hoisted(() => ({ props: undefined as ReliefProps | undefined }))

vi.mock('../../../../packages/three/ExtrudedSvg/src/ExtrudedSvg', () => ({
  ExtrudedSvg: (props: ReliefProps) => {
    relief.props = props
    return null
  },
}))

const xml = new SVGLoader().parse(cookies).xml
const svg = xml instanceof Element ? xml : xml.documentElement

function renderCookie(variant: number, silhouette = false): ReliefProps {
  renderToStaticMarkup(createElement(CookieVisual, { variant, silhouette }))
  if (!relief.props) throw new Error('CookieVisual did not render ExtrudedSvg')
  return relief.props
}

beforeEach(() => {
  relief.props = undefined
})

describe('CookieVisual', () => {
  it('selects each cookie group and the correct outline', () => {
    for (let variant = 0; variant < 15; variant++) {
      const props = renderCookie(variant, true)
      const group = svg.children[variant]
      expect(props.selectGroup(svg)).toBe(group)
      const paths = group.querySelectorAll('path')
      const outline = paths[variant === 10 ? 53 : 0]
      expect(outline).toBeDefined()
      expect(props.selectVisible(outline, group)).toBe(true)
      expect(Array.from(paths).filter((path) => props.selectVisible(path, group))).toEqual([outline])
    }
  })

  it('wraps positive and negative variants and forwards visual settings', () => {
    for (const [variant, expectedIndex] of [[15, 0], [16, 1], [-1, 14], [-15, 0], [-16, 14]]) {
      const props = renderCookie(variant)
      expect(props.selectGroup(svg)).toBe(svg.children[expectedIndex])
      expect(props.size).toBe(0.48)
      expect(props.selectVisible(svg.children[expectedIndex].querySelector('path')!, svg.children[expectedIndex])).toBe(true)
      expect(props.svgPath).toContain('cookies.svg')
      expect(props.rotation).toEqual([0, 0, 0])
    }
  })

  it('assigns increasing depth without dividing by zero for a single layer', () => {
    const { customProcess } = renderCookie(0)
    expect(customProcess([], 0, null, 1).depth).toBeCloseTo(0.06)
    expect(customProcess([], 0, null, 3).depth).toBeCloseTo(0.06)
    expect(customProcess([], 1, null, 3).depth).toBeCloseTo(0.066)
    expect(customProcess([], 2, null, 3).depth).toBeCloseTo(0.072)
  })
})
