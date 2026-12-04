import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { CSSProperties, RefObject } from 'react'
import { Vector3 } from 'three'
import type { Level } from '../domain/explore'
import { mapStyle } from '../styles/map-style'
import { Icon } from '../ui/Icon'
import type { Marker } from './floor-layout'
import { fitLabel, labelPadding } from './label-layout'
import type { LabelBox } from './label-layout'

type OverlayRef = RefObject<HTMLDivElement | null>

export function MarkerProjection({ overlay, markers, selectedId }: {
  overlay: OverlayRef
  markers: readonly Marker[]
  selectedId: string | undefined
}) {
  const screen = useRef(new Vector3())
  const ordered = useMemo(() => markers.map((marker, index) => ({
    marker, index, priority: marker.kind === 'floor' || marker.kind === 'route-transition'
      ? 1 : marker.kind === 'connector' ? 2 : marker.kind === 'plan-stair' ? 4 : marker.place.id === selectedId ? 0 : 3,
  })).sort((a, b) => a.priority - b.priority), [markers, selectedId])

  useFrame(({ camera, size }) => {
    const layer = overlay.current
    if (!layer) return

    camera.updateMatrixWorld()
    const gap = labelPadding(camera.zoom)
    // Read sizes before setting any positions to avoid reflow between labels.
    const labels = ordered.map(({ marker, index, priority }) => {
      const element = layer.children.item(index)
      if (!(element instanceof HTMLElement)) return null

      const point = screen.current.set(...marker.position).project(camera)
      const compactStair = marker.kind === 'plan-stair'
      return {
        element,
        pinned: priority <= 1 || element === document.activeElement,
        visibleAnchor: (!compactStair || camera.zoom < 26)
          && Math.abs(point.x) < 1 && Math.abs(point.y) < 1 && Math.abs(point.z) < 1,
        box: {
          x: (point.x + 1) * size.width / 2,
          y: (1 - point.y) * size.height / 2 - (compactStair ? 12 : 0),
          halfWidth: element.offsetWidth / 2 + gap,
          halfHeight: element.offsetHeight / 2 + gap,
        },
      }
    })
    const occupied: LabelBox[] = []
    for (const label of labels) {
      if (!label) continue
      const { element, box, visibleAnchor, pinned } = label
      const placed = visibleAnchor && fitLabel(box, occupied, size.width, size.height, pinned)
      element.style.visibility = placed ? 'visible' : 'hidden'
      if (!placed) continue

      occupied.push(placed)
      element.style.transform = `translate3d(${placed.x}px, ${placed.y}px, 0) translate(-50%, -50%)`
    }
  })
  return null
}

function markerStyle(entry: keyof typeof mapStyle): CSSProperties {
  const { fill, ink } = mapStyle[entry]
  return { '--marker-ink': ink, '--marker-fill': fill } as CSSProperties
}

export function SceneMarkers({ overlay, markers, level, selectedId, onLevel, onSelect }: {
  overlay: OverlayRef
  markers: readonly Marker[]
  level: Level
  selectedId: string | undefined
  onLevel: (level: Level) => void
  onSelect: (id: string, trigger: HTMLButtonElement) => void
}) {
  return (
    <div className="scene-markers" ref={overlay}>
      {markers.map((marker) => {
        if (marker.kind === 'route-transition') return (
          <span key={`route-${marker.id}`} className="route-transition" role="img"
            aria-label={`Route ${marker.symbol === 'lift' ? 'elevator' : 'stairs'} on Level ${marker.level} ${marker.departure ? 'to' : 'from'} Level ${marker.otherLevel}`}>
            <Icon name={marker.symbol} /> <span>{marker.departure ? 'To' : 'From'} L{marker.otherLevel}</span>
          </span>
        )
        if (marker.kind === 'plan-stair') return (
          <span key={`plan-stair-${marker.level}-${marker.id}`} className="plan-stair-marker"
            role="img" aria-label={`Illustrative stairs on Level ${marker.level}`}>
            <Icon name="stairs" />
          </span>
        )
        if (marker.kind === 'connector') return (
          <span key={`connector-${marker.level}-${marker.id}`} className="connector-marker"
            role="img" aria-label={`${mapStyle[marker.symbol].label} on Level ${marker.level}`}
            style={markerStyle(marker.symbol)}>
            <Icon name={marker.symbol} />
          </span>
        )
        if (marker.kind === 'floor') return (
          <button key={`floor-${marker.level}`} className="floor-marker" type="button"
            aria-pressed={marker.level === level}
            aria-label={`Activate Level ${marker.level} in the scene`}
            onClick={() => onLevel(marker.level)}>
            L{marker.level}{marker.level === level && <span aria-hidden="true"> · Active</span>}
          </button>
        )
        return (
          <button key={marker.place.id} className="map-marker" type="button"
            data-category={marker.place.category}
            style={markerStyle(marker.place.category)}
            aria-pressed={marker.place.id === selectedId}
            aria-label={`Show ${marker.place.name} on Level ${marker.place.level}`}
            onClick={(event) => onSelect(marker.place.id, event.currentTarget)}>{marker.place.code}</button>
        )
      })}
    </div>
  )
}
