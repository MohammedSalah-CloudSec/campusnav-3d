import { expect, test } from 'vitest'
import type { PlanStairTrace } from '../../src/domain/building'
import { buildPlanStairGeometry, stairTiers } from '../../src/scene/plan-stairs'

const trace: PlanStairTrace = {
  anchor: [1, 1],
  flights: [{ treads: [[[0, 0], [1, 1]], [[-1, 1], [0, 2]], [[-2, 2], [-1, 3]]] }],
}

test('steps stay aligned to an angled source flight without scaling the footprint', () => {
  const tiers = stairTiers(trace)
  expect(tiers.map(({ outline }) => outline)).toEqual([
    [[0, 0], [1, 1], [0, 2], [-1, 1]],
    [[-1, 1], [0, 2], [-1, 3], [-2, 2]],
  ])
  expect(tiers[1]!.height).toBeGreaterThan(tiers[0]!.height)
})

test('batched tops, risers and nosings stay inside the original flight', () => {
  const geometry = buildPlanStairGeometry([trace])
  try {
    const vertices = geometry.getAttribute('position')
    expect(geometry.groups.map(({ materialIndex }) => materialIndex)).toEqual([0, 1])
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i)
      const z = vertices.getZ(i)
      expect(x + z).toBeGreaterThanOrEqual(-1e-6)
      expect(x + z).toBeLessThanOrEqual(2 + 1e-6)
      expect(z - x).toBeGreaterThanOrEqual(-1e-6)
      expect(z - x).toBeLessThanOrEqual(4 + 1e-6)
    }
  } finally {
    geometry.dispose()
  }
})
