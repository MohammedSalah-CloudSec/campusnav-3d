import { Line } from '@react-three/drei/core/Line.js'
import type { PointXZ } from '../domain/building'
import type { Level } from '../domain/explore'
import type { DemoRoute } from '../domain/routing'

const routeColor = '#0f766e'
const ignoreHit = () => undefined

function RoutePoint({ point, height, transition }: { point: PointXZ; height: number; transition?: boolean }) {
  return (
    <mesh position={[point[0], height + 0.02, point[1]]} rotation={[-Math.PI / 2, 0, 0]} raycast={ignoreHit}>
      <circleGeometry args={[transition ? 0.36 : 0.27, 16]} />
      <meshBasicMaterial color={transition ? '#ffffff' : routeColor} />
      {transition && (
        <mesh position={[0, 0, 0.01]} raycast={ignoreHit}>
          <ringGeometry args={[0.23, 0.37, 16]} />
          <meshBasicMaterial color={routeColor} />
        </mesh>
      )}
    </mesh>
  )
}

function SurfaceStroke({ points, height }: { points: readonly PointXZ[]; height: number }) {
  return points.slice(1).map(([bx, bz], index) => {
    const [ax, az] = points[index]!
    return (
      <mesh key={index} position={[(ax + bx) / 2, height, (az + bz) / 2]}
        rotation={[0, -Math.atan2(bz - az, bx - ax), 0]} raycast={ignoreHit}>
        <boxGeometry args={[Math.hypot(bx - ax, bz - az), 0.012, 0.28]} />
        <meshBasicMaterial color={routeColor} />
      </mesh>
    )
  })
}

/** Mounted inside its floor group so camera and floor transforms apply to the route too. */
export function RouteOverlay({ route, level, schematic }: { route: DemoRoute; level: Level; schematic: boolean }) {
  const height = schematic ? 0.025 : 0.16
  return (
    <group>
      {route.steps.map((step, index) => {
        if (step.kind === 'walk') return step.level === level && (
          schematic ? <SurfaceStroke key={index} points={step.points} height={height} />
            : <Line key={index} points={step.points.map(([x, z]) => [x, height, z])}
              color={routeColor} lineWidth={5} raycast={ignoreHit} />
        )
        const node = step.from.level === level ? step.from : step.to.level === level ? step.to : undefined
        return node && <RoutePoint key={index} point={node.position} height={height} transition />
      })}
      {route.start.level === level && <RoutePoint point={route.start.position} height={height} />}
      {route.destination.level === level && <RoutePoint point={route.destination.position} height={height} />}
    </group>
  )
}
