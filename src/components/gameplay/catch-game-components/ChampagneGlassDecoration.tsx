import { useMemo } from 'react'
import { DoubleSide, LatheGeometry, Vector2 } from 'three'
import type { ReactNode } from 'react'
import {
  CHAMPAGNE_BOWL_BOTTOM_Y,
  CHAMPAGNE_BOWL_RADIUS,
  CHAMPAGNE_FOOT_HEIGHT,
  CHAMPAGNE_FOOT_RADIUS,
  CHAMPAGNE_STEM_RADIUS,
  getChampagneBowlProfile,
} from './champagneGlass'
import { BASKET_HEIGHT } from './gameSimulation'

interface ChampagneGlassDecorationProps {
  color: string
  trimColor: string
}

export function ChampagneGlassDecoration({ color, trimColor }: ChampagneGlassDecorationProps): ReactNode {
  const bowlGeometry = useMemo(() => {
    const points = getChampagneBowlProfile().map(([radius, height]) => new Vector2(radius, height))
    return new LatheGeometry(points, 32)
  }, [])
  const stemHeight = CHAMPAGNE_BOWL_BOTTOM_Y - CHAMPAGNE_FOOT_HEIGHT

  return (
    <group>
      <mesh position={[0, CHAMPAGNE_FOOT_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[CHAMPAGNE_FOOT_RADIUS, CHAMPAGNE_FOOT_RADIUS, CHAMPAGNE_FOOT_HEIGHT, 32]} />
        <meshStandardMaterial color={color} transparent opacity={0.6} />
      </mesh>
      <mesh position={[0, CHAMPAGNE_FOOT_HEIGHT + stemHeight / 2, 0]}>
        <cylinderGeometry args={[CHAMPAGNE_STEM_RADIUS, CHAMPAGNE_STEM_RADIUS, stemHeight, 16]} />
        <meshStandardMaterial color={color} transparent opacity={0.6} />
      </mesh>
      <mesh geometry={bowlGeometry} position={[0, CHAMPAGNE_BOWL_BOTTOM_Y, 0]}>
        <meshStandardMaterial color={color} transparent opacity={0.3} side={DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, BASKET_HEIGHT, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[CHAMPAGNE_BOWL_RADIUS, 0.025, 8, 32]} />
        <meshStandardMaterial color={trimColor} />
      </mesh>
    </group>
  )
}
