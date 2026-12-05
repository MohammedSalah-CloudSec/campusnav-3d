import { expect, test } from 'vitest'
import { loadTestGraph } from '../../src/data/local-routing-fixture'
import type { BuildingFloor, Polygon } from '../../src/domain/building'
import { levels } from '../../src/domain/explore'

function floors(slab: Polygon): BuildingFloor[] {
  return levels.map((level) => ({ level, slab, rooms: [], corridors: [], entrances: [], connectors: [] }))
}

test('enables the synthetic graph only if route marks fit on the floor slabs', () => {
  expect(loadTestGraph(floors([[0, -4], [20, -4], [20, 10], [0, 10]]))).toBeDefined()
  expect(loadTestGraph(floors([[0, -4], [15.5, -4], [15.5, 10], [0, 10]]))).toBeUndefined()
})

test('rejects a route strip that crosses a concave gap even when the endpoints fit', () => {
  const notchedSlab: Polygon = [[0, -4], [20, -4], [20, 10], [13, 10], [13, 3], [12, 3], [12, 10], [0, 10]]
  expect(loadTestGraph(floors(notchedSlab))).toBeUndefined()
})
