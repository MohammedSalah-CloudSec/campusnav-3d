import type { Level, Place, StartPoint } from '../domain/explore'
import type { RouteResult } from '../domain/routing'
import { Icon } from './Icon'

interface DirectionsProps {
  place: Place
  starts: readonly StartPoint[]
  startId: string
  routeResult: RouteResult | undefined
  onStart: (startId: string) => void
  onCalculate: () => void
  onClearRoute: () => void
  onRouteLevel: (level: Level) => void
}

interface RoomDetailsProps extends DirectionsProps {
  reference: boolean
  hasFootprint: boolean
  onShowOnMap: () => void
  onClose: () => void
}

const routeStatus = {
  'invalid-graph': 'Demo routing data is invalid.',
  'missing-endpoint': 'The selected start or room has no demo route point.',
  unreachable: 'No demo route connects these points.',
}

function DirectionsPanel({ place, starts, startId, routeResult, onStart, onCalculate, onClearRoute, onRouteLevel }: DirectionsProps) {
  const route = routeResult?.status === 'success' ? routeResult : undefined
  const status = routeResult && routeResult.status !== 'success' ? routeStatus[routeResult.status]
    : route ? `Route ready · ${route.cost.toFixed(1)} demo units` : 'Choose a start to calculate fictional directions.'
  const routeLevels = route ? new Set([
    route.start.level,
    ...route.steps.flatMap((step) => step.kind === 'walk' ? [step.level] : [step.from.level, step.to.level]),
  ]) : undefined
  return (
    <section className="directions" aria-labelledby="directions-heading">
      <h3 id="directions-heading">Demo directions</h3>
      <p className="muted">To {place.name} · Level {place.level}</p>
      <label htmlFor="start-point">Starting point</label>
      <select id="start-point" value={startId} onChange={(event) => onStart(event.target.value)}>
        <option value="">Choose a demo starting point</option>
        {starts.map((start) => (
          <option key={start.id} value={start.id}>{start.name} · Level {start.level}</option>
        ))}
      </select>
      <button className="route-button" type="button" disabled={!startId || Boolean(routeResult)}
        aria-describedby="route-status" onClick={onCalculate}>Calculate route</button>
      <p id="route-status" role="status">{status}</p>
      {route && (
        <>
          <ol className="route-steps" aria-label="Route steps">
            <li>Start at {starts.find((start) => start.id === route.start.id)?.name} on Level {route.start.level}.</li>
            {route.steps.map((step, index) => {
              const next = route.steps[index + 1]
              const target = next?.kind === 'stairs' ? 'the stairs' : next?.kind === 'lift' ? 'the elevator' : place.name
              return (
                <li key={index}>{step.kind === 'walk'
                  ? `Follow the corridor on Level ${step.level} toward ${target}.`
                  : `Take the ${step.kind === 'lift' ? 'elevator' : 'stairs'} from Level ${step.from.level} to Level ${step.to.level}.`}</li>
              )
            })}
            <li>Arrive at the approach to {place.name} on Level {route.destination.level}.</li>
          </ol>
          <div className="route-levels" role="group" aria-label="Route floors">
            {[...(routeLevels ?? [])].map((level) => (
              <button className="secondary-button" type="button" key={level} aria-label={`Show route on Level ${level}`}
                onClick={() => onRouteLevel(level)}>L{level}</button>
            ))}
          </div>
        </>
      )}
      {routeResult && <button className="secondary-button" type="button" onClick={onClearRoute}>Clear route</button>}
    </section>
  )
}

export function RoomDetails({ reference, hasFootprint, onShowOnMap, onClose, ...directions }: RoomDetailsProps) {
  const { place } = directions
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
      ) : <DirectionsPanel {...directions} />}
    </section>
  )
}
