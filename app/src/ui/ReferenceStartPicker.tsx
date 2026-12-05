import { useRef, useState } from 'react'
import { findPlaces } from '../domain/explore'
import type { Place } from '../domain/explore'

export function ReferenceStartPicker({ places, selected, onSelect }: {
  places: readonly Place[]
  selected: Place | undefined
  onSelect: (place: Place | undefined) => void
}) {
  const [query, setQuery] = useState(selected?.name ?? '')
  const [open, setOpen] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const matches = findPlaces(places, query, 'All', 'all')

  function choose(place: Place) {
    onSelect(place)
    setQuery(place.name)
    setOpen(false)
    input.current?.focus()
  }

  return (
    <div className="reference-start" onKeyDown={(event) => {
      if (event.key === 'Escape') setOpen(false)
      if (event.key === 'Enter' && event.target === input.current && open && matches.length === 1) {
        choose(matches[0]!)
      }
    }}>
      <label htmlFor="reference-start">Starting point</label>
      <div className="reference-start-field">
        <input id="reference-start" ref={input} placeholder="Type a room name or code" value={query}
          aria-describedby="reference-start-status" onChange={(event) => {
            setQuery(event.target.value)
            onSelect(undefined)
            setOpen(true)
          }} />
        <button className="secondary-button" type="button" aria-controls="reference-start-options"
          aria-expanded={open} onClick={() => setOpen(!open)}>Browse</button>
      </div>
      <p id="reference-start-status" className="muted" role="status">
        {selected ? `Selected · ${selected.name} · Level ${selected.level}` : 'Choose a room as your reference point.'}
      </p>
      <div id="reference-start-options" hidden={!open}>
        {matches.length ? (
          <ul className="reference-start-options" aria-label="Matching starting points">
            {matches.map((place) => (
              <li key={place.id}>
                <button className="secondary-button" type="button" onClick={() => choose(place)}>
                  {place.name} · {place.code} · Level {place.level}
                </button>
              </li>
            ))}
          </ul>
        ) : <p role="status">No matching starting points.</p>}
      </div>
    </div>
  )
}
