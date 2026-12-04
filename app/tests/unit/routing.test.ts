import { expect, test } from 'vitest'
import { demoBuildings } from '../../src/data/demo-building'
import type { DemoEdge, DemoNavigation } from '../../src/domain/building'
import { routeToDemoRoom, shortestDemoPath } from '../../src/domain/routing'
import { markersForView } from '../../src/scene/floor-layout'

const walking = (from: string, to: string, cost: number): DemoEdge => ({ from, to, cost, kind: 'corridor' })
const graph: DemoNavigation = {
  status: 'demo-only',
  nodes: ['A', 'B', 'C', 'D', 'E'].map((id, x) => ({ id, kind: 'junction', level: 1, position: [x, 0] })),
  edges: [walking('A', 'D', 9), walking('A', 'B', 1), walking('B', 'C', 1), walking('C', 'D', 1)],
  startIds: [],
}

test('picks the lowest total weight, even for a longer sequence of edges', () => {
  expect(shortestDemoPath(graph, 'A', 'D')).toMatchObject({
    status: 'success', cost: 3, edges: graph.edges.slice(1),
    steps: [{ kind: 'walk', level: 1, points: [[0, 0], [1, 0], [2, 0], [3, 0]] }],
  })
})

test('respects direction, detects disconnected and missing nodes, and allows the same node', () => {
  expect(shortestDemoPath(graph, 'D', 'A')).toEqual({ status: 'unreachable' })
  expect(shortestDemoPath(graph, 'A', 'E')).toEqual({ status: 'unreachable' })
  expect(shortestDemoPath(graph, 'A', 'unknown')).toEqual({ status: 'missing-endpoint' })
  expect(shortestDemoPath(graph, 'A', 'A')).toMatchObject({ status: 'success', cost: 0, edges: [], steps: [] })
})

test('breaks equal costs by stable node ordering even when inputs are reversed', () => {
  const edges = [walking('A', 'C', 1), walking('C', 'D', 1), walking('A', 'B', 1), walking('B', 'D', 1)]
  expect(shortestDemoPath({ ...graph, edges, nodes: [...graph.nodes].reverse() }, 'A', 'D'))
    .toMatchObject({ status: 'success', edges: edges.slice(2) })
})

test.each([0, -1, NaN, Infinity])('rejects an invalid edge weight of %s', (cost) => {
  expect(shortestDemoPath({ ...graph, edges: [walking('A', 'D', cost)] }, 'A', 'D'))
    .toEqual({ status: 'invalid-graph' })
})

test('fails closed for inconsistent edge references and duplicate graph IDs', () => {
  for (const invalid of [
    { ...graph, edges: [walking('unknown', 'D', 1)] },
    { ...graph, edges: [...graph.edges, graph.edges[0]!] },
    { ...graph, nodes: [...graph.nodes, graph.nodes[0]!] },
    { ...graph, edges: [{ ...graph.edges[0]!, kind: 'lift' as const }] },
  ]) expect(shortestDemoPath(invalid, 'A', 'D')).toEqual({ status: 'invalid-graph' })
})

test.each(Object.values(demoBuildings))('$name accepts only listed starts and known room approaches', (dataset) => {
  const { id, navigation } = dataset
  expect(routeToDemoRoom(navigation, `${id}-l1-junction-1`, `${id}-101`)).toEqual({ status: 'missing-endpoint' })
  expect(routeToDemoRoom(navigation, `${id}-entrance-1`, 'unknown')).toEqual({ status: 'missing-endpoint' })
  expect(routeToDemoRoom(navigation, `${id}-entrance-1`, `${id}-101`)).toMatchObject({
    status: 'success', steps: [{ kind: 'walk', level: 1 }],
  })
  const route = routeToDemoRoom(navigation, `${id}-entrance-2`, `${id}-401`)
  expect(route).toMatchObject({
    status: 'success', steps: [
      { kind: 'walk', level: 1 }, { kind: 'lift', from: { level: 1 }, to: { level: 4 } }, { kind: 'walk', level: 4 },
    ],
  })
  if (route.status !== 'success') throw new Error('Expected a route')
  const markers = markersForView(dataset.floors, dataset.places, 'exploded', 4, route)
  expect(markers.filter((marker) => marker.kind === 'route-transition')).toMatchObject([
    { level: 1, otherLevel: 4, departure: true }, { level: 4, otherLevel: 1, departure: false },
  ])
  expect(routeToDemoRoom({ ...navigation, edges: [] }, `${id}-entrance-1`, `${id}-101`))
    .toEqual({ status: 'unreachable' })
})
