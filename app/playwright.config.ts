import { defineConfig } from '@playwright/test'

const existingURL = process.env.CAMPUSNAV_E2E_URL
const baseURL = existingURL ?? 'http://127.0.0.1:4173'
const softwareWebGL = process.env.CAMPUSNAV_SOFTWARE_WEBGL === '1'

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL },
  projects: [{
    name: 'chromium',
    use: {
      browserName: 'chromium',
      launchOptions: softwareWebGL
        ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }
        : {},
    },
  }],
  ...(existingURL ? {} : {
    webServer: {
      command: 'npm run dev -- --host 127.0.0.1 --port 4173 --strictPort',
      url: baseURL,
    },
  }),
})
