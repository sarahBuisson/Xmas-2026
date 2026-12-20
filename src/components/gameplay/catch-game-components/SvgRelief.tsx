import { useLoader } from '@react-three/fiber'
import { Box3, ExtrudeGeometry, Vector3 } from 'three'
import type { Color } from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import type { SVGResult } from 'three/examples/jsm/loaders/SVGLoader.js'
import { ObjectMaterial } from './ObjectMaterial'

type DepthCalculator = (element: Element, index: number, count: number) => number

interface ReliefElement {
  element: Element
  geometry: ExtrudeGeometry
  color: Color
  opacity: number
}

interface SvgReliefProps {
  fileName: string
  selectGroup: (svg: Element) => Element | null
  getDepth: DepthCalculator
  size: number
  silhouette?: boolean
  selectSilhouette?: (group: Element) => Element | null
}

const models = new WeakMap<SVGResult, WeakMap<Element, WeakMap<DepthCalculator, Map<number, ReliefElement[]>>>>()

function getModel(
  svg: SVGResult,
  group: Element,
  getDepth: DepthCalculator,
  size: number,
): ReliefElement[] {
  let groups = models.get(svg)
  if (!groups) {
    groups = new WeakMap()
    models.set(svg, groups)
  }
  let calculators = groups.get(group)
  if (!calculators) {
    calculators = new WeakMap()
    groups.set(group, calculators)
  }
  let sizes = calculators.get(getDepth)
  if (!sizes) {
    sizes = new Map()
    calculators.set(getDepth, sizes)
  }
  const cached = sizes.get(size)
  if (cached) return cached

  if (!Number.isFinite(size) || size <= 0) throw new Error('SVG relief size must be positive.')

  const paths = svg.paths.filter((path) => {
    const node: unknown = path.userData?.node
    return node instanceof Element && group.contains(node) && path.userData?.style?.fill !== 'none'
  })
  if (paths.length === 0) throw new Error('The selected SVG group has no filled elements.')

  const bounds = new Box3()
  const elements: ReliefElement[] = []
  for (const [index, path] of paths.entries()) {
    const element = path.userData?.node as Element
    const depth = getDepth(element, index, paths.length)
    if (!Number.isFinite(depth) || depth <= 0) {
      throw new Error(`Invalid SVG relief depth for element ${index}.`)
    }

    const shapes = path.toShapes(false)
    if (shapes.length === 0) continue
    const geometry = new ExtrudeGeometry(shapes, {
      depth,
      bevelEnabled: false,
      curveSegments: 12,
    })
    geometry.computeBoundingBox()
    if (geometry.boundingBox) bounds.union(geometry.boundingBox)
    geometry.translate(0, 0, -depth / 2)

    const style = path.userData?.style
    elements.push({
      element,
      geometry,
      color: path.color,
      opacity: (style?.fillOpacity ?? 1) * (style?.opacity ?? 1),
    })
  }

  const dimensions = bounds.getSize(new Vector3())
  const maxDimension = Math.max(dimensions.x, dimensions.y)
  if (!Number.isFinite(maxDimension) || maxDimension <= 0) {
    throw new Error('The selected SVG group has no visible geometry.')
  }
  const center = bounds.getCenter(new Vector3())
  const scale = size / maxDimension
  for (const { geometry } of elements) {
    geometry.translate(-center.x, -center.y, 0)
    geometry.scale(scale, -scale, 1)
  }

  sizes.set(size, elements)
  return elements
}

export function SvgRelief({
  fileName,
  selectGroup,
  getDepth,
  size,
  silhouette = false,
  selectSilhouette,
}: SvgReliefProps) {
  const svg = useLoader(SVGLoader, fileName)
  // SVGLoader returns an element at runtime, although its TypeScript types declare a document.
  const root = svg.xml instanceof Element ? svg.xml : svg.xml.documentElement
  const group = selectGroup(root)
  if (!group || !root.contains(group)) {
    throw new Error(`Unable to select a group from SVG "${fileName}".`)
  }

  const elements = getModel(svg, group, getDepth, size)
  const silhouetteElement = silhouette && selectSilhouette ? selectSilhouette(group) : null
  if (silhouette && selectSilhouette && !elements.some(({ element }) => element === silhouetteElement)) {
    throw new Error(`Unable to select a silhouette from SVG "${fileName}".`)
  }

  return (
    <group>
      {elements.map(({ element, geometry, color, opacity }, index) => {
        if (silhouetteElement && element !== silhouetteElement) return null
        return (
          <mesh key={index} geometry={geometry} dispose={null}>
            {silhouette
              ? <ObjectMaterial color="#b7793c" silhouette />
              : <meshStandardMaterial color={color} opacity={opacity} transparent={opacity < 1} depthWrite={opacity >= 1} roughness={0.8} />}
          </mesh>
        )
      })}
    </group>
  )
}
