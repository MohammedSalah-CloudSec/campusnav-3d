import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'

const screenshotDir = process.env.CAMPUSNAV_SCREENSHOT_DIR

async function observeRenderer(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })

  await page.addInitScript(() => {
    let draws = 0
    const recordDraw = () => {
      document.documentElement.dataset.meshDraws = String(++draws)
    }
    const { drawElements, drawArrays, drawElementsInstanced, drawArraysInstanced } = WebGL2RenderingContext.prototype
    WebGL2RenderingContext.prototype.drawElements = function (...args) {
      drawElements.apply(this, args)
      recordDraw()
    }
    WebGL2RenderingContext.prototype.drawArrays = function (...args) {
      drawArrays.apply(this, args)
      recordDraw()
    }
    WebGL2RenderingContext.prototype.drawElementsInstanced = function (...args) {
      drawElementsInstanced.apply(this, args)
      recordDraw()
    }
    WebGL2RenderingContext.prototype.drawArraysInstanced = function (...args) {
      drawArraysInstanced.apply(this, args)
      recordDraw()
    }
  })
  return errors
}

async function meshDraws(page: Page) {
  return page.evaluate(() => Number(document.documentElement.dataset.meshDraws ?? 0))
}

async function bounds(locator: Locator) {
  const box = await locator.boundingBox()
  if (!box) throw new Error('Expected a visible element with a bounding box')
  return box
}

function roomMarker(page: Page, place: string, level: number) {
  return page.getByRole('button', { name: `Show ${place} on Level ${level}`, exact: true })
}

test('desktop 3D renders, orbits, selects rooms, and keeps the shell in sync', async ({ page }) => {
  const errors = await observeRenderer(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await expect(page).toHaveTitle('CampusNav 3D')
  const map = page.getByRole('region', { name: 'Map viewport', exact: true })
  const search = page.getByRole('search', { name: 'Find a demo room' })
  const canvas = map.locator('canvas')
  const levelStatus = map.locator('.map-level')
  const firstRoom = roomMarker(page, 'Computing Lab', 1)
  const secondRoom = roomMarker(page, 'Classroom Studio', 1)

  await expect(firstRoom).toBeVisible()
  await expect.poll(() => meshDraws(page)).toBeGreaterThan(0)
  expect((await bounds(map)).x).toBeGreaterThanOrEqual((await bounds(search)).width - 1)
  await expect(map.getByRole('button', { name: 'Single Floor' })).toHaveAttribute('aria-pressed', 'true')
  await expect(map.locator('.map-marker')).toHaveCount(6)
  await expect(map.getByRole('img', { name: 'Stairs on Level 1' })).toBeVisible()
  await expect(map.getByRole('img', { name: 'Elevator on Level 1' })).toBeVisible()
  const legend = map.getByText('Map legend', { exact: true })
  await legend.press('Enter')
  await expect(map.getByRole('list', { name: 'Map symbols' })).toContainText('Office')
  await expect(map.getByRole('list', { name: 'Map symbols' })).toContainText('Corridor')
  await legend.press('Enter')

  const first = await bounds(firstRoom)
  const second = await bounds(secondRoom)
  const initialSeparation = Math.abs(first.x - second.x)
  const drawsBeforeZoom = await meshDraws(page)
  const zoomIn = map.getByRole('button', { name: 'Zoom in' })
  await zoomIn.click()
  await expect.poll(async () => Math.abs((await bounds(firstRoom)).x - (await bounds(secondRoom)).x))
    .toBeGreaterThan(initialSeparation * 1.13)
  await expect.poll(() => meshDraws(page)).toBeGreaterThan(drawsBeforeZoom)
  await map.getByRole('button', { name: 'Zoom out' }).click()
  await expect.poll(async () => (await bounds(firstRoom)).x).toBeCloseTo(first.x, 0)

  const origin = await bounds(canvas)
  const dragX = origin.x + 65
  const dragY = origin.y + 65
  await page.mouse.move(dragX, dragY)
  await page.mouse.down()
  await page.mouse.move(dragX + 95, dragY + 22, { steps: 8 })
  await page.mouse.up()
  await expect.poll(async () => Math.abs((await bounds(firstRoom)).x - first.x)).toBeGreaterThan(8)
  await map.getByRole('button', { name: 'Reset camera' }).click()
  await expect.poll(async () => (await bounds(firstRoom)).x).toBeCloseTo(first.x, 0)
  await expect.poll(async () => (await bounds(firstRoom)).y).toBeCloseTo(first.y, 0)

  await page.mouse.move(dragX, dragY)
  await page.mouse.down({ button: 'right' })
  await page.mouse.move(dragX + 60, dragY + 28, { steps: 8 })
  await page.mouse.up({ button: 'right' })
  await expect.poll(async () => (await bounds(firstRoom)).x - first.x).toBeGreaterThan(30)
  const motion = (await bounds(firstRoom)).x - first.x
  expect((await bounds(secondRoom)).x - second.x).toBeCloseTo(motion, 0)
  await map.getByRole('button', { name: 'Reset camera' }).click()
  await expect.poll(async () => (await bounds(firstRoom)).x).toBeCloseTo(first.x, 0)

  // Click inside the room volume, away from the HTML marker, to exercise Three.js raycasting.
  await page.mouse.click(first.x - 34, first.y + first.height / 2)
  await expect(page.getByRole('heading', { name: 'Computing Lab', exact: true })).toBeVisible()
  await expect(firstRoom).toHaveAttribute('aria-pressed', 'true')
  if (screenshotDir) await page.screenshot({ path: `${screenshotDir}/step-07-desktop-single.png`, fullPage: true })
  const angled = await bounds(firstRoom)
  await map.getByRole('button', { name: 'Top-down' }).click()
  await expect.poll(async () => Math.abs((await bounds(firstRoom)).y - angled.y)).toBeGreaterThan(15)
  if (screenshotDir) await page.screenshot({ path: `${screenshotDir}/step-07-top-down.png`, fullPage: true })

  await map.getByRole('button', { name: 'Level 4', exact: true }).click()
  await expect(levelStatus).toHaveText('Level 4')
  await expect(firstRoom).toHaveCount(0)
  await expect(roomMarker(page, 'Systems Lab', 4)).toBeVisible()
  await map.getByRole('button', { name: 'Exploded' }).click()
  await expect(levelStatus).toHaveText('Level 4 · Four-level view')
  await expect(map.locator('.floor-marker')).toHaveCount(4)
  const secondFloorMarker = map.getByRole('button', { name: 'Activate Level 2 in the scene' })
  await secondFloorMarker.click()
  await expect(secondFloorMarker).toHaveAttribute('aria-pressed', 'true')
  await expect(secondFloorMarker).toContainText('Active')
  await map.getByRole('button', { name: 'Activate Level 4 in the scene' }).click()
  await roomMarker(page, 'Systems Lab', 4).click()
  await expect(page.getByRole('heading', { name: 'Systems Lab', exact: true })).toBeVisible()
  await expect(levelStatus).toHaveText('Level 4 · Four-level view')

  const input = page.getByRole('searchbox', { name: 'Search rooms' })
  await input.fill('D201')
  await input.press('Enter')
  const result = page.getByRole('button', { name: /Media Lab D201/ })
  await expect(result).toBeVisible()
  await result.click()
  await expect(roomMarker(page, 'Media Lab', 2)).toHaveAttribute('aria-pressed', 'true')
  await expect(levelStatus).toHaveText('Level 2 · Four-level view')
  await page.getByLabel('Starting point', { exact: true }).selectOption('atlas-entrance-1')
  await expect(page.getByRole('button', { name: 'Calculate route' })).toBeDisabled()
  if (screenshotDir) await page.screenshot({ path: `${screenshotDir}/step-07-desktop-exploded.png`, fullPage: true })

  await page.getByRole('button', { name: 'Show on map' }).click()
  await expect(levelStatus).toHaveText('Level 2')
  await expect(map.locator('.map-marker')).toHaveCount(6)
  await expect(roomMarker(page, 'Media Lab', 2)).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Close room details' }).click()
  await expect(result).toBeFocused()
  await page.getByRole('button', { name: 'Classrooms', exact: true }).click()
  await expect(page.getByText('No matching rooms.', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect(input).toBeFocused()
  await page.getByLabel('Filter results by level').selectOption('3')
  await expect(page.getByRole('button', { name: /Seminar Room D301/ })).toBeVisible()
  expect(errors).toEqual([])
})

test.describe('mobile layout', () => {
  test.use({ isMobile: true, hasTouch: true, deviceScaleFactor: 3, viewport: { width: 390, height: 844 } })

  test('renders a touch-sized 3D map, idles, and preserves keyboard and text access', async ({ page }) => {
    const errors = await observeRenderer(page)
    await page.goto('/')
    const map = page.getByRole('region', { name: 'Map viewport', exact: true })
    const sheet = page.getByRole('button', { name: /Demo places.*Expand to browse/ })
    await expect(sheet).toHaveAttribute('aria-expanded', 'false')
    const mapBox = await bounds(map)
    expect((await bounds(sheet)).y).toBeGreaterThanOrEqual(mapBox.y + mapBox.height - 2)
    await expect.poll(() => meshDraws(page)).toBeGreaterThan(0)
    const canvas = map.locator('canvas')
    const pixelRatio = await canvas.evaluate((element) => {
      if (!(element instanceof HTMLCanvasElement)) throw new Error('Expected the WebGL canvas')
      return element.width / element.getBoundingClientRect().width
    })
    expect(pixelRatio).toBeGreaterThan(1.4)
    expect(pixelRatio).toBeLessThanOrEqual(1.51)

    const floor = map.getByRole('button', { name: 'Level 3', exact: true })
    expect((await bounds(floor)).height).toBeGreaterThanOrEqual(44)
    await floor.tap()
    const marker = roomMarker(page, 'Seminar Room', 3)
    await expect(marker).toBeVisible()
    const frame = await bounds(canvas)
    for (const label of await map.locator('.map-marker:visible').all()) {
      const box = await bounds(label)
      expect(box.x).toBeGreaterThanOrEqual(frame.x)
      expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width)
    }
    await page.evaluate(() => new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    }))
    const idleDraws = await meshDraws(page)
    await page.evaluate(() => new Promise<void>((resolve) => {
      let frames = 12
      function tick() {
        if (--frames === 0) resolve()
        else requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }))
    expect(await meshDraws(page)).toBe(idleDraws)
    if (screenshotDir) {
      await page.screenshot({ path: `${screenshotDir}/step-07-mobile.png`, fullPage: true, scale: 'css' })
    }

    const beforeResize = (await bounds(canvas)).width
    await page.setViewportSize({ width: 320, height: 740 })
    await expect.poll(async () => (await bounds(canvas)).width).toBeLessThan(beforeResize)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    const legend = map.getByText('Map legend', { exact: true })
    const symbols = map.getByRole('list', { name: 'Map symbols' })
    await expect(symbols).toBeHidden()
    await legend.tap()
    await expect(symbols).toBeVisible()
    const legendBounds = await bounds(symbols)
    expect(legendBounds.x).toBeGreaterThanOrEqual(0)
    expect(legendBounds.x + legendBounds.width).toBeLessThanOrEqual(320)
    await expect(symbols.getByText('Office', { exact: true })).toHaveCount(0)
    await legend.tap()
    await expect(symbols).toBeHidden()

    await sheet.press('Enter')
    await expect(sheet).toHaveAttribute('aria-expanded', 'true')
    await marker.press('Enter')
    await expect(page.getByRole('heading', { name: 'Seminar Room', exact: true })).toBeVisible()
    await expect(page.locator('#explore-panel')).toBeFocused()
    await page.getByRole('button', { name: 'Close room details' }).press('Enter')
    await expect(marker).toBeFocused()
    await page.getByRole('button', { name: 'Text view' }).press('Enter')
    await expect(page.getByRole('heading', { name: 'Explore by text' })).toBeVisible()
    await expect(page.locator('canvas')).toHaveCount(0)
    await expect(page.getByRole('button', { name: /Seminar Room D301/ })).toBeVisible()
    expect(errors).toEqual([])
  })
})

test('loads and renders the alternate fictional building through the same shell', async ({ page }) => {
  const errors = await observeRenderer(page)
  await page.goto('/?demo=annex')
  await expect(page.getByText('Fictional preview · Annex')).toBeVisible()
  await expect.poll(() => meshDraws(page)).toBeGreaterThan(0)
  await expect(roomMarker(page, 'Annex Computing Lab', 1)).toHaveText('A101')
  await page.getByRole('button', { name: 'Offices', exact: true }).click()
  await expect(page.getByRole('button', { name: /Annex Demo Faculty Office A106/ })).toBeVisible()
  await page.getByRole('button', { name: 'All places', exact: true }).click()
  await page.getByRole('searchbox', { name: 'Search rooms' }).fill('A401')
  await page.getByRole('button', { name: /Annex Systems Lab A401/ }).click()
  await expect(page.getByRole('heading', { name: 'Annex Systems Lab', exact: true })).toBeVisible()
  await expect(roomMarker(page, 'Annex Systems Lab', 4)).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.map-level')).toHaveText('Level 4')
  expect(errors).toEqual([])
})

test('retries after a lost WebGL context and retains the selected room', async ({ page }) => {
  await observeRenderer(page)
  await page.goto('/')
  await expect.poll(() => meshDraws(page)).toBeGreaterThan(0)
  await roomMarker(page, 'Computing Lab', 1).click()
  const previousDraws = await meshDraws(page)
  await page.locator('canvas').evaluate((element) => {
    if (!(element instanceof HTMLCanvasElement)) throw new Error('Expected the WebGL canvas')
    const loss = element.getContext('webgl2')?.getExtension('WEBGL_lose_context')
    if (!loss) throw new Error('Context loss extension unavailable in the test browser')
    loss.loseContext()
  })
  await expect(page.getByRole('heading', { name: '3D map unavailable' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Computing Lab', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Retry 3D map' }).click()
  await expect(roomMarker(page, 'Computing Lab', 1)).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => meshDraws(page)).toBeGreaterThan(previousDraws)
})
