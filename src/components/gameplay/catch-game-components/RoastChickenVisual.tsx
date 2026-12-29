import { ObjectMaterial } from './ObjectMaterial'

export function RoastChickenVisual({ silhouette }: { silhouette: boolean }) {
  return (
    <group>
      <mesh scale={[1, 0.72, 1.15]}>
        <sphereGeometry args={[0.17, 24, 16]} />
        <ObjectMaterial color="#c87930" silhouette={silhouette} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.15, -0.02, 0.07]} rotation={[0, 0, -side * 0.65]}>
          <mesh scale={[0.8, 1.2, 0.8]}>
            <sphereGeometry args={[0.085, 16, 12]} />
            <ObjectMaterial color="#b96825" silhouette={silhouette} />
          </mesh>
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.022, 0.018, 0.1, 10]} />
            <ObjectMaterial color="#f4e3bc" silhouette={silhouette} />
          </mesh>
          {[-1, 1].map((end) => (
            <mesh key={end} position={[end * 0.025, -0.15, 0]}>
              <sphereGeometry args={[0.025, 10, 8]} />
              <ObjectMaterial color="#f4e3bc" silhouette={silhouette} />
            </mesh>
          ))}
        </group>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.145, 0.025, -0.08]} rotation={[0, 0, side * 0.45]} scale={[0.55, 0.45, 1]}>
          <sphereGeometry args={[0.09, 16, 12]} />
          <ObjectMaterial color="#b96825" silhouette={silhouette} />
        </mesh>
      ))}
    </group>
  )
}
