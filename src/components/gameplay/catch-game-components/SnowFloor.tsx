import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { PlaneGeometry } from 'three'
import { FIELD_HALF_SIZE, GROUND_Y } from './gameSimulation'
import { applySnowMark, getSnowVertexPosition, SNOW_BASE_HEIGHT, SNOW_RESOLUTION, SNOW_TRACK_RADIUS_FACTOR } from './snow'
import { SnowMaterial } from './SnowMaterial'
import type { FieldShape, GameState } from './gameSimulation'
import type { SnowMark } from './snow'
import type { RefObject } from 'react'

export function SnowFloor({
  game,
  consumeMarks,
  radius,
  active,
  shape,
}: {
  game: RefObject<GameState>
  consumeMarks: () => SnowMark[]
  radius: number
  active: boolean
  shape: FieldShape
}) {
  const lastTrack = useRef<{ x: number; z: number } | null>(null)
  const heights = useMemo(() => new Float32Array((SNOW_RESOLUTION + 1) ** 2).fill(SNOW_BASE_HEIGHT), [])
  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(FIELD_HALF_SIZE * 2, FIELD_HALF_SIZE * 2, SNOW_RESOLUTION, SNOW_RESOLUTION)
    const positions = plane.getAttribute('position')
    for (let i = 0; i < positions.count; i++) {
      const column = i % (SNOW_RESOLUTION + 1)
      const row = Math.floor(i / (SNOW_RESOLUTION + 1))
      const { x, z } = getSnowVertexPosition(column, row, shape)
      positions.setXYZ(i, x, -z, SNOW_BASE_HEIGHT)
    }
    plane.computeVertexNormals()
    return plane
  }, [shape])

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame(() => {
    if (!active) return
    const { x, z } = game.current.basket
    const last = lastTrack.current
    const marks = consumeMarks()
    if (!last || Math.hypot(x - last.x, z - last.z) >= 0.12) {
      marks.push({ x, z, radius: radius * SNOW_TRACK_RADIUS_FACTOR, kind: 'track' })
      lastTrack.current = { x, z }
    }
    if (marks.length === 0) return
    for (const mark of marks) applySnowMark(heights, mark, shape)

    const positions = geometry.getAttribute('position')
    for (let i = 0; i < positions.count; i++) positions.setZ(i, heights[i])
    positions.needsUpdate = true
    geometry.computeVertexNormals()
  })

  return (
    <mesh geometry={geometry} position={[0, GROUND_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <SnowMaterial />
    </mesh>
  )
}
