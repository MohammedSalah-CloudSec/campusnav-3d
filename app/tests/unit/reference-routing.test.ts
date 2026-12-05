import { expect, test } from 'vitest'
import { parseVerifiedGraph, routeToReferenceRoom } from '../../src/domain/reference-routing'
import type { BuildingFloor } from '../../src/domain/building'
import type { Place } from '../../src/domain/explore'

const floors: BuildingFloor[] = [1, 2].map((level) => ({
  level: level === 1 ? 1 : 2,
  slab: [[-10, -8], [10, -8], [10, 8], [-10, 8]],
  rooms: [], corridors: [], connectors: [], entrances: [],
  referenceAreas: [[[-1, -2], [1, -2], [1, 2], [-1, 2]]],
}))
const places: Place[] = [
  { id: 'a', name: 'A', code: 'A', category: 'Space', level: 1, description: '' },
  { id: 'b', name: 'B', code: 'B', category: 'Space', level: 2, description: '' },
]
const nodes = [
  { id: 'start', kind: 'start', level: 1, planXZ: [-5, 4], roomId: 'a' },
  { id: 'land1', kind: 'transition', level: 1, planXZ: [5, 4], connectorId: 'lift' },
  { id: 'land2', kind: 'transition', level: 2, planXZ: [5, 4], connectorId: 'lift' },
  { id: 'end', kind: 'room-approach', level: 2, planXZ: [-5, 4], roomId: 'b' },
]
const edges = [
  { from: 'start', to: 'land1', distanceM: 10, kind: 'walkway', planWaypoints: [[-4, 4]] },
  { from: 'land1', to: 'land2', distanceM: 6, kind: 'lift' },
  { from: 'land2', to: 'end', distanceM: 10, kind: 'walkway', planWaypoints: [] },
]

test('routes using measured distances, verified turns and a matching lift', () => {
  const graph = parseVerifiedGraph({ nodes, edges }, floors, places)!
  expect(routeToReferenceRoom(graph, 'a', 'b')).toMatchObject({
    status: 'success', cost: 26, steps: [
      { kind: 'walk', level: 1, points: [[-5, 4], [-4, 4], [5, 4]] },
      { kind: 'lift' }, { kind: 'walk', level: 2 },
    ],
  })
  expect(routeToReferenceRoom(graph, 'b', 'a')).toEqual({ status: 'missing-endpoint' })
  expect(routeToReferenceRoom({ ...graph, edges: [] }, 'a', 'b')).toEqual({ status: 'unreachable' })
})

test('blocks unchecked lines, drawn obstacles and floor gaps', () => {
  const noLine = edges.map((edge) => ({ ...edge, planWaypoints: undefined }))
  expect(parseVerifiedGraph({ nodes, edges: noLine }, floors, places)?.edges).toHaveLength(1)
  const blocked = nodes.map((node) => ({ ...node, planXZ: [node.planXZ[0], 0] }))
  expect(parseVerifiedGraph({ nodes: blocked, edges }, floors, places)?.edges).toHaveLength(1)
  const notch: BuildingFloor = {
    ...floors[0]!,
    slab: [[-10, -8], [10, -8], [10, 8], [1, 8], [1, 3], [-1, 3], [-1, 8], [-10, 8]],
  }
  expect(parseVerifiedGraph({ nodes, edges }, [notch, floors[1]!], places)?.edges).toHaveLength(2)
})

test('computes Level 1 schematic costs from linework and keeps them separate from metres', () => {
  const sameFloor = [{ ...places[0]! }, { ...places[1]!, level: 1 as const }]
  const drawNodes = [nodes[0]!, { ...nodes[3]!, level: 1, planXZ: [5, 4] }]
  const line = { from: 'start', to: 'end', kind: 'walkway', planWaypoints: [[0, 5]] }
  const graph = parseVerifiedGraph({ units: 'schematic', nodes: drawNodes, edges: [line] }, floors, sameFloor)!
  expect(graph.units).toBe('schematic')
  expect(graph.edges[0]?.cost).toBeCloseTo(2 * Math.hypot(5, 1))
  expect(routeToReferenceRoom(graph, 'a', 'b').status).toBe('success')
  expect(parseVerifiedGraph({ units: 'schematic', nodes: drawNodes, edges: [{ ...line, distanceM: 5 }] }, floors, sameFloor))
    .toBeUndefined()
  expect(parseVerifiedGraph({ units: 'schematic', nodes, edges: [line] }, floors, places)?.edges).toEqual([])
})
