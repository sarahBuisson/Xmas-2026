import { beforeEach, describe, expect, it, vi } from 'vitest'
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, Quaternion, Vector3 } from 'three'
import { PickupFlash } from './catch-game-components/PickupFlash'
import type { GameObject } from './catch-game-components/gameSimulation'

const hooks = vi.hoisted(() => ({
  refs: [] as Array<{ current: unknown }>,
  frames: [] as Array<(state: unknown, delta: number) => void>,
}))

vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>()
  return {
    ...react,
    useRef: (initial: unknown) => {
      const ref = { current: initial }
      hooks.refs.push(ref)
      return ref
    },
  }
})

vi.mock('@react-three/fiber', () => ({
  useFrame: (callback: (state: unknown, delta: number) => void) => hooks.frames.push(callback),
}))

describe('pickup flash', () => {
  beforeEach(() => {
    hooks.refs.length = 0
    hooks.frames.length = 0
  })

  it('animates both silhouette layers and removes each flash once', () => {
    const object: GameObject = {
      id: 17,
      x: 0,
      y: 0,
      z: 0,
      rotation: [0, 0, 0],
      kind: 'cookie',
      color: '#ffffff',
      grounded: false,
      caught: true,
      fallingOff: false,
    }
    const position = new Vector3(1, 2, 3)
    const rotation = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), 0.5)
    const onComplete = vi.fn()
    const element = PickupFlash({ flash: { id: 3, object, position, rotation }, onComplete })
    const core = new Group()
    const halo = new Group()
    const coreMaterial = new MeshBasicMaterial({ transparent: true, opacity: 0 })
    const haloMaterial = new MeshBasicMaterial({ transparent: true, opacity: 0 })
    const coreMesh = new Mesh(new BoxGeometry(), coreMaterial)
    const haloMesh = new Mesh(new BoxGeometry(), haloMaterial)
    core.add(coreMesh)
    halo.add(haloMesh)
    hooks.refs[0].current = core
    hooks.refs[1].current = halo

    expect(element.props.position).toBe(position)
    expect(element.props.quaternion).toBe(rotation)
    expect(element.props.children[0].props.children.props).toMatchObject({
      kind: 'cookie',
      variant: 17,
      silhouette: true,
    })

    hooks.frames[0](null, 0.15)
    expect(core.scale.x).toBeCloseTo(1.3)
    expect(halo.scale.x).toBeCloseTo(1.7)
    expect(coreMaterial.opacity).toBeGreaterThan(haloMaterial.opacity)
    expect(haloMaterial.opacity).toBeGreaterThan(0)
    expect(coreMaterial.depthTest).toBe(false)
    expect(haloMaterial.depthTest).toBe(false)
    expect(onComplete).not.toHaveBeenCalled()

    hooks.frames[0](null, 0.45)
    hooks.frames[0](null, 0.1)
    expect(onComplete).toHaveBeenCalledOnce()
    expect(onComplete).toHaveBeenCalledWith(3)

    coreMesh.geometry.dispose()
    haloMesh.geometry.dispose()
    coreMaterial.dispose()
    haloMaterial.dispose()
  })
})
