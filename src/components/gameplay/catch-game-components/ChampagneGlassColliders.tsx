import { CuboidCollider, CylinderCollider } from '@react-three/rapier'
import { Euler, Quaternion } from 'three'
import type { ReactNode } from 'react'
import { BASKET_HEIGHT, OBJECT_RADIUS } from './gameSimulation'
import {
  CHAMPAGNE_BOWL_BOTTOM_Y,
  CHAMPAGNE_BOWL_RADIUS,
  CHAMPAGNE_FOOT_HEIGHT,
  CHAMPAGNE_FOOT_RADIUS,
  CHAMPAGNE_STEM_RADIUS,
  CHAMPAGNE_WALL_THICKNESS,
  getChampagneBowlProfile,
} from './champagneGlass'
import type { IntersectionEnterPayload } from '@react-three/rapier'

const WALL_SEGMENTS = 20
const STEM_HEIGHT = CHAMPAGNE_BOWL_BOTTOM_Y - CHAMPAGNE_FOOT_HEIGHT

interface WallPanel {
  key: string
  position: [number, number, number]
  quaternion: Quaternion
  halfWidth: number
  halfLength: number
}

// The curved bowl is approximated by flat panels: one ring per profile segment, tilted to follow the curve.
function createBowlPanels(): WallPanel[] {
  const profile = getChampagneBowlProfile()
  const panels: WallPanel[] = []

  for (let segment = 0; segment < profile.length - 1; segment++) {
    const [innerRadiusStart, heightStart] = profile[segment]
    const [innerRadiusEnd, heightEnd] = profile[segment + 1]
    const radiusDelta = innerRadiusEnd - innerRadiusStart
    const heightDelta = heightEnd - heightStart
    const length = Math.hypot(radiusDelta, heightDelta)
    const tilt = Math.atan2(radiusDelta, heightDelta)
    // The outward normal shifts the panel behind the inner surface so its face is flush with the profile.
    const normalRadius = heightDelta / length
    const normalHeight = -radiusDelta / length
    const centerRadius = (innerRadiusStart + innerRadiusEnd) / 2 + normalRadius * CHAMPAGNE_WALL_THICKNESS / 2
    const centerHeight = (heightStart + heightEnd) / 2 + normalHeight * CHAMPAGNE_WALL_THICKNESS / 2

    for (let index = 0; index < WALL_SEGMENTS; index++) {
      const angle = index * Math.PI * 2 / WALL_SEGMENTS
      panels.push({
        key: `${segment}-${index}`,
        position: [
          Math.sin(angle) * centerRadius,
          CHAMPAGNE_BOWL_BOTTOM_Y + centerHeight,
          Math.cos(angle) * centerRadius,
        ],
        quaternion: new Quaternion().setFromEuler(new Euler(tilt, angle, 0, 'YXZ')),
        // A small overlap between neighbouring panels keeps the wall watertight.
        halfWidth: Math.max(centerRadius, 0.05) * Math.tan(Math.PI / WALL_SEGMENTS) * 1.15,
        halfLength: length / 2 + 0.02,
      })
    }
  }

  return panels
}

const BOWL_PANELS = createBowlPanels()
const SENSOR_BOTTOM_Y = CHAMPAGNE_BOWL_BOTTOM_Y
const SENSOR_TOP_Y = BASKET_HEIGHT + OBJECT_RADIUS

interface ChampagneGlassCollidersProps {
  onIntersectionEnter: (payload: IntersectionEnterPayload) => void
}

export function ChampagneGlassColliders({ onIntersectionEnter }: ChampagneGlassCollidersProps): ReactNode {
  return (
    <>
      <CylinderCollider
        args={[CHAMPAGNE_FOOT_HEIGHT / 2, CHAMPAGNE_FOOT_RADIUS]}
        position={[0, CHAMPAGNE_FOOT_HEIGHT / 2, 0]}
        friction={0.9}
        restitution={0.05}
      />
      <CylinderCollider
        args={[STEM_HEIGHT / 2, CHAMPAGNE_STEM_RADIUS]}
        position={[0, CHAMPAGNE_FOOT_HEIGHT + STEM_HEIGHT / 2, 0]}
        friction={0.5}
        restitution={0.05}
      />
      {BOWL_PANELS.map((panel) => (
        <CuboidCollider
          key={panel.key}
          args={[panel.halfWidth, panel.halfLength, CHAMPAGNE_WALL_THICKNESS / 2]}
          position={panel.position}
          quaternion={panel.quaternion}
          friction={0.6}
          restitution={0.1}
        />
      ))}
      <CylinderCollider
        args={[(SENSOR_TOP_Y - SENSOR_BOTTOM_Y) / 2, CHAMPAGNE_BOWL_RADIUS - OBJECT_RADIUS]}
        position={[0, (SENSOR_TOP_Y + SENSOR_BOTTOM_Y) / 2, 0]}
        sensor
        onIntersectionEnter={onIntersectionEnter}
      />
    </>
  )
}
