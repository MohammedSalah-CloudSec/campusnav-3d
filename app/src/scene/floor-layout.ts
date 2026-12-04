import type { BuildingFloor, Connector } from '../domain/building'
import type { Level, Place, ViewMode } from '../domain/explore'
import type { DemoRoute } from '../domain/routing'
import { displayGap, reliefForFloor } from './relief-profile'

export function floorsForView(floors: readonly BuildingFloor[], level: Level, mode: ViewMode) {
  return mode === 'single' ? floors.filter((floor) => floor.level === level) : floors
}

export function displayElevation(level: Level, mode: ViewMode) {
  return mode === 'exploded' ? (level - 1) * displayGap : 0
}

export type Marker = { position: readonly [x: number, y: number, z: number] } & (
  { kind: 'floor'; level: Level } | { kind: 'room'; place: Place }
    | { kind: 'connector'; symbol: Connector['kind']; id: string; level: Level }
    | { kind: 'plan-stair'; id: string; level: Level }
    | { kind: 'route-transition'; id: string; level: Level; otherLevel: Level; symbol: Connector['kind']; departure: boolean }
)

export function markersForView(
  floors: readonly BuildingFloor[], places: readonly Place[], mode: ViewMode, activeLevel: Level, route?: DemoRoute,
): Marker[] {
  const placesById = new Map(places.map((place) => [place.id, place]))
  const markers: Marker[] = []
  for (const floor of floors) {
    const elevation = displayElevation(floor.level, mode)
    for (const [index, step] of (route?.steps ?? []).entries()) {
      if (step.kind === 'walk') continue
      const departure = step.from.level === floor.level
      const node = departure ? step.from : step.to
      if (node.level !== floor.level) continue
      markers.push({
        kind: 'route-transition', id: `${index}-${floor.level}`, level: floor.level,
        otherLevel: (departure ? step.to : step.from).level, symbol: step.kind, departure,
        position: [node.position[0], elevation + 0.7, node.position[1]],
      })
    }
    if (floor.level === activeLevel) {
      for (const connector of floor.connectors) {
        markers.push({ kind: 'connector', symbol: connector.kind, id: connector.id, level: floor.level,
          position: [connector.position[0], elevation + 1.12, connector.position[1]] })
      }
      for (const { anchor: [x, z] } of floor.planStairs ?? []) {
        markers.push({ kind: 'plan-stair', id: `${x},${z}`, level: floor.level, position: [x, elevation, z] })
      }
    }
    for (const room of floor.level === activeLevel ? floor.rooms : []) {
      const place = placesById.get(room.placeId)
      if (place?.level !== floor.level) continue

      const [x, z] = room.labelAt
      markers.push({ kind: 'room', place, position: [x, elevation + reliefForFloor(floor).labelHeight, z] })
    }
    if (mode === 'exploded') {
      markers.push({
        kind: 'floor', level: floor.level,
        position: [Math.max(...floor.slab.map(([x]) => x)), elevation, Math.max(...floor.slab.map(([, z]) => z))],
      })
    }
  }
  return markers
}

export function floorBounds(floors: readonly BuildingFloor[]) {
  const points = floors.flatMap((floor) => [
    ...floor.slab, ...floor.rooms.flatMap((room) => room.outline), ...(floor.referenceAreas ?? []).flat(),
  ])
  return {
    minX: Math.min(...points.map(([x]) => x)),
    maxX: Math.max(...points.map(([x]) => x)),
    minZ: Math.min(...points.map(([, z]) => z)),
    maxZ: Math.max(...points.map(([, z]) => z)),
  }
}
