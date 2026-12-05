import { expect, test } from '@playwright/test'

for (const connected of [false, true]) test(`local room selection with ${connected ? 'a verified' : 'no'} connection`, async ({ page }) => {
  const slab = [[-8, -4], [8, -4], [8, 4], [-8, 4]]
  await page.route('**/__campusnav/local-reference', (route) => route.fulfill({
    json: {
      id: 'synthetic', name: 'Synthetic reference', kind: 'local-reference',
      floors: [1, 2, 3, 4].map((level) => ({
        level, slab, areas: [],
        rooms: level === 2 ? [{ placeId: 'room-a', outline: [[-5, -2], [1, -2], [1, 2], [-5, 2]], labelAt: [-2, 0] }] : [],
      })),
      places: [
        { id: 'room-a', name: 'Example Room', localName: 'Bilik Contoh', code: 'A·1', block: 'A', level: 2, category: 'Classroom' },
        { id: 'room-b', name: 'Example Lobby', localName: 'Lobi Contoh', code: 'B·1', block: 'B', level: 2, category: 'Space' },
      ],
      navigation: { status: 'demo-only', startIds: ['made-up-start'] },
      verifiedGraph: connected ? {
        nodes: [
          { id: 'start', kind: 'start', roomId: 'room-b', level: 2, planXZ: [-3, 3] },
          { id: 'end', kind: 'room-approach', roomId: 'room-a', level: 2, planXZ: [4, 3] },
        ],
        edges: [{ from: 'start', to: 'end', kind: 'walkway', distanceM: 7, planWaypoints: [] }],
      } : undefined,
    },
  }))
  await page.goto('/?preview=ftmk')
  const destination = page.getByRole('searchbox', { name: 'Destination' })
  await destination.fill('bilik contoh')
  await destination.press('Enter')
  const directions = page.getByRole('region', { name: 'Directions', exact: true })
  await expect(directions).toContainText('To Example Room · Level 2')
  const start = directions.getByRole('textbox', { name: 'Starting point' })
  await start.fill('lobi contoh')
  await directions.getByRole('button', { name: /Example Lobby.*Level 2/ }).click()
  await expect(directions.getByText('Selected · Example Lobby · Level 2')).toBeVisible()
  const calculate = directions.getByRole('button', { name: 'Calculate route' })
  if (connected) {
    await expect(page.getByRole('button', { name: 'Zoom in' })).toBeEnabled()
    const canvas = page.locator('canvas')
    const before = await canvas.screenshot()
    await calculate.click()
    await expect(directions.getByText('Route ready · 7.0 m')).toBeVisible()
    await expect.poll(async () => (await canvas.screenshot()).equals(before)).toBe(false)
  } else {
    await expect(calculate).toBeDisabled()
    await expect(directions.getByText(/^Directions unavailable/)).toBeVisible()
  }

  await page.getByRole('button', { name: 'Text view' }).click()
  await expect(page.getByRole('heading', { name: 'Explore by text' })).toBeVisible()
  await expect(directions).toBeVisible()
  await expect(page.getByRole('list', { name: 'Route steps' })).toHaveCount(connected ? 1 : 0)
  await expect(page.locator('.route-transition')).toHaveCount(0)
})
