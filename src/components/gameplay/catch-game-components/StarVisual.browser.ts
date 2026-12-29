import { createElement, isValidElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { ObjectVisual } from './ObjectVisual'
import { StarVisual } from './StarVisual'
import { ObjectMaterial } from './ObjectMaterial'

interface StarProps {
  svgPath: string
  idInSvg: string
  includeUnfilled: boolean
  size: number
  customProcess: () => { depth: number }
  customProcessMaterial: () => React.ReactNode
}

const captured = vi.hoisted(() => ({ props: undefined as StarProps | undefined }))
vi.mock('../../../../packages/three/ExtrudedSvg/src/ExtrudedSvg', () => ({
  ExtrudedSvg: (props: StarProps) => {
    captured.props = props
    return null
  },
}))

describe('StarVisual', () => {
  it('uses the SVG star and preserves the object color and silhouette', () => {
    for (const silhouette of [false, true]) {
      const object = ObjectVisual({ kind: 'star', color: '#f4d36c', silhouette })
      expect(isValidElement(object) && object.type).toBe(StarVisual)
      renderToStaticMarkup(createElement(StarVisual, { color: '#f4d36c', silhouette }))
      const props = captured.props!
      expect(props.svgPath).toContain('objets-noel.svg')
      expect(props.idInSvg).toBe('etoile')
      expect(props.includeUnfilled).toBe(true)
      expect(props.size).toBe(0.54)
      expect(props.customProcess().depth).toBe(0.1)
      expect(props.customProcessMaterial()).toEqual(createElement(ObjectMaterial, { color: '#f4d36c', silhouette }))
    }
  })
})
