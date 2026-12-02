import type { Place, StartPoint } from '../domain/explore'

// Internal shell preview. No names, positions or identifiers are university records.
export const demoPlaces: readonly Place[] = [
  { id: 'demo-101', code: 'D101', name: 'Computing Lab', category: 'Lab', level: 1,
    description: 'A fictional teaching lab for trying room search and selection.' },
  { id: 'demo-102', code: 'D102', name: 'Classroom Studio', category: 'Classroom', level: 1,
    description: 'A fictional classroom in the shell preview.' },
  { id: 'demo-201', code: 'D201', name: 'Media Lab', category: 'Lab', level: 2,
    description: 'A fictional lab for trying selection across floors.' },
  { id: 'demo-301', code: 'D301', name: 'Seminar Room', category: 'Classroom', level: 3,
    description: 'A fictional classroom on the third demo level.' },
  { id: 'demo-401', code: 'D401', name: 'Systems Lab', category: 'Lab', level: 4,
    description: 'A fictional lab on the highest demo level.' },
]

export const demoStarts: readonly StartPoint[] = [
  { id: 'demo-entrance', name: 'Demo main entrance', level: 1 },
  { id: 'demo-landing', name: 'Demo stair landing', level: 2 },
]
