import { useCallback } from 'react'
import type { Group } from 'three'
import { ObjectVisual } from './ObjectVisual'
import { GROUND_Y } from './gameSimulation'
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
    // The outer group flattens the shadow along the world Y axis; the inner group carries the object's rotation.
    <group ref={setGroupRef} position={[object.x, GROUND_Y + 0.025, object.z]} visible={!object.caught && !object.fallingOff}>
      <group>
        <ObjectVisual kind={object.kind} color={object.color} variant={object.id} silhouette />
      </group>
    </group>
  )
}
