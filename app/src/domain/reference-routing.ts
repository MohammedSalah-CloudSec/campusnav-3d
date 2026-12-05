import type { BuildingFloor, DemoEdge, DemoNode, PointXZ, Polygon } from './building'
import type { Level, Place } from './explore'
import { containsPolygon, polygonsTouch } from './polygon'
import { shortestPath } from './routing'

const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const point = (value: unknown): value is PointXZ =>
  Array.isArray(value) && value.length === 2 && value.every(Number.isFinite)
const clearance = 0.4

export interface VerifiedGraph {
  units: 'm' | 'schematic'
  nodes: readonly DemoNode[]
  edges: readonly DemoEdge[]
  starts: ReadonlyMap<string, string>
  approaches: ReadonlyMap<string, string>
}

function clearSurface(floor: BuildingFloor, footprint: Polygon) {
  const obstacles = [
    ...floor.rooms.map((room) => room.outline), ...(floor.referenceAreas ?? []),
    ...(floor.planStairs ?? []).flatMap((stair) => stair.flights.map(({ treads }) => {
      const [a, b] = treads[0]!
      const [c, d] = treads.at(-1)!
      return [a, b, d, c] as const
    })),
  ]
  return containsPolygon(floor.slab, footprint) && !obstacles.some((outline) => polygonsTouch(footprint, outline))
}

function clearPoint(floor: BuildingFloor, [x, z]: PointXZ) {
  return clearSurface(floor, [
    [x - clearance, z - clearance], [x + clearance, z - clearance],
    [x + clearance, z + clearance], [x - clearance, z + clearance],
  ])
}

function clearSegment(floor: BuildingFloor, [ax, az]: PointXZ, [bx, bz]: PointXZ) {
  const length = Math.hypot(bx - ax, bz - az)
  if (!length) return false
  const dx = ((bz - az) / length) * clearance
  const dz = ((ax - bx) / length) * clearance
  return clearSurface(floor, [[ax + dx, az + dz], [bx + dx, bz + dz], [bx - dx, bz - dz], [ax - dx, az - dz]])
}

/** Checks render alignment on the projection served only after offline review validation. */
export function parseVerifiedGraph(value: unknown, floors: readonly BuildingFloor[], places: readonly Place[]): VerifiedGraph | undefined {
  if (!record(value) || !Array.isArray(value.nodes) || !Array.isArray(value.edges)) return undefined
  const units = value.units ?? 'm'
  if (units !== 'm' && units !== 'schematic') return undefined
  const nodes = new Map<string, DemoNode>()
  const landings = new Map<string, string>()
  const starts = new Map<string, string>()
  const approaches = new Map<string, string>()
  for (const row of value.nodes) {
    if (!record(row) || typeof row.id !== 'string' || nodes.has(row.id) || !point(row.planXZ)
      || !['start', 'room-approach', 'junction', 'transition'].includes(String(row.kind))) return undefined
    const floor = floors.find((item) => item.level === row.level)
    if (!floor || !clearPoint(floor, row.planXZ)) continue

    if (row.kind === 'transition' && typeof row.connectorId === 'string' && row.connectorId.trim()) {
      landings.set(row.id, row.connectorId)
    }
    if (typeof row.roomId === 'string' && places.some((place) => place.id === row.roomId && place.level === floor.level)) {
      const anchors = row.kind === 'start' ? starts : row.kind === 'room-approach' ? approaches : undefined
      if (anchors?.has(row.roomId)) return undefined
      anchors?.set(row.roomId, row.id)
    }
    nodes.set(row.id, { id: row.id, kind: 'junction', level: floor.level as Level, position: row.planXZ })
  }
  const edges: DemoEdge[] = []
  for (const row of value.edges) {
    if (!record(row) || typeof row.from !== 'string' || typeof row.to !== 'string') return undefined
    const metres = row.distanceM
    if (units === 'm' && (typeof metres !== 'number' || !Number.isFinite(metres) || metres <= 0)) return undefined
    if (units === 'schematic' && metres !== undefined) return undefined
    const from = nodes.get(row.from)
    const to = nodes.get(row.to)
    if (!from || !to || from === to) continue
    if (units === 'schematic' && (from.level !== 1 || to.level !== 1)) continue
    if (from.level !== to.level) {
      const connector = landings.get(from.id)
      if ((row.kind === 'lift' || row.kind === 'stairs') && connector && connector === landings.get(to.id)) {
        edges.push({ from: from.id, to: to.id, kind: row.kind, cost: metres as number })
      }
      continue
    }
    if ((row.kind !== 'walkway' && row.kind !== 'ramp') || !Array.isArray(row.planWaypoints) || !row.planWaypoints.every(point)) continue
    const floor = floors.find((item) => item.level === from.level)!
    const path = [from.position, ...row.planWaypoints, to.position]
    if (path.every((current, i) => clearPoint(floor, current) && (i === 0 || clearSegment(floor, path[i - 1]!, current)))) {
      const cost = units === 'schematic' ? path.slice(1).reduce((total, [x, z], i) => {
        const [px, pz] = path[i]!
        return total + Math.hypot(x - px, z - pz)
      }, 0) : metres as number
      edges.push({ from: from.id, to: to.id, kind: 'corridor', cost, waypoints: row.planWaypoints })
    }
  }
  return { units, nodes: [...nodes.values()], edges, starts, approaches }
}

export function routeToReferenceRoom(graph: VerifiedGraph, startRoom: string, destinationRoom: string) {
  const start = graph.starts.get(startRoom) ?? graph.approaches.get(startRoom)
  const destination = graph.approaches.get(destinationRoom)
  if (!start || !destination) return { status: 'missing-endpoint' } as const
  return shortestPath(graph, start, destination)
}
