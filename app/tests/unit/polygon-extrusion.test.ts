import { expect, test } from 'vitest'
import type { Polygon } from '../../src/domain/building'
import { extrudePolygon } from '../../src/scene/polygon-extrusion'

const outline: Polygon = [[-2, 1], [4, 1], [4, 7], [1, 4], [-2, 7]]

test('display extrusion preserves the concave footprint and provides distinct side and cap surfaces', () => {
  const original = JSON.stringify(outline)
  const depth = 0.46
  const geometry = extrudePolygon(outline, depth)
  const position = geometry.getAttribute('position')
  const projected = new Set<string>()
  geometry.computeBoundingBox()
  for (let i = 0; i < position.count; i++) {
    projected.add(`${position.getX(i).toFixed(5)},${position.getZ(i).toFixed(5)}`)
  }
  expect(projected).toEqual(new Set(outline.map(([x, z]) => `${x.toFixed(5)},${z.toFixed(5)}`)))
  expect(geometry.boundingBox?.min.y).toBeCloseTo(0)
  expect(geometry.boundingBox?.max.y).toBeCloseTo(depth)
  expect(geometry.groups.map((group) => group.materialIndex)).toEqual([0, 1])
  expect(JSON.stringify(outline)).toEqual(original)
  geometry.dispose()
})
