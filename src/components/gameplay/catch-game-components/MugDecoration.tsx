import { DoubleSide } from 'three'
import type { ReactNode } from 'react'
import { BASKET_HEIGHT, BASKET_RADIUS } from './gameSimulation'

export function MugDecoration({ color, trimColor }: { color: string; trimColor: string }): ReactNode {
  return (
    <group>
      <mesh position={[0, BASKET_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[BASKET_RADIUS, BASKET_RADIUS * 0.88, BASKET_HEIGHT, 32, 1, true]} />
        <meshStandardMaterial color={color} side={DoubleSide} />
      </mesh>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[BASKET_RADIUS * 0.88, BASKET_RADIUS * 0.88, 0.16, 32]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, BASKET_HEIGHT, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[BASKET_RADIUS, 0.06, 10, 32]} />
        <meshStandardMaterial color={trimColor} />
      </mesh>
      <mesh position={[BASKET_RADIUS * 1.12, BASKET_HEIGHT * 0.55, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[BASKET_HEIGHT * 0.32, 0.1, 12, 24]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  )
}
