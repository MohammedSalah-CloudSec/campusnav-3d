import { useLayoutEffect, useEffect, useMemo, useRef } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import { BufferGeometry, Float32BufferAttribute, Object3D } from 'three'
import type { InstancedMesh, Material } from 'three'
import type { Polygon } from '../domain/building'
import { polygonEdges } from '../domain/polygon'
import { extrudePolygon } from './polygon-extrusion'

export function PolygonMesh({ outline, depth, elevation, material, onClick }: {
  outline: Polygon
  depth: number
  elevation: number
  material: Material | Material[]
  onClick?: (event: ThreeEvent<MouseEvent>) => void
}) {
  const geometry = useMemo(() => extrudePolygon(outline, depth), [outline, depth])

  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry} material={material} position-y={elevation} {...(onClick ? { onClick } : {})} />
}

export interface BoxInstance {
  readonly position: readonly [number, number, number]
  readonly size: readonly [number, number, number]
  readonly angle?: number
}

export function PolygonBorders({ outlines, height, material }: {
  outlines: readonly Polygon[]
  height: number
  material: Material
}) {
  const geometry = useMemo(() => new BufferGeometry().setAttribute('position', new Float32BufferAttribute(
    outlines.flatMap((outline) => polygonEdges(outline).flatMap(([[ax, az], [bx, bz]]) => [ax, height, az, bx, height, bz])),
    3,
  )), [outlines, height])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <lineSegments geometry={geometry} material={material} />
}

export function BoxBatch({ geometry, material, boxes }: {
  geometry: BufferGeometry; material: Material; boxes: readonly BoxInstance[]
}) {
  const ref = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const transform = new Object3D()
    boxes.forEach(({ position, size, angle }, index) => {
      transform.position.set(...position)
      transform.scale.set(...size)
      transform.rotation.y = angle ?? 0
      transform.updateMatrix()
      mesh.setMatrixAt(index, transform.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
    return () => { mesh.dispose() }
  }, [boxes])

  if (!boxes.length) return null
  return <instancedMesh ref={ref} args={[geometry, material, boxes.length]} />
}
