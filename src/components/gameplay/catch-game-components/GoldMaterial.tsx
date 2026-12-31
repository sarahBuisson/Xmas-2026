import type { ReactNode } from 'react'
import { CanvasTexture, DoubleSide, SRGBColorSpace } from 'three'

const MATCAP_SIZE = 256

let goldMatcap: CanvasTexture | undefined

// The matcap is painted locally so the game does not depend on a remote texture.
function getGoldMatcap(): CanvasTexture {
  if (goldMatcap) return goldMatcap

  const canvas = document.createElement('canvas')
  canvas.width = MATCAP_SIZE
  canvas.height = MATCAP_SIZE
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to paint the gold matcap: 2D canvas is unavailable.')

  const center = MATCAP_SIZE / 2
  const highlightX = MATCAP_SIZE * 0.38
  const highlightY = MATCAP_SIZE * 0.32
  const gradient = context.createRadialGradient(highlightX, highlightY, 0, center, center, center)
  gradient.addColorStop(0, '#fffbe6')
  gradient.addColorStop(0.2, '#ffe9a0')
  gradient.addColorStop(0.5, '#f4d36c')
  gradient.addColorStop(0.8, '#b8862b')
  gradient.addColorStop(1, '#6b470f')
  context.fillStyle = gradient
  context.fillRect(0, 0, MATCAP_SIZE, MATCAP_SIZE)

  goldMatcap = new CanvasTexture(canvas)
  goldMatcap.colorSpace = SRGBColorSpace
  return goldMatcap
}

export function GoldMaterial(): ReactNode {
  return <meshMatcapMaterial matcap={getGoldMatcap()} side={DoubleSide} />
}
