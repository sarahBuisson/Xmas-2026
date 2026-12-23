import type { ReactNode } from 'react'

const ORNAMENTS: { position: [number, number, number]; color: string }[] = [
  { position: [-0.42, 0.26, 0.28], color: '#b8323e' },
  { position: [0.36, 0.38, 0.4], color: '#d2aa4a' },
  { position: [0.58, 0.36, -0.12], color: '#fffdf8' },
  { position: [-0.23, 0.7, -0.45], color: '#b8323e' },
  { position: [0.25, 0.88, -0.2], color: '#d2aa4a' },
]

export function TreeDecoration(): ReactNode {
  return (
    <group>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.14, 0.18, 0.45, 12]} />
        <meshStandardMaterial color="#765036" />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <coneGeometry args={[0.9, 0.85, 12]} />
        <meshStandardMaterial color="#174b32" />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <coneGeometry args={[0.66, 0.8, 12]} />
        <meshStandardMaterial color="#256b45" />
      </mesh>
      <mesh position={[0, 1.06, 0]}>
        <coneGeometry args={[0.42, 0.72, 12]} />
        <meshStandardMaterial color="#397d56" />
      </mesh>
      <mesh position={[0, 1.48, 0]}>
        <octahedronGeometry args={[0.16]} />
        <meshStandardMaterial color="#d2aa4a" metalness={0.3} roughness={0.35} />
      </mesh>
      {ORNAMENTS.map(({ position, color }, index) => (
        <mesh key={index} position={position}>
          <sphereGeometry args={[0.1, 12, 10]} />
          <meshStandardMaterial color={color} metalness={0.15} roughness={0.3} />
        </mesh>
      ))}
    </group>
  )
}
