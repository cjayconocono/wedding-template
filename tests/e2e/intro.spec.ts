import { expect, openInvitation, test } from './helpers'

const cover = (page: import('@playwright/test').Page) => page.getByRole('dialog', { name: /Donna/ })
const intro = (page: import('@playwright/test').Page) => page.getByRole('status', { name: /Donna/ })

// These run against a build WITH the intro (project "intro"); every other spec uses a build that skips it.
test.describe('welcome intro', () => {
  test('plays for about three seconds, then reveals the envelope, on every load', async ({ page }) => {
    const started = Date.now()
    await page.goto('/')
    await expect(intro(page)).toBeVisible()
    await page.waitForTimeout(1500)
    await expect(intro(page)).toBeVisible() // still playing
    await expect(page.locator('.cover')).toHaveAttribute('inert', '') // the envelope underneath cannot be tapped or tabbed to early
    await expect(intro(page)).toBeHidden({ timeout: 6000 })
    expect(Date.now() - started).toBeGreaterThanOrEqual(2900)
    await expect(page.locator('.cover')).not.toHaveAttribute('inert', '')
    await expect(page.locator('.cover')).toBeFocused() // keyboard focus is handed to the envelope

    await page.reload() // every refresh plays it again
    await expect(intro(page)).toBeVisible()
    await expect(page.locator('.cover')).toHaveAttribute('inert', '')
    await expect(intro(page)).toBeHidden({ timeout: 6000 })
    await expect(page.locator('.cover')).toBeFocused()
  })

  test('is short for people who prefer reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const started = Date.now()
    await page.goto('/')
    await expect(intro(page)).toBeHidden({ timeout: 3000 })
    expect(Date.now() - started).toBeLessThan(2500)
  })
})

test('the opening ceremony is slow and unhurried', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Open Invitation' }).click()
  const started = Date.now()
  await page.waitForTimeout(2500)
  await expect(cover(page)).toBeVisible() // the card is still rising from the envelope
  await expect(cover(page)).toBeHidden({ timeout: 8000 })
  expect(Date.now() - started).toBeGreaterThanOrEqual(3800)
})

test('opening is quick for people who prefer reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const started = Date.now()
  await openInvitation(page)
  expect(Date.now() - started).toBeLessThan(2500)
})
