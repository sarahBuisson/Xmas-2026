import { useLoader } from '@react-three/fiber'
import type { ThreeElements } from '@react-three/fiber'
import type { ReactNode } from 'react'
import { Box3, Color, ExtrudeGeometry, Vector3 } from 'three'
import type { BufferGeometry } from 'three'
import type { ExtrudeGeometryOptions, Shape } from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import type { SVGResult } from 'three/examples/jsm/loaders/SVGLoader.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type ProcessGeometry = (
  shapes: Shape[],
  index: number,
  svg: SVGResult,
  count: number,
) => ExtrudeGeometryOptions

type ProcessMaterial = (
  shapes: Shape[],
  index: number,
  svg: SVGResult,
  path: SVGResult['paths'][number],
) => ReactNode

export interface ExtrudedSvgProps extends Omit<ThreeElements['group'], 'children' | 'rotation'> {
  svgPath: string
  idInSvg?: string
  selectGroup?: (svg: Element) => Element | null
  customProcess?: ProcessGeometry
  customProcessMaterial?: ProcessMaterial
  size?: number
  symmetric?: boolean
  rotation?: [number, number, number]
  selectVisible?: (element: Element, group: Element) => boolean
  includeUnfilled?: boolean
  includeStrokes?: boolean
  doubleSidedStrokes?: boolean
  customStrokeMaterial?: ProcessMaterial
}

interface SvgLayer {
  element: Element
  path: SVGResult['paths'][number]
  shapes: Shape[]
  geometry: ExtrudeGeometry | null
  strokeGeometry: BufferGeometry | null
  strokeBackOffset: number
  index: number
}

const defaultProcess: ProcessGeometry = () => ({ depth: 2, bevelEnabled: true, steps: 1 })
const defaultMaterial: ProcessMaterial = (_shapes, _index, _svg, path) => (
  <meshPhongMaterial color={path.color.clone().add(new Color(2, 0, 0))} />
)
const defaultStrokeMaterial: ProcessMaterial = (_shapes, _index, _svg, path) => (
  <meshPhongMaterial color={path.userData?.style?.stroke} />
)

const models = new WeakMap<SVGResult, WeakMap<Element, WeakMap<ProcessGeometry, Map<string, SvgLayer[]>>>>()

function getLayers(svg: SVGResult, group: Element, process: ProcessGeometry, size: number | undefined, includeUnfilled: boolean, includeStrokes: boolean): SvgLayer[] {
  let groups = models.get(svg)
  if (!groups) {
    groups = new WeakMap()
    models.set(svg, groups)
  }
  let processors = groups.get(group)
  if (!processors) {
    processors = new WeakMap()
    groups.set(group, processors)
  }
  let sizes = processors.get(process)
  if (!sizes) {
    sizes = new Map()
    processors.set(process, sizes)
  }
  const cacheKey = `${size}:${includeUnfilled}:${includeStrokes}`
  const cached = sizes.get(cacheKey)
  if (cached) return cached

  if (size !== undefined && (!Number.isFinite(size) || size <= 0)) {
    throw new Error('Extruded SVG size must be positive.')
  }

  const paths = svg.paths.filter((path) => {
    const node: unknown = path.userData?.node
    return node instanceof Element && group.contains(node) &&
      (includeUnfilled || path.userData?.style?.fill !== 'none' ||
        (includeStrokes && path.userData?.style?.stroke && path.userData.style.stroke !== 'none'))
  })
  if (paths.length === 0) throw new Error('The selected SVG group has no filled elements.')

  const bounds = new Box3()
  const layers: SvgLayer[] = []
  for (const [index, path] of paths.entries()) {
    const hasFill = includeUnfilled || path.userData?.style?.fill !== 'none'
    const shapes = hasFill ? path.toShapes(size === undefined) : []
    const style = path.userData?.style
    const hasStroke = includeStrokes && style?.stroke && style.stroke !== 'none' && style.strokeWidth > 0
    if (shapes.length === 0 && !hasStroke) continue
    const options = process(shapes, index, svg, paths.length)
    if (options.depth !== undefined && (!Number.isFinite(options.depth) || options.depth <= 0)) {
      throw new Error(`Invalid extrusion depth for SVG element ${index}.`)
    }
    const geometry = shapes.length > 0 ? new ExtrudeGeometry(shapes, options) : null
    let strokeGeometry: BufferGeometry | null = null
    if (hasStroke) {
      const strokeParts = path.subPaths
        .map((subPath) => SVGLoader.pointsToStroke(subPath.getPoints(24), style))
        .filter((part): part is BufferGeometry => part !== null)
      if (strokeParts.length > 0) {
        strokeGeometry = mergeGeometries(strokeParts)
        strokeParts.forEach((part) => part.dispose())
        if (!strokeGeometry) throw new Error(`Unable to merge SVG strokes for element ${index}.`)
      }
    }
    if (!geometry && !strokeGeometry) continue
    if (size !== undefined) {
      for (const part of [geometry, strokeGeometry]) {
        if (!part) continue
        part.computeBoundingBox()
        if (part.boundingBox) bounds.union(part.boundingBox)
      }
      geometry?.translate(0, 0, -(options.depth ?? 1) / 2)
    }
    const depth = options.depth ?? 1
    strokeGeometry?.translate(0, 0, (size === undefined ? depth : depth / 2) + 0.00001)
    layers.push({
      element: path.userData!.node as Element, path, shapes, geometry, strokeGeometry,
      strokeBackOffset: size === undefined ? depth : 0, index,
    })
  }

  if (size !== undefined) {
    const dimensions = bounds.getSize(new Vector3())
    const maxDimension = Math.max(dimensions.x, dimensions.y)
    if (!Number.isFinite(maxDimension) || maxDimension <= 0) {
      throw new Error('The selected SVG group has no visible geometry.')
    }
    const center = bounds.getCenter(new Vector3())
    const scale = size / maxDimension
    for (const { geometry, strokeGeometry } of layers) {
      for (const part of [geometry, strokeGeometry]) {
        if (!part) continue
        part.translate(-center.x, -center.y, 0)
        part.scale(scale, -scale, 1)
      }
    }
  }

  sizes.set(cacheKey, layers)
  return layers
}

export function ExtrudedSvg({
  svgPath,
  idInSvg,
  selectGroup,
  customProcess = defaultProcess,
  customProcessMaterial = defaultMaterial,
  size,
  symmetric = false,
  rotation = [0, Math.PI / 2, 0],
  selectVisible,
  includeUnfilled = false,
  includeStrokes = false,
  doubleSidedStrokes = false,
  customStrokeMaterial = defaultStrokeMaterial,
  ...groupProps
}: ExtrudedSvgProps) {
  const svg = useLoader(SVGLoader, svgPath)
  const root = svg.xml instanceof Element ? svg.xml : svg.xml.documentElement
  const group = selectGroup ? selectGroup(root) : idInSvg
    ? Array.from(root.querySelectorAll('[id]')).find((element) => element.id === idInSvg) ?? null
    : root
  if (!group || !root.contains(group)) {
    throw new Error(`Unable to select a group from SVG "${svgPath}".`)
  }

  const layers = getLayers(svg, group, customProcess, size, includeUnfilled, includeStrokes)
  return (
    <group {...groupProps}>
      {layers.map(({ element, path, shapes, geometry, strokeGeometry, strokeBackOffset, index }) => {
        if (selectVisible && !selectVisible(element, group)) return null
        return (
          <group key={index}>
            {geometry && <mesh geometry={geometry} rotation={rotation} dispose={null}>
              {customProcessMaterial(shapes, index, svg, path)}
            </mesh>}
            {symmetric && geometry && (
              <mesh geometry={geometry} rotation={rotation} scale={[1, 1, -1]} dispose={null}>
                {customProcessMaterial(shapes, index, svg, path)}
              </mesh>
            )}
            {strokeGeometry && (
              <group rotation={rotation}>
                <mesh geometry={strokeGeometry} dispose={null}>{customStrokeMaterial(shapes, index, svg, path)}</mesh>
                {(symmetric || doubleSidedStrokes) && (
                  <mesh geometry={strokeGeometry} scale={[1, 1, -1]} position={[0, 0, symmetric ? 0 : strokeBackOffset]} dispose={null}>
                    {customStrokeMaterial(shapes, index, svg, path)}
                  </mesh>
                )}
              </group>
            )}
          </group>
        )
      })}
    </group>
  )
}

export default ExtrudedSvg
