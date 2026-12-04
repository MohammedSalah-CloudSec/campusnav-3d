import type { BuildingFloor, Connector, DemoBuildingDataset, DemoEdge, DemoNode, PointXZ, Polygon } from '../domain/building'
import { levels } from '../domain/explore'
import { makeDemoPlaces } from './explore-demo'

const slab: Polygon = [[-15, -8.6], [14, -8.6], [15, -7.6], [15, 8.6], [-15, 8.6]]
const corridor: Polygon = [[-15, -1.8], [15, -1.8], [15, 1.8], [-15, 1.8]]

function roomOutline(column: number, north: boolean): Polygon {
  const x = -14 + column * 8.25
  return north
    ? [[x, -8], [x + 7.7, -8], [x + 7.7, -2.1], [x, -2.1]]
    : [[x, 2.1], [x + 7.7, 2.1], [x + 7.7, 7.9], [x + 0.8, 7.9], [x, 7.1]]
}

// The two internal fixtures use arbitrary, building-local units.
function makeDemoBuilding(alternative: boolean): DemoBuildingDataset {
  const id = alternative ? 'annex' : 'atlas'
  const framePoint = ([x, z]: PointXZ): PointXZ => alternative ? [x * 0.8 + 7, z * 1.1 - 4] : [x, z]
  const places = makeDemoPlaces(id, alternative ? 'A' : 'D', alternative)
  const nodes: DemoNode[] = []
  const edges: DemoEdge[] = []
  const startIds: string[] = []

  function connect(from: string, to: string, kind: DemoEdge['kind'] = 'corridor') {
    const [ax, az] = nodes.find((node) => node.id === from)!.position
    const [bx, bz] = nodes.find((node) => node.id === to)!.position
    // Connector costs describe the fictional graph, independent of floor display offsets.
    const cost = kind === 'stairs' ? 6 : kind === 'lift' ? 4 : Math.hypot(bx - ax, bz - az)
    edges.push({ from, to, kind, cost }, { from: to, to: from, kind, cost })
  }

  const floors = levels.map((level): BuildingFloor => {
    const floorId = `${id}-l${level}`
    const junctions = [-13.7, -10.15, -1.9, 6.35, 13].map((x, index) => {
      const nodeId = `${floorId}-junction-${index + 1}`
      nodes.push({ id: nodeId, level, kind: 'junction', position: framePoint([x, 0]) })
      return nodeId
    })
    junctions.slice(1).forEach((nodeId, index) => connect(junctions[index]!, nodeId))

    const rooms = places.filter((place) => place.level === level).map((place, index) => {
      const column = index % 3
      const north = (index < 3) === (level % 2 === 1)
      const x = -10.15 + column * 8.25
      const approachId = `${place.id}-approach`
      nodes.push({ id: approachId, level, kind: 'room-approach', placeId: place.id, position: framePoint([x, north ? -1.48 : 1.48]) })
      connect(junctions[column + 1]!, approachId)
      return {
        placeId: place.id,
        outline: roomOutline(column, north).map(framePoint),
        labelAt: framePoint([x, north ? -5.1 : 5.0]),
        doorways: [{ edge: north ? 2 : 0, center: 0.5, width: 1.65 }],
      }
    })

    const connectors = (['stairs', 'lift'] as const).map((kind): Connector => {
      const connectorId = `${id}-${kind}`
      const z = kind === 'stairs' ? 4.65 : -4.65
      const position = framePoint([13, z])
      const nodeId = `${connectorId}-l${level}`
      nodes.push({ id: nodeId, level, kind, connectorId, position: framePoint([13, z > 0 ? 1.45 : -1.45]) })
      connect(junctions[4]!, nodeId)
      if (level > 1) connect(`${connectorId}-l${level - 1}`, nodeId, kind)
      return { id: connectorId, kind, position, size: [2.5, 3.4], accessSide: z < 0 ? 1 : -1 }
    })

    const entrances = level === 1 ? [
      { edge: 4, center: 0.5, width: 2.7, x: -14.85, name: 'Demo main entrance', junction: 0 },
      { edge: 2, center: 7.6 / 16.2, width: 2.7, x: 14.85, name: 'Demo east entrance', junction: 4 },
    ] : []
    entrances.forEach((entry, index) => {
      const nodeId = `${id}-entrance-${index + 1}`
      nodes.push({ id: nodeId, level, kind: 'entrance', name: entry.name, position: framePoint([entry.x, 0]) })
      connect(nodeId, junctions[entry.junction]!)
      startIds.push(nodeId)
    })

    return {
      level,
      slab: slab.map(framePoint),
      corridors: [corridor.map(framePoint)],
      entrances: entrances.map(({ edge, center, width }) => ({ edge, center, width })),
      rooms,
      connectors,
    }
  })

  startIds.push(`${id}-stairs-l2`)
  return {
    id, name: alternative ? 'Annex' : 'Atlas',
    kind: 'fictional', frame: 'local-xz-arbitrary-units',
    floors, places, navigation: { status: 'demo-only', nodes, edges, startIds },
  }
}

export const demoBuildings = { atlas: makeDemoBuilding(false), annex: makeDemoBuilding(true) } as const
