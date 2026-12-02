import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { RefObject } from 'react'
import { Vector3 } from 'three'
import type { Level } from '../domain/explore'
import type { Marker } from './floor-layout'

type OverlayRef = RefObject<HTMLDivElement | null>

export function MarkerProjection({ overlay, markers }: { overlay: OverlayRef; markers: readonly Marker[] }) {
  const screen = useRef(new Vector3())
  useFrame(({ camera, size }) => {
    const layer = overlay.current
    if (!layer) return

    camera.updateMatrixWorld()
    markers.forEach((marker, index) => {
      const element = layer.children.item(index)
      if (!(element instanceof HTMLElement)) return

      const point = screen.current.set(...marker.position).project(camera)
      const visible = Math.abs(point.x) < 1 && Math.abs(point.y) < 1 && Math.abs(point.z) < 1
      element.style.visibility = visible ? 'visible' : 'hidden'
      if (!visible) return

      const x = (point.x + 1) * size.width / 2
      const y = (1 - point.y) * size.height / 2
      element.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
    })
  })
  return null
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
      {markers.map((marker) => marker.kind === 'floor' ? (
        <button key={marker.level} className="floor-marker" type="button"
          aria-pressed={marker.level === level}
          aria-label={`Activate Level ${marker.level} in the scene`}
          onClick={() => onLevel(marker.level)}>L{marker.level}</button>
      ) : (
        <button key={marker.place.id} className="map-marker" type="button"
          aria-pressed={marker.place.id === selectedId}
          aria-label={`Show ${marker.place.name} on Level ${marker.place.level}`}
          onClick={(event) => onSelect(marker.place.id, event.currentTarget)}>{marker.place.code}</button>
      ))}
    </div>
  )
}
