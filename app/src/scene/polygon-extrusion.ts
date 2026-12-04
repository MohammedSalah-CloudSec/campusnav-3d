import { ExtrudeGeometry, Shape } from 'three'
import type { Polygon } from '../domain/building'

/** Extrude straight along Y. Group 0 contains the caps and group 1 the sides. */
export function extrudePolygon(outline: Polygon, depth: number) {
  const shape = new Shape()
  outline.forEach(([x, z], index) => index === 0 ? shape.moveTo(x, -z) : shape.lineTo(x, -z))
  shape.closePath()
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false, steps: 1 }).rotateX(-Math.PI / 2)
}
