import { ExtrudeGeometry, Path, Shape } from 'three'
import { BASKET_HEIGHT, BASKET_RADIUS } from './gameSimulation'

export const OVEN_WALL_THICKNESS = 0.12
export const OVEN_TOP_THICKNESS = 0.1
export const OVEN_TOP_HOLE_RADIUS = 0.42
export const OVEN_TOP_HOLE_CENTERS: [number, number][] = [
  [-0.52, -0.52],
  [-0.52, 0.52],
  [0.52, -0.52],
  [0.52, 0.52],
]

export function createOvenTopGeometry(): ExtrudeGeometry {
  const shape = new Shape()
  shape.moveTo(-BASKET_RADIUS, -BASKET_RADIUS)
  shape.lineTo(BASKET_RADIUS, -BASKET_RADIUS)
  shape.lineTo(BASKET_RADIUS, BASKET_RADIUS)
  shape.lineTo(-BASKET_RADIUS, BASKET_RADIUS)
  shape.closePath()
  for (const [x, z] of OVEN_TOP_HOLE_CENTERS) {
    const hole = new Path()
    hole.absarc(x, z, OVEN_TOP_HOLE_RADIUS, 0, Math.PI * 2, true)
    shape.holes.push(hole)
  }
  const geometry = new ExtrudeGeometry(shape, { depth: OVEN_TOP_THICKNESS, bevelEnabled: false, curveSegments: 32 })
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(0, BASKET_HEIGHT - OVEN_TOP_THICKNESS, 0)
  return geometry
}
