import { OrbitControls } from '@react-three/drei/core/OrbitControls.js'
import { useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import type { ComponentRef } from 'react'
import { MOUSE, Vector3 } from 'three'
import type { OrthographicCamera } from 'three'
import type { ViewMode } from '../domain/explore'
import type { CameraCommand } from './camera-command'
import { displayGap } from './floor-layout'

const mouseButtons = { LEFT: MOUSE.ROTATE, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.PAN }
const zoomFactor = 1.22

interface CameraRigProps {
  mode: ViewMode
  command: CameraCommand | null
}

export function CameraRig({ mode, command }: CameraRigProps) {
  const size = useThree((state) => state.size)
  const canvas = useThree((state) => state.gl.domElement)
  const invalidate = useThree((state) => state.invalidate)
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null)
  const previous = useRef<{ mode: ViewMode; fit: number; command: CameraCommand | null }>(null)
  const panCorrection = useRef(new Vector3())
  const exploded = mode === 'exploded'
  const centerY = exploded ? displayGap * 1.5 : 0.15
  const fit = Math.max(0.1, Math.min(size.width / 32, size.height / (exploded ? 27 : 19)))
  const minZoom = fit * 0.65
  const maxZoom = fit * 2.4

  useLayoutEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    const camera = controls.object as OrthographicCamera

    const last = previous.current
    const newAction = command !== last?.command ? command?.action : undefined
    if (!last || mode !== last.mode || newAction === 'reset') {
      controls.target.set(0, centerY, 0)
      camera.position.set(13, centerY + (exploded ? 11 : 27), 38)
      camera.zoom = fit
    } else {
      let nextZoom = camera.zoom * fit / last.fit
      if (newAction === 'zoom-in') nextZoom *= zoomFactor
      if (newAction === 'zoom-out') nextZoom /= zoomFactor
      camera.zoom = Math.min(maxZoom, Math.max(minZoom, nextZoom))
    }

    camera.updateProjectionMatrix()
    controls.update()
    previous.current = { mode, fit, command }
    invalidate()
  }, [centerY, command, exploded, fit, invalidate, maxZoom, minZoom, mode])

  function limitPan() {
    const controls = controlsRef.current
    if (!controls) return
    const { target, object } = controls

    const correction = panCorrection.current.set(-target.x, centerY - target.y, -target.z)
    const distance = correction.length()
    if (distance <= 12) return

    correction.multiplyScalar((distance - 12) / distance)
    target.add(correction)
    object.position.add(correction)
  }

  return (
    <OrbitControls ref={controlsRef} domElement={canvas} mouseButtons={mouseButtons} onChange={limitPan}
      enableDamping={false} minPolarAngle={0.29} maxPolarAngle={1.43}
      minZoom={minZoom} maxZoom={maxZoom} rotateSpeed={0.55} zoomSpeed={0.8} />
  )
}
