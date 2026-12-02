import { lazy, Suspense, useCallback, useState } from 'react'
import type { Level, Place, ViewMode } from '../domain/explore'
import { levels } from '../domain/explore'
import type { CameraCommand } from '../scene/camera-command'
import { SceneBoundary } from '../scene/SceneBoundary'
import { Icon } from './Icon'

const BuildingCanvas = lazy(() =>
  import('../scene/BuildingCanvas').then((module) => ({ default: module.BuildingCanvas })),
)
const descendingLevels = [...levels].reverse()

interface ViewportProps {
  level: Level
  mode: ViewMode
  textView: boolean
  command: CameraCommand | null
  selectedId: string | undefined
  places: readonly Place[]
  onLevel: (level: Level) => void
  onMode: (mode: ViewMode) => void
  onCameraCommand: (command: CameraCommand) => void
  onSelect: (id: string, trigger?: HTMLButtonElement) => void
}

export function MapViewport({
  level, mode, textView, command, selectedId, places,
  onLevel, onMode, onCameraCommand, onSelect,
}: ViewportProps) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading')
  const [attempt, setAttempt] = useState(0)
  const onReady = useCallback(() => setStatus('ready'), [])
  const onFailure = useCallback(() => setStatus('unavailable'), [])
  const unavailable = status === 'unavailable'
  const showScene = !textView && !unavailable

  function retry() {
    setAttempt((value) => value + 1)
    setStatus('loading')
  }

  return (
    <section className={`map-viewport ${showScene ? '' : 'text-mode'}`}
      aria-label={textView ? 'Map text view' : 'Map viewport'}>
      <div className="view-toolbar">
        {showScene && (
          <div className="view-modes" role="group" aria-label="Map view mode">
            <button type="button" aria-pressed={mode === 'single'} onClick={() => onMode('single')}>
              <Icon name="single" /> Single Floor
            </button>
            <button type="button" aria-pressed={mode === 'exploded'} onClick={() => onMode('exploded')}>
              <Icon name="layers" /> Exploded
            </button>
          </div>
        )}
        <p className="map-level" role="status">
          Level {level}{showScene && mode === 'exploded' ? ' · Four-level view' : ''}
        </p>
      </div>
      <div className="floor-picker" role="group" aria-label="Active level">
        <span aria-hidden="true">LVL</span>
        {descendingLevels.map((item) => (
          <button key={item} type="button" aria-label={`Level ${item}`}
            aria-pressed={item === level} onClick={() => onLevel(item)}>{item}</button>
        ))}
      </div>
      {showScene ? (
        <>
          <div className="map-stage" aria-label="Fictional 3D map">
            <SceneBoundary key={attempt} onFailure={onFailure}>
              <Suspense fallback={null}>
                <BuildingCanvas level={level} mode={mode} command={command}
                  selectedId={selectedId} places={places} onLevel={onLevel} onSelect={onSelect}
                  onReady={onReady} onFailure={onFailure} />
              </Suspense>
            </SceneBoundary>
            {status === 'loading' && <p role="status" className="scene-loading">Loading 3D map…</p>}
          </div>
          <div className="zoom-controls" role="group" aria-label="3D camera controls">
            <button type="button" className="icon-button" aria-label="Zoom in"
              disabled={status !== 'ready'} onClick={() => onCameraCommand({ action: 'zoom-in' })}>
              <Icon name="plus" />
            </button>
            <button type="button" className="icon-button" aria-label="Zoom out"
              disabled={status !== 'ready'} onClick={() => onCameraCommand({ action: 'zoom-out' })}>
              <Icon name="minus" />
            </button>
            <button type="button" className="icon-button" aria-label="Reset camera"
              disabled={status !== 'ready'} onClick={() => onCameraCommand({ action: 'reset' })}>
              <Icon name="reset" />
            </button>
          </div>
          <p className="schematic-caption">Fictional 3D model · Not to scale</p>
        </>
      ) : (
        <div className="text-fallback">
          <h2>{textView ? 'Explore by text' : '3D map unavailable'}</h2>
          {unavailable && !textView && <p role="status">The 3D view could not run on this device.</p>}
          <p>Search or browse demo rooms below. Room details and manual start selection work without the map.</p>
          {!textView && (
            <button type="button" className="secondary-button" onClick={retry}>Retry 3D map</button>
          )}
        </div>
      )}
    </section>
  )
}
