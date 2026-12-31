import { OrbitControls } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { EffectComposer, Outline } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import {
  CuboidCollider,
  CylinderCollider,
  RigidBody,
} from '@react-three/rapier'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Box3, Group, Mesh, Plane, Quaternion, Raycaster, Spherical, Vector2, Vector3 } from 'three'
import { useThree } from '@react-three/fiber'
import { BasketColliders } from './BasketColliders'
import { BasketDecoration } from './BasketDecoration'
import { BasketLiquid } from './BasketLiquid'
import { BasketTilt } from './BasketTilt'
import { OVEN_DOOR_OUTER_EDGE } from './basketHingeMotion'
import { useBasketHingeMotion } from './useBasketHingeMotion'
import { CircularGrid } from './CircularGrid'
import { GIFT_FLAP_OUTER_EDGE } from './giftDimensions'
import { isAboveChampagneBowlBottom } from './champagneGlass'
import { getLiquidShape } from './liquid'
import { isCaughtDroplet } from './liquidObjects'
import { constrainCaughtObject, isWithinBasket } from './basketPhysics'
import { resetObjectDamping, startGroundRoll } from './groundRoll'
import { PhysicsObject } from './PhysicsObject'
import { ShadowProjection } from './ShadowProjection'
import { ObjectVisual } from './ObjectVisual'
import { PickupFlash } from './PickupFlash'
import type { PickupFlashData } from './PickupFlash'
import { SnowballBasket } from './SnowballBasket'
import { SnowFloor } from './SnowFloor'
import { LevelScenery, ThemedFloor } from './LevelScenery'
import { createObstacles } from './sceneryLayout'
import { getSnowballRadius } from './snow'
import { createFinaleRainPositions, FINALE_DURATION, FINALE_FALL_SPEED, FINALE_GIANT_FALL_DURATION, FINALE_GIANT_SCALE, FINALE_RAIN_DURATION } from './finaleRain'
import type { SnowAccessory } from './SnowballBasket'
import type { SnowMark } from './snow'
import {
  BASKET_HEIGHT,
  BASKET_RADIUS,
  captureObject,
  createGameState,
  resolveObjectNote,
  FIELD_HALF_SIZE,
  MAX_GROUND_OBJECTS,
  OBJECT_RADIUS,
  BASKET_SPEED,
  getWarningScale,
  GROUND_Y,
  isOutsideField,
  stepGame,
} from './gameSimulation'
import type { GameObject } from './gameSimulation'
import type { LevelDefinition } from './levelTypes'
import type { IntersectionEnterPayload, RapierRigidBody } from '@react-three/rapier'

const SHADOW_FLATNESS = 0.01

export type GameControlMode = 'keyboard' | 'mouse' | 'mobile'

function isTypingTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && ['BUTTON', 'INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

interface GameSceneProps {
  level: LevelDefinition
  active: boolean
  finale: boolean
  debug: boolean
  controlMode: GameControlMode
  onScore: (object: GameObject, note: number | null) => void
  onMiss: (note: number) => void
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
  controlMode,
  onScore,
  onMiss,
  onToggleDebug,
  onLevelComplete,
  onFinaleComplete,
  onTimeLeft,
}: GameSceneProps) {
  const game = useRef(createGameState())
  const hingeMotion = useBasketHingeMotion(game)
  const keys = useRef(new Set<string>())
  const mouseTarget = useRef(new Vector3())
  const hasMouseTarget = useRef(false)
  const pointerIsOverCanvas = useRef(false)
  const pointer = useRef(new Vector2())
  const raycaster = useRef(new Raycaster())
  const cameraOrbit = useRef(new Spherical())
  const groundPlane = useRef(new Plane(new Vector3(0, 1, 0), -GROUND_Y))
  const basket = useRef<RapierRigidBody>(null)
  const objectBodies = useRef(new Map<number, RapierRigidBody>())
  const shadowGroups = useRef(new Map<number, Group>())
  const forward = useRef(new Vector3())
  const shadowRotation = useRef(new Quaternion())
  const snowballRotation = useRef(new Quaternion())
  const snowballVisualRotation = useRef(new Quaternion())
  const elapsed = useRef(0)
  const lastReportedTime = useRef(level.durationSeconds)
  const completionReported = useRef(false)
  const pickupSequence = useRef(0)
  const snowMarks = useRef<SnowMark[]>([])
  const [objects, setObjects] = useState<GameObject[]>([])
  const [snowAccessories, setSnowAccessories] = useState<SnowAccessory[]>([])
  const [snowballsCaught, setSnowballsCaught] = useState(0)
  const [shadowSelection, setShadowSelection] = useState<Mesh[]>([])
  const [pickupBurst, setPickupBurst] = useState<{ id: number; color: string; position: Vector3 } | null>(null)
  const [pickupFlashes, setPickupFlashes] = useState<PickupFlashData[]>([])
  const isSnowLevel = level.basket.style === 'snowball'
  const obstacles = useMemo(() => createObstacles(level.scenery.obstacles, Math.random), [level.scenery.obstacles])
  const fieldShape = level.fieldShape
  const basketFootprint = level.basket.style === 'gift'
    ? (fieldShape === 'circle' ? Math.hypot(GIFT_FLAP_OUTER_EDGE, BASKET_RADIUS) : GIFT_FLAP_OUTER_EDGE)
    : level.basket.style === 'oven'
      ? (fieldShape === 'circle' ? Math.hypot(OVEN_DOOR_OUTER_EDGE, BASKET_RADIUS) : OVEN_DOOR_OUTER_EDGE)
      : BASKET_RADIUS
  const snowballRadius = getSnowballRadius(snowballsCaught)
  const { camera, gl } = useThree()

  const consumeSnowMarks = useCallback(() => snowMarks.current.splice(0), [])
  const removePickupFlash = useCallback((id: number) => {
    setPickupFlashes((flashes) => flashes.filter((flash) => flash.id !== id))
  }, [])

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

      if (controlMode === 'mobile') return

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
  }, [controlMode, onToggleDebug, clearGroundObjects])

  useEffect(() => {
    const canvas = gl.domElement
    const updatePointer = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect()
      if (bounds.width === 0 || bounds.height === 0) return false
      pointer.current.set(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
      )
      return true
    }
    const onPointerMove = (event: PointerEvent) => {
      if (controlMode !== 'mouse' || !updatePointer(event)) return
      pointerIsOverCanvas.current = true
    }
    const onPointerDown = (event: PointerEvent) => {
      if (controlMode !== 'mobile' || !updatePointer(event)) return
      raycaster.current.setFromCamera(pointer.current, camera)
      hasMouseTarget.current = raycaster.current.ray.intersectPlane(groundPlane.current, mouseTarget.current) !== null
    }
    const clearPointerTarget = () => {
      pointerIsOverCanvas.current = false
      hasMouseTarget.current = false
    }
    const onPointerLeave = () => {
      if (controlMode === 'mouse') clearPointerTarget()
    }

    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointerleave', onPointerLeave)
    clearPointerTarget()
    return () => {
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [camera, controlMode, gl])

  const handleBasketIntersection = useCallback(({ other }: IntersectionEnterPayload) => {
    if (!active || !other.rigidBody) return

    const id = [...objectBodies.current.entries()]
      .find(([, body]) => body.handle === other.rigidBody?.handle)?.[0]
    if (id === undefined) return

    const position = other.rigidBody.translation()
    if (!isSnowLevel && (position.y - GROUND_Y > BASKET_HEIGHT + OBJECT_RADIUS + 0.05 ||
      (level.basket.style === 'champagne' && !isAboveChampagneBowlBottom(position.y - GROUND_Y)) ||
      !isWithinBasket(position.x, position.z, game.current.basket, level.basket.style))) return

    const object = game.current.objects.find((entry) => entry.id === id)
    if (object && captureObject(game.current, id)) {
      if (object.grounded) resetObjectDamping(other.rigidBody)
      if (level.liquid && isCaughtDroplet(object)) {
        game.current.objects = game.current.objects.filter((entry) => entry.id !== id)
      } else if (isSnowLevel) {
        if (object.kind === 'snowball') {
          setSnowballsCaught((count) => count + 1)
        } else {
          const currentRadius = getSnowballRadius(
            game.current.caughtObjects.filter((caught) => caught.kind === 'snowball').length,
          )
          const direction = new Vector3(
            position.x - game.current.basket.x,
            position.y - GROUND_Y - currentRadius,
            position.z - game.current.basket.z,
          )
          if (direction.lengthSq() < 0.0001) direction.set(0, 1, 0)
          direction.normalize().applyQuaternion(snowballVisualRotation.current.clone().invert())
          setSnowAccessories((current) => [...current, {
            object,
            direction: [direction.x, direction.y, direction.z],
          }])
        }
        game.current.objects = game.current.objects.filter((entry) => entry.id !== id)
      }
      const pickupId = pickupSequence.current++
      const rotation = other.rigidBody.rotation()
      setPickupFlashes((flashes) => [...flashes, {
        id: pickupId,
        object,
        position: new Vector3(position.x, position.y, position.z),
        rotation: new Quaternion(rotation.x, rotation.y, rotation.z, rotation.w),
      }])
      setPickupBurst({
        id: pickupId,
        color: object.color,
        position: new Vector3(position.x, position.y, position.z),
      })
      setObjects([...game.current.objects])
      onScore(object, resolveObjectNote(game.current, object, level.melody))
    }
  }, [active, isSnowLevel, level.basket.style, level.liquid, level.melody, onScore])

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

    let movement = { x: 0, z: 0 }
    if (controlMode === 'keyboard') {
      movement = {
        x: forward.current.x * vertical - forward.current.z * horizontal,
        z: forward.current.z * vertical + forward.current.x * horizontal,
      }
    } else if (controlMode === 'mouse') {
      const orbit = cameraOrbit.current.setFromVector3(camera.position)
      orbit.theta -= horizontal * delta * 1.5
      orbit.phi = Math.max(0.2, Math.min(Math.PI / 2.1, orbit.phi - vertical * delta * 1.2))
      camera.position.setFromSpherical(orbit)
      camera.lookAt(0, 0, 0)

      if (pointerIsOverCanvas.current) {
        raycaster.current.setFromCamera(pointer.current, camera)
        hasMouseTarget.current = raycaster.current.ray.intersectPlane(groundPlane.current, mouseTarget.current) !== null
      }

      if (hasMouseTarget.current) {
        const target = mouseTarget.current
        const x = target.x - game.current.basket.x
        const z = target.z - game.current.basket.z
        const distance = Math.hypot(x, z)
        if (distance > BASKET_SPEED * delta) {
          movement = { x: x / distance, z: z / distance }
        }
      }
    } else if (hasMouseTarget.current) {
      const x = mouseTarget.current.x - game.current.basket.x
      const z = mouseTarget.current.z - game.current.basket.z
      const distance = Math.hypot(x, z)
      if (distance > BASKET_SPEED * delta) {
        movement = { x: x / distance, z: z / distance }
      } else {
        hasMouseTarget.current = false
      }
    }

    const result = stepGame(
      game.current,
      delta,
      movement,
      Math.random,
      level.spawnInterval,
      level.objects,
      level.melody,
      level.spawnBurst,
      isSnowLevel ? getSnowballRadius(game.current.caughtObjects.filter((object) => object.kind === 'snowball').length) : basketFootprint,
      fieldShape,
      obstacles,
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
    const depositedIds = new Set<number>()

    for (const object of game.current.objects) {
      const body = objectBodies.current.get(object.id)
      if (!body) continue

      const position = body.translation()
      if (object.caught) {
        constrainCaughtObject(body, game.current.basket, level.basket.style)
      } else {
        if (!object.grounded && position.y <= GROUND_Y + OBJECT_RADIUS + 0.03) {
          if (!object.fallingOff && !isOutsideField(position.x, position.z, fieldShape)) {
            const note = resolveObjectNote(game.current, object, level.melody)
            if (note !== null) onMiss(note)
          }
          if (isSnowLevel && object.kind === 'snowball' &&
            !isOutsideField(position.x, position.z, fieldShape)) {
            snowMarks.current.push({ x: position.x, z: position.z, radius: 0.7, kind: 'deposit' })
            depositedIds.add(object.id)
          } else {
            groundedIds.add(object.id)
            if (!object.fallingOff && !isOutsideField(position.x, position.z, fieldShape)) {
              startGroundRoll(body)
            }
          }
        }
        if (!object.fallingOff && isOutsideField(position.x, position.z, fieldShape, OBJECT_RADIUS)) {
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
    if (expiredIds.size > 0 || depositedIds.size > 0) {
      game.current.objects = game.current.objects.filter((object) => !expiredIds.has(object.id) && !depositedIds.has(object.id))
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
      <LevelScenery scenery={level.scenery} obstacles={obstacles} />
      {level.scenery.floor === 'snow' ? (
        <SnowFloor game={game} consumeMarks={consumeSnowMarks} radius={snowballRadius} active={active} shape={fieldShape} />
      ) : level.scenery.floor !== 'default' ? (
        <ThemedFloor style={level.scenery.floor} shape={fieldShape} />
      ) : (
        <>
          {fieldShape === 'circle'
            ? <CircularGrid color={level.scenery.grid} />
            : <gridHelper
              args={[FIELD_HALF_SIZE * 2, 12, level.scenery.grid, level.scenery.gridFade]}
              position={[0, GROUND_Y + 0.01, 0]}
            />}
          <mesh position={[0, GROUND_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            {fieldShape === 'circle'
              ? <circleGeometry args={[FIELD_HALF_SIZE, 128]} />
              : <planeGeometry args={[FIELD_HALF_SIZE * 2, FIELD_HALF_SIZE * 2]} />}
            <meshStandardMaterial color={level.scenery.ground} />
          </mesh>
        </>
      )}
      <RigidBody type="fixed" colliders={false}>
        {fieldShape === 'circle'
          ? <CylinderCollider args={[0.1, FIELD_HALF_SIZE]} position={[0, GROUND_Y - 0.1, 0]} friction={0.8} />
          : <CuboidCollider args={[FIELD_HALF_SIZE, 0.1, FIELD_HALF_SIZE]} position={[0, GROUND_Y - 0.1, 0]} friction={0.8} />}
      </RigidBody>
      <RigidBody ref={basket} type="kinematicPosition" colliders={false} position={[0, GROUND_Y, 0]}>
        {isSnowLevel
          ? <SnowballBasket radius={snowballRadius} accessories={snowAccessories} game={game} rotation={snowballRotation} visualRotation={snowballVisualRotation} onIntersectionEnter={handleBasketIntersection} />
          : (
            <BasketTilt game={game}>
              <BasketDecoration level={level} hingeMotion={hingeMotion} />
              {level.liquid && (
                <BasketLiquid
                  game={game}
                  objectBodies={objectBodies}
                  dropFlatness={level.liquid.dropFlatness}
                  color={level.liquid.color}
                  opacity={level.liquid.opacity}
                  shape={getLiquidShape(level.basket.style)}
                />
              )}
            </BasketTilt>
          )}
        {!isSnowLevel && (
          <BasketColliders
            hingeMotion={hingeMotion}
            style={level.basket.style}
            onIntersectionEnter={handleBasketIntersection}
            debug={debug}
          />
        )}
      </RigidBody>
      {objects.map((object) => (
        <PhysicsObject
          key={object.id}
          object={object}
          onBodyRef={registerObjectBody}
          liquidColor={level.liquid?.color}
          liquidOpacity={level.liquid?.opacity}
        />
      ))}
      {objects.filter((object) => !object.grounded && !object.caught).map((object) => (
        <ShadowProjection key={`shadow-${object.id}`} object={object} onGroupRef={registerShadowGroup} />
      ))}
      <OrbitControls
        target={[0, 0, 0]}
        enablePan={false}
        enableRotate={controlMode === 'keyboard'}
        autoRotate
        autoRotateSpeed={0.25}
        minDistance={8}
        maxDistance={25}
        minPolarAngle={0.2}
        maxPolarAngle={Math.PI / 2.1}
      />
      {pickupBurst && <PickupBurst key={pickupBurst.id} burst={pickupBurst} />}
      {pickupFlashes.map((flash) => (
        <PickupFlash key={flash.id} flash={flash} onComplete={removePickupFlash} />
      ))}
      {finale && <FinaleRain level={level} onComplete={onFinaleComplete} />}
      <EffectComposer autoClear={false}>
        <Outline
          selection={shadowSelection}
          visibleEdgeColor="#FF323f"
          hiddenEdgeColor="#FF323f"

          edgeStrength={2}
          blendFunction={BlendFunction.ALPHA}
          blur={false}
          xRay
        />
      </EffectComposer>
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

function FinaleRain({ level, onComplete }: { level: LevelDefinition; onComplete: () => void }) {
  const groups = useRef<Array<Group | null>>([])
  const giant = useRef<Group>(null)
  const giantLandingY = useRef<number | null>(null)
  const elapsed = useRef(0)
  const completed = useRef(false)
  const [positions] = useState(() => createFinaleRainPositions(level.fieldShape))
  const colors = ['#ffcc4d', '#ff6584', '#78dbff', '#a88bff', '#79e2a2']

  useFrame((_, delta) => {
    elapsed.current += delta
    groups.current.forEach((group, index) => {
      if (!group) return
      group.position.y = Math.max(GROUND_Y, positions[index].y - elapsed.current * FINALE_FALL_SPEED)
      group.rotation.x += delta * (0.7 + index % 4 * 0.2)
      group.rotation.z += delta * (0.5 + index % 3 * 0.2)
    })
    if (giant.current && elapsed.current >= FINALE_RAIN_DURATION) {
      giant.current.visible = true
      if (giantLandingY.current === null) {
        giant.current.updateWorldMatrix(true, true)
        const bounds = new Box3().setFromObject(giant.current)
        if (!bounds.isEmpty()) {
          giantLandingY.current = giant.current.position.y + GROUND_Y - bounds.min.y
        }
      }
      const progress = Math.min((elapsed.current - FINALE_RAIN_DURATION) / FINALE_GIANT_FALL_DURATION, 1)
      giant.current.position.y = (giantLandingY.current ?? GROUND_Y) + 12 * (1 - progress)
    }
    if (!completed.current && elapsed.current >= FINALE_DURATION) {
      completed.current = true
      onComplete()
    }
  })

  return (
    <>
      {positions.map(({ x, y, z }, index) => (
          <group
            key={index}
            ref={(group) => { groups.current[index] = group }}
            position={[x, y, z]}
          >
            <ObjectVisual
              kind={level.objects[index % level.objects.length]}
              color={colors[index % colors.length]}
              liquidColor={level.liquid?.color}
            />
          </group>
      ))}
      <group ref={giant} position={[0, GROUND_Y + 12, 0]} scale={FINALE_GIANT_SCALE} visible={false}>
        <ObjectVisual kind={level.objects[0]} color={colors[0]} liquidColor={level.liquid?.color} />
      </group>
    </>
  )
}
