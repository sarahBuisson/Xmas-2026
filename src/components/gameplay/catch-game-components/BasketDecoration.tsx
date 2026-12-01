import { DoubleSide } from 'three'
import type { ReactNode } from 'react'
import { BASKET_HEIGHT, BASKET_RADIUS } from './gameSimulation'
import { WALL_CENTER_Y, WALL_THICKNESS } from './basketDimensions'
import type { LevelDefinition } from './levelTypes'
import { ChampagneGlassDecoration } from './ChampagneGlassDecoration'
import { OvenDecoration } from './OvenDecoration'
import {
  GIFT_FLAP_ANGLE,
  GIFT_FLAP_CENTER_X,
  GIFT_FLAP_CENTER_Y,
  GIFT_FLAP_HALF_WIDTH,
  GIFT_FLAP_LENGTH,
  GIFT_FLAP_THICKNESS,
} from './giftDimensions'

export function BasketDecoration({ level }: { level: LevelDefinition }): ReactNode {
  const { style, color, trimColor } = level.basket
  if (style === 'champagne') {
    return <ChampagneGlassDecoration color={color} trimColor={trimColor} />
  }

  if (style === 'oven') {
    return <OvenDecoration color={color} trimColor={trimColor} />
  }

  if (style === 'gift') {
    const wallPositions: [number, number, number][] = [
      [0, WALL_CENTER_Y, -BASKET_RADIUS],
      [0, WALL_CENTER_Y, BASKET_RADIUS],
      [-BASKET_RADIUS, WALL_CENTER_Y, 0],
      [BASKET_RADIUS, WALL_CENTER_Y, 0],
    ]

    return (
      <group>
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[BASKET_RADIUS * 1.8, 0.24, BASKET_RADIUS * 1.8]} />
          <meshStandardMaterial color={color} />
        </mesh>
        {wallPositions.map((position, index) => (
          <mesh key={index} position={position}>
            <boxGeometry args={index < 2
              ? [BASKET_RADIUS * 2, BASKET_HEIGHT - 0.2, WALL_THICKNESS]
              : [WALL_THICKNESS, BASKET_HEIGHT - 0.2, BASKET_RADIUS * 2]} />
            <meshStandardMaterial color={color} side={DoubleSide} />
          </mesh>
        ))}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * GIFT_FLAP_CENTER_X, GIFT_FLAP_CENTER_Y, 0]} rotation={[0, 0, -side * GIFT_FLAP_ANGLE]}>
            <mesh>
              <boxGeometry args={[GIFT_FLAP_LENGTH, GIFT_FLAP_THICKNESS, GIFT_FLAP_HALF_WIDTH * 2]} />
              <meshStandardMaterial color={color} />
            </mesh>
            <mesh position={[0, GIFT_FLAP_THICKNESS / 2 + 0.006, 0]}>
              <boxGeometry args={[GIFT_FLAP_LENGTH, 0.012, 0.1]} />
              <meshStandardMaterial color={trimColor} />
            </mesh>
          </group>
        ))}
      </group>
    )
  }

  if (style === 'glass') {
    return (
      <group>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[BASKET_RADIUS, BASKET_RADIUS, 0.24, 32]} />
          <meshStandardMaterial color={color} transparent opacity={0.6} />
        </mesh>
        <mesh position={[0, WALL_CENTER_Y, 0]}>
          <cylinderGeometry args={[BASKET_RADIUS, BASKET_RADIUS, BASKET_HEIGHT - 0.2, 32, 1, true]} />
          <meshStandardMaterial color={color} transparent opacity={0.3} side={DoubleSide} depthWrite={false} />
        </mesh>
        <mesh position={[0, BASKET_HEIGHT, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[BASKET_RADIUS, 0.03, 8, 32]} />
          <meshStandardMaterial color={trimColor} />
        </mesh>
      </group>
    )
  }

  if (style === 'sleigh') {
    return (
      <group>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[BASKET_RADIUS, BASKET_RADIUS * 0.84, 0.24, 32]} />
          <meshStandardMaterial color={color} />
        </mesh>
        <mesh position={[0, WALL_CENTER_Y, 0]}>
          <cylinderGeometry args={[BASKET_RADIUS, BASKET_RADIUS * 0.84, BASKET_HEIGHT - 0.2, 32, 1, true]} />
          <meshStandardMaterial color={color} side={DoubleSide} />
        </mesh>
        <mesh position={[0, 0.12, -BASKET_RADIUS * 0.82]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.38, 0.07, 8, 24, Math.PI]} />
          <meshStandardMaterial color={trimColor} />
        </mesh>
        {[-0.66, 0.66].map((x) => (
          <mesh key={x} position={[x, -0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, BASKET_RADIUS * 2.2, 12]} />
            <meshStandardMaterial color={trimColor} metalness={0.35} />
          </mesh>
        ))}
      </group>
    )
  }

  return (
    <group>
      <mesh position={[0, WALL_CENTER_Y * 0.75, 0]}>
        <capsuleGeometry args={[BASKET_RADIUS * 0.7, BASKET_HEIGHT * 0.68, 6, 16]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, BASKET_HEIGHT - 0.08, 0]}>
        <cylinderGeometry args={[BASKET_RADIUS * 0.88, BASKET_RADIUS * 0.92, 0.2, 24]} />
        <meshStandardMaterial color={trimColor} />
      </mesh>
      <mesh position={[0.42, 0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[BASKET_RADIUS * 0.48, BASKET_RADIUS * 0.7, 6, 16]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  )
}
