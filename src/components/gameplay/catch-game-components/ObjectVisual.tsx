import type { ReactNode } from 'react'
import type { FallingObjectKind } from './levelTypes'
import { ObjectMaterial } from './ObjectMaterial'
import { GoldMaterial } from './GoldMaterial'
import { DROPLET_RADIUS, LIQUID_COLOR } from './liquid'
import { CookieVisual } from './CookieVisual'
import { StarVisual } from './StarVisual'
import { ScarfVisual } from './ScarfVisual'
import { SnowmanBranch, SnowmanHead } from './SnowmanAccessories'
import { RoastChickenVisual } from './RoastChickenVisual'
import { RoundedBoxGeometry } from '@react-three/drei'

// Ordered like the box geometry faces: +X, -X, +Y, -Y, +Z, -Z
const TOY_BLOCK_FACE_COLORS = ['#d63a3a', '#2f6fd6', '#f2c230', '#38a169', '#ed842d', '#8e4ec6']

export interface ObjectVisualProps {
  kind: FallingObjectKind
  color: string
  liquidColor?: string
  liquidOpacity?: number
  silhouette?: boolean
  variant?: number
}

export function ObjectVisual({
  kind,
  color,
  liquidColor = LIQUID_COLOR,
  liquidOpacity = 0.85,
  silhouette = false,
  variant = 0,
}: ObjectVisualProps): ReactNode {
  if (kind === 'snowball') {
    return (
      <mesh>
        <sphereGeometry args={[0.25, 20, 16]} />
        <ObjectMaterial color="#f5fbff" silhouette={silhouette} />
      </mesh>
    )
  }

  if (kind === 'snowmanHead') {
    return <SnowmanHead silhouette={silhouette} />
  }

  if (kind === 'snowmanBranch') {
    return <SnowmanBranch silhouette={silhouette} />
  }

  if (kind === 'carrot') {
    return (
      <group rotation={[0, 0, Math.PI]}>
        <mesh>
          <coneGeometry args={[0.11, 0.42, 12]} />
          <ObjectMaterial color="#ed842d" silhouette={silhouette} />
        </mesh>
        <mesh position={[0, -0.22, 0]}>
          <coneGeometry args={[0.07, 0.13, 6]} />
          <ObjectMaterial color="#4d9d4c" silhouette={silhouette} />
        </mesh>
      </group>
    )
  }

  if (kind === 'hat') {
    return (
      <group>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.28, 16]} />
          <ObjectMaterial color="#26364a" silhouette={silhouette} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.23, 0.23, 0.05, 16]} />
          <ObjectMaterial color="#26364a" silhouette={silhouette} />
        </mesh>
        {!silhouette && (
          <mesh position={[0, -0.04, 0]}>
            <cylinderGeometry args={[0.155, 0.155, 0.05, 16]} />
            <meshStandardMaterial color="#c63845" />
          </mesh>
        )}
      </group>
    )
  }

  if (kind === 'scarf') {
    return <ScarfVisual silhouette={silhouette} />
  }

  if (kind === 'pouletRoti') {
    return <RoastChickenVisual silhouette={silhouette} />
  }

  if (kind === 'droplet') {
    return (
      <mesh>
        <sphereGeometry args={[DROPLET_RADIUS, 20, 16]} />
        {silhouette
          ? <ObjectMaterial color={color} silhouette />
          : <meshStandardMaterial color={liquidColor} transparent opacity={liquidOpacity} roughness={0.1} />}
      </mesh>
    )
  }

  if (kind === 'toyBlock') {
    return (
      <mesh>
        <boxGeometry args={[0.4, 0.4, 0.4]} />
        {/* Silhouettes keep a single material: PickupFlash cannot fade a material array. */}
        {silhouette
          ? <ObjectMaterial color={color} silhouette />
          : TOY_BLOCK_FACE_COLORS.map((faceColor, faceIndex) => (
            <meshStandardMaterial key={faceColor} attach={`material-${faceIndex}`} color={faceColor} roughness={0.45} />
          ))}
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
          <RoundedBoxGeometry args={[0.4, 0.4, 0.4]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
        {!silhouette && (
          <>
            <mesh>
              <RoundedBoxGeometry args={[0.05, 0.42, 0.42]} radius={0.02} />
              <GoldMaterial />
            </mesh>
            <mesh>
              <RoundedBoxGeometry args={[0.42, 0.42,0.05]}  radius={0.02}/>
              <GoldMaterial />
            </mesh>
              <mesh>
                  <RoundedBoxGeometry args={[0.42, 0.05,0.42]}  radius={0.02}/>
                  <GoldMaterial />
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
    return <StarVisual color={color} silhouette={silhouette} />
  }

  if (kind === 'cookie') {
    return <CookieVisual variant={variant} silhouette={silhouette} />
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

  if (kind === 'marshmallow') {
    return (
      <mesh rotation={[0.2, 0.3, 0.15]} scale={[1, 0.8, 1]}>
        <RoundedBoxGeometry args={[0.34, 0.34, 0.34]} />
        <ObjectMaterial color="#fff8e8" silhouette={silhouette} />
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
