import type { Place, StartPoint } from '../domain/explore'
import { Icon } from './Icon'

interface RoomDetailsProps {
  place: Place
  reference: boolean
  hasFootprint: boolean
  starts: readonly StartPoint[]
  startId: string
  onStart: (startId: string) => void
  onShowOnMap: () => void
  onClose: () => void
}

function DirectionsPanel({ place, starts, startId, onStart }: Pick<
  RoomDetailsProps, 'place' | 'starts' | 'startId' | 'onStart'
>) {
  return (
    <section className="directions" aria-labelledby="directions-heading">
      <h3 id="directions-heading">Directions</h3>
      <p className="muted">To {place.name} · Level {place.level}</p>
      <label htmlFor="start-point">Starting point</label>
      <select id="start-point" value={startId} onChange={(event) => onStart(event.target.value)}>
        <option value="">Choose a demo starting point</option>
        {starts.map((start) => (
          <option key={start.id} value={start.id}>{start.name} · Level {start.level}</option>
        ))}
      </select>
      <button className="route-button" type="button" disabled aria-describedby="route-status">Calculate route</button>
      <p id="route-status" className="muted">Directions are unavailable in this preview.</p>
    </section>
  )
}

export function RoomDetails({ place, starts, startId, reference, hasFootprint, onStart, onShowOnMap, onClose }: RoomDetailsProps) {
  return (
    <section className="room-details" aria-labelledby="room-heading">
      <div className="room-title">
        <div>
          <p className="room-tag">{reference ? 'FTMK plan reference' : `Fictional ${place.category.toLowerCase()}`}</p>
          <h2 id="room-heading">{place.name}</h2>
          <p className="muted">{place.block ? `Block ${place.block} · No. ${place.code.split('·')[1]}` : place.code} · Level {place.level}</p>
        </div>
        <button className="icon-button" type="button" aria-label="Close room details" onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>
      {place.description !== place.name && <p lang={reference ? 'ms' : undefined}>{place.description}</p>}
      <button type="button" className="secondary-button" onClick={onShowOnMap} disabled={!hasFootprint}>
        <Icon name="pin" /> Show on map
      </button>
      {!hasFootprint && <p className="muted">This index entry has no separate outline on the supplied plan.</p>}
      {reference ? (
        <p className="muted">Directions unavailable. The plan does not verify walking routes.</p>
      ) : <DirectionsPanel place={place} starts={starts} startId={startId} onStart={onStart} />}
    </section>
  )
}
