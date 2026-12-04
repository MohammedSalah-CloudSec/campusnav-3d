import type { DemoBuildingDataset } from '../domain/building'
import type { StartPoint } from '../domain/explore'
import { validateBuilding } from '../domain/validate-building'
import { demoBuildings } from './demo-building'

export function loadDemoBuilding(dataset: DemoBuildingDataset) {
  const errors = validateBuilding(dataset)
  return errors.length ? { ok: false as const, errors } : { ok: true as const, dataset }
}

export function getDemoBuilding(key: string | null) {
  return loadDemoBuilding(key === 'annex' ? demoBuildings.annex : demoBuildings.atlas)
}

export function getDemoStarts(dataset: DemoBuildingDataset): StartPoint[] {
  return dataset.navigation.startIds.flatMap((id) => {
    const node = dataset.navigation.nodes.find((item) => item.id === id)
    if (!node) return []
    const name = node.kind === 'entrance' ? node.name : node.kind === 'stairs' ? 'Demo stair landing' : 'Demo elevator landing'
    return [{ id, name, level: node.level }]
  })
}
