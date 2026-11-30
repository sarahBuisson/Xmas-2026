import type { ReactNode } from 'react'

export function ObjectMaterial({
  color,
  silhouette,
}: {
  color: string
  silhouette: boolean
}): ReactNode {
  if (silhouette) {
    return <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} />
  }
  return <meshStandardMaterial color={color} roughness={0.45} />
}
