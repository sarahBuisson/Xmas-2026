import { OrbitControls } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { EffectComposer, Outline } from '@react-three/postprocessing'
import {
  CuboidCollider,
  RigidBody,
} from '@react-three/rapier'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Group, Mesh, Quaternion, Vector3 } from 'three'
import { BasketColliders } from './BasketColliders'
import { BasketDecoration } from './BasketDecoration'
import { BasketLiquid } from './BasketLiquid'
import { isAboveChampagneBowlBottom } from './champagneGlass'
import { getLiquidShape } from './liquid'
import { constrainCaughtObject, isWithinBasket } from './basketPhysics'
import { PhysicsObject } from './PhysicsObject'
import { ShadowProjection } from './ShadowProjection'
import { ObjectVisual } from './ObjectVisual'
import {
  BASKET_HEIGHT,
  captureObject,
  createGameState,
  FIELD_HALF_SIZE,
  MAX_GROUND_OBJECTS,
  OBJECT_RADIUS,
  getWarningScale,
  GROUND_Y,
  stepGame,
} from './gameSimulation'
import type { GameObject } from './gameSimulation'
import type { LevelDefinition } from './levelTypes'
import type { IntersectionEnterPayload, RapierRigidBody } from '@react-three/rapier'

const SHADOW_FLATNESS = 0.01

function isTypingTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && ['BUTTON', 'INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

interface GameSceneProps {
  level: LevelDefinition
  active: boolean
  finale: boolean
  debug: boolean
  onScore: (object: GameObject) => void
  onToggleDebug: () => void
  onLevelComplete: () => void
  onFinaleComplete: () => void
  onTimeLeft: (seconds: number) => void
}

export function GameScene({
  level,
  active,
  finale,
  debug,
  onScore,
  onToggleDebug,
  onLevelComplete,
  onFinaleComplete,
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
  const pickupSequence = useRef(0)
  const [objects, setObjects] = useState<GameObject[]>([])
  const [shadowSelection, setShadowSelection] = useState<Mesh[]>([])
  const [pickupBurst, setPickupBurst] = useState<{ id: number; color: string; position: Vector3 } | null>(null)

  const registerObjectBody = useCallback((id: number, body: RapierRigidBody | null) => {
    if (body) objectBodies.current.set(id, body)
    else objectBodies.current.delete(id)
  }, [])
  const registerShadowGroup = useCallback((id: number, group: Group | null) => {
    if (group) shadowGroups.current.set(id, group)
    else shadowGroups.current.delete(id)

    const meshes: Mesh[] = []
    shadowGroups.current.forEach((shadow) => {
      shadow.traverse((child) => {
        if (child instanceof Mesh) meshes.push(child)
      })
    })
    setShadowSelection(meshes)
  }, [])

  const clearGroundObjects = useCallback(() => {
    game.current.objects = game.current.objects.filter((object) => !object.grounded || object.caught)
    setObjects([...game.current.objects])
  }, [])

  useEffect(() => {
    const supported = new Set(['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'z', 'q', 's', 'd', 'w', 'a'])
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && !isTypingTarget(event.target)) {
        clearGroundObjects()
        return
      }

      if (event.key === 'F3' || (event.key.toLowerCase() === 'x' && !event.repeat && !isTypingTarget(event.target))) {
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
  }, [onToggleDebug, clearGroundObjects])

  const handleBasketIntersection = useCallback(({ other }: IntersectionEnterPayload) => {
    if (!active || !other.rigidBody) return

    const id = [...objectBodies.current.entries()]
      .find(([, body]) => body.handle === other.rigidBody?.handle)?.[0]
    if (id === undefined) return

    const position = other.rigidBody.translation()
    if (position.y - GROUND_Y > BASKET_HEIGHT + OBJECT_RADIUS + 0.05 ||
      (level.basket.style === 'champagne' && !isAboveChampagneBowlBottom(position.y - GROUND_Y)) ||
      !isWithinBasket(position.x, position.z, game.current.basket, level.basket.style)) return

    const object = game.current.objects.find((entry) => entry.id === id)
    if (object && captureObject(game.current, id)) {
      setPickupBurst({
        id: pickupSequence.current++,
        color: object.color,
        position: new Vector3(position.x, position.y, position.z),
      })
      setObjects([...game.current.objects])
      onScore(object)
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
      level.melody,
      level.spawnBurst,
    )

    basket.current?.setNextKinematicTranslation({
      x: game.current.basket.x,
      y: GROUND_Y,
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
        if (!object.grounded && position.y <= GROUND_Y + OBJECT_RADIUS + 0.03) groundedIds.add(object.id)
        if (!object.fallingOff &&
          (Math.abs(position.x) > FIELD_HALF_SIZE + OBJECT_RADIUS ||
            Math.abs(position.z) > FIELD_HALF_SIZE + OBJECT_RADIUS)) {
          fallingOffIds.add(object.id)
        }
      }

      if (object.fallingOff && position.y < GROUND_Y - 2) expiredIds.add(object.id)

      const shadow = shadowGroups.current.get(object.id)
      if (shadow) {
        shadow.position.set(position.x, GROUND_Y + 0.025, position.z)
        const rotation = body.rotation()
        shadowRotation.current.set(rotation.x, rotation.y, rotation.z, rotation.w)
        shadow.children[0]?.quaternion.copy(shadowRotation.current)
        const warningScale = getWarningScale(position.y)
        shadow.scale.set(warningScale, warningScale * SHADOW_FLATNESS, warningScale)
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
        position={[0, GROUND_Y + 0.01, 0]}
      />
      <mesh position={[0, GROUND_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[FIELD_HALF_SIZE * 2, FIELD_HALF_SIZE * 2]} />
        <meshStandardMaterial color={level.scenery.ground} />
      </mesh>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[FIELD_HALF_SIZE, 0.1, FIELD_HALF_SIZE]} position={[0, GROUND_Y - 0.1, 0]} friction={0.8} />
      </RigidBody>
      <RigidBody ref={basket} type="kinematicPosition" colliders={false}>
        <BasketDecoration level={level} />
        {level.liquid && (
          <BasketLiquid
            game={game}
            objectBodies={objectBodies}
            dropFlatness={level.liquid.dropFlatness}
            shape={getLiquidShape(level.basket.style)}
          />
        )}
        <BasketColliders
          style={level.basket.style}
          onIntersectionEnter={handleBasketIntersection}
          debug={debug}
        />
      </RigidBody>
      {objects.map((object) => (
        <PhysicsObject
          key={object.id}
          object={object}
          onBodyRef={registerObjectBody}
          visible={debug || !(level.liquid && object.caught)}
        />
      ))}
      {objects.filter((object) => !object.grounded && !object.caught).map((object) => (
        <ShadowProjection key={`shadow-${object.id}`} object={object} onGroupRef={registerShadowGroup} />
      ))}
      <OrbitControls target={[0, 0, 0]} enablePan={false} minDistance={8} maxDistance={25} minPolarAngle={0.2} maxPolarAngle={Math.PI / 2.1} />
      {pickupBurst && <PickupBurst key={pickupBurst.id} burst={pickupBurst} />}
      {finale && <FinaleRain level={level} />}
      <EffectComposer autoClear={false}>
        <Outline
          selection={shadowSelection}
          visibleEdgeColor="#fff0c2"
          hiddenEdgeColor="#fff0c2"
          edgeStrength={3}
          blur={false}
          xRay
        />
      </EffectComposer>
      {finale && <FinaleTimer onComplete={onFinaleComplete} />}
    </>
  )
}

function PickupBurst({
  burst,
}: {
  burst: { color: string; position: Vector3 }
}) {
  const group = useRef<Group>(null)
  const elapsed = useRef(0)

  useFrame((_, delta) => {
    elapsed.current += delta
    const progress = Math.min(elapsed.current / 0.65, 1)
    const parent = group.current
    if (!parent) return

    parent.children.forEach((particle, index) => {
      const angle = index * Math.PI * 2 / parent.children.length
      const distance = progress * (0.25 + (index % 3) * 0.08)
      particle.position.set(Math.cos(angle) * distance, progress * (0.35 + (index % 4) * 0.08), Math.sin(angle) * distance)
      particle.scale.setScalar(1 - progress)
    })
    parent.visible = progress < 1
  })

  return (
    <group ref={group} position={burst.position}>
      {Array.from({ length: 12 }, (_, index) => (
        <mesh key={index}>
          <sphereGeometry args={[0.045, 6, 6]} />
          <meshBasicMaterial color={index % 3 === 0 ? '#fff0c2' : burst.color} />
        </mesh>
      ))}
    </group>
  )
}

function FinaleRain({ level }: { level: LevelDefinition }) {
  const groups = useRef<Array<Group | null>>([])
  const elapsed = useRef(0)
  const colors = ['#ffcc4d', '#ff6584', '#78dbff', '#a88bff', '#79e2a2']

  useFrame((_, delta) => {
    elapsed.current += delta
    groups.current.forEach((group, index) => {
      if (!group) return
      group.position.y = Math.max(GROUND_Y, 12 + index * 0.05 - elapsed.current * 4)
      group.rotation.x += delta * (0.7 + index % 4 * 0.2)
      group.rotation.z += delta * (0.5 + index % 3 * 0.2)
    })
  })

  return (
    <>
      {Array.from({ length: 96 }, (_, index) => (
        <group
          key={index}
          ref={(group) => { groups.current[index] = group }}
          position={[((index * 37) % 120) / 10 - 6, 10, ((index * 53) % 120) / 10 - 6]}
        >
          <ObjectVisual
            kind={level.objects[index % level.objects.length]}
            color={colors[index % colors.length]}
          />
        </group>
      ))}
    </>
  )
}

function FinaleTimer({ onComplete }: { onComplete: () => void }) {
  const elapsed = useRef(0)
  const completed = useRef(false)
  useFrame((_, delta) => {
    elapsed.current += delta
    if (!completed.current && elapsed.current >= 4.5) {
      completed.current = true
      onComplete()
    }
  })
  return null
}
