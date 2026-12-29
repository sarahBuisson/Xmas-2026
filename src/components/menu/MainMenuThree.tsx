import { OrbitControls, RoundedBox, Text } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { MENU_ITEMS } from '@config/menuConfig'
import type { Keybinds } from '@models/Keybinds'
import { Suspense, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

interface MainMenuThreeProps {
  keybinds: Keybinds
}

interface ThreeMenuButtonProps {
  label: string
  position: [number, number, number]
  active: boolean
  onHover: () => void
  onClick: () => void
}

function ThreeMenuButton({ label, position, active, onHover, onClick }: ThreeMenuButtonProps) {
  const wrappingColor = active ? '#5b9668' : '#397d56'
  const ribbonColor = active ? '#c7a34b' : '#fffdf8'

  return (
    <group position={position} onPointerEnter={onHover} onPointerMove={onHover} onClick={onClick}>
      <RoundedBox args={[3.2, 0.6, 0.25]} radius={0.12} smoothness={6}>
        <meshStandardMaterial color={wrappingColor} emissive={active ? '#256b45' : '#174b32'} roughness={0.55} />
      </RoundedBox>
      <RoundedBox args={[3.3, 0.16, 0.3]} radius={0.075} smoothness={6} position={[0, 0.25, 0.015]}>
        <meshStandardMaterial color={wrappingColor} roughness={0.45} />
      </RoundedBox>
      <mesh position={[-1.18, 0, 0.13]}>
        <boxGeometry args={[0.22, 0.54, 0.02]} />
        <meshStandardMaterial color={ribbonColor} metalness={0.15} roughness={0.4} />
      </mesh>
      <mesh position={[-1.18, 0.25, 0.17]}>
        <boxGeometry args={[0.22, 0.16, 0.02]} />
        <meshStandardMaterial color={ribbonColor} metalness={0.15} roughness={0.4} />
      </mesh>
      <mesh position={[-1.32, 0.37, 0.17]} rotation={[0, 0, -0.5]} scale={[1.3, 0.65, 1]}>
        <torusGeometry args={[0.12, 0.035, 8, 24]} />
        <meshStandardMaterial color={ribbonColor} metalness={0.15} roughness={0.4} />
      </mesh>
      <mesh position={[-1.04, 0.37, 0.17]} rotation={[0, 0, 0.5]} scale={[1.3, 0.65, 1]}>
        <torusGeometry args={[0.12, 0.035, 8, 24]} />
        <meshStandardMaterial color={ribbonColor} metalness={0.15} roughness={0.4} />
      </mesh>
      <mesh position={[-1.18, 0.32, 0.2]}>
        <sphereGeometry args={[0.065, 12, 8]} />
        <meshStandardMaterial color={ribbonColor} metalness={0.15} roughness={0.4} />
      </mesh>
      <Suspense>
        <Text
            position={[0.16, -0.025, 0.15]}
            fontSize={0.26}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            font={'./font/Roboto_Condensed-Black.ttf'}
        >
            {label}
        </Text >
      </Suspense>
    </group>
  )
}

export function MainMenuThree({ keybinds }: MainMenuThreeProps) {
  void keybinds
  const [activeIndex, setActiveIndex] = useState(0)
  const navigate = useNavigate()

  const positions = useMemo<[number, number, number][]>(
    () => MENU_ITEMS.map((_, index) => [0, ((MENU_ITEMS.length - 1) / 2 - index) * 0.95, 0]),
    [],
  )

  return (
    <div className="menu-canvas-wrap">
      <Canvas camera={{ position: [0, 0, 7], fov: 45 }} gl={{ antialias: true }} frameloop="demand">
        <ambientLight intensity={1} />
        {MENU_ITEMS.map((item, index) => (
          <ThreeMenuButton
            key={item.id}
            label={item.label}
            position={positions[index]}
            active={activeIndex === index}
            onHover={() => setActiveIndex(index)}
            onClick={() => navigate(item.route)}
          />
        ))}


        <OrbitControls />
      </Canvas>
    </div>
  )
}
