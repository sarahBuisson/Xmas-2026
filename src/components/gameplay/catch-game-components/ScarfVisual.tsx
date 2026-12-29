import { useMemo } from 'react'
import { DoubleSide } from 'three'
import { ObjectMaterial } from './ObjectMaterial'
import { createScarfGeometry } from './scarfGeometry'

export function ScarfVisual({ silhouette }: { silhouette: boolean }) {
  const geometry = useMemo(() => createScarfGeometry(), [])

  return (
    <mesh geometry={geometry} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ObjectMaterial color="#cf3c50" silhouette={silhouette} side={DoubleSide} />
    </mesh>
  )
}
