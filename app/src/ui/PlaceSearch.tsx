import type { Ref } from 'react'
import { levels } from '../domain/explore'
import type { CategoryFilter, Level, Place } from '../domain/explore'
import { Icon } from './Icon'

const categories = [
  { value: 'All', label: 'All places' },
  { value: 'Lab', label: 'Labs' },
  { value: 'Classroom', label: 'Classrooms' },
  { value: 'Space', label: 'Other spaces' },
  { value: 'Office', label: 'Offices' },
] as const

interface SearchProps {
  query: string
  category: CategoryFilter
  availableCategories: ReadonlySet<CategoryFilter>
  reference: boolean
  destinationLabel: boolean
  level: Level | 'all'
  inputRef: Ref<HTMLInputElement>
  onQuery: (query: string) => void
  onCategory: (category: CategoryFilter) => void
  onLevel: (level: Level | 'all') => void
  onSubmit: () => void
}

export function PlaceSearch({ query, category, availableCategories, level, reference, destinationLabel, inputRef, onQuery, onCategory, onLevel, onSubmit }: SearchProps) {
  return (
    <form className="place-search" role="search" aria-label={reference ? 'Find an FTMK room' : 'Find a demo room'}
      onSubmit={(event) => { event.preventDefault(); onSubmit() }}>
      <h1>Explore</h1>
      {destinationLabel && <label className="destination-label" htmlFor="place-query">Destination</label>}
      <div className="search-input">
        {!destinationLabel && <label className="sr-only" htmlFor="place-query">Search rooms</label>}
        <Icon name="search" />
        <input id="place-query" ref={inputRef} type="search" placeholder={destinationLabel ? 'Type a destination name or code' : 'Search rooms or codes'}
          value={query} onChange={(event) => onQuery(event.target.value)} />
        {query && (
          <button className="icon-button clear-query" type="button" aria-label="Clear search"
            onClick={(event) => {
              event.currentTarget.form?.querySelector('input')?.focus()
              onQuery('')
            }}><Icon name="close" /></button>
        )}
      </div>
      <div className="search-filters">
        <div className="category-group" role="group" aria-label="Place category">
          {categories.filter(({ value }) => value === 'All' || availableCategories.has(value)).map(({ value, label }) => (
            <button key={value} type="button" aria-pressed={category === value}
              onClick={() => onCategory(value)}>{label}</button>
          ))}
        </div>
        <label className="sr-only" htmlFor="filter-level">Filter results by level</label>
        <select id="filter-level" className="level-filter" value={level} onChange={(event) => {
          const next = levels.find((item) => String(item) === event.target.value)
          onLevel(next ?? 'all')
        }}>
          <option value="all">All levels</option>
          {levels.map((item) => <option key={item} value={item}>Level {item}</option>)}
        </select>
      </div>
    </form>
  )
}

export function PlaceResults({ places, selectedId, onSelect }: {
  places: readonly Place[]
  selectedId: string | undefined
  onSelect: (place: Place, trigger: HTMLButtonElement) => void
}) {
  return (
    <div className="place-results">
      {places.length === 0 ? (
        <p className="muted">No matching rooms. Try another search or change a filter.</p>
      ) : (
        <ul>
          {places.map((place) => (
            <li key={place.id}>
              <button className="place-result" type="button"
                aria-current={selectedId === place.id ? 'true' : undefined}
                onClick={(event) => onSelect(place, event.currentTarget)}>
                <span className="place-icon"><Icon name={place.category === 'Lab' ? 'lab' : 'room'} /></span>
                <span>
                  <strong>{place.name}</strong>
                  <small>{place.block ? `Block ${place.block} · No. ${place.code.split('·')[1]}` : place.code} · Level {place.level} · {place.category}</small>
                </span>
                <Icon name="arrow" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
