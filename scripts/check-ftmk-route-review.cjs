const { readFileSync } = require('node:fs')
const { createHash } = require('node:crypto')
const { resolve } = require('node:path')
module.exports = { check }

const root = resolve(__dirname, '..')
const planPath = process.argv[3] ?? resolve(root, 'output/ftmk-local/reference.json')
const reviewPath = process.argv[2] ?? resolve(root, 'output/ftmk-local/route-review.json')
const requiredText = (value) => typeof value === 'string' && value.trim().length > 0
const validDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
    && value <= new Date().toISOString().slice(0, 10)
}
const point = (value) => Array.isArray(value) && value.length === 2 && value.every(Number.isFinite)

function check(plan, hash, review) {
  const errors = []
  const requireField = (condition, message) => { if (!condition) errors.push(message) }
  function index(rows, name) {
    const values = new Map()
    if (!Array.isArray(rows) || !rows.length) errors.push(`Provide at least one ${name} record.`)
    for (const row of Array.isArray(rows) ? rows : []) {
      if (!row || typeof row.id !== 'string' || !/^[\w-]+$/.test(row.id) || values.has(row.id)) {
        errors.push(`Invalid or duplicate ${name} ID.`)
        continue
      }
      values.set(row.id, row)
    }
    return values
  }

  requireField(review.schemaVersion === 1, 'Use review schemaVersion 1.')
  const schematic = review.units === 'schematic'
  requireField(review.units === undefined || review.units === 'm' || schematic, 'Use metres or local schematic units.')
  requireField(review.referenceSha256 === hash, 'Set referenceSha256 to the SHA-256 of the exact local reference.json reviewed.')
  const levels = new Set(plan.floors.map((floor) => floor.level))
  const rooms = new Map(plan.places.map((room) => [room.id, room]))
  const sources = index(review.sources, 'source')
  const nodes = index(review.nodes, 'node')
  const edges = index(review.edges, 'edge')
  const checks = index(review.checks, 'review check')
  for (const [id, source] of sources) {
    requireField(requiredText(source.evidenceRef) && requiredText(source.authorizationRef)
      && source.scope === 'local-preview' && validDate(source.reviewedAt),
    `Source ${id} needs evidence, authorization for local-preview use, and a valid review date.`)
  }
  function requireEvidence(row, label) {
    requireField(sources.has(row.sourceId) && requiredText(row.evidenceRef) && validDate(row.verifiedAt)
      && row.access === 'public' && row.verification === 'verified',
    `${label} needs a source, specific evidence, verification date, and verified public access.`)
  }
  for (const [id, node] of nodes) {
    requireEvidence(node, `Node ${id}`)
    requireField(levels.has(node.level) && point(node.planXZ) && requiredText(node.label)
      && ['start', 'junction', 'room-approach', 'transition'].includes(node.kind),
    `Node ${id} needs a label, valid level, kind and finite plan X/Z coordinates.`)
    if (node.kind === 'room-approach' || node.roomId !== undefined) {
      requireField(rooms.get(node.roomId)?.level === node.level, `Node ${id} needs an existing room ID on the same level.`)
    }
    if (node.kind === 'transition') requireField(requiredText(node.connectorId), `Node ${id} needs a connector ID.`)
  }
  const outgoing = new Map()
  for (const [id, edge] of edges) {
    requireEvidence(edge, `Edge ${id}`)
    const from = nodes.get(edge.from)
    const to = nodes.get(edge.to)
    const sameFloor = from?.level === to?.level
    requireField(schematic
      ? edge.distanceM === undefined && from?.level === 1 && to?.level === 1 && Array.isArray(edge.planWaypoints)
      : Number.isFinite(edge.distanceM) && edge.distanceM > 0 && requiredText(edge.measurementRef),
    schematic ? `Edge ${id} needs Level 1 schematic linework and no metre value.`
      : `Edge ${id} needs a measured positive distance in metres and its measurement evidence.`)
    const validLink = from && to && from !== to && (sameFloor
      ? ['walkway', 'ramp'].includes(edge.kind)
      : ['stairs', 'lift', 'ramp'].includes(edge.kind) && from.kind === 'transition' && to.kind === 'transition'
        && requiredText(from.connectorId) && from.connectorId === to.connectorId)
    requireField(validLink, `Edge ${id} needs valid directed endpoints and a matching connector for a floor change.`)
    if (edge.planWaypoints !== undefined) {
      requireField(sameFloor && Array.isArray(edge.planWaypoints) && edge.planWaypoints.every(point)
        && requiredText(edge.alignmentRef), `Edge ${id} needs reviewed alignment for its same-floor line.`)
    }
    if (validLink) outgoing.set(edge.from, [...(outgoing.get(edge.from) ?? []), edge.to])
  }
  for (const [id, item] of checks) {
    const start = nodes.get(item.startId)
    const end = nodes.get(item.destinationId)
    requireField(start?.kind === 'start' && end?.kind === 'room-approach'
      && ['reachable', 'unreachable'].includes(item.expected) && requiredText(item.evidenceRef),
    `Review check ${id} needs a start, room approach, expected result and evidence reference.`)
    const pending = [item.startId]
    const seen = new Set(pending)
    for (const current of pending) {
      for (const next of outgoing.get(current) ?? []) {
        if (seen.has(next)) continue
        seen.add(next)
        pending.push(next)
      }
    }
    requireField(seen.has(item.destinationId) === (item.expected === 'reachable'),
      `Review check ${id} disagrees with the directed graph.`)
  }
  requireField([...checks.values()].some((item) => item.expected === 'reachable'), 'Provide at least one expected reachable route.')
  return errors
}

if (require.main === module) try {
  const bytes = readFileSync(planPath)
  const plan = JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/, ''))
  const review = JSON.parse(readFileSync(reviewPath, 'utf8').replace(/^\uFEFF/, ''))
  const errors = check(plan, createHash('sha256').update(bytes).digest('hex'), review)
  if (errors.length) {
    for (const error of errors) console.error(error)
    process.exitCode = 1
  } else {
    console.log('Structural and reachability checks passed. Review authorization, measurements and map alignment against the evidence before integration.')
  }
} catch (error) {
  console.error(`Review could not be checked: ${error.message}`)
  process.exitCode = 1
}
