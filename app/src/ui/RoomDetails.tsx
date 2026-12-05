import type { ReactNode } from 'react'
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
  synthetic: boolean
}

interface RoomDetailsProps extends DirectionsProps {
  reference: boolean
  hasFootprint: boolean
  referenceStartPicker: ReactNode
  reviewedRoute: RouteResult | undefined
  reviewedRouteVisible: boolean
  schematicRoute: boolean
  referenceStart: Place | undefined
  onShowOnMap: () => void
  onClose: () => void
}

const routeStatus = {
  'invalid-graph': 'Demo routing data is invalid.',
  'missing-endpoint': 'The selected start or room has no demo route point.',
  unreachable: 'No demo route connects these points.',
}

function DirectionsPanel({ place, starts, startId, routeResult, onStart, onCalculate, onClearRoute, onRouteLevel, synthetic }: DirectionsProps) {
  const route = routeResult?.status === 'success' ? routeResult : undefined
  const status = routeResult && routeResult.status !== 'success' ? routeStatus[routeResult.status]
    : route ? `Route ready · ${route.cost.toFixed(1)} demo units`
      : starts.length ? 'Choose a start to calculate fictional directions.'
        : 'Synthetic overlay unavailable for this floor geometry.'
  const routeLevels = route ? new Set([
    route.start.level,
    ...route.steps.flatMap((step) => step.kind === 'walk' ? [step.level] : [step.from.level, step.to.level]),
  ]) : undefined
  return (
    <section className="directions" aria-labelledby="directions-heading">
      <h3 id="directions-heading">{synthetic ? 'Synthetic test directions' : 'Demo directions'}</h3>
      <p className="muted">To {place.name} · Level {place.level}</p>
      <label htmlFor="start-point">Starting point</label>
      <select id="start-point" value={startId} disabled={!starts.length} onChange={(event) => onStart(event.target.value)}>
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
              if (synthetic) return (
                <li key={index}>{step.kind === 'walk'
                  ? `Trace the test segment on Level ${step.level}.`
                  : `Simulated transfer from Level ${step.from.level} to Level ${step.to.level}.`}</li>
              )
              const next = route.steps[index + 1]
              const target = next?.kind === 'stairs' ? 'the stairs' : next?.kind === 'lift' ? 'the elevator' : place.name
              return (
                <li key={index}>{step.kind === 'walk'
                  ? `Follow the corridor on Level ${step.level} toward ${target}.`
                  : `Take the ${step.kind === 'lift' ? 'elevator' : 'stairs'} from Level ${step.from.level} to Level ${step.to.level}.`}</li>
              )
            })}
            <li>{synthetic ? 'End at' : 'Arrive at the approach to'} {place.name} on Level {route.destination.level}.</li>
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

export function RoomDetails({ reference, hasFootprint, referenceStartPicker, reviewedRoute, reviewedRouteVisible,
  schematicRoute, referenceStart, onShowOnMap, onClose, ...directions }: RoomDetailsProps) {
  const { place, synthetic } = directions
  return (
    <section className="room-details" aria-labelledby="room-heading">
      <div className="room-title">
        <div>
          <p className="room-tag">{synthetic ? 'Fictional test endpoint' : reference ? 'FTMK plan reference' : `Fictional ${place.category.toLowerCase()}`}</p>
          <h2 id="room-heading">{place.name}</h2>
          <p className="muted">{place.block ? `Block ${place.block} · No. ${place.code.split('·')[1]}` : place.code} · Level {place.level}</p>
        </div>
        <button className="icon-button" type="button" aria-label="Close room details" onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>
      {place.description !== place.name && <p lang={reference ? 'ms' : undefined}>{place.description}</p>}
      {!synthetic && (
        <button type="button" className="secondary-button" onClick={onShowOnMap} disabled={!hasFootprint}>
          <Icon name="pin" /> Show on map
        </button>
      )}
      {!synthetic && !hasFootprint && <p className="muted">This index entry has no separate outline on the supplied plan.</p>}
      {reference && !synthetic ? (
        <section className="directions" aria-labelledby="directions-heading">
          <h3 id="directions-heading">Directions</h3>
          <p className="muted">To {place.name} · Level {place.level}</p>
          <p id="route-status" role="status">{reviewedRoute?.status === 'success'
            ? reviewedRouteVisible ? `Route ready · ${reviewedRoute.cost.toFixed(1)} ${schematicRoute ? 'schematic units' : 'm'}` : 'A confirmed local route is available.'
            : reviewedRoute?.status === 'unreachable' ? 'No confirmed directed connection joins these rooms.'
              : 'Directions unavailable. Both rooms need confirmed approaches and a connected public route.'}</p>
          {referenceStartPicker}
          <button className="route-button" type="button" disabled={reviewedRoute?.status !== 'success' || reviewedRouteVisible}
            onClick={directions.onCalculate} aria-describedby="route-status">Calculate route</button>
          {reviewedRouteVisible && reviewedRoute?.status === 'success' && (
            <>
              <ol className="route-steps" aria-label="Route steps">
                <li>Start {schematicRoute ? 'on the corridor near' : 'at the approach to'} {referenceStart?.name} on Level {reviewedRoute.start.level}.</li>
                {reviewedRoute.steps.map((step, index) => (
                  <li key={index}>{step.kind === 'walk' ? `Follow the confirmed path on Level ${step.level}.`
                    : `Take the confirmed ${step.kind === 'lift' ? 'lift' : 'stairs'} from Level ${step.from.level} to Level ${step.to.level}.`}</li>
                ))}
                <li>Arrive {schematicRoute ? 'on the corridor near' : 'at the approach to'} {place.name} on Level {place.level}.</li>
              </ol>
            </>
          )}
        </section>
      ) : <DirectionsPanel {...directions} />}
    </section>
  )
}
