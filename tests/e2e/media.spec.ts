import { fillEverything } from './fixtures'
import { expect, openInvitation, reset, test, TOKEN } from './helpers'

test.beforeEach(async ({ page }) => {
  await reset()
  await fillEverything(page)
})

test('gallery lightbox supports buttons, keys, swipe and Escape', async ({ page }) => {
  await openInvitation(page)
  const first = page.getByRole('button', { name: 'Open photo: Test photo 1' })
  await first.click()
  const viewer = page.getByRole('dialog', { name: 'Photo viewer' })
  await expect(viewer).toContainText('1 / 4')
  await viewer.getByRole('button', { name: 'Next' }).click()
  await expect(viewer).toContainText('Test caption 2')
  await page.keyboard.press('ArrowRight')
  await expect(viewer).toContainText('3 / 4')
  await page.keyboard.press('ArrowLeft')
  await expect(viewer).toContainText('2 / 4')

  const box = (await viewer.locator('figure').boundingBox())!
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2, { steps: 5 })
  await page.mouse.up()
  await expect(viewer).toContainText('3 / 4')

  await page.keyboard.press('Escape')
  await expect(viewer).toBeHidden()
})

test('ships a placeholder music track so the player works before the real song arrives', async ({ page }) => {
  const response = await page.request.get('/music/placeholder-theme.m4a')
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toMatch(/audio|mp4/)
  expect((await response.body()).length).toBeGreaterThan(100_000)
})

test('music starts from the Open Invitation tap and can be paused', async ({ page }) => {
  await page.goto('/')
  // This test's track is published content; wait for it. A real track ships with the code.
  await expect(page.locator('#gallery')).toBeAttached()
  await page.getByRole('button', { name: 'Open Invitation' }).click()
  const button = page.getByRole('button', { name: 'Background music' })
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  await button.click()
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  await button.click()
  await expect(button).toHaveAttribute('aria-pressed', 'true')
})

test('shows gifts with only safe links and copies the number', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openInvitation(page)
  const gifts = page.locator('#gifts')
  await expect(gifts.getByRole('link', { name: 'Test registry' })).toHaveAttribute('rel', /noopener/)
  await expect(gifts.getByRole('link', { name: 'Unsafe' })).toHaveCount(0)
  await gifts.getByRole('button', { name: 'Copy number' }).click()
  await expect(gifts.getByRole('button', { name: 'Copied' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('09000000000')
})

test('navigates from the mobile menu', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 })
  await openInvitation(page, `?invite=${TOKEN}`)
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('link', { name: 'Timeline' }).click()
  await expect(page.locator('#timeline-title')).toBeInViewport()
  await expect(page.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false')
})
