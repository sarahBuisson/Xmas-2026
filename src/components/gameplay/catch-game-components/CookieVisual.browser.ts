import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import cookies from '../../../assets/cookies.svg?raw'
import { CookieVisual } from './CookieVisual'

interface ReliefProps {
  fileName: string
  selectGroup: (svg: Element) => Element | null
  selectSilhouette: (group: Element) => Element | null
  getDepth: (element: Element, index: number, count: number) => number
  size: number
  silhouette: boolean
}

const relief = vi.hoisted(() => ({ props: undefined as ReliefProps | undefined }))

vi.mock('./SvgRelief', () => ({
  SvgRelief: (props: ReliefProps) => {
    relief.props = props
    return null
  },
}))

const xml = new SVGLoader().parse(cookies).xml
const svg = xml instanceof Element ? xml : xml.documentElement

function renderCookie(variant: number, silhouette = false): ReliefProps {
  renderToStaticMarkup(createElement(CookieVisual, { variant, silhouette }))
  if (!relief.props) throw new Error('CookieVisual did not render SvgRelief')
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
      expect(props.selectSilhouette(group)).toBe(group.querySelectorAll('path')[variant === 10 ? 53 : 0])
      expect(props.selectSilhouette(group)).not.toBeNull()
      expect(props.silhouette).toBe(true)
    }
  })

  it('wraps positive and negative variants and forwards visual settings', () => {
    for (const [variant, expectedIndex] of [[15, 0], [16, 1], [-1, 14], [-15, 0], [-16, 14]]) {
      const props = renderCookie(variant)
      expect(props.selectGroup(svg)).toBe(svg.children[expectedIndex])
      expect(props.size).toBe(0.48)
      expect(props.silhouette).toBe(false)
      expect(props.fileName).toContain('cookies.svg')
    }
  })

  it('assigns increasing depth without dividing by zero for a single layer', () => {
    const { getDepth } = renderCookie(0)
    const element = svg.children[0]
    expect(getDepth(element, 0, 1)).toBeCloseTo(0.06)
    expect(getDepth(element, 0, 3)).toBeCloseTo(0.06)
    expect(getDepth(element, 1, 3)).toBeCloseTo(0.066)
    expect(getDepth(element, 2, 3)).toBeCloseTo(0.072)
  })
})
