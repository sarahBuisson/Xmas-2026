import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { DepthOfField, EffectComposer } from '@react-three/postprocessing'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Group, Vector3 } from 'three'
import { LEVELS } from '@config/levels'
import { ObjectVisual } from '../gameplay/catch-game-components/ObjectVisual'
import { createBackgroundGroups, getBackgroundPosition } from './backgroundLayout'
import { NightSkyBackground } from './NightSkyBackground'

const groups = createBackgroundGroups(LEVELS)

export function MenuBackground({ blurEnabled = false }: { blurEnabled?: boolean }) {
  return (
    <div className="menu-background" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 12], fov: 45, near: 0.1, far: 50 }}
        gl={{ antialias: true }}
        dpr={1}
        frameloop="demand"
      >
        <BackgroundFrameLoop />
        <NightSkyBackground />
        <ambientLight intensity={1.6} />
        <directionalLight position={[2, 10, 5]} intensity={3} />
        <Suspense fallback={null}>
          {groups.map((group, index) => (
            <FallingGroup key={group.levelId} group={group} index={index} />
          ))}
        </Suspense>
        {blurEnabled && (
          <EffectComposer multisampling={0}>
            <DepthOfField worldFocusDistance={13} worldFocusRange={6} bokehScale={2} resolutionScale={0.5} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  )
}

function BackgroundFrameLoop() {
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    const timer = window.setInterval(invalidate, 1000 / 30)
    return () => window.clearInterval(timer)
  }, [invalidate])
  return null
}

function FallingGroup({ group, index }: { group: typeof groups[number]; index: number }) {
  const ref = useRef<Group>(null)
  const { viewport, camera } = useThree()
  const target = useMemo(() => new Vector3(0, 0, group.depth), [group.depth])

  useFrame(({ clock }) => {
    if (!ref.current) return
    const { width, height } = viewport.getCurrentViewport(camera, target)
    const position = getBackgroundPosition(clock.elapsedTime, group.duration, group.phase, index, width, height)
    ref.current.position.set(position.x, position.y, group.depth)
    ref.current.children.forEach((object, objectIndex) => {
      object.rotation.x = 0.5 + 0.2 * Math.sin(clock.elapsedTime * 0.8 + (index * 5 + objectIndex) * 0.7)
    })
  })

  return (
    <group ref={ref} position={[0, 100, group.depth]} scale={1.6}>
      {group.objects.map((object) => (
        <group key={object.variant} position={[object.x, object.y, 0]} rotation={[0.5, object.rotation, 0.22]}>
          <ObjectVisual kind={object.kind} color={object.color} variant={object.variant} />
        </group>
      ))}
    </group>
  )
}
