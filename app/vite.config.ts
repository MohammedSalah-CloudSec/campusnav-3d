import { readFile } from 'node:fs/promises'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const localReference = new URL('../output/ftmk-local/reference.json', import.meta.url)
const localStairFlights = new URL('../output/ftmk-local/stair-flights.json', import.meta.url)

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
          const data = JSON.parse(await readFile(localReference, 'utf8'))
          const stairs = await readFile(localStairFlights, 'utf8').then(JSON.parse, (error: NodeJS.ErrnoException) => {
            if (error.code !== 'ENOENT') throw error
            return {}
          })
          for (const floor of data.floors) floor.planStairs = stairs[floor.level] ?? []
          response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin' }).end(JSON.stringify(data))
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
