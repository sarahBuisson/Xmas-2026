import { useLoader } from '@react-three/fiber'
import { useMemo } from 'react'
import { DoubleSide, TextureLoader } from 'three'
import scenerySvg from '../../../assets/objets-noel.svg'
import { getSvgSceneryGeometry, getSvgSceneryTexture } from './svgSceneryResources'
import type { SvgSceneryKind } from './svgSceneryAtlas'

export function SvgScenery({ kind, size }: { kind: SvgSceneryKind; size: number }) {
  const source = useLoader(TextureLoader, scenerySvg)
  const texture = useMemo(() => getSvgSceneryTexture(source), [source])
  const geometry = useMemo(() => getSvgSceneryGeometry(kind), [kind])

  return (
    <mesh geometry={geometry} scale={size}>
      <meshBasicMaterial map={texture} transparent alphaTest={0.01} side={DoubleSide} toneMapped={false} />
    </mesh>
  )
}
