import { OrbitControls } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import {
  CuboidCollider,
  RigidBody,
} from '@react-three/rapier'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Group, Quaternion, Vector3 } from 'three'
import { BasketColliders } from './BasketColliders'
import { BasketDecoration } from './BasketDecoration'
import { constrainCaughtObject, isWithinBasket } from './basketPhysics'
import { PhysicsObject } from './PhysicsObject'
import { ShadowProjection } from './ShadowProjection'
import {
  BASKET_HEIGHT,
  captureObject,
  createGameState,
  FIELD_HALF_SIZE,
  MAX_GROUND_OBJECTS,
  OBJECT_RADIUS,
  getWarningScale,
  stepGame,
} from './gameSimulation'
import type { GameObject } from './gameSimulation'
import type { LevelDefinition } from './levelTypes'
import type { IntersectionEnterPayload, RapierRigidBody } from '@react-three/rapier'

interface GameSceneProps {
  level: LevelDefinition
  active: boolean
  debug: boolean
  onScore: () => void
  onToggleDebug: () => void
  onLevelComplete: () => void
  onTimeLeft: (seconds: number) => void
}

export function GameScene({
  level,
  active,
  debug,
  onScore,
  onToggleDebug,
  onLevelComplete,
  onTimeLeft,
}: GameSceneProps) {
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
    if (!active || !other.rigidBody) return

    const id = [...objectBodies.current.entries()]
      .find(([, body]) => body.handle === other.rigidBody?.handle)?.[0]
    if (id === undefined) return

    const position = other.rigidBody.translation()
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
    const horizontal = Number(held.has('arrowright') || held.has('d')) -
      Number(held.has('arrowleft') || held.has('q') || held.has('a'))
    const vertical = Number(held.has('arrowup') || held.has('z') || held.has('w')) -
      Number(held.has('arrowdown') || held.has('s'))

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
