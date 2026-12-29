import { useCallback } from 'react'
import objectsSvg from '../../../assets/objets-noel.svg'
import { ExtrudedSvg } from '../../../../packages/three/ExtrudedSvg/src/ExtrudedSvg'
import { ObjectMaterial } from './ObjectMaterial'

function extrudeStar() {
  return { depth: 0.1, bevelEnabled: false, curveSegments: 12 }
}

export function StarVisual({ color, silhouette }: { color: string; silhouette: boolean }) {
  const renderMaterial = useCallback(
    () => <ObjectMaterial color={color} silhouette={silhouette} />,
    [color, silhouette],
  )

  return (
    <ExtrudedSvg
      svgPath={objectsSvg}
      idInSvg="etoile"
      includeUnfilled
      size={0.54}
      rotation={[0, 0, 0]}
      customProcess={extrudeStar}
      customProcessMaterial={renderMaterial}
    />
  )
}
