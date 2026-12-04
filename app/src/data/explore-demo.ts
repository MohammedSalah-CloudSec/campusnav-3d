import { levels } from '../domain/explore'
import type { Category, Place } from '../domain/explore'

const roomNames: readonly (readonly [string, Category])[][] = [
  [['Computing Lab', 'Lab'], ['Classroom Studio', 'Classroom'], ['Design Lab', 'Lab'], ['Maple Classroom', 'Classroom'], ['Networks Lab', 'Lab'], ['Demo Faculty Office', 'Office']],
  [['Media Lab', 'Lab'], ['Audio Lab', 'Lab'], ['Willow Classroom', 'Classroom'], ['Illustration Lab', 'Lab'], ['Pine Classroom', 'Classroom'], ['Animation Studio', 'Classroom']],
  [['Seminar Room', 'Classroom'], ['Robotics Lab', 'Lab'], ['Spruce Classroom', 'Classroom'], ['Physics Lab', 'Lab'], ['Hawthorn Classroom', 'Classroom'], ['Electronics Lab', 'Lab']],
  [['Systems Lab', 'Lab'], ['Orchard Classroom', 'Classroom'], ['Software Lab', 'Lab'], ['Elm Classroom', 'Classroom'], ['Simulation Lab', 'Lab'], ['Oak Classroom', 'Classroom']],
]

export function makeDemoPlaces(id: string, prefix: string, alternative: boolean): Place[] {
  return levels.flatMap((level) => roomNames[level - 1]!.map(([name, category], index) => {
    const number = level * 100 + index + 1
    return {
      id: `${id}-${number}`,
      code: `${prefix}${number}`,
      level,
      name: alternative ? `Annex ${name}` : name,
      category,
      description: `A fictional ${category === 'Lab' ? 'laboratory' : category.toLowerCase()} in this demo building.`,
    }
  }))
}
