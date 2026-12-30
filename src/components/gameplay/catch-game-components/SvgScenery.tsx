import { Suspense } from 'react'
import { Color, DoubleSide } from 'three'
import type { Shape } from 'three'
import type { SVGResult } from 'three/examples/jsm/loaders/SVGLoader.js'
import scenerySvg from '../../../assets/objets-noel.svg'
import { ExtrudedSvg } from '../../../../packages/three/ExtrudedSvg/src/ExtrudedSvg'
import { SVG_SCENERY_GROUPS } from './svgSceneryAtlas'
import type { SvgSceneryKind } from './svgSceneryAtlas'

function extrudeScenery(_shapes: Shape[], index: number, _svg: SVGResult, count: number) {
  return { depth: 0.04 + 0.04 * index / Math.max(1, count - 1), bevelEnabled: false, curveSegments: 24 }
}

function sceneryMaterial(_shapes: Shape[], _index: number, _svg: SVGResult, path: SVGResult['paths'][number]) {
  const style = path.userData?.style
  const opacity = (style?.opacity ?? 1) * (style?.fillOpacity ?? 1)
  return <meshBasicMaterial color={path.color} opacity={opacity} transparent={opacity < 1} side={DoubleSide} toneMapped={false} />
}

function sceneryStrokeMaterial(_shapes: Shape[], _index: number, _svg: SVGResult, path: SVGResult['paths'][number]) {
  const style = path.userData?.style
  const opacity = (style?.opacity ?? 1) * (style?.strokeOpacity ?? 1)
  return <meshBasicMaterial color={new Color(style.stroke)} opacity={opacity} transparent={opacity < 1} side={DoubleSide} toneMapped={false} />
}

export function SvgScenery({ kind, size }: { kind: SvgSceneryKind; size: number }) {
  return (
    <Suspense fallback={null}>
      <ExtrudedSvg
        svgPath={scenerySvg}
        idInSvg={SVG_SCENERY_GROUPS[kind]}
        size={1}
        scale={size}
        rotation={[0, 0, 0]}
        includeStrokes
        doubleSidedStrokes
        customProcess={extrudeScenery}
        customProcessMaterial={sceneryMaterial}
        customStrokeMaterial={sceneryStrokeMaterial}
      />
    </Suspense>
  )
}
