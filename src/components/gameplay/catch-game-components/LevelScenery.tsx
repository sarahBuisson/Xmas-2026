import { CylinderCollider, RigidBody } from '@react-three/rapier'
import { useMemo } from 'react'
import { Object3D } from 'three'
import { ChampagneGlassDecoration } from './ChampagneGlassDecoration'
import { SvgScenery } from './SvgScenery'
import { isSvgSceneryKind } from './svgSceneryAtlas'
import { FIELD_HALF_SIZE, GROUND_Y } from './gameSimulation'
import { SnowMaterial } from './SnowMaterial'
import { createSkyLayout, createWallLayout } from './sceneryLayout'
import type { ObstaclePlacement } from './sceneryLayout'
import type { LevelDefinition, WallObjectKind } from './levelTypes'
import type { FieldShape } from './gameSimulation'
import type { SvgSceneryKind } from './svgSceneryAtlas'

export function LevelScenery({ scenery, obstacles }: {
  scenery: LevelDefinition['scenery']
  obstacles: ObstaclePlacement[]
}) {
  const walls = useMemo(() => createWallLayout(scenery.wall), [scenery.wall])
  const sky = useMemo(() => createSkyLayout(scenery.sky), [scenery.sky])

  return (
    <>
      {walls.map((item, index) => (
        <group key={index} position={[item.x, GROUND_Y, item.z]} rotation={[0, item.rotation, 0]}>
          <WallObject kind={item.kind} />
        </group>
      ))}
      {sky.map((item, index) => isSvgSceneryKind(item.kind) ? (
        <SkyIllustration key={index} kind={item.kind} x={item.x} y={item.y} z={item.z} />
      ) : (
        <mesh key={index} position={[item.x, GROUND_Y + item.y, item.z]}>
          {item.kind === 'moon' ? <sphereGeometry args={[3, 24, 16]} /> : <octahedronGeometry args={[0.55, 0]} />}
          <meshBasicMaterial color={item.kind === 'moon' ? '#fff2bd' : '#fff8df'} />
        </mesh>
      ))}
      {obstacles.map((obstacle, index) => (
        <RigidBody key={index} type="fixed" colliders={false} position={[obstacle.x, GROUND_Y, obstacle.z]}>
          <CylinderCollider args={[0.55, obstacle.radius]} position={[0, 0.55, 0]} />
          <group scale={0.75}>
            <ChampagneGlassDecoration color="#f3e9c6" trimColor="#f2c14e" />
          </group>
        </RigidBody>
      ))}
    </>
  )
}

function SkyIllustration({ kind, x, y, z }: { kind: SvgSceneryKind; x: number; y: number; z: number }) {
  const rotation = useMemo(() => {
    const object = new Object3D()
    object.position.set(x, y, z)
    object.lookAt(0, 0, 0)
    return object.rotation
  }, [x, y, z])
  const size = kind === 'svgStar' ? 2.5 : kind === 'svgMoon' ? 9 : 8
  return (
    <group position={[x, GROUND_Y + y, z]} rotation={rotation}>
      <SvgScenery kind={kind} size={size} />
    </group>
  )
}

function WallObject({ kind }: { kind: WallObjectKind }) {
  if (isSvgSceneryKind(kind)) {
    return <group position={[0, 2, 0]}><SvgScenery kind={kind} size={4} /></group>
  }
  if (kind === 'tree') {
    return (
      <group>
        <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.25, 0.3, 1.1, 8]} /><meshStandardMaterial color="#57402e" /></mesh>
        {[1.4, 2.2, 3].map((height, index) => (
          <mesh key={height} position={[0, height, 0]}>
            <coneGeometry args={[1.3 - index * 0.23, 1.8, 8]} />
            <meshStandardMaterial color={index === 1 ? '#285d49' : '#1c4b38'} />
          </mesh>
        ))}
      </group>
    )
  }
  if (kind === 'house') {
    return (
      <group>
        <mesh position={[0, 1.2, 0]}><boxGeometry args={[2.8, 2.4, 2]} /><meshStandardMaterial color="#8b5244" /></mesh>
        <mesh position={[0, 3, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[2.3, 1.5, 4]} /><meshStandardMaterial color="#e9f4f8" /></mesh>
        <mesh position={[0, 0.65, 1.02]}><boxGeometry args={[0.6, 1.3, 0.08]} /><meshStandardMaterial color="#51352c" /></mesh>
        {[-0.85, 0.85].map((x) => (
          <mesh key={x} position={[x, 1.4, 1.02]}><boxGeometry args={[0.5, 0.6, 0.08]} /><meshBasicMaterial color="#ffe7a0" /></mesh>
        ))}
      </group>
    )
  }
  return (
    <group>
      <mesh position={[0, 2.8, 0]}><sphereGeometry args={[0.48, 12, 10]} /><meshStandardMaterial color="#171322" /></mesh>
      <mesh position={[0, 1.35, 0]}><cylinderGeometry args={[0.45, 0.8, 2, 10]} /><meshStandardMaterial color="#171322" /></mesh>
    </group>
  )
}

export function ThemedFloor({ style, shape }: { style: 'tablecloth' | 'snow'; shape: FieldShape }) {
  if (style === 'snow') {
    return (
      <mesh position={[0, GROUND_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        {shape === 'circle' ? <circleGeometry args={[FIELD_HALF_SIZE, 128]} /> : <planeGeometry args={[FIELD_HALF_SIZE * 2, FIELD_HALF_SIZE * 2]} />}
        <SnowMaterial />
      </mesh>
    )
  }
  return (
    <group position={[0, GROUND_Y, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        {shape === 'circle' ? <circleGeometry args={[FIELD_HALF_SIZE, 128]} /> : <planeGeometry args={[FIELD_HALF_SIZE * 2, FIELD_HALF_SIZE * 2]} />}
        <meshStandardMaterial color="#f5e8d6" />
      </mesh>
      <mesh position={[0, -0.3, 0]}>
        {shape === 'circle' ? <cylinderGeometry args={[FIELD_HALF_SIZE, FIELD_HALF_SIZE, 0.6, 128, 1, true]} /> : <boxGeometry args={[FIELD_HALF_SIZE * 2, 0.6, FIELD_HALF_SIZE * 2]} />}
        <meshStandardMaterial color="#d9c5ae" />
      </mesh>
      <mesh position={[0, -0.63, 0]}>
        {shape === 'circle' ? <cylinderGeometry args={[FIELD_HALF_SIZE - 0.1, FIELD_HALF_SIZE - 0.1, 0.08, 128]} /> : <boxGeometry args={[FIELD_HALF_SIZE * 2 - 0.2, 0.08, FIELD_HALF_SIZE * 2 - 0.2]} />}
        <meshStandardMaterial color="#74503d" />
      </mesh>
    </group>
  )
}
