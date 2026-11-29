import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  BallCollider,
  CuboidCollider,
  CylinderCollider,
  Physics,
  RigidBody,
} from '@react-three/rapier'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DoubleSide, Group, Quaternion, Vector3 } from 'three'
import { LEVELS } from '../../config/levels'
import type { BasketStyle, FallingObjectKind, LevelDefinition } from '../../config/levelTypes'
import { startLevelMusic } from '../../services/game/levelMusic'
import {
  BASKET_HEIGHT,
  BASKET_OPENING_RADIUS,
  BASKET_RADIUS,
  captureObject,
  createGameState,
  FIELD_HALF_SIZE,
  getWarningScale,
  MAX_GROUND_OBJECTS,
  OBJECT_RADIUS,
  stepGame,
} from './gameSimulation'
import type { GameObject } from './gameSimulation'
import type { IntersectionEnterPayload, RapierRigidBody } from '@react-three/rapier'

const WALL_SEGMENTS = 32
const WALL_THICKNESS = 0.12
const WALL_CENTER_RADIUS = BASKET_RADIUS - WALL_THICKNESS / 2
const WALL_HALF_WIDTH = WALL_CENTER_RADIUS * Math.tan(Math.PI / WALL_SEGMENTS)
const WALL_HALF_HEIGHT = (BASKET_HEIGHT - 0.2) / 2
const WALL_CENTER_Y = (BASKET_HEIGHT + 0.2) / 2
const BASKET_INTERIOR_RADIUS = BASKET_OPENING_RADIUS - OBJECT_RADIUS

function isWithinBasket(x: number, z: number, basket: { x: number; z: number }, style: BasketStyle) {
  const offsetX = x - basket.x
  const offsetZ = z - basket.z
  if (style === 'gift') {
    return Math.abs(offsetX) <= BASKET_INTERIOR_RADIUS && Math.abs(offsetZ) <= BASKET_INTERIOR_RADIUS
  }
  return Math.hypot(offsetX, offsetZ) <= BASKET_INTERIOR_RADIUS
}

function constrainCaughtObject(body: RapierRigidBody, basket: { x: number; z: number }, style: BasketStyle) {
  const position = body.translation()
  const velocity = body.linvel()
  const nextPosition = { x: position.x, y: position.y, z: position.z }
  const nextVelocity = { x: velocity.x, y: velocity.y, z: velocity.z }
  let positionChanged = false
  let velocityChanged = false

  const offsetX = position.x - basket.x
  const offsetZ = position.z - basket.z
  if (style === 'gift') {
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

  const maximumY = BASKET_HEIGHT + OBJECT_RADIUS
  if (position.y > maximumY) {
    nextPosition.y = maximumY
    nextVelocity.y = -Math.abs(velocity.y) * 0.25
    positionChanged = true
    velocityChanged = true
  }

  if (positionChanged) body.setTranslation(nextPosition, true)
  if (velocityChanged) body.setLinvel(nextVelocity, true)
}

function ObjectMaterial({ color, silhouette }: { color: string; silhouette: boolean }) {
  return silhouette
    ? <meshBasicMaterial color={color} wireframe transparent opacity={0.9} depthWrite={false} />
    : <meshStandardMaterial color={color} roughness={0.45} />
}

function ObjectVisual({
  kind,
  color,
  silhouette = false,
}: {
  kind: FallingObjectKind
  color: string
  silhouette?: boolean
}) {
  if (kind === 'toyBlock') {
    return (
      <mesh>
        <boxGeometry args={[0.4, 0.4, 0.4]} />
        <ObjectMaterial color={color} silhouette={silhouette} />
      </mesh>
    )
  }
  if (kind === 'teddy') {
    return (
      <group>
        <mesh position={[0, -0.07, 0]} scale={[1, 1.1, 0.85]}>
          <sphereGeometry args={[0.17, 16, 12]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
        <mesh position={[0, 0.17, 0]}>
          <sphereGeometry args={[0.14, 16, 12]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.105, 0.28, 0]}>
            <sphereGeometry args={[0.06, 12, 8]} />
            <ObjectMaterial color={color} silhouette={silhouette} />
          </mesh>
        ))}
      </group>
    )
  }
  if (kind === 'spinningTop') {
    return (
      <group>
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.2, 0.14, 0.14, 16]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <coneGeometry args={[0.2, 0.28, 16]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
      </group>
    )
  }
  if (kind === 'parcel') {
    return (
      <group>
        <mesh>
          <boxGeometry args={[0.38, 0.32, 0.34]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
        {!silhouette && (
          <>
            <mesh>
              <boxGeometry args={[0.07, 0.33, 0.35]} />
              <meshStandardMaterial color="#f4d36c" metalness={0.2} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.4, 0.07, 0.07]} />
              <meshStandardMaterial color="#f4d36c" metalness={0.2} />
            </mesh>
          </>
        )}
      </group>
    )
  }
  if (kind === 'bell') {
    return (
      <group>
        <mesh position={[0, -0.02, 0]}>
          <sphereGeometry args={[0.2, 16, 12]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
        <mesh position={[0, -0.17, 0]}>
          <cylinderGeometry args={[0.17, 0.22, 0.1, 16]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
        {!silhouette && (
          <mesh position={[0, 0.2, 0]}>
            <sphereGeometry args={[0.06, 10, 8]} />
            <meshStandardMaterial color="#ffe29a" />
          </mesh>
        )}
      </group>
    )
  }
  if (kind === 'star') {
    return (
      <mesh>
        <octahedronGeometry args={[0.27, 0]} />
        <ObjectMaterial color={color} silhouette={silhouette} />
      </mesh>
    )
  }
  if (kind === 'gumdrop') {
    return (
      <mesh scale={[1, 1.15, 1]}>
        <sphereGeometry args={[0.21, 16, 12]} />
        <ObjectMaterial color={color} silhouette={silhouette} />
      </mesh>
    )
  }
  if (kind === 'candyCane') {
    return (
      <group rotation={[0, 0, -0.3]}>
        <mesh position={[0, -0.02, 0]}>
          <capsuleGeometry args={[0.09, 0.34, 4, 12]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
        <mesh position={[0.075, 0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.08, 0.09, 8, 12, Math.PI]} />
          <ObjectMaterial color={color} silhouette={silhouette} />
        </mesh>
      </group>
    )
  }
  return (
    <mesh>
      <sphereGeometry args={[0.19, 16, 12]} />
      <ObjectMaterial color={color} silhouette={silhouette} />
    </mesh>
  )
}

function PhysicsObject({
  object,
  onBodyRef,
}: {
  object: GameObject
  onBodyRef: (id: number, body: RapierRigidBody | null) => void
}) {
  const setBodyRef = useCallback((body: RapierRigidBody | null) => {
    onBodyRef(object.id, body)
  }, [object.id, onBodyRef])

  return (
    <RigidBody
      ref={setBodyRef}
      position={[object.x, object.y, object.z]}
      rotation={object.rotation}
      colliders={false}
      type="dynamic"
      userData={{ gameObjectId: object.id }}
      ccd
      linearDamping={0.15}
      angularDamping={0.2}
    >
      <BallCollider args={[OBJECT_RADIUS]} restitution={0.12} friction={0.7} />
      <ObjectVisual kind={object.kind} color={object.color} />
    </RigidBody>
  )
}

function BasketDecoration({ level }: { level: LevelDefinition }) {
  const { style, color, trimColor } = level.basket
  if (style === 'gift') {
    return (
      <group>
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[BASKET_RADIUS * 1.8, 0.24, BASKET_RADIUS * 1.8]} />
          <meshStandardMaterial color={color} />
        </mesh>
        {[
          [0, WALL_CENTER_Y, -BASKET_RADIUS],
          [0, WALL_CENTER_Y, BASKET_RADIUS],
          [-BASKET_RADIUS, WALL_CENTER_Y, 0],
          [BASKET_RADIUS, WALL_CENTER_Y, 0],
        ].map((position, index) => (
          <mesh key={index} position={position as [number, number, number]}>
            <boxGeometry args={index < 2
              ? [BASKET_RADIUS * 2, BASKET_HEIGHT - 0.2, WALL_THICKNESS]
              : [WALL_THICKNESS, BASKET_HEIGHT - 0.2, BASKET_RADIUS * 2]} />
            <meshStandardMaterial color={color} side={DoubleSide} />
          </mesh>
        ))}
        <mesh position={[0, BASKET_HEIGHT - 0.07, 0]}>
          <boxGeometry args={[BASKET_RADIUS * 2, 0.1, 0.1]} />
          <meshStandardMaterial color={trimColor} />
        </mesh>
        <mesh position={[0, BASKET_HEIGHT - 0.07, 0]}>
          <boxGeometry args={[0.1, 0.1, BASKET_RADIUS * 2]} />
          <meshStandardMaterial color={trimColor} />
        </mesh>
      </group>
    )
  }
  if (style === 'sleigh') {
    return (
      <group>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[BASKET_RADIUS, BASKET_RADIUS * 0.84, 0.24, 32]} />
          <meshStandardMaterial color={color} />
        </mesh>
        <mesh position={[0, WALL_CENTER_Y, 0]}>
          <cylinderGeometry args={[BASKET_RADIUS, BASKET_RADIUS * 0.84, BASKET_HEIGHT - 0.2, 32, 1, true]} />
          <meshStandardMaterial color={color} side={DoubleSide} />
        </mesh>
        <mesh position={[0, 0.12, -BASKET_RADIUS * 0.82]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.38, 0.07, 8, 24, Math.PI]} />
          <meshStandardMaterial color={trimColor} />
        </mesh>
        {[-0.66, 0.66].map((x) => (
          <mesh key={x} position={[x, -0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, BASKET_RADIUS * 2.2, 12]} />
            <meshStandardMaterial color={trimColor} metalness={0.35} />
          </mesh>
        ))}
      </group>
    )
  }
  return (
    <group>
      <mesh position={[0, WALL_CENTER_Y * 0.75, 0]}>
        <capsuleGeometry args={[BASKET_RADIUS * 0.7, BASKET_HEIGHT * 0.68, 6, 16]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, BASKET_HEIGHT - 0.08, 0]}>
        <cylinderGeometry args={[BASKET_RADIUS * 0.88, BASKET_RADIUS * 0.92, 0.2, 24]} />
        <meshStandardMaterial color={trimColor} />
      </mesh>
      <mesh position={[0.42, 0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[BASKET_RADIUS * 0.48, BASKET_RADIUS * 0.7, 6, 16]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  )
}

function BasketColliders({
  style,
  onIntersectionEnter,
  debug,
}: {
  style: BasketStyle
  onIntersectionEnter: (payload: IntersectionEnterPayload) => void
  debug: boolean
}) {
  if (style === 'gift') {
    return (
      <>
        <CuboidCollider
          args={[BASKET_RADIUS - WALL_THICKNESS, 0.12, BASKET_RADIUS - WALL_THICKNESS]}
          position={[0, 0.12, 0]}
          friction={0.9}
          restitution={0.05}
        />
        <CuboidCollider
          args={[BASKET_RADIUS, WALL_HALF_HEIGHT, WALL_THICKNESS / 2]}
          position={[0, WALL_CENTER_Y, -BASKET_RADIUS]}
          friction={0.8}
          restitution={0.05}
        />
        <CuboidCollider
          args={[BASKET_RADIUS, WALL_HALF_HEIGHT, WALL_THICKNESS / 2]}
          position={[0, WALL_CENTER_Y, BASKET_RADIUS]}
          friction={0.8}
          restitution={0.05}
        />
        <CuboidCollider
          args={[WALL_THICKNESS / 2, WALL_HALF_HEIGHT, BASKET_RADIUS]}
          position={[-BASKET_RADIUS, WALL_CENTER_Y, 0]}
          friction={0.8}
          restitution={0.05}
        />
        <CuboidCollider
          args={[WALL_THICKNESS / 2, WALL_HALF_HEIGHT, BASKET_RADIUS]}
          position={[BASKET_RADIUS, WALL_CENTER_Y, 0]}
          friction={0.8}
          restitution={0.05}
        />
        <CuboidCollider
          args={[BASKET_OPENING_RADIUS - OBJECT_RADIUS, BASKET_HEIGHT / 2, BASKET_OPENING_RADIUS - OBJECT_RADIUS]}
          position={[0, BASKET_HEIGHT / 2, 0]}
          sensor
          onIntersectionEnter={onIntersectionEnter}
        />
        {debug && (
          <mesh position={[0, WALL_CENTER_Y, 0]}>
            <boxGeometry args={[BASKET_RADIUS * 2, BASKET_HEIGHT - 0.2, BASKET_RADIUS * 2]} />
            <meshBasicMaterial color="#65f0c3" wireframe transparent opacity={0.6} depthWrite={false} />
          </mesh>
        )}
      </>
    )
  }
  return (
    <>
      <CylinderCollider
        args={[0.12, WALL_CENTER_RADIUS]}
        position={[0, 0.12, 0]}
        friction={0.9}
        restitution={0.05}
      />
      {Array.from({ length: WALL_SEGMENTS }, (_, index) => {
        const angle = index * Math.PI * 2 / WALL_SEGMENTS
        return (
          <CuboidCollider
            key={index}
            args={[WALL_HALF_WIDTH, WALL_HALF_HEIGHT, WALL_THICKNESS / 2]}
            position={[
              Math.sin(angle) * WALL_CENTER_RADIUS,
              WALL_CENTER_Y,
              Math.cos(angle) * WALL_CENTER_RADIUS,
            ]}
            rotation={[0, angle, 0]}
            friction={0.8}
            restitution={0.05}
          />
        )
      })}
      <CylinderCollider
        args={[WALL_HALF_HEIGHT + OBJECT_RADIUS, BASKET_OPENING_RADIUS - OBJECT_RADIUS]}
        position={[0, WALL_CENTER_Y, 0]}
        sensor
        onIntersectionEnter={onIntersectionEnter}
      />
      {debug && (
        <mesh position={[0, WALL_CENTER_Y, 0]}>
          <cylinderGeometry args={[BASKET_OPENING_RADIUS, BASKET_OPENING_RADIUS, BASKET_HEIGHT - 0.2, 32, 1, true]} />
          <meshBasicMaterial color="#65f0c3" wireframe transparent opacity={0.6} depthWrite={false} />
        </mesh>
      )}
    </>
  )
}

function ShadowProjection({
  object,
  onGroupRef,
}: {
  object: GameObject
  onGroupRef: (id: number, group: Group | null) => void
}) {
  const setGroupRef = useCallback((group: Group | null) => {
    onGroupRef(object.id, group)
  }, [object.id, onGroupRef])

  return (
    <group ref={setGroupRef} position={[object.x, 0.025, object.z]} visible={!object.caught && !object.fallingOff}>
      <ObjectVisual kind={object.kind} color={object.color} silhouette />
    </group>
  )
}

function GameScene({
  level,
  active,
  debug,
  onScore,
  onToggleDebug,
  onLevelComplete,
  onTimeLeft,
}: {
  level: LevelDefinition
  active: boolean
  debug: boolean
  onScore: () => void
  onToggleDebug: () => void
  onLevelComplete: () => void
  onTimeLeft: (seconds: number) => void
}) {
  const game = useRef(createGameState())
  const keys = useRef(new Set<string>())
  const basket = useRef<RapierRigidBody>(null)
  const objectBodies = useRef(new Map<number, RapierRigidBody>())
  const shadowGroups = useRef(new Map<number, Group>())
  const forward = useRef(new Vector3())
  const shadowRotation = useRef(new Quaternion())
  const elapsed = useRef(0)
  const lastReportedTime = useRef(level.durationSeconds)
  const completionReported = useRef(false)
  const [objects, setObjects] = useState<GameObject[]>([])

  const registerObjectBody = useCallback((id: number, body: RapierRigidBody | null) => {
    if (body) objectBodies.current.set(id, body)
    else objectBodies.current.delete(id)
  }, [])
  const registerShadowGroup = useCallback((id: number, group: Group | null) => {
    if (group) shadowGroups.current.set(id, group)
    else shadowGroups.current.delete(id)
  }, [])

  useEffect(() => {
    const supported = new Set(['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'z', 'q', 's', 'd', 'w', 'a'])
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'F3') {
        event.preventDefault()
        onToggleDebug()
        return
      }
      const key = event.key.toLowerCase()
      if (!supported.has(key) || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.target instanceof HTMLElement && ['BUTTON', 'INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) return
      event.preventDefault()
      keys.current.add(key)
    }
    const onKeyUp = (event: KeyboardEvent) => keys.current.delete(event.key.toLowerCase())
    const clearKeys = () => keys.current.clear()
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', clearKeys)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', clearKeys)
      clearKeys()
    }
  }, [onToggleDebug])

  const handleBasketIntersection = useCallback(({ other }: IntersectionEnterPayload) => {
    if (!active) return
    const body = other.rigidBody
    if (!body) return

    const id = [...objectBodies.current.entries()]
      .find(([, objectBody]) => objectBody.handle === body.handle)?.[0]
    if (id === undefined) return

    const position = body.translation()
    if (position.y > BASKET_HEIGHT + OBJECT_RADIUS + 0.05 ||
      !isWithinBasket(position.x, position.z, game.current.basket, level.basket.style)) return

    if (captureObject(game.current, id)) {
      setObjects([...game.current.objects])
      onScore()
    }
  }, [active, level.basket.style, onScore])

  useFrame(({ camera }, rawDelta) => {
    if (!active || completionReported.current) return

    const delta = Math.min(rawDelta, 0.05)
    elapsed.current += delta
    const secondsLeft = Math.max(0, Math.ceil(level.durationSeconds - elapsed.current))
    if (secondsLeft !== lastReportedTime.current) {
      lastReportedTime.current = secondsLeft
      onTimeLeft(secondsLeft)
    }
    if (elapsed.current >= level.durationSeconds) {
      completionReported.current = true
      onLevelComplete()
      return
    }

    const held = keys.current
    const horizontal = Number(held.has('arrowright') || held.has('d')) - Number(held.has('arrowleft') || held.has('q') || held.has('a'))
    const vertical = Number(held.has('arrowup') || held.has('z') || held.has('w')) - Number(held.has('arrowdown') || held.has('s'))
    camera.getWorldDirection(forward.current)
    forward.current.y = 0
    forward.current.normalize()

    const result = stepGame(
      game.current,
      delta,
      {
        x: forward.current.x * vertical - forward.current.z * horizontal,
        z: forward.current.z * vertical + forward.current.x * horizontal,
      },
      Math.random,
      level.spawnInterval,
      level.objects,
    )

    basket.current?.setNextKinematicTranslation({
      x: game.current.basket.x,
      y: 0,
      z: game.current.basket.z,
    })

    let objectsChanged = result.objectsChanged
    const expiredIds = new Set<number>()
    const groundedIds = new Set<number>()
    const fallingOffIds = new Set<number>()
    for (const object of game.current.objects) {
      const body = objectBodies.current.get(object.id)
      if (!body) continue

      const position = body.translation()
      if (object.caught) {
        constrainCaughtObject(body, game.current.basket, level.basket.style)
      } else {
        if (!object.grounded && position.y <= OBJECT_RADIUS + 0.03) groundedIds.add(object.id)
        if (!object.fallingOff &&
          (Math.abs(position.x) > FIELD_HALF_SIZE + OBJECT_RADIUS ||
            Math.abs(position.z) > FIELD_HALF_SIZE + OBJECT_RADIUS)) {
          fallingOffIds.add(object.id)
        }
      }
      if (object.fallingOff && position.y < -2) expiredIds.add(object.id)

      const shadow = shadowGroups.current.get(object.id)
      if (shadow) {
        shadow.position.set(position.x, 0.025, position.z)
        const rotation = body.rotation()
        shadowRotation.current.set(rotation.x, rotation.y, rotation.z, rotation.w)
        shadow.quaternion.copy(shadowRotation.current)
        shadow.scale.setScalar(getWarningScale(position.y))
      }
    }

    if (groundedIds.size > 0 || fallingOffIds.size > 0) {
      game.current.objects = game.current.objects.map((object) => ({
        ...object,
        grounded: object.grounded || groundedIds.has(object.id),
        fallingOff: object.fallingOff || fallingOffIds.has(object.id),
      }))
      objectsChanged = true
    }
    if (expiredIds.size > 0) {
      game.current.objects = game.current.objects.filter((object) => !expiredIds.has(object.id))
      objectsChanged = true
    }

    const groundedObjects = game.current.objects.filter((object) => object.grounded && !object.caught)
    if (groundedObjects.length > MAX_GROUND_OBJECTS) {
      const removeCount = groundedObjects.length - MAX_GROUND_OBJECTS
      const removedIds = new Set(groundedObjects.slice(0, removeCount).map((object) => object.id))
      game.current.objects = game.current.objects.filter((object) => !removedIds.has(object.id))
      objectsChanged = true
    }

    if (objectsChanged) setObjects([...game.current.objects])
  })

  return (
    <>
      <color attach="background" args={[level.scenery.background]} />
      <ambientLight intensity={1.2} />
      <directionalLight position={[5, 10, 4]} intensity={2} />
      <gridHelper
        args={[FIELD_HALF_SIZE * 2, 12, level.scenery.grid, level.scenery.gridFade]}
        position={[0, 0.01, 0]}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[FIELD_HALF_SIZE * 2, FIELD_HALF_SIZE * 2]} />
        <meshStandardMaterial color={level.scenery.ground} />
      </mesh>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[FIELD_HALF_SIZE, 0.1, FIELD_HALF_SIZE]} position={[0, -0.1, 0]} friction={0.8} />
      </RigidBody>
      <RigidBody ref={basket} type="kinematicPosition" colliders={false}>
        <BasketDecoration level={level} />
        <BasketColliders
          style={level.basket.style}
          onIntersectionEnter={handleBasketIntersection}
          debug={debug}
        />
      </RigidBody>
      {objects.map((object) => (
        <PhysicsObject key={object.id} object={object} onBodyRef={registerObjectBody} />
      ))}
      {objects.map((object) => (
        <ShadowProjection key={`shadow-${object.id}`} object={object} onGroupRef={registerShadowGroup} />
      ))}
      <OrbitControls target={[0, 0, 0]} enablePan={false} minDistance={8} maxDistance={25} minPolarAngle={0.2} maxPolarAngle={Math.PI / 2.1} />
    </>
  )
}

type GamePhase = 'intro' | 'playing' | 'complete'

export function CatchGame() {
  const [score, setScore] = useState(0)
  const [debug, setDebug] = useState(false)
  const [levelIndex, setLevelIndex] = useState(0)
  const [phase, setPhase] = useState<GamePhase>('intro')
  const [timeLeft, setTimeLeft] = useState(LEVELS[0].durationSeconds)
  const [isStarting, setIsStarting] = useState(false)
  const [musicError, setMusicError] = useState('')
  const navigate = useNavigate()
  const musicStop = useRef<(() => void) | null>(null)
  const level = LEVELS[levelIndex]
  const isFinalLevel = levelIndex === LEVELS.length - 1

  const toggleDebug = useCallback(() => setDebug((visible) => !visible), [])
  const handleScore = useCallback(() => setScore((current) => current + 1), [])

  useEffect(() => () => musicStop.current?.(), [])

  const startLevel = async () => {
    setIsStarting(true)
    setMusicError('')
    try {
      musicStop.current?.()
      musicStop.current = await startLevelMusic(level.music)
    } catch (error) {
      setMusicError(error instanceof Error ? `Musique indisponible : ${error.message}` : 'Musique indisponible.')
    }
    setTimeLeft(level.durationSeconds)
    setPhase('playing')
    setIsStarting(false)
  }

  const finishLevel = () => {
    musicStop.current?.()
    musicStop.current = null
    if (isFinalLevel) {
      setPhase('complete')
      return
    }
    const nextIndex = levelIndex + 1
    setLevelIndex(nextIndex)
    setTimeLeft(LEVELS[nextIndex].durationSeconds)
    setPhase('intro')
  }

  return (
    <main className="app-shell is-game">
      <div className="game-canvas">
        <Canvas camera={{ position: [9, 10, 12], fov: 50 }} gl={{ antialias: true }}>
          <Physics gravity={[0, -9.81, 0]} maxCcdSubsteps={2}>
            <GameScene
              key={level.id}
              level={level}
              active={phase === 'playing'}
              debug={debug}
              onScore={handleScore}
              onToggleDebug={toggleDebug}
              onLevelComplete={finishLevel}
              onTimeLeft={setTimeLeft}
            />
          </Physics>
        </Canvas>
      </div>
      <div className="game-hud">
        <div>
          <strong>Niveau {level.id}/{LEVELS.length} · {level.name}</strong>
          <p>Score : {score} · Temps : {timeLeft}s</p>
          <p>Flèches ou ZQSD : déplacer · F3 : collisions · Souris : tourner la vue</p>
        </div>
        <button type="button" onClick={() => navigate('/menu')}>Retour au menu</button>
      </div>
      {phase !== 'playing' && (
        <div className="level-overlay">
          <section className="level-panel" aria-live="polite">
            {phase === 'intro' ? (
              <>
                <p className="level-eyebrow">Niveau {level.id} / {LEVELS.length}</p>
                <h1>{level.name}</h1>
                <p>{level.intro}</p>
                <button type="button" onClick={() => void startLevel()} disabled={isStarting}>
                  {isStarting ? 'Préparation…' : 'Commencer le niveau'}
                </button>
                {musicError && <p className="level-error" role="status">{musicError}</p>}
              </>
            ) : (
              <>
                <p className="level-eyebrow">Partie terminée</p>
                <h1>Bravo !</h1>
                <p>Tu as attrapé {score} objet{score > 1 ? 's' : ''}.</p>
                <button type="button" onClick={() => navigate('/menu')}>Retour au menu</button>
                <button
                  type="button"
                  onClick={() => {
                    musicStop.current?.()
                    musicStop.current = null
                    setScore(0)
                    setLevelIndex(0)
                    setTimeLeft(LEVELS[0].durationSeconds)
                    setMusicError('')
                    setPhase('intro')
                  }}
                >
                  Rejouer
                </button>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  )
}
