import { DoubleSide } from 'three'
import { useEffect, useMemo } from 'react'
import type { ReactNode } from 'react'
import { BASKET_HEIGHT, BASKET_RADIUS } from './gameSimulation'
import { WALL_CENTER_Y } from './basketDimensions'
import { createOvenTopGeometry, OVEN_TOP_HOLE_CENTERS, OVEN_TOP_HOLE_RADIUS, OVEN_WALL_THICKNESS } from './ovenDimensions'

const WALL_HEIGHT = BASKET_HEIGHT - 0.2
export function OvenDecoration({ color, trimColor }: { color: string; trimColor: string }): ReactNode {
  const topGeometry = useMemo(() => createOvenTopGeometry(), [])
  useEffect(() => () => topGeometry.dispose(), [topGeometry])
  return (
    <group>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[BASKET_RADIUS * 2, 0.24, BASKET_RADIUS * 2]} />
        <meshStandardMaterial color="#2b2b30" />
      </mesh>

      {/* Opaque back and side walls */}
      <mesh position={[0, WALL_CENTER_Y, -BASKET_RADIUS]}>
        <boxGeometry args={[BASKET_RADIUS * 2, WALL_HEIGHT, OVEN_WALL_THICKNESS]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, WALL_CENTER_Y, BASKET_RADIUS]}>
        <boxGeometry args={[BASKET_RADIUS * 2, WALL_HEIGHT, OVEN_WALL_THICKNESS]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[-BASKET_RADIUS, WALL_CENTER_Y, 0]}>
        <boxGeometry args={[OVEN_WALL_THICKNESS, WALL_HEIGHT, BASKET_RADIUS * 2]} />
        <meshStandardMaterial color={color} />
      </mesh>

      {/* Transparent glass door on the +X side, with its handle */}
      <mesh position={[BASKET_RADIUS, WALL_CENTER_Y, 0]}>
        <boxGeometry args={[OVEN_WALL_THICKNESS, WALL_HEIGHT, BASKET_RADIUS * 2]} />
        <meshStandardMaterial color="#bfe6ff" transparent opacity={0.25} side={DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[BASKET_RADIUS + 0.1, BASKET_HEIGHT - 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.035, 0.035, BASKET_RADIUS * 1.5, 12]} />
        <meshStandardMaterial color={trimColor} metalness={0.5} />
      </mesh>

      <mesh geometry={topGeometry}>
        <meshStandardMaterial color={trimColor} metalness={0.4} />
      </mesh>
      {OVEN_TOP_HOLE_CENTERS.map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, BASKET_HEIGHT + 0.005, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[OVEN_TOP_HOLE_RADIUS, OVEN_TOP_HOLE_RADIUS + 0.035, 64]} />
          <meshStandardMaterial color="#34343a" metalness={0.4} />
        </mesh>
      ))}
    </group>
  )
}
