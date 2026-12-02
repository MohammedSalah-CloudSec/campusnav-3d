import type { BuildingFloor } from '../domain/building'
import type { Level, Place, ViewMode } from '../domain/explore'

export const displayGap = 5.8

export function floorsForView(floors: readonly BuildingFloor[], level: Level, mode: ViewMode) {
  return mode === 'single' ? floors.filter((floor) => floor.level === level) : floors
}

export function displayElevation(level: Level, mode: ViewMode) {
  return mode === 'exploded' ? (level - 1) * displayGap : 0
}

export type Marker = { position: readonly [x: number, y: number, z: number] } & (
  { kind: 'floor'; level: Level } | { kind: 'room'; place: Place }
)

export function markersForView(
  floors: readonly BuildingFloor[], places: readonly Place[], mode: ViewMode,
): Marker[] {
  const placesById = new Map(places.map((place) => [place.id, place]))
  const markers: Marker[] = []
  for (const floor of floors) {
    const elevation = displayElevation(floor.level, mode)
    for (const room of floor.rooms) {
      const place = placesById.get(room.placeId)
      if (place?.level !== floor.level) continue

      const [x, z] = room.center
      markers.push({ kind: 'room', place, position: [x, elevation + room.height + 0.27, z] })
    }
    if (mode === 'exploded') {
      markers.push({
        kind: 'floor', level: floor.level,
        position: [floor.slab.width / 2 + 0.95, elevation, floor.slab.depth / 2 - 0.65],
      })
    }
  }
  return markers
}
