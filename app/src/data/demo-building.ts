import type { BuildingFloor } from '../domain/building'

// Fictional preview in arbitrary scene units. These footprints and connectors
// describe display geometry only and carry no campus or routing information.
const sharedLayout = {
  slab: { center: [0, 0], width: 22, depth: 13 },
  corridor: { center: [0, 0.55], width: 21, depth: 2.3 },
  connectors: [{ center: [8.15, -3.1], width: 2.5, depth: 3.4, steps: 6, rise: 0.95 }],
} as const

export const demoBuilding = [
  {
    ...sharedLayout,
    level: 1,
    rooms: [
      { placeId: 'demo-101', center: [-5.6, -3.3], width: 8.7, depth: 4, height: 1.36 },
      { placeId: 'demo-102', center: [1.9, 3.9], width: 10, depth: 3.5, height: 1.25 },
    ],
  },
  {
    ...sharedLayout,
    level: 2,
    rooms: [{ placeId: 'demo-201', center: [-3.1, 3.75], width: 12.2, depth: 3.65, height: 1.35 }],
  },
  {
    ...sharedLayout,
    level: 3,
    rooms: [{ placeId: 'demo-301', center: [0.9, 3.85], width: 12, depth: 3.6, height: 1.15 }],
  },
  {
    ...sharedLayout,
    level: 4,
    rooms: [{ placeId: 'demo-401', center: [-3.75, -3.25], width: 11.5, depth: 4, height: 1.4 }],
  },
] as const satisfies readonly BuildingFloor[]
