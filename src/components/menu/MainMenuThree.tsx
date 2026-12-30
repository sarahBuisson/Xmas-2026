import { OrbitControls, RoundedBox, Text } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { MENU_ITEMS } from '@config/menuConfig'
import type { Keybinds } from '@models/Keybinds'
import { Suspense, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MenuBow } from './MenuBow'

interface MainMenuThreeProps {
  keybinds: Keybinds
}

interface ThreeMenuButtonProps {
  label: string
  color: string
  position: [number, number, number]
  active: boolean
  onHover: () => void
  onClick: () => void
}

function ThreeMenuButton({ label, color, position, active, onHover, onClick }: ThreeMenuButtonProps) {
  const ribbonColor = active ? '#fffdf8' : '#d4a83e'

  return (
    <group position={position} onPointerEnter={onHover} onPointerMove={onHover} onClick={onClick}>
      <RoundedBox args={[3.2, 0.6, 0.25]} radius={0.12} smoothness={6}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={active ? 0.18 : 0} roughness={0.55} />
      </RoundedBox>
      <RoundedBox args={[3.3, 0.16, 0.3]} radius={0.075} smoothness={6} position={[0, 0.25, 0.015]}>
        <meshStandardMaterial color={color} roughness={0.45} />
      </RoundedBox>
      <mesh position={[-1.18, 0, 0.13]}>
        <boxGeometry args={[0.22, 0.54, 0.02]} />
        <meshStandardMaterial color={ribbonColor} metalness={0.15} roughness={0.4} />
      </mesh>
      <mesh position={[-1.18, 0.25, 0.17]}>
        <boxGeometry args={[0.22, 0.16, 0.02]} />
        <meshStandardMaterial color={ribbonColor} metalness={0.15} roughness={0.4} />
      </mesh>
      <Suspense fallback={null}><MenuBow color={ribbonColor} /></Suspense>
      <Suspense>
        <Text
            position={[0.16, -0.025, 0.15]}
            fontSize={0.26}
            color="#222238"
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
            color={item.color}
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
