import { OrbitControls } from '@react-three/drei/core/OrbitControls.js'
import { useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import type { ComponentRef } from 'react'
import { MOUSE, Vector3 } from 'three'
import type { OrthographicCamera } from 'three'
import type { ViewMode } from '../domain/explore'
import type { CameraCommand } from './camera-command'
import { displayGap } from './relief-profile'
import type { floorBounds } from './floor-layout'

const mouseButtons = { LEFT: MOUSE.ROTATE, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.PAN }
const zoomFactor = 1.22

export function CameraRig({ mode, command, bounds, schematic }: {
  mode: ViewMode
  command: CameraCommand | null
  bounds: ReturnType<typeof floorBounds>
  schematic: boolean
}) {
  const { width, height } = useThree((state) => state.size)
  const canvas = useThree((state) => state.gl.domElement)
  const invalidate = useThree((state) => state.invalidate)
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null)
  const previous = useRef<{ mode: ViewMode; fit: number; command: CameraCommand | null; topDown: boolean }>(null)
  const panCorrection = useRef(new Vector3())
  const centerX = (bounds.minX + bounds.maxX) / 2
  const centerZ = (bounds.minZ + bounds.maxZ) / 2
  const exploded = mode === 'exploded'
  const centerY = exploded ? displayGap * 1.5 : 0

  useLayoutEffect(() => {
    const controls = controlsRef.current
    if (!controls || !width || !height) return
    const camera = controls.object as OrthographicCamera
    const last = previous.current
    const newAction = command !== last?.command ? command?.action : undefined
    const reset = !last || mode !== last.mode || newAction === 'reset' || newAction === 'top-down'
    const topDown = reset ? !exploded && newAction === 'top-down' : last.topDown
    const compact = width < 450
    const offset = topDown ? new Vector3(0, 48, 0.8)
      : exploded ? new Vector3(compact ? 6 : 9, 12, 46)
        : schematic ? new Vector3(compact ? 6 : 12, 36, 46)
          : new Vector3(compact ? 7 : 14, compact ? 32 : 29, 46)

    // Fit the building bounds along the preset's projected screen axes.
    const forward = offset.clone().normalize()
    const right = new Vector3(0, 1, 0).cross(forward).normalize()
    const up = forward.clone().cross(right)
    const halfX = (bounds.maxX - bounds.minX) / 2
    const halfZ = (bounds.maxZ - bounds.minZ) / 2
    const halfY = (exploded ? displayGap * 1.5 : 0) + 1.2
    const extent = (axis: Vector3) => Math.abs(axis.x) * halfX + Math.abs(axis.y) * halfY + Math.abs(axis.z) * halfZ
    const fit = Math.max(0.05, Math.min(
      Math.max(1, width - (compact ? 20 : 36)) / (2 * extent(right)),
      Math.max(1, height - (exploded ? 56 : 36)) / (2 * extent(up)),
    ))
    controls.minZoom = fit * 0.62
    controls.maxZoom = fit * 2.4

    if (reset) {
      controls.target.set(centerX, centerY, centerZ)
      camera.position.copy(controls.target).add(offset)
      camera.zoom = fit
    } else {
      let nextZoom = camera.zoom * fit / last.fit
      if (newAction === 'zoom-in') nextZoom *= zoomFactor
      if (newAction === 'zoom-out') nextZoom /= zoomFactor
      camera.zoom = Math.min(controls.maxZoom, Math.max(controls.minZoom, nextZoom))
    }

    camera.updateProjectionMatrix()
    controls.update()
    previous.current = { mode, fit, command, topDown }
    invalidate()
  }, [bounds, centerX, centerY, centerZ, command, exploded, height, invalidate, mode, schematic, width])

  function limitPan() {
    const controls = controlsRef.current
    if (!controls) return
    const { target, object } = controls
    const correction = panCorrection.current.set(centerX - target.x, centerY - target.y, centerZ - target.z)
    const distance = correction.length()
    const limit = Math.max(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ) * 0.6
    if (distance <= limit) return

    correction.multiplyScalar((distance - limit) / distance)
    target.add(correction)
    object.position.add(correction)
  }

  return (
    <OrbitControls ref={controlsRef} domElement={canvas} mouseButtons={mouseButtons} onChange={limitPan}
      enableDamping={false} minPolarAngle={0.01} maxPolarAngle={1.43}
      rotateSpeed={0.55} zoomSpeed={0.8} />
  )
}
