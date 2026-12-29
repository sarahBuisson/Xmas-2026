import type { ReactNode } from 'react'
import type { Side } from 'three'

export function ObjectMaterial({
  color,
  silhouette,
  side,
}: {
  color: string
  silhouette: boolean
  side?: Side
}): ReactNode {
  if (silhouette) {
    return <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} side={side} />
  }
  return <meshStandardMaterial color={color} roughness={0.45} side={side} />
}
