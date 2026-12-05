import type { BuildingFloor, DemoNavigation, PointXZ } from '../domain/building'
import type { Place, StartPoint } from '../domain/explore'
import { containsPolygon } from '../domain/polygon'

// Floor-local drawing coordinates for visual testing only. Costs are arbitrary.
export const testDestinations: readonly Place[] = [
  { id: 'test-alpha', code: 'TEST-A', name: 'Test checkpoint Alpha', category: 'Space', level: 1, description: 'Synthetic same-floor endpoint.' },
  { id: 'test-bravo', code: 'TEST-B', name: 'Test checkpoint Bravo', category: 'Space', level: 3, description: 'Synthetic cross-floor endpoint.' },
]

export const testStarts: readonly StartPoint[] = [{ id: 'test-start', name: 'Test origin', level: 1 }]

const testGraph: DemoNavigation = {
  status: 'demo-only',
  startIds: ['test-start'],
  nodes: [
    { ...testStarts[0]!, kind: 'entrance', position: [7.5, -1.5] },
    { id: 'test-alpha-node', kind: 'room-approach', placeId: 'test-alpha', level: 1, position: [11, 2] },
    { id: 'test-bravo-node', kind: 'room-approach', placeId: 'test-bravo', level: 3, position: [8.5, -0.5] },
    { id: 'test-transfer-l1', kind: 'lift', connectorId: 'test-transfer', level: 1, position: [15.5, 6.5] },
    { id: 'test-transfer-l3', kind: 'lift', connectorId: 'test-transfer', level: 3, position: [15.5, 6.5] },
  ],
  edges: [
    { from: 'test-start', to: 'test-alpha-node', kind: 'corridor', cost: 6 },
    { from: 'test-start', to: 'test-transfer-l1', kind: 'corridor', cost: 10 },
    { from: 'test-transfer-l1', to: 'test-transfer-l3', kind: 'lift', cost: 8 },
    { from: 'test-transfer-l3', to: 'test-bravo-node', kind: 'corridor', cost: 11 },
  ],
}

export function loadTestGraph(floors: readonly BuildingFloor[]): DemoNavigation | undefined {
  // Allow room for the rendered stroke and endpoint markers. Fail closed on a changed footprint.
  const clearance = 0.42
  for (const node of testGraph.nodes) {
    const [x, z] = node.position
    const floor = floors.find((item) => item.level === node.level)
    if (!floor || !containsPolygon(floor.slab, [
      [x - clearance, z - clearance], [x + clearance, z - clearance],
      [x + clearance, z + clearance], [x - clearance, z + clearance],
    ])) return undefined
  }
  for (const edge of testGraph.edges) {
    if (edge.kind !== 'corridor') continue
    const from = testGraph.nodes.find((node) => node.id === edge.from)!
    const to = testGraph.nodes.find((node) => node.id === edge.to)!
    const [ax, az] = from.position
    const [bx, bz] = to.position
    const length = Math.hypot(bx - ax, bz - az)
    const dx = (bz - az) / length * clearance
    const dz = (ax - bx) / length * clearance
    const strip: PointXZ[] = [[ax + dx, az + dz], [bx + dx, bz + dz], [bx - dx, bz - dz], [ax - dx, az - dz]]
    const floor = floors.find((item) => item.level === from.level)!
    if (!containsPolygon(floor.slab, strip)) return undefined
  }
  return testGraph
}
