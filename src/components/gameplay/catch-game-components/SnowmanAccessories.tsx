import { ObjectMaterial } from './ObjectMaterial'

export function SnowmanHead({ silhouette }: { silhouette: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.12, 0]}>
        <sphereGeometry args={[0.18, 24, 16]} />
        <ObjectMaterial color="#f5fbff" silhouette={silhouette} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.065, 0.278, -0.045]}>
          <sphereGeometry args={[0.021, 12, 8]} />
          <ObjectMaterial color="#26364a" silhouette={silhouette} />
        </mesh>
      ))}
      <mesh position={[0, 0.316, 0]}>
        <coneGeometry args={[0.028, 0.11, 12]} />
        <ObjectMaterial color="#ed842d" silhouette={silhouette} />
      </mesh>
      {[-2, -1, 0, 1, 2].map((offset) => (
        <mesh key={offset} position={[offset * 0.032, 0.282 - Math.abs(offset) * 0.002, 0.08 - Math.abs(offset) * 0.012]}>
          <sphereGeometry args={[0.011, 8, 6]} />
          <ObjectMaterial color="#26364a" silhouette={silhouette} />
        </mesh>
      ))}
    </group>
  )
}

export function SnowmanBranch({ silhouette }: { silhouette: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.14, 0]} rotation={[0, 0, -0.18]}>
        <cylinderGeometry args={[0.024, 0.035, 0.32, 8]} />
        <ObjectMaterial color="#765036" silhouette={silhouette} />
      </mesh>
      <mesh position={[-0.035, 0.24, 0]} rotation={[0, 0, 0.65]}>
        <cylinderGeometry args={[0.012, 0.022, 0.18, 8]} />
        <ObjectMaterial color="#765036" silhouette={silhouette} />
      </mesh>
      <mesh position={[0.075, 0.29, 0]} rotation={[0, 0, -0.65]}>
        <cylinderGeometry args={[0.012, 0.02, 0.16, 8]} />
        <ObjectMaterial color="#765036" silhouette={silhouette} />
      </mesh>
    </group>
  )
}
