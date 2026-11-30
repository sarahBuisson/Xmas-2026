import type { ReactNode } from 'react'
import type { FallingObjectKind } from './levelTypes'
import { ObjectMaterial } from './ObjectMaterial'
import { DROPLET_RADIUS, LIQUID_COLOR } from './liquid'

export interface ObjectVisualProps {
  kind: FallingObjectKind
  color: string
  silhouette?: boolean
}

export function ObjectVisual({
  kind,
  color,
  silhouette = false,
}: ObjectVisualProps): ReactNode {
  if (kind === 'droplet') {
    return (
      <mesh>
        <sphereGeometry args={[DROPLET_RADIUS, 20, 16]} />
        {silhouette
          ? <ObjectMaterial color={color} silhouette />
          : <meshStandardMaterial color={LIQUID_COLOR} transparent opacity={0.85} roughness={0.1} />}
      </mesh>
    )
  }

  if (kind === 'toyBlock') {
    return (
      <mesh>
        <boxGeometry args={[0.4, 0.4, 0.4]} />
        <ObjectMaterial color={color} silhouette={silhouette} />
      </mesh>
    )
  }

  if (kind === 'teddy') {
    return (
      <group>
        <mesh position={[0, -0.07, 0]} scale={[1, 1.1, 0.85]}>
          <sphereGeometry args={[0.17, 16, 12]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
        <mesh position={[0, 0.17, 0]}>
          <sphereGeometry args={[0.14, 16, 12]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.105, 0.28, 0]}>
            <sphereGeometry args={[0.06, 12, 8]} />
            <ObjectMaterial color={color} silhouette={silhouette} />
          </mesh>
        ))}
      </group>
    )
  }

  if (kind === 'spinningTop') {
    return (
      <group>
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.2, 0.14, 0.14, 16]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <coneGeometry args={[0.2, 0.28, 16]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
      </group>
    )
  }

  if (kind === 'parcel') {
    return (
      <group>
        <mesh>
          <boxGeometry args={[0.38, 0.32, 0.34]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
        {!silhouette && (
          <>
            <mesh>
              <boxGeometry args={[0.07, 0.33, 0.35]} />
              <meshStandardMaterial color="#f4d36c" metalness={0.2} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.4, 0.07, 0.07]} />
              <meshStandardMaterial color="#f4d36c" metalness={0.2} />
            </mesh>
          </>
        )}
      </group>
    )
  }

  if (kind === 'bell') {
    return (
      <group>
        <mesh position={[0, -0.02, 0]}>
          <sphereGeometry args={[0.2, 16, 12]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
        <mesh position={[0, -0.17, 0]}>
          <cylinderGeometry args={[0.17, 0.22, 0.1, 16]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
        {!silhouette && (
          <mesh position={[0, 0.2, 0]}>
            <sphereGeometry args={[0.06, 10, 8]} />
            <meshStandardMaterial color="#ffe29a" />
          </mesh>
        )}
      </group>
    )
  }

  if (kind === 'star') {
    return (
      <mesh>
        <octahedronGeometry args={[0.27, 0]} />
        <ObjectMaterial color={color} silhouette={silhouette} />
      </mesh>
    )
  }

  if (kind === 'cookie') {
    return (
      <mesh>
        <cylinderGeometry args={[0.24, 0.24, 0.08, 20]} />
        <ObjectMaterial color="#c68a4a" silhouette={silhouette} />
      </mesh>
    )
  }

  if (kind === 'tomato') {
    return (
      <mesh>
        <sphereGeometry args={[0.2, 16, 12]} />
        <ObjectMaterial color="#d63a2f" silhouette={silhouette} />
      </mesh>
    )
  }

  if (kind === 'bread') {
    return (
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.13, 0.3, 4, 12]} />
        <ObjectMaterial color="#d9a066" silhouette={silhouette} />
      </mesh>
    )
  }

  if (kind === 'gumdrop') {
    return (
      <mesh scale={[1, 1.15, 1]}>
        <sphereGeometry args={[0.21, 16, 12]} />
        <ObjectMaterial color={color} silhouette={silhouette} />
      </mesh>
    )
  }

  if (kind === 'candyCane') {
    return (
      <group rotation={[0, 0, -0.3]}>
        <mesh position={[0, -0.02, 0]}>
          <capsuleGeometry args={[0.09, 0.34, 4, 12]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
        <mesh position={[0.075, 0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.08, 0.09, 8, 12, Math.PI]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
      </group>
    )
  }

  return (
    <mesh>
      <sphereGeometry args={[0.19, 16, 12]} />
      <ObjectMaterial color={color} silhouette={silhouette} />
    </mesh>
  )
}
