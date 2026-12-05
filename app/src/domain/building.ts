import type { Level, Place } from './explore'

export type PointXZ = readonly [x: number, z: number]
export type Polygon = readonly PointXZ[]

export type PlanTread = readonly [PointXZ, PointXZ]

export interface PlanStairFlight {
  /** Ordered parallel tread lines in the source drawing's X/Z frame. */
  readonly treads: readonly PlanTread[]
}

export interface PlanStairTrace {
  readonly anchor: PointXZ
  readonly flights: readonly PlanStairFlight[]
}

export interface Doorway {
  readonly edge: number
  /** Fraction along the polygon edge, measured from its first vertex. */
  readonly center: number
  readonly width: number
}

export interface RoomFootprint {
  readonly placeId: string
  readonly outline: Polygon
  readonly labelAt: PointXZ
  readonly doorways: readonly Doorway[]
}

export interface Connector {
  readonly id: string
  readonly kind: 'stairs' | 'lift'
  readonly position: PointXZ
  /** Width and depth along the building axes. */
  readonly size: PointXZ
  readonly accessSide: -1 | 1
}

export interface BuildingFloor {
  readonly level: Level
  readonly slab: Polygon
  readonly corridors: readonly Polygon[]
  readonly referenceAreas?: readonly Polygon[]
  /** Flights aligned to PDF tread lines, for display only. */
  readonly planStairs?: readonly PlanStairTrace[]
  readonly entrances: readonly Doorway[]
  readonly rooms: readonly RoomFootprint[]
  readonly connectors: readonly Connector[]
}

interface NodePosition {
  readonly id: string
  readonly level: Level
  readonly position: PointXZ
}

export type DemoNode = NodePosition & (
  { readonly kind: 'entrance'; readonly name: string }
  | { readonly kind: 'junction' }
  | { readonly kind: 'room-approach'; readonly placeId: string }
  | { readonly kind: 'stairs' | 'lift'; readonly connectorId: string }
)

export interface DemoEdge {
  readonly from: string
  readonly to: string
  readonly kind: 'corridor' | 'stairs' | 'lift'
  readonly cost: number
  readonly waypoints?: readonly PointXZ[]
}

export interface DemoNavigation {
  readonly status: 'demo-only'
  readonly nodes: readonly DemoNode[]
  readonly edges: readonly DemoEdge[]
  readonly startIds: readonly string[]
}

export interface DemoBuildingDataset {
  readonly id: string
  readonly name: string
  readonly kind: 'fictional'
  readonly frame: 'local-xz-arbitrary-units'
  readonly floors: readonly BuildingFloor[]
  readonly places: readonly Place[]
  readonly navigation: DemoNavigation
}
