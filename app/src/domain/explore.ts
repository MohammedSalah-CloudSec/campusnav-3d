export const levels = [1, 2, 3, 4] as const
export type Level = (typeof levels)[number]
export type ViewMode = 'single' | 'exploded'
export type Category = 'Lab' | 'Classroom' | 'Space' | 'Office'
export type CategoryFilter = 'All' | Category

export interface Place {
  id: string
  code: string
  name: string
  category: Category
  level: Level
  description: string
  block?: string
  aliases?: readonly string[]
}

export interface StartPoint {
  id: string
  name: string
  level: Level
}

export function findPlaces(
  places: readonly Place[],
  query: string,
  category: CategoryFilter,
  level: Level | 'all',
) {
  const terms = query.trim().toLowerCase().split(/\s+/u).filter(Boolean)

  return places.filter((place) => {
    if (category !== 'All' && place.category !== category) return false
    if (level !== 'all' && place.level !== level) return false

    const searchable = [place.name, place.code, place.code.replaceAll('·', ' '), place.category,
      place.block, ...(place.aliases ?? [])].join(' ').toLowerCase()
    return terms.every((term) => searchable.includes(term))
  })
}
