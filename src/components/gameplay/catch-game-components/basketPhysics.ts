import { BASKET_HEIGHT, GROUND_Y, OBJECT_RADIUS } from './gameSimulation'
import { BASKET_INTERIOR_RADIUS } from './basketDimensions'
import type { BasketStyle } from './levelTypes'
import type { RapierRigidBody } from '@react-three/rapier'

function isSquareBasket(style: BasketStyle): boolean {
  return style === 'gift' || style === 'oven'
}

export function isWithinBasket(
  x: number,
  z: number,
  basket: { x: number; z: number },
  style: BasketStyle,
): boolean {
  const offsetX = x - basket.x
  const offsetZ = z - basket.z
  if (isSquareBasket(style)) {
    return Math.abs(offsetX) <= BASKET_INTERIOR_RADIUS &&
      Math.abs(offsetZ) <= BASKET_INTERIOR_RADIUS
  }
  return Math.hypot(offsetX, offsetZ) <= BASKET_INTERIOR_RADIUS
}

export function constrainCaughtObject(
  body: RapierRigidBody,
  basket: { x: number; z: number },
  style: BasketStyle,
): void {
  const position = body.translation()
  const velocity = body.linvel()
  const nextPosition = { x: position.x, y: position.y, z: position.z }
  const nextVelocity = { x: velocity.x, y: velocity.y, z: velocity.z }
  let positionChanged = false
  let velocityChanged = false

  const offsetX = position.x - basket.x
  const offsetZ = position.z - basket.z
  if (isSquareBasket(style)) {
    const limitX = basket.x + Math.max(-BASKET_INTERIOR_RADIUS, Math.min(BASKET_INTERIOR_RADIUS, offsetX))
    const limitZ = basket.z + Math.max(-BASKET_INTERIOR_RADIUS, Math.min(BASKET_INTERIOR_RADIUS, offsetZ))
    if (limitX !== position.x || limitZ !== position.z) {
      nextPosition.x = limitX
      nextPosition.z = limitZ
      const outwardX = position.x - limitX
      const outwardZ = position.z - limitZ
      const outwardLength = Math.hypot(outwardX, outwardZ)
      if (outwardLength > 0) {
        const normalX = outwardX / outwardLength
        const normalZ = outwardZ / outwardLength
        const outwardSpeed = velocity.x * normalX + velocity.z * normalZ
        if (outwardSpeed > 0) {
          nextVelocity.x -= outwardSpeed * 1.4 * normalX
          nextVelocity.z -= outwardSpeed * 1.4 * normalZ
          velocityChanged = true
        }
      }
      positionChanged = true
    }
  } else {
    const distance = Math.hypot(offsetX, offsetZ)
    if (distance > BASKET_INTERIOR_RADIUS) {
      const normalX = offsetX / distance
      const normalZ = offsetZ / distance
      nextPosition.x = basket.x + normalX * BASKET_INTERIOR_RADIUS
      nextPosition.z = basket.z + normalZ * BASKET_INTERIOR_RADIUS
      positionChanged = true

      const outwardSpeed = velocity.x * normalX + velocity.z * normalZ
      if (outwardSpeed > 0) {
        nextVelocity.x -= outwardSpeed * 1.4 * normalX
        nextVelocity.z -= outwardSpeed * 1.4 * normalZ
        velocityChanged = true
      }
    }
  }

  const maximumY = GROUND_Y + BASKET_HEIGHT + OBJECT_RADIUS
  if (position.y > maximumY) {
    nextPosition.y = maximumY
    nextVelocity.y = -Math.abs(velocity.y) * 0.25
    positionChanged = true
    velocityChanged = true
  }

  if (positionChanged) body.setTranslation(nextPosition, true)
  if (velocityChanged) body.setLinvel(nextVelocity, true)
}
