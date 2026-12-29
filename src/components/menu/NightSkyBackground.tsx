import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'

const CENTER_COLOR = '#34569c'
const MIDDLE_COLOR = '#1a2c5e'
const EDGE_COLOR = '#080f2b'
const TEXTURE_SIZE = 512

// Painted as a scene background rather than in CSS: the menu canvas is opaque.
export function NightSkyBackground() {
  const texture = useMemo(() => createNightSkyTexture(), [])
  useEffect(() => () => texture.dispose(), [texture])

  return <primitive attach="background" object={texture} />
}

function createNightSkyTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = TEXTURE_SIZE
  canvas.height = TEXTURE_SIZE
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D context is unavailable')

  const center = TEXTURE_SIZE / 2
  const gradient = context.createRadialGradient(center, center, 0, center, center, center * Math.SQRT2)
  gradient.addColorStop(0, CENTER_COLOR)
  gradient.addColorStop(0.45, MIDDLE_COLOR)
  gradient.addColorStop(1, EDGE_COLOR)
  context.fillStyle = gradient
  context.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}
