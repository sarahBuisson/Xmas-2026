import type { ReactNode } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'

const MATCAP_SIZE = 256

let snowMatcap: CanvasTexture | undefined

function getSnowMatcap(): CanvasTexture {
  if (snowMatcap) return snowMatcap

  const canvas = document.createElement('canvas')
  canvas.width = MATCAP_SIZE
  canvas.height = MATCAP_SIZE
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to paint the snow matcap: 2D canvas is unavailable.')

  const center = MATCAP_SIZE / 2
  const gradient = context.createRadialGradient(center * 0.42, center * 0.34, 0, center, center, center)
  gradient.addColorStop(0, '#ffffff')
  gradient.addColorStop(0.22, '#f8fdff')
  gradient.addColorStop(0.52, '#e5f3fc')
  gradient.addColorStop(0.82, '#b8d3e7')
  gradient.addColorStop(1, '#7898b3')
  context.fillStyle = gradient
  context.fillRect(0, 0, MATCAP_SIZE, MATCAP_SIZE)

  snowMatcap = new CanvasTexture(canvas)
  snowMatcap.colorSpace = SRGBColorSpace
  return snowMatcap
}

export function SnowMaterial(): ReactNode {
  return <meshMatcapMaterial matcap={getSnowMatcap()} />
}
