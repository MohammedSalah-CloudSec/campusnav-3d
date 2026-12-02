import type { Level } from './explore'

export type PointXZ = readonly [x: number, z: number]

export interface Footprint {
  readonly center: PointXZ
  readonly width: number
  readonly depth: number
}

export interface RoomVolume extends Footprint {
  readonly placeId: string
  readonly height: number
}

export interface StairDisplay extends Footprint {
  readonly steps: number
  readonly rise: number
}

export interface BuildingFloor {
  readonly level: Level
  readonly slab: Footprint
  readonly corridor: Footprint
  readonly rooms: readonly RoomVolume[]
  readonly connectors: readonly StairDisplay[]
}
