import { expect, test } from '@playwright/test'
import path from 'node:path'

test.use({ launchOptions: { args: ['--disable-webgl'] } })

test('keeps room search, manual start and text view usable when WebGL is disabled', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })

  await page.goto('/')
  await expect(page.getByRole('heading', { name: '3D map unavailable' })).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.getByRole('button', { name: 'Retry 3D map' }).click()
  await expect(page.getByRole('heading', { name: '3D map unavailable' })).toBeVisible()
  await page.getByRole('searchbox', { name: 'Search rooms' }).fill('D201')
  await page.getByRole('button', { name: /Media Lab D201/ }).click()
  await page.getByLabel('Starting point', { exact: true }).selectOption('atlas-stairs-l2')
  await page.getByRole('button', { name: 'Calculate route' }).click()
  const steps = page.getByRole('list', { name: 'Route steps' })
  await expect(steps).toContainText('Media Lab')
  await page.getByRole('button', { name: 'Text view' }).click()
  await expect(page.getByRole('heading', { name: 'Explore by text' })).toBeVisible()
  await expect(page.getByLabel('Starting point', { exact: true })).toHaveValue('atlas-stairs-l2')
  await expect(steps).toBeVisible()
  if (process.env.CAMPUSNAV_ROUTE_SCREENSHOTS) {
    await page.setViewportSize({ width: 1280, height: 1060 })
    await page.screenshot({ path: path.join(process.env.CAMPUSNAV_ROUTE_SCREENSHOTS, 'step08-text.png') })
  }
  expect(errors).toEqual([])
})
