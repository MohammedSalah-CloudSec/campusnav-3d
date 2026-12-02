import { useEffect, useMemo, useState } from 'react'
import { BoxGeometry, EdgesGeometry, LineBasicMaterial, MeshLambertMaterial } from 'three'
import type { BuildingFloor, Footprint, RoomVolume, StairDisplay } from '../domain/building'
import type { Level, Place, ViewMode } from '../domain/explore'
import { displayElevation, floorsForView } from './floor-layout'

function createResources() {
  const box = new BoxGeometry(1, 1, 1)
  const edges = new EdgesGeometry(box)
  const materials = {
    slab: new MeshLambertMaterial({ color: '#d2deeb' }),
    activeSlab: new MeshLambertMaterial({ color: '#e2ebf9' }),
    corridor: new MeshLambertMaterial({ color: '#eff5fb' }),
    room: new MeshLambertMaterial({ color: '#a9bfd9' }),
    activeRoom: new MeshLambertMaterial({ color: '#bed6f7' }),
    selection: new MeshLambertMaterial({ color: '#49b4a4' }),
    stairs: new MeshLambertMaterial({ color: '#9caec5' }),
    outline: new LineBasicMaterial({ color: '#8ca0b8' }),
    activeOutline: new LineBasicMaterial({ color: '#4f77b5' }),
    selectionOutline: new LineBasicMaterial({ color: '#0b625a' }),
  }
  return { box, edges, materials }
}

type Resources = ReturnType<typeof createResources>

interface BuildingSceneProps {
  floors: readonly BuildingFloor[]
  places: readonly Place[]
  level: Level
  mode: ViewMode
  selectedId: string | undefined
  onSelect: (id: string, trigger?: HTMLButtonElement) => void
}

function Stair({ connector, resources }: { connector: StairDisplay; resources: Resources }) {
  const [x, z] = connector.center
  const tread = connector.depth / connector.steps
  return Array.from({ length: connector.steps }, (_, step) => {
    const height = connector.rise * (step + 1) / connector.steps
    return <mesh key={step} geometry={resources.box} material={resources.materials.stairs}
      position={[x, height / 2, z + connector.depth / 2 - tread * (step + 0.5)]}
      scale={[connector.width, height, tread]} />
  })
}

function Room({ room, place, active, selected, resources, onSelect }: {
  room: RoomVolume
  place: Place
  active: boolean
  selected: boolean
  resources: Resources
  onSelect: BuildingSceneProps['onSelect']
}) {
  const [x, z] = room.center
  const { materials, box, edges } = resources
  const material = selected ? materials.selection : active ? materials.activeRoom : materials.room
  const outline = selected ? materials.selectionOutline : active ? materials.activeOutline : materials.outline

  return (
    <group position={[x, 0, z]}>
      <mesh geometry={box} material={material} position={[0, room.height / 2, 0]}
        scale={[room.width, room.height, room.depth]}
        onClick={(event) => {
          event.stopPropagation()
          if (event.delta <= 5) onSelect(place.id)
        }}>
        <lineSegments geometry={edges} material={outline} raycast={() => undefined} />
      </mesh>
    </group>
  )
}

function flatBox(footprint: Footprint, thickness: number, y: number) {
  const [x, z] = footprint.center
  return { position: [x, y, z] as const, scale: [footprint.width, thickness, footprint.depth] as const }
}

function Floor({ floor, mode, active, placesById, selectedId, onSelect, resources }: {
  floor: BuildingFloor
  mode: ViewMode
  active: boolean
  placesById: ReadonlyMap<string, Place>
  selectedId: string | undefined
  onSelect: BuildingSceneProps['onSelect']
  resources: Resources
}) {
  const { box, edges, materials } = resources
  return (
    <group position={[0, displayElevation(floor.level, mode), 0]}>
      <mesh geometry={box} material={active ? materials.activeSlab : materials.slab}
        {...flatBox(floor.slab, 0.46, -0.23)}>
        <lineSegments geometry={edges} material={active ? materials.activeOutline : materials.outline} />
      </mesh>
      <mesh geometry={box} material={materials.corridor} {...flatBox(floor.corridor, 0.025, 0.0125)} />
      {floor.connectors.map((connector) =>
        <Stair key={connector.center.join(',')} connector={connector} resources={resources} />)}
      {floor.rooms.map((room) => {
        const place = placesById.get(room.placeId)
        return place?.level === floor.level && (
          <Room key={room.placeId} room={room} place={place} active={active}
            selected={room.placeId === selectedId} resources={resources} onSelect={onSelect} />
        )
      })}
    </group>
  )
}

export function BuildingScene({ floors, places, level, mode, selectedId, onSelect }: BuildingSceneProps) {
  const [resources] = useState(createResources)
  const placesById = useMemo(() => new Map(places.map((place) => [place.id, place])), [places])

  useEffect(() => () => {
    resources.box.dispose()
    resources.edges.dispose()
    Object.values(resources.materials).forEach((material) => material.dispose())
  }, [resources])

  return (
    <>
      <hemisphereLight args={['#ffffff', '#b3c0d1', 2]} />
      <directionalLight position={[13, 32, 20]} intensity={1.15} />
      <group dispose={null}>
        {floorsForView(floors, level, mode).map((floor) => (
          <Floor key={floor.level} floor={floor} mode={mode} active={floor.level === level}
            selectedId={selectedId} placesById={placesById} onSelect={onSelect} resources={resources} />
        ))}
      </group>
    </>
  )
}
