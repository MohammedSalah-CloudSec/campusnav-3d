import { mapStyle } from '../styles/map-style'
import { Icon } from './Icon'

export function MapLegend({ entries, planReference }: {
  entries: ReadonlySet<keyof typeof mapStyle>
  planReference: boolean
}) {
  return (
    <details className="map-legend">
      <summary>Map legend</summary>
      <ul aria-label="Map symbols">
        {(Object.keys(mapStyle) as (keyof typeof mapStyle)[]).filter((entry) => entries.has(entry)).map((entry) => {
          const { fill, ink, label } = mapStyle[entry]
          return (
            <li key={entry}>
              <span className="legend-symbol" style={{ background: fill, color: ink, borderColor: ink }}>
                {(entry === 'stairs' || entry === 'lift') && <Icon name={entry} />}
              </span>
              {entry === 'stairs' && planReference ? 'Stairs (illustrative)' : label}
            </li>
          )
        })}
      </ul>
    </details>
  )
}
