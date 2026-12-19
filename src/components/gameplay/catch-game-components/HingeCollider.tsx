import { useFrame } from '@react-three/fiber'
import { CuboidCollider } from '@react-three/rapier'
import { useRef } from 'react'
import { BASKET_RADIUS } from './gameSimulation'
import { WALL_HALF_HEIGHT } from './basketDimensions'
import { getGiftFlapTransform, getOvenDoorTransform } from './basketHingeMotion'
import { GIFT_FLAP_HALF_WIDTH, GIFT_FLAP_LENGTH, GIFT_FLAP_THICKNESS } from './giftDimensions'
import { OVEN_WALL_THICKNESS } from './ovenDimensions'
import type { RapierCollider } from '@react-three/rapier'
import type { RefObject } from 'react'

export function HingeCollider({ motion, side }: { motion: RefObject<number>; side?: number }) {
  const collider = useRef<RapierCollider>(null)
  const getTransform = (value: number) => side === undefined
    ? getOvenDoorTransform(value)
    : getGiftFlapTransform(side, value)
  const initial = getTransform(0)

  useFrame(() => {
    const transform = getTransform(motion.current)
    collider.current?.setTranslationWrtParent({ x: transform.x, y: transform.y, z: 0 })
    collider.current?.setRotationWrtParent({
      x: 0,
      y: 0,
      z: Math.sin(transform.rotation / 2),
      w: Math.cos(transform.rotation / 2),
    })
  })

  return (
    <CuboidCollider
      ref={collider}
      args={side === undefined
        ? [OVEN_WALL_THICKNESS / 2, WALL_HALF_HEIGHT, BASKET_RADIUS]
        : [GIFT_FLAP_LENGTH / 2, GIFT_FLAP_THICKNESS / 2, GIFT_FLAP_HALF_WIDTH]}
      position={[initial.x, initial.y, 0]}
      rotation={[0, 0, initial.rotation]}
      friction={0.8}
      restitution={0.05}
    />
  )
}
