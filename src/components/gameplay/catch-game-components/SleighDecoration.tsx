import { CatmullRomCurve3, DoubleSide, Vector3 } from 'three'
import { BASKET_HEIGHT, BASKET_RADIUS } from './gameSimulation'
import { WALL_CENTER_Y } from './basketDimensions'

const runnerCurve = new CatmullRomCurve3([
  new Vector3(0, 0.26, -1.32),
  new Vector3(0, 0.11, -1.23),
  new Vector3(0, 0.08, -0.9),
  new Vector3(0, 0.08, 0.9),
  new Vector3(0, 0.12, 1.28),
  new Vector3(0, 0.37, 1.45),
  new Vector3(0, 0.48, 1.28),
])

export function SleighDecoration({ color, trimColor }: { color: string; trimColor: string }) {
  return (
    <group>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[BASKET_RADIUS, BASKET_RADIUS, 0.24, 48]} />
        <meshStandardMaterial color={color} roughness={0.45} />
      </mesh>
      <mesh position={[0, WALL_CENTER_Y, 0]}>
        <cylinderGeometry args={[BASKET_RADIUS, BASKET_RADIUS, BASKET_HEIGHT - 0.2, 48, 1, true]} />
        <meshStandardMaterial color={color} roughness={0.45} side={DoubleSide} />
      </mesh>
      {[0.27, BASKET_HEIGHT].map((height) => (
        <mesh key={height} position={[0, height, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[BASKET_RADIUS, 0.045, 10, 48]} />
          <meshStandardMaterial color={trimColor} metalness={0.55} roughness={0.3} />
        </mesh>
      ))}
      {[-0.7, 0.7].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh>
            <tubeGeometry args={[runnerCurve, 48, 0.055, 10, false]} />
            <meshStandardMaterial color={trimColor} metalness={0.65} roughness={0.25} />
          </mesh>
          {[-0.55, 0.55].map((z) => (
            <mesh key={z} position={[0, 0.19, z]}>
              <cylinderGeometry args={[0.045, 0.045, 0.25, 10]} />
              <meshStandardMaterial color={trimColor} metalness={0.55} roughness={0.3} />
            </mesh>
          ))}
        </group>
      ))}
      {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((angle) => (
        <group key={angle} rotation={[0, angle, 0]}>
          <mesh position={[0, 0.69, BASKET_RADIUS + 0.006]}>
            <sphereGeometry args={[0.075, 12, 8]} />
            <meshStandardMaterial color={trimColor} metalness={0.5} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
