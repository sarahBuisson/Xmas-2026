import { useCallback } from 'react'
import type { Group } from 'three'
import { ObjectVisual } from './ObjectVisual'
import type { GameObject } from './gameSimulation'

export function ShadowProjection({
  object,
  onGroupRef,
}: {
  object: GameObject
  onGroupRef: (id: number, group: Group | null) => void
}) {
  const setGroupRef = useCallback((group: Group | null) => {
    onGroupRef(object.id, group)
  }, [object.id, onGroupRef])

  return (
    <group ref={setGroupRef} position={[object.x, 0.025, object.z]} visible={!object.caught && !object.fallingOff}>
      <ObjectVisual kind={object.kind} color={object.color} silhouette />
    </group>
  )
}
