import type { BuildingFloor, PlanStairFlight, PlanStairTrace, PointXZ, Polygon, RoomFootprint } from '../domain/building'
import { levels } from '../domain/explore'
import type { Level, Place } from '../domain/explore'
import { containsPoint, isSimplePolygon } from '../domain/polygon'
import { parseVerifiedGraph } from '../domain/reference-routing'
import type { VerifiedGraph } from '../domain/reference-routing'

export interface LocalReference {
  verifiedGraph?: VerifiedGraph
  id: string
  name: string
  kind: 'local-reference'
  floors: readonly BuildingFloor[]
  places: readonly Place[]
}

const endpoint = '/__campusnav/local-reference'
const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function polygon(value: unknown): value is Polygon {
  return Array.isArray(value) && isSimplePolygon(value)
}

function point(value: unknown): value is PointXZ {
  return Array.isArray(value) && value.length === 2 && value.every(Number.isFinite)
}

function segment(value: unknown): value is readonly [PointXZ, PointXZ] {
  return Array.isArray(value) && value.length === 2 && point(value[0]) && point(value[1])
    && (value[0][0] !== value[1][0] || value[0][1] !== value[1][1])
}

function stairTrace(value: unknown, slab: Polygon): value is PlanStairTrace {
  return record(value) && point(value.anchor) && containsPoint(slab, value.anchor)
    && Array.isArray(value.flights) && value.flights.length > 0
    && value.flights.every((flight) => stairFlight(flight, slab))
}

function stairFlight(value: unknown, slab: Polygon): value is PlanStairFlight {
  if (!record(value) || !Array.isArray(value.treads) || value.treads.length < 2
    || !value.treads.every((item) => segment(item) && item.every((end) => containsPoint(slab, end)))) return false
  const [[ax, az], [bx, bz]] = value.treads[0] as NonNullable<PlanStairFlight['treads'][number]>
  const width = Math.hypot(bx - ax, bz - az)
  const x = (bx - ax) / width
  const z = (bz - az) / width
  const normal = ([px, pz]: PointXZ) => -z * px + x * pz
  const treads = value.treads as PlanStairFlight['treads']
  const offsets = treads.map(([a, b]) => (normal(a) + normal(b)) / 2)
  const direction = Math.sign(offsets[1]! - offsets[0]!)
  return treads.every(([a, b], index) => Math.abs(normal(a) - normal(b)) < 0.002
    && (index === 0 || direction * (offsets[index]! - offsets[index - 1]!) > 0.002))
}

function parsePlaces(values: unknown[]): Place[] {
  const ids = new Set<string>()
  const codes = new Set<string>()
  return values.map((value) => {
    if (!record(value) || typeof value.id !== 'string' || typeof value.code !== 'string'
      || typeof value.name !== 'string' || !value.name.trim() || typeof value.localName !== 'string'
      || typeof value.block !== 'string' || !levels.includes(value.level as Level)
      || (value.category !== 'Lab' && value.category !== 'Classroom' && value.category !== 'Space' && value.category !== 'Office')) {
      throw new Error('Invalid plan directory record')
    }
    const code = `${value.level}/${value.code}`
    if (ids.has(value.id) || codes.has(code)) throw new Error('Duplicate plan directory record')
    ids.add(value.id)
    codes.add(code)
    return { id: value.id, code: value.code, level: value.level as Level, name: value.name,
      category: value.category, aliases: [value.localName], block: value.block, description: value.localName }
  })
}

function parseFloors(values: unknown[], places: readonly Place[]): BuildingFloor[] {
  const byId = new Map(places.map((place) => [place.id, place]))
  const seenLevels = new Set<Level>()
  const seenRooms = new Set<string>()

  const floors = values.map((value): BuildingFloor => {
    if (!record(value) || !levels.includes(value.level as Level) || !polygon(value.slab)
      || !Array.isArray(value.areas) || !value.areas.every(polygon) || !Array.isArray(value.rooms)) {
      throw new Error('Invalid plan floor')
    }
    const level = value.level as Level
    const slab = value.slab
    const planStairs = value.planStairs ?? []
    if (!Array.isArray(planStairs) || !planStairs.every((item) => stairTrace(item, slab))) {
      throw new Error('Invalid plan stair symbol')
    }
    if (seenLevels.has(level)) throw new Error('Duplicate plan level')
    seenLevels.add(level)
    const rooms = value.rooms.map((room: unknown): RoomFootprint => {
      if (!record(room) || typeof room.placeId !== 'string' || byId.get(room.placeId)?.level !== level
        || seenRooms.has(room.placeId) || !polygon(room.outline)
        || !point(room.labelAt) || !containsPoint(room.outline, room.labelAt)) {
        throw new Error(`Invalid plan room: ${record(room) ? String(room.placeId) : 'unknown'}`)
      }
      seenRooms.add(room.placeId)
      return { placeId: room.placeId, outline: room.outline, labelAt: room.labelAt, doorways: [] }
    })
    return { level, slab, corridors: [], entrances: [], connectors: [], rooms, referenceAreas: value.areas, planStairs }
  })
  if (seenLevels.size !== levels.length) throw new Error('Missing plan level')
  return floors
}

export function parseLocalReference(value: unknown): LocalReference {
  if (!record(value) || value.kind !== 'local-reference' || typeof value.id !== 'string'
    || typeof value.name !== 'string' || !Array.isArray(value.places) || !Array.isArray(value.floors)) {
    throw new Error('Invalid local plan')
  }
  const places = parsePlaces(value.places)
  const floors = parseFloors(value.floors, places)
  const verifiedGraph = parseVerifiedGraph(value.verifiedGraph, floors, places)
  return { id: value.id, name: value.name, kind: value.kind, places, floors, ...(verifiedGraph ? { verifiedGraph } : {}) }
}

export async function loadLocalReference(signal: AbortSignal) {
  const response = await fetch(endpoint, { signal, cache: 'no-store' })
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Local plan unavailable')
  }
  const body: unknown = await response.json()
  return parseLocalReference(body)
}
