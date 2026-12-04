import { expect, test } from 'vitest'
import { fitLabel, labelPadding } from '../../src/scene/label-layout'
import { markersForView } from '../../src/scene/floor-layout'
import { demoBuildings } from '../../src/data/demo-building'
import { parseLocalReference } from '../../src/data/local-reference'

test('label placement prioritizes selected labels and permits denser labels at higher zoom', () => {
  const selected = { x: 12, y: 50, halfWidth: 24, halfHeight: 16 }
  const pinned = fitLabel(selected, [], 270, 130, true)
  expect(pinned).toMatchObject({ x: 24, y: 50 })
  expect(fitLabel({ ...selected, x: 62 }, [pinned!], 270, 130, false)).toBeUndefined()
  const neighbor = { ...selected, x: 67, halfWidth: 21 + labelPadding(28) }
  expect(fitLabel(neighbor, [{ ...pinned!, halfWidth: 21 + labelPadding(28) }], 270, 130, false))
    .toBeUndefined()
  expect(fitLabel({ ...neighbor, x: 72 }, [{ ...pinned!, halfWidth: 21 + labelPadding(28) }], 270, 130, false))
    .toMatchObject({ x: 72 })
  expect(labelPadding(8)).toBeGreaterThan(labelPadding(28))
})

test('connector markers come from the active data floor and are absent from a plan-only import', () => {
  const { floors, places } = demoBuildings.annex
  const markers = markersForView(floors, places, 'exploded', 2)
  expect(markers.flatMap((marker) => marker.kind === 'connector' ? [marker.symbol] : []))
    .toEqual(['stairs', 'lift'])
  const reference = parseLocalReference({
    kind: 'local-reference', id: 'synthetic', name: 'Fixture', places: [],
    floors: [1, 2, 3, 4].map((level) => ({
      level, slab: [[0, 0], [2, 0], [2, 2], [0, 2]], rooms: [], areas: [],
    })),
  })
  expect(markersForView(reference.floors, reference.places, 'exploded', 2).map((marker) => marker.kind))
    .toEqual(['floor', 'floor', 'floor', 'floor'])
})
