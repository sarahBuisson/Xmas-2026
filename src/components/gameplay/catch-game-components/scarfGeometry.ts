import { BufferGeometry, CubicBezierCurve3, CurvePath, Float32BufferAttribute, Vector3 } from 'three'

const RIBBON_WIDTH = 0.105
const RIBBON_THICKNESS = 0.018
const RIBBON_CURVATURE = -2.5
const RIBBON_SEGMENTS = 96

export function createScarfGeometry(): BufferGeometry {
  const path = new CurvePath<Vector3>()
  path.add(new CubicBezierCurve3(
    new Vector3(-0.15, -0.23, -0.018),
    new Vector3(-0.08, -0.12, -0.018),
    new Vector3(0.13, 0.07, -0.018),
    new Vector3(0.105, 0.15, -0.012),
  ))
  path.add(new CubicBezierCurve3(
    new Vector3(0.105, 0.15, -0.012),
    new Vector3(0.08, 0.27, -0.006),
    new Vector3(-0.08, 0.27, 0.006),
    new Vector3(-0.105, 0.15, 0.012),
  ))
  path.add(new CubicBezierCurve3(
    new Vector3(-0.105, 0.15, 0.012),
    new Vector3(-0.13, 0.07, 0.018),
    new Vector3(0.08, -0.12, 0.018),
    new Vector3(0.15, -0.23, 0.018),
  ))

  const vertices: number[] = []
  const indices: number[] = []
  for (let index = 0; index <= RIBBON_SEGMENTS; index++) {
    const progress = index / RIBBON_SEGMENTS
    const point = path.getPoint(progress)
    point.z += RIBBON_CURVATURE * point.x ** 2
    const tangent = path.getTangent(progress)
    const widthDirection = new Vector3(-tangent.y, tangent.x, 0).normalize().multiplyScalar(RIBBON_WIDTH / 2)
    vertices.push(
      point.x + widthDirection.x, point.y + widthDirection.y, point.z + RIBBON_THICKNESS / 2,
      point.x - widthDirection.x, point.y - widthDirection.y, point.z + RIBBON_THICKNESS / 2,
      point.x + widthDirection.x, point.y + widthDirection.y, point.z - RIBBON_THICKNESS / 2,
      point.x - widthDirection.x, point.y - widthDirection.y, point.z - RIBBON_THICKNESS / 2,
    )
    if (index < RIBBON_SEGMENTS) {
      const first = index * 4
      indices.push(
        first, first + 1, first + 4, first + 1, first + 5, first + 4,
        first + 2, first + 6, first + 3, first + 3, first + 6, first + 7,
        first, first + 4, first + 2, first + 2, first + 4, first + 6,
        first + 1, first + 3, first + 5, first + 3, first + 7, first + 5,
      )
    }
  }

  const end = RIBBON_SEGMENTS * 4
  indices.push(0, 2, 1, 1, 2, 3, end, end + 1, end + 2, end + 1, end + 3, end + 2)

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}
