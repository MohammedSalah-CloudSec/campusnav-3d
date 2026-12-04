import { expect, test } from 'vitest'
import { demoBuildings } from '../../src/data/demo-building'
import { getDemoBuilding, getDemoStarts, loadDemoBuilding } from '../../src/data/building-repository'
import type { DemoBuildingDataset } from '../../src/domain/building'
import { levels } from '../../src/domain/explore'
import { isSimplePolygon } from '../../src/domain/polygon'
import { displayElevation, floorsForView, markersForView } from '../../src/scene/floor-layout'

const { atlas, annex } = demoBuildings

test.each([atlas, annex])('$name validates with four floors and six distinct rooms per floor', (fixture) => {
  expect(loadDemoBuilding(fixture)).toEqual({ ok: true, dataset: fixture })
  expect(fixture.floors.map(({ level }) => level)).toEqual(levels)
  expect(fixture.floors.map(({ rooms }) => rooms.length)).toEqual([6, 6, 6, 6])
  expect(new Set(fixture.places.map(({ id }) => id)).size).toBe(24)
  expect(getDemoStarts(fixture)).toHaveLength(3)
  for (const floor of fixture.floors) {
    expect(floor.connectors.map(({ kind }) => kind)).toEqual(['stairs', 'lift'])
    expect(floor.rooms.every(({ placeId }) => fixture.places.some((place) =>
      place.id === placeId && place.level === floor.level))).toBe(true)
  }
})

test('rejects repeated, crossing, nonfinite and degenerate polygons', () => {
  expect(isSimplePolygon([[0, 0], [4, 0], [4, 2], [0, 2]])).toBe(true)
  expect(isSimplePolygon([[0, 0], [3, 3], [0, 3], [4, 0]])).toBe(false)
  expect(isSimplePolygon([[0, 0], [3, 0], [3, 3], [0, 0]])).toBe(false)
  expect(isSimplePolygon([[0, 0], [1, 0], [2, 0]])).toBe(false)
  expect(isSimplePolygon([[0, 0], [3, 0], [4, Infinity]])).toBe(false)
})

test('rejects missing references, duplicate identifiers, and wrong-floor associations', () => {
  const broken: DemoBuildingDataset = {
    ...atlas,
    places: [...atlas.places, { ...atlas.places[0]!, level: 3 }],
    navigation: {
      ...atlas.navigation,
      startIds: ['missing-start'],
      edges: [{ from: 'missing', to: 'also-missing', kind: 'corridor', cost: 1 }],
    },
  }
  expect(loadDemoBuilding(broken)).toEqual({
    ok: false, errors: expect.arrayContaining([
      'Duplicate room IDs or codes', expect.stringContaining('wrong-floor room association'),
      'Invalid start: missing-start', 'Invalid directed edge: missing:also-missing',
    ]),
  })
})

test('rejects doorway gaps outside their edge and room footprints outside the slab', () => {
  const floor = atlas.floors[0]!
  const rooms = [
    { ...floor.rooms[0]!, doorways: [{ edge: 0, center: 0.03, width: 3 }] },
    { ...floor.rooms[1]!, outline: [[90, 90], [95, 90], [95, 95]] as const },
    ...floor.rooms.slice(2),
  ]
  const result = loadDemoBuilding({ ...atlas, floors: [{ ...floor, rooms }, ...atlas.floors.slice(1)] })
  expect(result).toEqual({
    ok: false, errors: expect.arrayContaining([
      expect.stringContaining('Invalid room footprint, label, or doorway: atlas-101'),
      expect.stringContaining('Invalid room footprint, label, or doorway: atlas-102'),
    ]),
  })
})

test('switches visible floors and keeps display elevation out of demo graph data', () => {
  for (const level of levels) {
    expect(floorsForView(atlas.floors, level, 'single').map((floor) => floor.level)).toEqual([level])
    expect(displayElevation(level, 'single')).toBe(0)
  }
  expect(floorsForView(atlas.floors, 1, 'exploded')).toBe(atlas.floors)
  expect(displayElevation(4, 'exploded')).toBeGreaterThan(displayElevation(3, 'exploded'))
  expect(markersForView(atlas.floors, atlas.places, 'exploded', 2).filter((marker) => marker.kind === 'room'))
    .toHaveLength(6)
  expect(getDemoBuilding('annex')).toEqual({ ok: true, dataset: annex })
  expect(annex.floors[0]?.slab).not.toEqual(atlas.floors[0]?.slab)
})
