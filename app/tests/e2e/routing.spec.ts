import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import path from 'node:path'

async function selectRoom(page: Page, code: string) {
  await page.getByRole('searchbox').fill(code)
  await page.getByRole('button', { name: new RegExp(` ${code} · Level`) }).click()
}

async function capture(page: Page, name: string, fullPage = false) {
  const directory = process.env.CAMPUSNAV_ROUTE_SCREENSHOTS
  if (directory) {
    await page.locator('.info-panel').evaluate((panel) => { panel.scrollTop = 0 })
    await page.screenshot({ path: path.join(directory, `step08-${name}.png`), fullPage })
  }
}

test('shows same-floor and cross-floor routes, updates the endpoints and clears the overlay', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 1080 })
  await page.goto('/')
  const map = page.getByRole('region', { name: 'Map viewport', exact: true })
  await expect(map.getByRole('button', { name: 'Zoom in' })).toBeEnabled()
  await map.getByRole('button', { name: 'Show Computing Lab on Level 1' }).click()
  const calculate = page.getByRole('button', { name: 'Calculate route' })
  await expect(calculate).toBeDisabled()
  const start = page.getByLabel('Starting point', { exact: true })
  await start.selectOption('atlas-entrance-1')
  const canvas = map.locator('canvas')
  const before = await canvas.screenshot()
  await calculate.click()
  await expect(page.getByRole('list', { name: 'Route steps' })).toContainText('Computing Lab on Level 1')
  await expect.poll(async () => (await canvas.screenshot()).equals(before)).toBe(false)
  await capture(page, 'single')

  await selectRoom(page, 'D401')
  const steps = page.getByRole('list', { name: 'Route steps' })
  await expect(steps).toContainText('Take the elevator from Level 1 to Level 4')
  await expect(map.getByRole('img', { name: 'Route elevator on Level 4 from Level 1' })).toBeVisible()
  await expect(map.getByRole('img', { name: 'Route elevator on Level 1 to Level 4' })).toHaveCount(0)
  await capture(page, 'cross-floor')

  await page.getByRole('button', { name: 'Show route on Level 1' }).click()
  await expect(map.getByRole('img', { name: 'Route elevator on Level 1 to Level 4' })).toBeVisible()
  await map.getByRole('button', { name: 'Exploded', exact: true }).click()
  await expect(map.getByRole('img', { name: 'Route elevator on Level 4 from Level 1' })).toBeVisible()
  await expect(steps).toContainText('Systems Lab')
  await capture(page, 'exploded')

  await start.selectOption('atlas-stairs-l2')
  await expect(steps).toContainText('Take the elevator from Level 2 to Level 4')
  await selectRoom(page, 'D301')
  await expect(steps).toContainText('Take the stairs from Level 2 to Level 3')
  await expect(map.getByRole('img', { name: /Route elevator/ })).toHaveCount(0)
  await expect(map.getByRole('img', { name: 'Route stairs on Level 2 to Level 3' })).toBeVisible()
  await start.selectOption('')
  await expect(steps).toHaveCount(0)
  await expect(map.getByRole('img', { name: /Route stairs/ })).toHaveCount(0)
  await start.selectOption('atlas-entrance-1')
  await expect(steps).toBeVisible()
  await page.getByRole('button', { name: 'Clear route' }).click()
  await expect(steps).toHaveCount(0)
  await expect(calculate).toBeEnabled()
  expect(errors).toEqual([])
})

test.describe('mobile Annex', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })

  test('routes from a manual start to a search result on a touch layout', async ({ page }) => {
    await page.goto('/?demo=annex')
    await expect(page.getByRole('button', { name: 'Zoom in' })).toBeEnabled()
    await selectRoom(page, 'A201')
    await page.getByLabel('Starting point', { exact: true }).selectOption('annex-entrance-2')
    await page.getByRole('button', { name: 'Calculate route' }).click()
    await expect(page.getByRole('list', { name: 'Route steps' })).toContainText('Annex Media Lab')
    await expect(page.getByRole('img', { name: 'Route elevator on Level 2 from Level 1' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    await page.evaluate(() => window.scrollTo(0, 0))
    await capture(page, 'mobile', true)
  })
})
