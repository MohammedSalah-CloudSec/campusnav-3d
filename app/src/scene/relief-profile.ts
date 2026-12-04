import type { BuildingFloor } from '../domain/building'

interface ReliefProfile {
  readonly slabDepth: number
  readonly roomDepth: number
  readonly areaDepth: number
  readonly labelHeight: number
  readonly rimHeight: number
}

// Vertical values are illustration settings in scene units. Floor top and
// plan coordinates stay fixed, and these values never enter navigation data.
const schematic = { slabDepth: 1.10, roomDepth: 0.40, areaDepth: 0.19, labelHeight: 0.82, rimHeight: 0.33 } as const
const demonstration = { slabDepth: 0.66, roomDepth: 0.075, areaDepth: 0, labelHeight: 0.70, rimHeight: 0 } as const

export const roomBase = 0.025
export const displayGap = 7.4

export function reliefForFloor(floor: BuildingFloor): ReliefProfile {
  return floor.referenceAreas === undefined ? demonstration : schematic
}
