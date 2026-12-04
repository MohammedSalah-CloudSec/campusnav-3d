import { BufferGeometry, Float32BufferAttribute } from 'three'
import type { PlanStairTrace } from '../domain/building'
import { pointAlong } from '../domain/polygon'
import { extrudePolygon } from './polygon-extrusion'

// Display-only rise, in scene units. All horizontal edges use source treads.
const reliefHeight = 0.32
const base = 0.014

export function stairTiers(stair: PlanStairTrace) {
  return stair.flights.flatMap(({ treads }) => treads.slice(1).map(([c, d], index) => {
    const [a, b] = treads[index]!
    const outline = [a, b, d, c] as const
    return { outline, height: reliefHeight * (index + 1) / (treads.length - 1) }
  }))
}

export function buildPlanStairGeometry(stairs: readonly PlanStairTrace[]) {
  const caps = { position: [] as number[], normal: [] as number[] }
  const sides = { position: [] as number[], normal: [] as number[] }
  for (const stair of stairs) {
    for (const { outline, height } of stairTiers(stair)) {
      const tier = extrudePolygon(outline, height).translate(0, base, 0)
      const position = tier.getAttribute('position')
      const normal = tier.getAttribute('normal')
      for (const { start, count, materialIndex } of tier.groups) {
        const batch = materialIndex === 0 ? caps : sides
        for (let index = start; index < start + count; index++) {
          batch.position.push(position.getX(index), position.getY(index), position.getZ(index))
          batch.normal.push(normal.getX(index), normal.getY(index), normal.getZ(index))
        }
      }
      tier.dispose()

      // A narrow nosing makes the change in level readable from directly above.
      const [a, b, d, c] = outline
      const endA = pointAlong(a, c, 0.25)
      const endB = pointAlong(b, d, 0.25)
      const y = base + height + 0.002
      const facingUp = (b[0] - a[0]) * (endA[1] - a[1]) - (b[1] - a[1]) * (endA[0] - a[0]) < 0
      const [p, q, r, s] = facingUp ? [a, b, endB, endA] : [b, a, endA, endB]
      for (const [x, z] of [p, q, r, p, r, s]) {
        sides.position.push(x, y, z)
        sides.normal.push(0, 1, 0)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute([...caps.position, ...sides.position], 3))
  geometry.setAttribute('normal', new Float32BufferAttribute([...caps.normal, ...sides.normal], 3))
  const capCount = caps.position.length / 3
  geometry.addGroup(0, capCount, 0)
  geometry.addGroup(capCount, sides.position.length / 3, 1)
  return geometry
}
