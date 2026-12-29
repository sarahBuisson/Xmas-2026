import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, useRef } from 'react'
import type { Group } from 'three'
import type { ReactNode } from 'react'
import { ObjectVisual } from '../gameplay/catch-game-components/ObjectVisual'
import { SleighDecoration } from '../gameplay/catch-game-components/SleighDecoration'
import { TreeDecoration } from '../gameplay/catch-game-components/TreeDecoration'

export function TitleTreeOverlay() {
  return (
    <div className="title-tree-overlay" aria-hidden="true">
      <Canvas camera={{ position: [0, 0.8, 3.4], fov: 35 }}>
        <ambientLight intensity={1.8} />
        <directionalLight position={[2, 4, 3]} intensity={2} />
        <group position={[0, -0.7, 0]} scale={1.2}>
          <TreeDecoration />
        </group>
      </Canvas>
    </div>
  )
}

export function TitleDecorationRow() {
  return (
    <div className="title-decoration-row" aria-hidden="true">
      <Canvas camera={{ position: [0, 1, 16], fov: 30 }}>
        <ambientLight intensity={1.8} />
        <directionalLight position={[2, 4, 3]} intensity={2} />
        <Suspense fallback={null}>
          <RotatingDecoration position={[-6, 0.9, 0]} scale={4.7586}>
            <ObjectVisual kind="cookie" color="#bd8048" variant={3} />
          </RotatingDecoration>
        </Suspense>
        <RotatingDecoration position={[0, -1.2, 0]} scale={1.68714}>
          <SleighDecoration color="#b8323e" trimColor="#d2aa4a" />
        </RotatingDecoration>
        <RotatingDecoration position={[6, 0.9, 0]} scale={3.8934}>
          <ObjectVisual kind="parcel" color="#b8323e" />
        </RotatingDecoration>
      </Canvas>
    </div>
  )
}

function RotatingDecoration({
  children,
  position,
  scale,
}: {
  children: ReactNode
  position: [number, number, number]
  scale: number
}) {
  const ref = useRef<Group>(null)

  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.35
  })

  return (
    <group position={position} scale={scale} rotation={[0.2, 0, 0]}>
      <group ref={ref}>{children}</group>
    </group>
  )
}
