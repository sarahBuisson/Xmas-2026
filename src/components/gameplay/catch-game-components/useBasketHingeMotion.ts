import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { MathUtils } from 'three'
import { getHingeMotionTarget } from './basketHingeMotion'
import type { RefObject } from 'react'
import type { GameState } from './gameSimulation'

export function useBasketHingeMotion(game: RefObject<GameState>): RefObject<number> {
  const motion = useRef(0)
  const previous = useRef({ x: game.current.basket.x, z: game.current.basket.z })

  useFrame((_, delta) => {
    const position = game.current.basket
    const target = getHingeMotionTarget(position.x - previous.current.x, position.z - previous.current.z, delta)
    motion.current = MathUtils.damp(motion.current, target, 8, Math.min(delta, 0.05))
    previous.current.x = position.x
    previous.current.z = position.z
  })

  return motion
}
