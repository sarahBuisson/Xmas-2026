import { BASKET_RADIUS } from './gameSimulation'
import { PLATE_BASE_HEIGHT, PLATE_RIM_HEIGHT, PLATE_RIM_RADIUS } from './plateDimensions'

export function PlateDecoration({ color, trimColor }: { color: string; trimColor: string }) {
  return (
    <group>
      <mesh position={[0, PLATE_BASE_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[BASKET_RADIUS, BASKET_RADIUS * 0.9, PLATE_BASE_HEIGHT, 48]} />
        <meshStandardMaterial color={color} roughness={0.3} />
      </mesh>
      <mesh position={[0, PLATE_RIM_HEIGHT, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[PLATE_RIM_RADIUS, 0.08, 12, 48]} />
        <meshStandardMaterial color={color} roughness={0.3} />
      </mesh>
      <mesh position={[0, PLATE_BASE_HEIGHT + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.78, 0.82, 48]} />
        <meshStandardMaterial color={trimColor} />
      </mesh>
    </group>
  )
}
