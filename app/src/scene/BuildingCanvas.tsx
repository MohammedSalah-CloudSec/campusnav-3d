import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ComponentProps } from 'react'
import { BuildingScene } from './BuildingScene'
import { CameraRig } from './CameraRig'
import type { CameraCommand } from './camera-command'
import type { Level } from '../domain/explore'
import { floorBounds, floorsForView, markersForView } from './floor-layout'
import { MarkerProjection, SceneMarkers } from './SceneMarkers'

type SceneProps = ComponentProps<typeof BuildingScene>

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

export function BuildingCanvas({ command, onReady, onFailure, onLevel, floors, ...scene }: CanvasProps) {
  const [supported, setSupported] = useState(false)
  const overlay = useRef<HTMLDivElement>(null)
  const bounds = useMemo(() => floorBounds(floors), [floors])
  const visibleFloors = useMemo(() => floorsForView(floors, scene.level, scene.mode), [floors, scene.level, scene.mode])
  const markers = useMemo(() => markersForView(visibleFloors, scene.places, scene.mode, scene.level, scene.route),
    [visibleFloors, scene.places, scene.mode, scene.level, scene.route])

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

  return (
    <>
      <Canvas orthographic camera={{ near: 0.1, far: 160 }} frameloop="demand" dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        style={{ position: 'absolute', inset: 0 }}
        aria-label="Interactive 3D demonstration building">
        <CameraRig mode={scene.mode} command={command} bounds={bounds}
          schematic={floors.some((floor) => floor.referenceAreas !== undefined)} />
        <BuildingScene floors={visibleFloors} {...scene} />
        <MarkerProjection overlay={overlay} markers={markers} selectedId={scene.selectedId} />
        <CanvasLifecycle onReady={onReady} onFailure={onFailure} />
      </Canvas>
      <SceneMarkers overlay={overlay} markers={markers} level={scene.level} selectedId={scene.selectedId}
        onLevel={onLevel} onSelect={scene.onSelect} />
    </>
  )
}
