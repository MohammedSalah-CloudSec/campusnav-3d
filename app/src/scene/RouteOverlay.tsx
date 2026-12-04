import { Line } from '@react-three/drei/core/Line.js'
import type { PointXZ } from '../domain/building'
import type { Level } from '../domain/explore'
import type { DemoRoute } from '../domain/routing'

const routeColor = '#0f766e'
const routeHeight = 0.16
const ignoreHit = () => undefined

function RoutePoint({ point, transition }: { point: PointXZ; transition?: boolean }) {
  return (
    <mesh position={[point[0], routeHeight + 0.02, point[1]]} rotation={[-Math.PI / 2, 0, 0]} raycast={ignoreHit}>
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

/** Mounted inside its floor group so camera and floor transforms apply to the route too. */
export function RouteOverlay({ route, level }: { route: DemoRoute; level: Level }) {
  return (
    <group>
      {route.steps.map((step, index) => {
        if (step.kind === 'walk') return step.level === level && (
          <Line key={index} points={step.points.map(([x, z]) => [x, routeHeight, z])}
            color={routeColor} lineWidth={5} raycast={ignoreHit} />
        )
        const node = step.from.level === level ? step.from : step.to.level === level ? step.to : undefined
        return node && <RoutePoint key={index} point={node.position} transition />
      })}
      {route.start.level === level && <RoutePoint point={route.start.position} />}
      {route.destination.level === level && <RoutePoint point={route.destination.position} />}
    </group>
  )
}
