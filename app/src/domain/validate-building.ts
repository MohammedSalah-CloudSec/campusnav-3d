import type { DemoBuildingDataset, DemoEdge, DemoNode, Doorway, Polygon } from './building'
import { levels } from './explore'
import { containsPoint, containsPolygon, doorwayRange, isPoint, isSimplePolygon, polygonEdges } from './polygon'

const validId = (id: string) => /^[a-zA-Z0-9_-]+$/.test(id)
const positive = (value: number) => Number.isFinite(value) && value > 0

function validOpenings(outline: Polygon, openings: readonly Doorway[]) {
  const ranges = new Map<number, [number, number][]>()
  const edges = polygonEdges(outline)
  for (const opening of openings) {
    const edge = Number.isInteger(opening.edge) ? edges[opening.edge] : undefined
    if (!edge || !positive(opening.width) || !Number.isFinite(opening.center)) return false
    const [start, end] = doorwayRange(...edge, opening)
    const existing = ranges.get(opening.edge) ?? []
    if (start <= 0 || end >= 1 || existing.some(([a, b]) => start < b && end > a)) return false
    ranges.set(opening.edge, [...existing, [start, end]])
  }
  return true
}

/** Validation for typed internal fixtures. The authorized production parser has a separate contract. */
export function validateBuilding(dataset: DemoBuildingDataset): string[] {
  const errors: string[] = []
  if (dataset.kind !== 'fictional' || dataset.frame !== 'local-xz-arbitrary-units'
    || dataset.navigation.status !== 'demo-only' || !validId(dataset.id) || !dataset.name.trim()) {
    errors.push('Invalid fictional dataset identity or frame')
  }
  const floors = new Map(dataset.floors.map((floor) => [floor.level, floor]))
  if (dataset.floors.length !== levels.length || !levels.every((level) => floors.has(level))) {
    errors.push('Expected exactly one floor for each of Levels 1–4')
  }

  const places = new Map(dataset.places.map((place) => [place.id, place]))
  const codes = new Set(dataset.places.map((place) => place.code.trim().toUpperCase()))
  if (places.size !== dataset.places.length || codes.size !== dataset.places.length) {
    errors.push('Duplicate room IDs or codes')
  }
  for (const place of dataset.places) {
    if (!validId(place.id) || !place.code.trim() || !place.name.trim()
      || !floors.has(place.level) || !['Lab', 'Classroom', 'Office', 'Space'].includes(place.category)) {
      errors.push(`Invalid place: ${place.id}`)
    }
  }

  const footprints = new Set<string>()
  for (const floor of dataset.floors) {
    const slabValid = isSimplePolygon(floor.slab)
    if (!slabValid || !validOpenings(floor.slab, floor.entrances)) errors.push(`Invalid slab or entrance: L${floor.level}`)
    for (const corridor of floor.corridors) {
      if (!isSimplePolygon(corridor) || (slabValid && !containsPolygon(floor.slab, corridor))) {
        errors.push(`Invalid corridor: L${floor.level}`)
      }
    }
    for (const room of floor.rooms) {
      if (places.get(room.placeId)?.level !== floor.level || footprints.has(room.placeId)) {
        errors.push(`Missing, duplicate, or wrong-floor room association: ${room.placeId}`)
      }
      footprints.add(room.placeId)
      if (!isSimplePolygon(room.outline) || (slabValid && !containsPolygon(floor.slab, room.outline))
        || !isPoint(room.labelAt) || !containsPoint(room.outline, room.labelAt)
        || !validOpenings(room.outline, room.doorways)) {
        errors.push(`Invalid room footprint, label, or doorway: ${room.placeId}`)
      }
    }

    const connectorIds = new Set<string>()
    for (const connector of floor.connectors) {
      const [x, z] = connector.position
      const [w, d] = connector.size
      const extent: Polygon = [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]]
      if (!validId(connector.id) || connectorIds.has(connector.id) || !['stairs', 'lift'].includes(connector.kind)
        || !isPoint(connector.position) || !positive(w) || !positive(d)
        || (connector.accessSide !== -1 && connector.accessSide !== 1)
        || (slabValid && !containsPolygon(floor.slab, extent))) {
        errors.push(`Invalid connector at L${floor.level}: ${connector.id}`)
      }
      connectorIds.add(connector.id)
    }
  }
  for (const id of places.keys()) if (!footprints.has(id)) errors.push(`Missing room footprint: ${id}`)

  const nodes = new Map(dataset.navigation.nodes.map((node) => [node.id, node]))
  if (nodes.size !== dataset.navigation.nodes.length) errors.push('Duplicate navigation node IDs')
  const approaches = new Set<string>()
  for (const node of dataset.navigation.nodes) {
    const floor = floors.get(node.level)
    if (!validId(node.id) || !floor || !isPoint(node.position) || !containsPoint(floor.slab, node.position)
      || !['entrance', 'junction', 'room-approach', 'stairs', 'lift'].includes(node.kind)) {
      errors.push(`Invalid node: ${node.id}`)
    }
    if (node.kind === 'room-approach') {
      if (places.get(node.placeId)?.level !== node.level || approaches.has(node.placeId)) {
        errors.push(`Invalid room approach: ${node.id}`)
      }
      approaches.add(node.placeId)
    }
    if ((node.kind === 'stairs' || node.kind === 'lift') && !floor?.connectors.some(
      (connector) => connector.id === node.connectorId && connector.kind === node.kind,
    )) errors.push(`Missing connector: ${node.id}`)
  }
  const starts = new Set(dataset.navigation.startIds)
  if (starts.size !== dataset.navigation.startIds.length) errors.push('Duplicate starts')
  for (const id of starts) {
    const kind = nodes.get(id)?.kind
    if (kind !== 'entrance' && kind !== 'stairs' && kind !== 'lift') errors.push(`Invalid start: ${id}`)
  }

  return [...errors, ...validateDemoEdges(nodes, dataset.navigation.edges)]
}

export function validateDemoEdges(nodes: ReadonlyMap<string, DemoNode>, edges: readonly DemoEdge[]) {
  const errors: string[] = []
  const directedPairs = new Set<string>()
  for (const edge of edges) {
    const from = nodes.get(edge.from)
    const to = nodes.get(edge.to)
    const pair = `${edge.from}:${edge.to}`
    const validConnection = from && to && (
      edge.kind === 'corridor' ? from.level === to.level
        : (edge.kind === 'stairs' || edge.kind === 'lift')
          && from.kind === edge.kind && to.kind === edge.kind
          && from.connectorId === to.connectorId && from.level !== to.level
    )
    if (!validConnection || edge.from === edge.to || directedPairs.has(pair) || !positive(edge.cost)) {
      errors.push(`Invalid directed edge: ${pair}`)
    }
    directedPairs.add(pair)
  }

  return errors
}
