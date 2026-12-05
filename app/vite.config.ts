import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const localReference = new URL('../output/ftmk-local/reference.json', import.meta.url)
const localStairFlights = new URL('../output/ftmk-local/stair-flights.json', import.meta.url)
const localRouteReview = new URL('../output/ftmk-local/route-review.json', import.meta.url)
const reviewChecker = new URL('../scripts/check-ftmk-route-review.cjs', import.meta.url)

async function readVerifiedGraph(plan: unknown, planHash: string) {
  try {
    // The offline checker also verifies the evidence references and plan fingerprint.
    const { check } = createRequire(import.meta.url)(fileURLToPath(reviewChecker))
    const review = JSON.parse((await readFile(localRouteReview, 'utf8')).replace(/^\uFEFF/, ''))
    if (check(plan, planHash, review).length) return undefined
    return {
      units: review.units,
      nodes: review.nodes.map(({ id, kind, level, planXZ, roomId, connectorId }: Record<string, unknown>) =>
        ({ id, kind, level, planXZ, roomId, connectorId })),
      edges: review.edges.map(({ from, to, kind, distanceM, planWaypoints }: Record<string, unknown>) =>
        ({ from, to, kind, distanceM, planWaypoints })),
    }
  } catch {
    return undefined
  }
}

function localReferencePreview() {
  return {
    name: 'campusnav-local-reference',
    apply: 'serve' as const,
    configureServer(server: import('vite').ViteDevServer) {
      server.middlewares.use('/__campusnav/local-reference', async (request, response) => {
        const host = request.headers.host ?? ''
        const origin = request.headers.origin
        const loopback = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(request.socket.remoteAddress ?? '')
        if (!loopback || request.method !== 'GET' || !/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(host)
          || (origin && origin !== `http://${host}` && origin !== `https://${host}`)
          || request.headers['sec-fetch-site'] === 'cross-site') {
          response.writeHead(403).end()
          return
        }
        try {
          const bytes = await readFile(localReference)
          const data = JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/, ''))
          const verifiedGraph = await readVerifiedGraph(data, createHash('sha256').update(bytes).digest('hex'))
          const stairs = await readFile(localStairFlights, 'utf8').then(JSON.parse, (error: NodeJS.ErrnoException) => {
            if (error.code !== 'ENOENT') throw error
            return {}
          })
          for (const floor of data.floors) floor.planStairs = stairs[floor.level] ?? []
          response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin' })
            .end(JSON.stringify({ ...data, verifiedGraph }))
        } catch {
          response.writeHead(404).end()
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), localReferencePreview()],
  server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/output/**'] } },
})
