import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import type { ComponentProps } from 'react'
import { demoBuilding } from '../data/demo-building'
import { BuildingScene } from './BuildingScene'
import { CameraRig } from './CameraRig'
import type { CameraCommand } from './camera-command'
import type { Level } from '../domain/explore'
import { floorsForView, markersForView } from './floor-layout'
import { MarkerProjection, SceneMarkers } from './SceneMarkers'

type SceneProps = Omit<ComponentProps<typeof BuildingScene>, 'floors'>

interface CanvasProps extends SceneProps {
  command: CameraCommand | null
  onReady: () => void
  onFailure: () => void
  onLevel: (level: Level) => void
}

function CanvasLifecycle({ onReady, onFailure }: Pick<CanvasProps, 'onReady' | 'onFailure'>) {
  const canvas = useThree((state) => state.gl.domElement)

  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onFailure)
    onReady()
    return () => canvas.removeEventListener('webglcontextlost', onFailure)
  }, [canvas, onFailure, onReady])

  return null
}

export function BuildingCanvas({ command, onReady, onFailure, onLevel, ...scene }: CanvasProps) {
  const [supported, setSupported] = useState(false)
  const overlay = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const probe = document.createElement('canvas')
    let context: WebGL2RenderingContext | null = null
    try {
      context = probe.getContext('webgl2')
    } catch {
      // Some browsers throw instead of returning null when WebGL is blocked.
    }

    if (!context) {
      onFailure()
      return
    }

    context.getExtension('WEBGL_lose_context')?.loseContext()
    const frame = requestAnimationFrame(() => setSupported(true))
    return () => cancelAnimationFrame(frame)
  }, [onFailure])

  if (!supported) return null

  const markers = markersForView(floorsForView(demoBuilding, scene.level, scene.mode), scene.places, scene.mode)

  return (
    <>
      <Canvas orthographic camera={{ near: 0.1, far: 160 }} frameloop="demand" dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        style={{ position: 'absolute', inset: 0 }}
        aria-label="Interactive 3D demonstration building">
        <CameraRig mode={scene.mode} command={command} />
        <BuildingScene floors={demoBuilding} {...scene} />
        <MarkerProjection overlay={overlay} markers={markers} />
        <CanvasLifecycle onReady={onReady} onFailure={onFailure} />
      </Canvas>
      <SceneMarkers overlay={overlay} markers={markers} level={scene.level} selectedId={scene.selectedId}
        onLevel={onLevel} onSelect={scene.onSelect} />
    </>
  )
}
