import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Group, Mesh, MeshBasicMaterial } from 'three'
import type { Quaternion, Vector3 } from 'three'
import type { GameObject } from './gameSimulation'
import { ObjectVisual } from './ObjectVisual'

const FLASH_DURATION = 0.6

export interface PickupFlashData {
  id: number
  object: GameObject
  position: Vector3
  rotation: Quaternion
}

export function PickupFlash({
  flash,
  onComplete,
}: {
  flash: PickupFlashData
  onComplete: (id: number) => void
}) {
  const core = useRef<Group>(null)
  const halo = useRef<Group>(null)
  const elapsed = useRef(0)
  const completed = useRef(false)

  useFrame((_, delta) => {
    elapsed.current += delta
    const progress = Math.min(elapsed.current / FLASH_DURATION, 1)
    if (progress === 1) {
      if (!completed.current) {
        completed.current = true
        onComplete(flash.id)
      }
      return
    }

    const fade = (1 - progress) ** 2
    updateLayer(core.current, 1.15 + progress * 0.6, '#fff8df', fade * 0.85)
    updateLayer(halo.current, 1.45 + progress, '#ffce72', fade * 0.25)
  })

  const visual = (
    <ObjectVisual kind={flash.object.kind} color={flash.object.color} variant={flash.object.id} silhouette />
  )

  return (
    <group position={flash.position} quaternion={flash.rotation}>
      <group ref={halo}>{visual}</group>
      <group ref={core}>{visual}</group>
    </group>
  )
}

function updateLayer(group: Group | null, scale: number, color: string, opacity: number) {
  if (!group) return
  group.scale.setScalar(scale)
  group.traverse((child) => {
    if (!(child instanceof Mesh) || !(child.material instanceof MeshBasicMaterial)) return
    child.renderOrder = 10
    child.material.color.set(color)
    child.material.opacity = opacity
    child.material.depthTest = false
  })
}
