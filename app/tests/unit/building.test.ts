import { expect, test } from 'vitest'
import { demoBuilding } from '../../src/data/demo-building'
import { demoPlaces } from '../../src/data/explore-demo'
import type { Footprint } from '../../src/domain/building'
import { levels } from '../../src/domain/explore'
import { displayElevation, displayGap, floorsForView } from '../../src/scene/floor-layout'

function expectInside(footprint: Footprint, slab: Footprint) {
  for (const dimension of [footprint.width, footprint.depth]) {
    expect(Number.isFinite(dimension)).toBe(true)
    expect(dimension).toBeGreaterThan(0)
  }
  expect(Math.abs(footprint.center[0] - slab.center[0]) + footprint.width / 2).toBeLessThanOrEqual(slab.width / 2)
  expect(Math.abs(footprint.center[1] - slab.center[1]) + footprint.depth / 2).toBeLessThanOrEqual(slab.depth / 2)
}

test('the fictitious building has four floors and one volume per demo place on its correct level', () => {
  expect(demoBuilding.map(({ level }) => level)).toEqual(levels)
  const volumeIds = demoBuilding.flatMap(({ rooms }) => rooms.map(({ placeId }) => placeId))
  expect(volumeIds.toSorted()).toEqual(demoPlaces.map(({ id }) => id).toSorted())

  for (const { level, slab, rooms, corridor, connectors } of demoBuilding) {
    expectInside(corridor, slab)
    for (const room of rooms) {
      expectInside(room, slab)
      expect(Number.isFinite(room.height) && room.height > 0).toBe(true)
      expect(demoPlaces.find(({ id }) => id === room.placeId)?.level).toBe(level)
    }
    for (const connector of connectors) {
      expectInside(connector, slab)
      expect(Number.isInteger(connector.steps) && connector.steps > 0 && connector.rise > 0).toBe(true)
    }
  }
})

test('Single Floor isolates every active level and Exploded applies display-only offsets', () => {
  for (const level of levels) {
    expect(floorsForView(demoBuilding, level, 'single').map((floor) => floor.level)).toEqual([level])
    expect(displayElevation(level, 'single')).toBe(0)
    expect(floorsForView(demoBuilding, level, 'exploded')).toBe(demoBuilding)
    expect(displayElevation(level, 'exploded')).toBe((level - 1) * displayGap)
  }
  expect(displayGap).toBeGreaterThan(0)
})
