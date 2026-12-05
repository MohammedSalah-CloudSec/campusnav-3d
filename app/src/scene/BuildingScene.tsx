import { useEffect, useMemo, useState } from 'react'
import { BoxGeometry, Color, LineBasicMaterial, MeshLambertMaterial } from 'three'
import type { BuildingFloor, Doorway, Polygon, RoomFootprint } from '../domain/building'
import type { Category, Level, Place, ViewMode } from '../domain/explore'
import { doorwayRange, pointAlong, polygonEdges } from '../domain/polygon'
import { displayElevation } from './floor-layout'
import { BoxBatch, PolygonBorders, PolygonMesh } from './geometry'
import type { BoxInstance } from './geometry'
import { mapStyle } from '../styles/map-style'
import { reliefForFloor, roomBase } from './relief-profile'
import { buildPlanStairGeometry } from './plan-stairs'
import { RouteOverlay } from './RouteOverlay'
import type { DemoRoute } from '../domain/routing'

function createResources() {
  const materials = {
    slab: new MeshLambertMaterial({ color: '#dce4ef' }),
    activeSlab: new MeshLambertMaterial({ color: '#e9f0fb' }),
    slabSide: new MeshLambertMaterial({ color: '#667c9a' }),
    activeSlabSide: new MeshLambertMaterial({ color: '#53749f' }),
    corridor: new MeshLambertMaterial({ color: mapStyle.corridor.fill }),
    Lab: new MeshLambertMaterial({ color: mapStyle.Lab.fill }),
    Classroom: new MeshLambertMaterial({ color: mapStyle.Classroom.fill }),
    Office: new MeshLambertMaterial({ color: mapStyle.Office.fill }),
    Space: new MeshLambertMaterial({ color: mapStyle.Space.fill }),
    selection: new MeshLambertMaterial({ color: mapStyle.selection.fill }),
    selectionBorder: new MeshLambertMaterial({ color: mapStyle.selection.ink }),
    wall: new MeshLambertMaterial({ color: '#596d87' }),
    stairs: new MeshLambertMaterial({ color: mapStyle.stairs.fill }),
    planStairTop: new MeshLambertMaterial({ color: '#b4c3d5' }),
    planStairSide: new MeshLambertMaterial({ color: '#657991' }),
    lift: new MeshLambertMaterial({ color: mapStyle.lift.fill }),
    entrance: new MeshLambertMaterial({ color: '#65a99e' }),
    referenceArea: new MeshLambertMaterial({ color: '#cbd3df' }),
    referenceAreaSide: new MeshLambertMaterial({ color: '#98a5b8' }),
    roomSide: new MeshLambertMaterial({ color: '#5d7494' }),
    reliefRim: new MeshLambertMaterial({ color: '#516a88' }),
    mutedReliefRim: new MeshLambertMaterial({ color: '#7d8fa6' }),
    mutedRoomSide: new MeshLambertMaterial({ color: '#8595ab' }),
    roomBorder: new LineBasicMaterial({ color: '#4a607e' }),
    activeFloorBorder: new LineBasicMaterial({ color: '#1d4ed8' }),
    floorBorder: new LineBasicMaterial({ color: '#7d8da1' }),
  }
  const floorNeutral = new Color('#d5dce5')
  const mutedRooms: Record<Category, MeshLambertMaterial> = {
    Lab: materials.Lab.clone(), Classroom: materials.Classroom.clone(),
    Office: materials.Office.clone(), Space: materials.Space.clone(),
  }
  Object.values(mutedRooms).forEach((material) => material.color.lerp(floorNeutral, 0.58))
  function sidesFor(caps: Record<Category, MeshLambertMaterial>, side: MeshLambertMaterial) {
    return {
      Lab: [caps.Lab, side], Classroom: [caps.Classroom, side],
      Office: [caps.Office, side], Space: [caps.Space, side],
    }
  }
  const surfaces = {
    slab: [materials.slab, materials.slabSide],
    activeSlab: [materials.activeSlab, materials.activeSlabSide],
    referenceArea: [materials.referenceArea, materials.referenceAreaSide],
    room: sidesFor(materials, materials.roomSide),
    mutedRoom: sidesFor(mutedRooms, materials.mutedRoomSide),
    selected: [materials.selection, materials.selectionBorder],
    planStairs: [materials.planStairTop, materials.planStairSide],
  }
  return { box: new BoxGeometry(1, 1, 1), materials, mutedRooms, surfaces }
}

type Resources = ReturnType<typeof createResources>

interface BuildingSceneProps {
  floors: readonly BuildingFloor[]
  places: readonly Place[]
  level: Level
  mode: ViewMode
  selectedId: string | undefined
  route: DemoRoute | undefined
  onSelect: (id: string, trigger?: HTMLButtonElement) => void
}

function wallBoxes(outline: Polygon, openings: readonly Doorway[], height: number): BoxInstance[] {
  return polygonEdges(outline).flatMap(([a, b], index) => {
    const gaps = openings.filter((door) => door.edge === index)
      .map((door) => doorwayRange(a, b, door)).sort(([left], [right]) => left - right)
    const bounds = [0, ...gaps.flat(), 1]
    const boxes: BoxInstance[] = []
    for (let i = 0; i < bounds.length; i += 2) {
      const start = pointAlong(a, b, bounds[i]!)
      const end = pointAlong(a, b, bounds[i + 1]!)
      const dx = end[0] - start[0]
      const dz = end[1] - start[1]
      const length = Math.hypot(dx, dz)
      if (length < 1e-6) continue
      boxes.push({
        position: [(start[0] + end[0]) / 2, 0.07 + height / 2, (start[1] + end[1]) / 2],
        size: [length, height, 0.16],
        angle: -Math.atan2(dz, dx),
      })
    }
    return boxes
  })
}

function FloorExtras({ floor, resources, selectedId }: {
  floor: BuildingFloor; resources: Resources; selectedId: string | undefined
}) {
  const { walls, roomWalls, connectors, entries } = useMemo(() => {
    const walls = wallBoxes(floor.slab, floor.entrances, 0.48)
    const roomWalls = floor.rooms.map((room) => ({
      placeId: room.placeId,
      boxes: wallBoxes(room.outline, room.doorways, 0.63),
    }))
    const connectorBoxes = floor.connectors.map(({ kind, position: [x, z], size: [width, depth], accessSide }): { kind: 'stairs' | 'lift'; boxes: BoxInstance[] } => {
      if (kind === 'lift') {
        return { kind, boxes: [
          { position: [x, 0.16, z], size: [width, 0.3, depth] },
          { position: [x - width / 2, 0.53, z], size: [0.15, 1, depth] },
          { position: [x + width / 2, 0.53, z], size: [0.15, 1, depth] },
          { position: [x, 0.53, z - accessSide * depth / 2], size: [width, 1, 0.15] },
        ] }
      }
      const treads = 7
      const tread = depth / treads
      return { kind, boxes: Array.from({ length: treads }, (_, index): BoxInstance => {
        const h = (index + 1) * 0.15
        return {
          position: [x, h / 2, z + accessSide * (depth / 2 - tread * (index + 0.5))],
          size: [width, h, tread],
        }
      }) }
    })
    const edges = polygonEdges(floor.slab)
    const entries = floor.entrances.map((door): BoxInstance => {
      const [a, b] = edges[door.edge]!
      const [x, z] = pointAlong(a, b, door.center)
      return { position: [x, 0.06, z], size: [door.width, 0.1, 0.7], angle: -Math.atan2(b[1] - a[1], b[0] - a[0]) }
    })
    return {
      walls, roomWalls, entries, connectors: {
        stairs: connectorBoxes.filter(({ kind }) => kind === 'stairs').flatMap(({ boxes }) => boxes),
        lift: connectorBoxes.filter(({ kind }) => kind === 'lift').flatMap(({ boxes }) => boxes),
      },
    }
  }, [floor])
  const regularWalls = useMemo(() => [...walls, ...roomWalls
    .filter(({ placeId }) => placeId !== selectedId).flatMap(({ boxes }) => boxes)], [walls, roomWalls, selectedId])
  const selectedWalls = roomWalls.find(({ placeId }) => placeId === selectedId)?.boxes
  const { box, materials } = resources

  return (
    <>
      <BoxBatch geometry={box} material={materials.wall} boxes={regularWalls} />
      {selectedWalls && <BoxBatch geometry={box} material={materials.selectionBorder} boxes={selectedWalls} />}
      <BoxBatch geometry={box} material={materials.stairs} boxes={connectors.stairs} />
      <BoxBatch geometry={box} material={materials.lift} boxes={connectors.lift} />
      <BoxBatch geometry={box} material={materials.entrance} boxes={entries} />
    </>
  )
}

function Room({ room, place, depth, schematic, active, selected, resources, onSelect }: {
  room: RoomFootprint
  place: Place
  depth: number
  schematic: boolean
  active: boolean
  selected: boolean
  resources: Resources
  onSelect: BuildingSceneProps['onSelect']
}) {
  const { materials, mutedRooms, surfaces } = resources
  const fill = selected ? materials.selection : (active ? materials : mutedRooms)[place.category]
  const relief = selected ? surfaces.selected : (active ? surfaces.room : surfaces.mutedRoom)[place.category]
  return (
    <PolygonMesh outline={room.outline} depth={depth} elevation={roomBase}
      material={schematic ? relief : fill}
      onClick={(event) => {
        event.stopPropagation()
        if (event.delta <= 5) onSelect(place.id)
      }} />
  )
}

function FloorBorders({ floor, roomTop, rimHeight, active, selectedId, resources }: {
  floor: BuildingFloor; roomTop: number; rimHeight: number; active: boolean
  selectedId: string | undefined; resources: Resources
}) {
  const slab = useMemo(() => [floor.slab], [floor.slab])
  const rooms = useMemo(() => floor.rooms.map((room) => room.outline), [floor.rooms])
  const { regular, selection } = useMemo(() => {
    const regular: BoxInstance[] = []
    const selection: BoxInstance[] = []
    for (const room of floor.rooms) {
      const selected = room.placeId === selectedId
      if (!selected && rimHeight === 0) continue

      const height = rimHeight + (selected ? 0.045 : 0)
      const width = selected ? 0.29 : 0.18
      const batch = selected ? selection : regular
      for (const [[ax, az], [bx, bz]] of polygonEdges(room.outline)) {
        batch.push({
          position: [(ax + bx) / 2, roomTop + height / 2, (az + bz) / 2],
          size: [Math.hypot(bx - ax, bz - az) + width * 0.5, height, width],
          angle: -Math.atan2(bz - az, bx - ax),
        })
      }
    }
    return { regular, selection }
  }, [floor.rooms, rimHeight, roomTop, selectedId])

  return (
    <>
      <PolygonBorders outlines={slab} height={0.027}
        material={active ? resources.materials.activeFloorBorder : resources.materials.floorBorder} />
      {rimHeight === 0 && <PolygonBorders outlines={rooms} height={roomTop + 0.012}
        material={resources.materials.roomBorder} />}
      {/* Rims follow source polygons. They carry no wall, doorway or access semantics. */}
      <BoxBatch geometry={resources.box}
        material={active ? resources.materials.reliefRim : resources.materials.mutedReliefRim} boxes={regular} />
      <BoxBatch geometry={resources.box} material={resources.materials.selectionBorder} boxes={selection} />
    </>
  )
}

function PlanStairRelief({ traces, resources }: {
  traces: NonNullable<BuildingFloor['planStairs']>
  resources: Resources
}) {
  const geometry = useMemo(() => buildPlanStairGeometry(traces), [traces])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry} material={resources.surfaces.planStairs} />
}

export function BuildingScene({ floors, places, level, mode, selectedId, route, onSelect }: BuildingSceneProps) {
  const [resources] = useState(createResources)
  const placesById = useMemo(() => new Map(places.map((place) => [place.id, place])), [places])

  useEffect(() => () => {
    resources.box.dispose()
    Object.values(resources.materials).forEach((material) => material.dispose())
    Object.values(resources.mutedRooms).forEach((material) => material.dispose())
  }, [resources])

  return (
    <>
      <hemisphereLight args={['#ffffff', '#c9d6e7', 2.05]} />
      <directionalLight position={[-20, 35, 26]} intensity={1.45} />
      <group dispose={null}>
        {floors.map((floor) => {
          const profile = reliefForFloor(floor)
          const active = floor.level === level
          const schematic = floor.referenceAreas !== undefined
          return (
            <group key={floor.level} position={[0, displayElevation(floor.level, mode), 0]}>
              <PolygonMesh outline={floor.slab} depth={profile.slabDepth} elevation={-profile.slabDepth}
                material={active ? resources.surfaces.activeSlab : resources.surfaces.slab} />
              {floor.referenceAreas?.map((outline, index) => (
                <PolygonMesh key={index} outline={outline} depth={profile.areaDepth} elevation={0.01}
                  material={resources.surfaces.referenceArea} />
              ))}
              {floor.corridors.map((outline, index) => (
                <PolygonMesh key={index} outline={outline} depth={0.025} elevation={0.01}
                  material={resources.materials.corridor} />
              ))}
              {!schematic && <FloorExtras floor={floor} resources={resources} selectedId={selectedId} />}
              {!!floor.planStairs?.length && <PlanStairRelief traces={floor.planStairs} resources={resources} />}
              {floor.rooms.map((room) => {
                const place = placesById.get(room.placeId)
                if (!place) return null
                return <Room key={place.id} room={room} place={place} resources={resources}
                  depth={profile.roomDepth} schematic={schematic} active={active}
                  selected={place.id === selectedId} onSelect={onSelect} />
              })}
              <FloorBorders floor={floor} roomTop={roomBase + profile.roomDepth} rimHeight={profile.rimHeight} active={active}
                selectedId={selectedId} resources={resources} />
              {route && <RouteOverlay route={route} level={floor.level} schematic={schematic} />}
            </group>
          )
        })}
      </group>
    </>
  )
}
