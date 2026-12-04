import { expect, test } from '@playwright/test'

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
  await expect(page.getByRole('button', { name: 'Calculate route' })).toBeDisabled()
  await page.getByRole('button', { name: 'Text view' }).click()
  await expect(page.getByRole('heading', { name: 'Explore by text' })).toBeVisible()
  await expect(page.getByLabel('Starting point', { exact: true })).toHaveValue('atlas-stairs-l2')
  expect(errors).toEqual([])
})
