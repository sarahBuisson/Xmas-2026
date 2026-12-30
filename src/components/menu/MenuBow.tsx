import { useLoader } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo } from 'react'
import { Box3, LoadingManager, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import bowUrl from '../../assets/bow.gltf?url'
import bowBufferUrl from '../../assets/scene.bin?url'

class MenuBowLoader extends GLTFLoader {
  constructor() {
    const manager = new LoadingManager()
    manager.setURLModifier((url) => url.endsWith('/scene.bin') ? bowBufferUrl : url)
    super(manager)
  }
}

export function MenuBow({ color }: { color: string }) {
  const gltf = useLoader(MenuBowLoader, bowUrl)
  const material = useMemo(() => new MeshStandardMaterial({ metalness: 0.15, roughness: 0.4 }), [])
  const { model, center, scale } = useMemo(() => {
    const model = gltf.scene.clone()
    const text = model.getObjectByName('Text')
    text?.parent?.remove(text)

    let hasMesh = false
    model.traverse((child) => {
      if (child instanceof Mesh) {
        child.material = material
        hasMesh = true
      }
    })
    if (!hasMesh) throw new Error('The menu bow model has no mesh.')

    const bounds = new Box3().setFromObject(model)
    const size = bounds.getSize(new Vector3())
    const maxSize = Math.max(size.x, size.y, size.z)
    if (!Number.isFinite(maxSize) || maxSize <= 0) throw new Error('The menu bow model has invalid bounds.')
    return { model, center: bounds.getCenter(new Vector3()), scale: 0.48 / maxSize }
  }, [gltf.scene, material])

  useLayoutEffect(() => {
    material.color.set(color)
  }, [color, material])

  useEffect(() => () => material.dispose(), [material])

  return (
    <group position={[-1.18, 0.29, 0.25]} scale={scale}>
      <primitive object={model} position={[-center.x, -center.y, -center.z]} dispose={null} />
    </group>
  )
}
