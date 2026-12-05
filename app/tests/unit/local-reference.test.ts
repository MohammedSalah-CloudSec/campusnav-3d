import { expect, test } from 'vitest'
import { parseLocalReference } from '../../src/data/local-reference'
import { findPlaces } from '../../src/domain/explore'

const outline = [[0, 0], [6, 0], [6, 4], [0, 4]]
const room = { placeId: 'sample-lab', outline, labelAt: [3, 2] }
const fixture = {
  id: 'synthetic', kind: 'local-reference', name: 'Synthetic test',
  floors: [1, 2, 3, 4].map((level) => ({ level, slab: outline, areas: [], rooms: level === 2 ? [room] : [] })),
  places: [{
    id: 'sample-lab', name: 'Trial Lab', localName: 'Makmal Contoh',
    code: 'A·1', block: 'A', level: 2, category: 'Lab',
  }],
}

test('the local reference supports bilingual search and keeps traversal records out of the preview', () => {
  const result = parseLocalReference({
    ...fixture,
    navigation: { status: 'demo-only', startIds: ['sample-start'] },
    floors: fixture.floors.map((floor) => ({
      ...floor, entrances: [{ id: 'sample-start' }], corridors: [outline], connectors: [{ id: 'sample-lift' }],
    })),
  })
  expect(findPlaces(result.places, 'makmal contoh A 1', 'Lab', 2).map((place) => place.id)).toEqual(['sample-lab'])
  expect(result).not.toHaveProperty('navigation')
  expect(result.floors.flatMap((floor) => floor.entrances)).toEqual([])
  expect(result.floors.flatMap((floor) => floor.corridors)).toEqual([])
  expect(result.floors.flatMap((floor) => floor.connectors)).toEqual([])
})

test('the local reference rejects duplicate levels and an out-of-polygon label', () => {
  expect(() => parseLocalReference({ ...fixture, floors: fixture.floors.map((floor) => ({ ...floor, level: 2 })) }))
    .toThrow('Duplicate plan level')
  const floors = fixture.floors.map((floor) => ({
    ...floor, rooms: floor.rooms.map((item) => ({ ...item, labelAt: [9, 9] })),
  }))
  expect(() => parseLocalReference({ ...fixture, floors })).toThrow('Invalid plan room')
})

test('preserves the original stair alignment without creating navigable connectors', () => {
  const trace = { anchor: [1, 2], flights: [{ treads: [[[0.8, 1.8], [1.2, 2.2]], [[0.7, 1.9], [1.1, 2.3]]] }] }
  const floors = fixture.floors.map((floor) => ({ ...floor, planStairs: [trace] }))
  const parsed = parseLocalReference({ ...fixture, floors })
  expect(parsed.floors[0]?.planStairs).toEqual([trace])
  expect(parsed.floors[0]?.connectors).toEqual([])
  expect(() => parseLocalReference({ ...fixture, floors: [{ ...floors[0], planStairs: [{ ...trace, anchor: [42, 2] }] }, ...floors.slice(1)] }))
    .toThrow('Invalid plan stair symbol')
  expect(() => parseLocalReference({ ...fixture, floors: [{ ...floors[0], planStairs: [{ ...trace, flights: [{ treads: [[[1, 2], [1, 2]]] }] }] }, ...floors.slice(1)] }))
    .toThrow('Invalid plan stair symbol')
})
