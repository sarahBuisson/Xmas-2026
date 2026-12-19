import { useCallback } from 'react'
import cookiesSvg from '../../../assets/cookies.svg'
import { SvgRelief } from './SvgRelief'

const COOKIE_GROUP_COUNT = 15
const COOKIE_THICKNESS = 0.06
const COOKIE_RELIEF = 0.012

function getCookieDepth(_element: Element, index: number, count: number): number {
  return COOKIE_THICKNESS + COOKIE_RELIEF * index / Math.max(1, count - 1)
}

export function CookieVisual({ variant, silhouette }: { variant: number; silhouette: boolean }) {
  const groupIndex = ((variant % COOKIE_GROUP_COUNT) + COOKIE_GROUP_COUNT) % COOKIE_GROUP_COUNT
  const selectGroup = useCallback((svg: Element) => svg.children[groupIndex] ?? null, [groupIndex])
  const selectSilhouette = useCallback((group: Element) => {
    // This group starts with decorations; its outline comes later in the artwork.
    const outlineIndex = groupIndex === 10 ? 53 : 0
    return group.querySelectorAll('path')[outlineIndex] ?? null
  }, [groupIndex])

  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <SvgRelief
        fileName={cookiesSvg}
        selectGroup={selectGroup}
        getDepth={getCookieDepth}
        size={0.48}
        silhouette={silhouette}
        selectSilhouette={selectSilhouette}
      />
    </group>
  )
}
