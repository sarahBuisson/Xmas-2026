import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { MathUtils } from 'three'
import { getBasketTilt } from './basketTiltMath'
import type { ReactNode, RefObject } from 'react'
import type { Group } from 'three'
import type { GameState } from './gameSimulation'

export function BasketTilt({ game, children }: { game: RefObject<GameState>; children: ReactNode }) {
  const group = useRef<Group>(null)
  const previous = useRef({ x: 0, z: 0 })

  useFrame((_, rawDelta) => {
    const position = game.current.basket
    const delta = Math.min(rawDelta, 0.05)
    const tilt = getBasketTilt(position.x - previous.current.x, position.z - previous.current.z, delta)
    if (group.current) {
      group.current.rotation.x = MathUtils.damp(group.current.rotation.x, tilt.x, 10, delta)
      group.current.rotation.z = MathUtils.damp(group.current.rotation.z, tilt.z, 10, delta)
    }
    previous.current = { x: position.x, z: position.z }
  })

  return <group ref={group}>{children}</group>
}
