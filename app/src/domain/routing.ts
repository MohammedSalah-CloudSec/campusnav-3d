import type { DemoEdge, DemoNavigation, DemoNode, PointXZ } from './building'
import type { Level } from './explore'
import { validateDemoEdges } from './validate-building'

export type RouteStep =
  | { kind: 'walk'; level: Level; points: PointXZ[] }
  | { kind: 'stairs' | 'lift'; from: DemoNode; to: DemoNode }

export interface DemoRoute {
  status: 'success'
  start: DemoNode
  destination: DemoNode
  cost: number
  edges: readonly DemoEdge[]
  steps: readonly RouteStep[]
}

export type RouteResult = DemoRoute | { status: 'invalid-graph' | 'missing-endpoint' | 'unreachable' }

/** The graph is small enough to scan the unsettled nodes on each iteration. */
export function shortestDemoPath(graph: DemoNavigation, startId: string, destinationId: string): RouteResult {
  if (graph.status !== 'demo-only' || validateDemoEdges(new Map(graph.nodes.map((node) => [node.id, node])), graph.edges).length) {
    return { status: 'invalid-graph' }
  }
  return shortestPath(graph, startId, destinationId)
}

export function shortestPath(graph: Pick<DemoNavigation, 'nodes' | 'edges'>, startId: string, destinationId: string): RouteResult {
  const nodes = new Map(graph.nodes.map((node) => [node.id, node]))
  if (nodes.size !== graph.nodes.length || graph.edges.some((edge) =>
    !nodes.has(edge.from) || !nodes.has(edge.to) || edge.from === edge.to || !Number.isFinite(edge.cost) || edge.cost <= 0)) {
    return { status: 'invalid-graph' }
  }
  const start = nodes.get(startId)
  const destination = nodes.get(destinationId)
  if (!start || !destination) return { status: 'missing-endpoint' }

  const outgoing = new Map<string, DemoEdge[]>()
  for (const edge of graph.edges) {
    const existing = outgoing.get(edge.from)
    if (existing) existing.push(edge)
    else outgoing.set(edge.from, [edge])
  }
  const unsettled = new Set([...nodes.keys()].sort())
  const costs = new Map([[start.id, 0]])
  const previous = new Map<string, DemoEdge>()
  while (unsettled.size) {
    let closest: string | undefined
    let best = Infinity
    for (const id of unsettled) {
      const cost = costs.get(id) ?? Infinity
      if (cost < best) {
        closest = id
        best = cost
      }
    }
    if (closest === undefined) return { status: 'unreachable' }
    if (closest === destination.id) {
      const path: DemoEdge[] = []
      let step = previous.get(destination.id)
      while (step) {
        path.push(step)
        step = previous.get(step.from)
      }
      path.reverse()
      return { status: 'success', start, destination, edges: path, cost: best, steps: toSteps(nodes, path) }
    }
    unsettled.delete(closest)
    for (const edge of outgoing.get(closest) ?? []) {
      if (!unsettled.has(edge.to)) continue
      const cost = best + edge.cost
      if (!Number.isFinite(cost)) return { status: 'invalid-graph' }
      if (cost >= (costs.get(edge.to) ?? Infinity)) continue
      costs.set(edge.to, cost)
      previous.set(edge.to, edge)
    }
  }
  return { status: 'unreachable' }
}

function toSteps(nodes: ReadonlyMap<string, DemoNode>, edges: readonly DemoEdge[]): RouteStep[] {
  const steps: RouteStep[] = []
  for (const edge of edges) {
    const from = nodes.get(edge.from)!
    const to = nodes.get(edge.to)!
    const last = steps.at(-1)
    if (edge.kind === 'corridor') {
      const turns = edge.waypoints ?? []
      if (last?.kind === 'walk') last.points.push(...turns, to.position)
      else steps.push({ kind: 'walk', level: from.level, points: [from.position, ...turns, to.position] })
    } else if (last?.kind === edge.kind && last.to.id === from.id) {
      // Combine consecutive stops through the same connector into one instruction.
      last.to = to
    } else {
      steps.push({ kind: edge.kind, from, to })
    }
  }
  return steps
}

/** Called with the validated graph of the active fictional dataset. */
export function routeToDemoRoom(graph: DemoNavigation, startId: string, placeId: string): RouteResult {
  const destination = graph.nodes.find((node) => node.kind === 'room-approach' && node.placeId === placeId)
  if (!graph.startIds.includes(startId) || !destination) return { status: 'missing-endpoint' }
  return shortestDemoPath(graph, startId, destination.id)
}
