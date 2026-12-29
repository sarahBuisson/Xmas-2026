import { useCallback } from 'react'
import cookiesSvg from '../../../assets/cookies.svg'
import { ExtrudedSvg } from '../../../../packages/three/ExtrudedSvg/src/ExtrudedSvg'
import { ObjectMaterial } from './ObjectMaterial'
import { COOKIE_GROUP_COUNT } from './cookieVariants'
import type { SVGResult } from 'three/examples/jsm/loaders/SVGLoader.js'
import { DoubleSide } from 'three';

const COOKIE_THICKNESS = 0.06
const COOKIE_RELIEF = 0.012

function extrudeCookie(_shapes: unknown, index: number, _svg: unknown, count: number) {
  return {
    depth: COOKIE_THICKNESS + COOKIE_RELIEF * index / Math.max(1, count - 1),
    bevelEnabled: false,
    curveSegments: 12,
  }
}

export function CookieVisual({ variant, silhouette }: { variant: number; silhouette: boolean }) {
  const groupIndex = ((variant % COOKIE_GROUP_COUNT) + COOKIE_GROUP_COUNT) % COOKIE_GROUP_COUNT
  const selectGroup = useCallback((svg: Element) => svg.children[groupIndex] ?? null, [groupIndex])
  const selectVisible = useCallback((element: Element, group: Element) => {
    if (!silhouette) return true
    // This group starts with decorations; its outline comes later in the artwork.
    const outlineIndex = groupIndex === 10 ? 53 : 0
    return element === group.querySelectorAll('path')[outlineIndex]
  }, [groupIndex, silhouette])

  const renderMaterial = useCallback((_shapes: unknown, _index: number, _svg: unknown, path: SVGResult['paths'][number]) => {
    if (silhouette) return <ObjectMaterial color="#b7793c" silhouette />
    const style = path.userData?.style
    const opacity = (style?.fillOpacity ?? 1) * (style?.opacity ?? 1)
    return <meshStandardMaterial color={path.color} opacity={opacity} side={DoubleSide} />
  }, [silhouette])

  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <ExtrudedSvg
        svgPath={cookiesSvg}
        selectGroup={selectGroup}
        customProcess={extrudeCookie}
        customProcessMaterial={renderMaterial}
        size={0.48}
        rotation={[0, 0, 0]}
        selectVisible={selectVisible}
      />
    </group>
  )
}
