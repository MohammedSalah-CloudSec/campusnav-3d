import { useEffect, useMemo, useRef, useState } from 'react'
import { getDemoBuilding, getDemoStarts } from '../data/building-repository'
import { loadLocalReference } from '../data/local-reference'
import type { LocalReference } from '../data/local-reference'
import { loadTestGraph, testDestinations, testStarts } from '../data/local-routing-fixture'
import type { DemoBuildingDataset, DemoNavigation } from '../domain/building'
import { findPlaces } from '../domain/explore'
import type { CategoryFilter, Level, Place, StartPoint, ViewMode } from '../domain/explore'
import { routeToDemoRoom } from '../domain/routing'
import { Icon } from '../ui/Icon'
import { MapViewport } from '../ui/MapViewport'
import type { CameraCommand } from '../scene/camera-command'
import { PlaceResults, PlaceSearch } from '../ui/PlaceSearch'
import { RoomDetails } from '../ui/RoomDetails'
import { ReferenceStartPicker } from '../ui/ReferenceStartPicker'
import { routeToReferenceRoom } from '../domain/reference-routing'
import '../styles/App.css'

function App() {
  const params = typeof window === 'undefined' ? undefined : new URLSearchParams(window.location.search)
  if (import.meta.env.DEV && params?.get('preview') === 'ftmk') {
    const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
    return <ReferenceApp synthetic={loopback && params.get('routing') === 'synthetic'} />
  }
  return <DemoApp scenario={params?.get('demo') ?? null} />
}

function ReferenceApp({ synthetic }: { synthetic: boolean }) {
  const [result, setResult] = useState<LocalReference | 'unavailable' | null>(null)
  useEffect(() => {
    const request = new AbortController()
    void loadLocalReference(request.signal).then(setResult, () => {
      if (!request.signal.aborted) setResult('unavailable')
    })
    return () => request.abort()
  }, [])
  if (result === 'unavailable') return <main role="alert">The local FTMK plan could not be loaded.</main>
  if (!result) return <main role="status">Loading the local FTMK plan…</main>
  const graph = synthetic ? loadTestGraph(result.floors) : undefined
  return <BuildingApp key={result.id} dataset={result} starts={graph ? testStarts : []}
    graph={graph} syntheticDestinations={synthetic ? testDestinations : undefined} />
}

function DemoApp({ scenario }: { scenario: string | null }) {
  const [result] = useState(() => getDemoBuilding(scenario))
  if (!result.ok) return <main role="alert">The fictional building dataset could not be loaded.</main>
  return <BuildingApp key={result.dataset.id} dataset={result.dataset} starts={getDemoStarts(result.dataset)}
    graph={result.dataset.navigation} />
}

function BuildingApp({ dataset, starts, graph, syntheticDestinations }: {
  dataset: DemoBuildingDataset | LocalReference
  starts: readonly StartPoint[]
  graph: DemoNavigation | undefined
  syntheticDestinations?: readonly Place[] | undefined
}) {
  const [level, setLevel] = useState<Level>(1)
  const [mode, setMode] = useState<ViewMode>('single')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('All')
  const [levelFilter, setLevelFilter] = useState<Level | 'all'>('all')
  const [selectedId, setSelectedId] = useState<string>()
  const [expanded, setExpanded] = useState(false)
  const [startId, setStartId] = useState('')
  const [referenceStart, setReferenceStart] = useState<Place>()
  const [routing, setRouting] = useState(false)
  const [textView, setTextView] = useState(false)
  const [cameraCommand, setCameraCommand] = useState<CameraCommand | null>(null)
  const [focusRequest, setFocusRequest] = useState(0)
  const searchInput = useRef<HTMLInputElement>(null)
  const panelContent = useRef<HTMLDivElement>(null)
  const resultHeading = useRef<HTMLHeadingElement>(null)
  const lastTrigger = useRef<HTMLButtonElement>(null)
  const { places } = dataset
  const reference = dataset.kind === 'local-reference'
  const synthetic = syntheticDestinations !== undefined
  const directoryPlaces = syntheticDestinations ? [...syntheticDestinations, ...places] : places
  const directoryTitle = reference ? 'FTMK spaces' : 'Demo places'
  const selectedPlace = directoryPlaces.find((place) => place.id === selectedId)
  const syntheticEndpoint = syntheticDestinations?.some((place) => place.id === selectedId) ?? false
  const reviewedRoute = useMemo(() =>
    import.meta.env.DEV && dataset.kind === 'local-reference' && !synthetic && dataset.verifiedGraph && referenceStart && selectedId
      ? routeToReferenceRoom(dataset.verifiedGraph, referenceStart.id, selectedId)
      : undefined, [dataset, synthetic, referenceStart, selectedId])
  const routeResult = useMemo(() =>
    graph && (!reference || syntheticEndpoint) && routing && startId && selectedId
      ? routeToDemoRoom(graph, startId, selectedId)
      : undefined, [graph, reference, routing, startId, selectedId, syntheticEndpoint])
  const activeRoute = reference && !syntheticEndpoint ? (routing ? reviewedRoute : undefined) : routeResult
  const route = activeRoute?.status === 'success' ? activeRoute : undefined
  const hasFootprint = selectedPlace !== undefined && dataset.floors.some((floor) =>
    floor.rooms.some((room) => room.placeId === selectedPlace.id))
  const directoryLevel = textView && !query.trim() && levelFilter === 'all' ? level : levelFilter
  const results = findPlaces(directoryPlaces, query, category, directoryLevel)

  useEffect(() => {
    if (focusRequest > 0) panelContent.current?.focus()
  }, [focusRequest])

  function openPanel() {
    setExpanded(true)
    setFocusRequest((request) => request + 1)
  }

  function selectPlace(place: Place, trigger?: HTMLButtonElement) {
    if (reference && !synthetic) setRouting(false)
    lastTrigger.current = trigger ?? null
    setSelectedId(place.id)
    setLevel(place.level)
    openPanel()
  }

  function selectScenePlace(id: string, trigger?: HTMLButtonElement) {
    const place = directoryPlaces.find((item) => item.id === id)
    if (place) selectPlace(place, trigger)
  }

  function closeDetails() {
    setSelectedId(undefined)
    setRouting(false)
    const trigger = lastTrigger.current
    if (trigger?.isConnected && trigger.getClientRects().length) trigger.focus()
    if (document.activeElement !== trigger) searchInput.current?.focus()
  }

  function showOnMap() {
    if (!selectedPlace) return

    setLevel(selectedPlace.level)
    setMode('single')
    setTextView(false)
    setCameraCommand({ action: 'reset' })
    resultHeading.current?.focus()
  }

  function showRouteLevel(routeLevel: Level) {
    setLevel(routeLevel)
    resultHeading.current?.focus()
  }

  return (
    <>
      <header className="site-header">
        <div className="identity">
          <span className="brand-mark"><Icon name="compass" /></span>
          <div>
            <p className="brand-name">CampusNav 3D</p>
            <p className="brand-subtitle">FTMK Edition</p>
          </div>
        </div>
        <span className="demo-label">{synthetic ? 'Local synthetic routing test · Fictional endpoints' : reference ? 'Local plan preview · FTMK' : `Fictional preview · ${dataset.name}`}</span>
        <button className="secondary-button text-toggle" type="button" aria-pressed={textView}
          onClick={() => setTextView(!textView)}><Icon name="text" /> Text view</button>
      </header>

      <main className="workspace">
        <PlaceSearch query={query} category={category} availableCategories={new Set(directoryPlaces.map((place) => place.category))}
          level={levelFilter} inputRef={searchInput} reference={reference} destinationLabel={reference && !synthetic}
          onQuery={(value) => { setQuery(value); setExpanded(true) }}
          onCategory={(value) => { setCategory(value); setExpanded(true) }}
          onLevel={(value) => { setLevelFilter(value); setExpanded(true) }}
          onSubmit={() => {
            if (reference && !synthetic && query.trim() && results.length === 1) selectPlace(results[0]!)
            else openPanel()
          }} />

        <div className="map-region">
          <h2 ref={resultHeading} tabIndex={-1} className="sr-only">Map and level controls</h2>
          <MapViewport level={level} mode={mode} textView={textView} command={cameraCommand}
            selectedId={selectedId} places={places} floors={dataset.floors} reference={reference} route={route} synthetic={synthetic}
            onLevel={setLevel} onMode={setMode} onCameraCommand={setCameraCommand} onSelect={selectScenePlace} />
        </div>

        <div className="info-panel" data-expanded={expanded}>
          <button type="button" className="sheet-toggle" aria-expanded={expanded}
            aria-controls="explore-panel" onClick={() => setExpanded(!expanded)}>
            <span><strong>{selectedPlace?.name ?? directoryTitle}</strong>
              <small>{selectedPlace ? `Level ${selectedPlace.level} · Details and directions`
                : `${results.length} rooms · Expand to browse`}</small></span>
            <Icon name="chevron" />
          </button>
          <div id="explore-panel" className="panel-content" ref={panelContent} tabIndex={-1}>
            {selectedPlace && (
              <RoomDetails place={selectedPlace} starts={starts} startId={startId} reference={reference} synthetic={syntheticEndpoint} hasFootprint={hasFootprint}
                routeResult={routeResult} onStart={setStartId} onCalculate={() => setRouting(true)}
                onClearRoute={() => setRouting(false)} onRouteLevel={showRouteLevel}
                reviewedRoute={reviewedRoute} reviewedRouteVisible={routing} referenceStart={referenceStart}
                schematicRoute={reference && dataset.verifiedGraph?.units === 'schematic'}
                referenceStartPicker={reference && !syntheticEndpoint
                  ? <ReferenceStartPicker places={places} selected={referenceStart} onSelect={(place) => {
                    setReferenceStart(place)
                    if (!synthetic) setRouting(false)
                  }} />
                  : undefined}
                onShowOnMap={showOnMap} onClose={closeDetails} />
            )}
            <section aria-labelledby="results-heading" className="directory">
              <div className="directory-heading">
                <h2 id="results-heading">{query.trim() ? 'Search results' : directoryTitle}</h2>
                <span>{results.length} {results.length === 1 ? 'place' : 'places'}</span>
              </div>
              <PlaceResults places={results} selectedId={selectedId} onSelect={selectPlace} />
            </section>
          </div>
        </div>
      </main>
    </>
  )
}

export default App
