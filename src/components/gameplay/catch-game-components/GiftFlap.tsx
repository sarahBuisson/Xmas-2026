import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { getGiftFlapTransform } from './basketHingeMotion'
import { GIFT_FLAP_HALF_WIDTH, GIFT_FLAP_LENGTH, GIFT_FLAP_THICKNESS } from './giftDimensions'
import type { RefObject } from 'react'
import type { Group } from 'three'

export function GiftFlap({
  side,
  color,
  trimColor,
  motion,
}: {
  side: number
  color: string
  trimColor: string
  motion: RefObject<number>
}) {
  const group = useRef<Group>(null)
  const initial = getGiftFlapTransform(side, 0)

  useFrame(() => {
    if (!group.current) return
    const transform = getGiftFlapTransform(side, motion.current)
    group.current.position.set(transform.x, transform.y, 0)
    group.current.rotation.z = transform.rotation
  })

  return (
    <group ref={group} position={[initial.x, initial.y, 0]} rotation={[0, 0, initial.rotation]}>
      <mesh>
        <boxGeometry args={[GIFT_FLAP_LENGTH, GIFT_FLAP_THICKNESS, GIFT_FLAP_HALF_WIDTH * 2]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, GIFT_FLAP_THICKNESS / 2 + 0.006, 0]}>
        <boxGeometry args={[GIFT_FLAP_LENGTH, 0.012, 0.1]} />
        <meshStandardMaterial color={trimColor} />
      </mesh>
    </group>
  )
}
