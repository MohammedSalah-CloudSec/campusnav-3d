import type { Doorway, PointXZ, Polygon } from './building'

const epsilon = 1e-7
const turn = (a: PointXZ, b: PointXZ, c: PointXZ) =>
  (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

function onSegment(a: PointXZ, b: PointXZ, point: PointXZ) {
  return Math.abs(turn(a, b, point)) < epsilon
    && point[0] >= Math.min(a[0], b[0]) - epsilon && point[0] <= Math.max(a[0], b[0]) + epsilon
    && point[1] >= Math.min(a[1], b[1]) - epsilon && point[1] <= Math.max(a[1], b[1]) + epsilon
}

export function polygonEdges(outline: Polygon) {
  return outline.map((a, index) => [a, outline[(index + 1) % outline.length]!] as const)
}

export function isPoint(point: PointXZ) {
  return Array.isArray(point) && point.length === 2 && point.every(Number.isFinite)
}

export function isSimplePolygon(outline: Polygon) {
  if (!Array.isArray(outline) || outline.length < 3 || !outline.every(isPoint)) return false
  if (new Set(outline.map((point) => point.join(','))).size !== outline.length) return false
  const edges = polygonEdges(outline)
  const area2 = edges.reduce((sum, [a, b]) => sum + a[0] * b[1] - a[1] * b[0], 0)
  if (!Number.isFinite(area2) || Math.abs(area2) < epsilon) return false

  return !edges.some(([a, b], i) => {
    const previous = edges[(i + edges.length - 1) % edges.length]![0]
    if (onSegment(a, b, previous) || onSegment(previous, a, b)) return true
    return edges.some(([c, d], j) => {
      if (j <= i + 1 || (i === 0 && j === edges.length - 1)) return false
      return properCrossing(a, b, c, d)
        || onSegment(a, b, c) || onSegment(a, b, d) || onSegment(c, d, a) || onSegment(c, d, b)
    })
  })
}

function properCrossing(a: PointXZ, b: PointXZ, c: PointXZ, d: PointXZ) {
  return turn(a, b, c) * turn(a, b, d) < -epsilon && turn(c, d, a) * turn(c, d, b) < -epsilon
}

export function containsPoint(outline: Polygon, point: PointXZ) {
  let inside = false
  for (const [a, b] of polygonEdges(outline)) {
    if (onSegment(a, b, point)) return true
    if ((a[1] > point[1]) !== (b[1] > point[1])
      && point[0] < a[0] + (point[1] - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) inside = !inside
  }
  return inside
}

export function containsPolygon(outer: Polygon, inner: Polygon) {
  const perimeter = polygonEdges(outer)
  return polygonEdges(inner).every(([a, b]) => (
    containsPoint(outer, a) && containsPoint(outer, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])
    && !perimeter.some(([c, d]) => properCrossing(a, b, c, d))
  ))
}

export function polygonsTouch(a: Polygon, b: Polygon) {
  return a.some((point) => containsPoint(b, point)) || b.some((point) => containsPoint(a, point))
    || polygonEdges(a).some(([p, q]) => polygonEdges(b).some(([r, s]) => properCrossing(p, q, r, s)))
}

export function doorwayRange(a: PointXZ, b: PointXZ, door: Doorway) {
  const half = door.width / (2 * Math.hypot(b[0] - a[0], b[1] - a[1]))
  return [door.center - half, door.center + half] as const
}

export function pointAlong(a: PointXZ, b: PointXZ, fraction: number): PointXZ {
  return [a[0] + (b[0] - a[0]) * fraction, a[1] + (b[1] - a[1]) * fraction]
}
