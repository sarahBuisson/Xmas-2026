import { DoubleSide } from 'three'
import type { ReactNode, RefObject } from 'react'
import { BASKET_HEIGHT, BASKET_RADIUS } from './gameSimulation'
import { WALL_CENTER_Y, WALL_THICKNESS } from './basketDimensions'
import type { LevelDefinition } from './levelTypes'
import { ChampagneGlassDecoration } from './ChampagneGlassDecoration'
import { OvenDecoration } from './OvenDecoration'
import { GiftFlap } from './GiftFlap'
import { PlateDecoration } from './PlateDecoration'

export function BasketDecoration({ level, hingeMotion }: { level: LevelDefinition; hingeMotion: RefObject<number> }): ReactNode {
  const { style, color, trimColor } = level.basket
  if (style === 'plate') {
    return <PlateDecoration color={color} trimColor={trimColor} />
  }
  if (style === 'champagne') {
    return <ChampagneGlassDecoration color={color} trimColor={trimColor} />
  }

  if (style === 'oven') {
    return <OvenDecoration color={color} trimColor={trimColor} hingeMotion={hingeMotion} />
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
          <GiftFlap key={side} side={side} color={color} trimColor={trimColor} motion={hingeMotion} />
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
