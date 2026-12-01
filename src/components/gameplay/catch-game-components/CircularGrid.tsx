import { FIELD_HALF_SIZE, GROUND_Y } from './gameSimulation'

const gridPositions: number[] = []
for (let offset = -5; offset <= 5; offset++) {
  const extent = Math.sqrt(FIELD_HALF_SIZE ** 2 - offset ** 2)
  gridPositions.push(-extent, 0, offset, extent, 0, offset)
  gridPositions.push(offset, 0, -extent, offset, 0, extent)
}

export function CircularGrid({ color }: { color: string }) {
  return (
    <lineSegments position={[0, GROUND_Y + 0.01, 0]}>
      <bufferGeometry>
        <float32BufferAttribute attach="attributes-position" args={[gridPositions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color={color} />
    </lineSegments>
  )
}
