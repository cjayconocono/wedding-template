import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { fillEverything } from './fixtures'
import { ADMIN, createUser, expect, openInvitation, reset, test, TOKEN } from './helpers'

const WIDTHS = [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440, 1920]

test.beforeEach(async ({ page }) => {
  await reset()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await fillEverything(page)
})

/** Elements poking past the viewport, ignoring decoration clipped by a parent. */
function overflowing(page: Page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth
    const clipped = (el: Element) => {
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        if (getComputedStyle(p).overflowX !== 'visible') return true
      }
      return false
    }
    return [...document.querySelectorAll('main *, footer *, nav *')]
      .filter((el) => !el.closest('svg, .sr-only'))
      .filter((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && (r.right > width + 1 || r.left < -1) && !clipped(el)
      })
      .map((el) => `${el.tagName}.${el.getAttribute('class')} ${el.textContent?.slice(0, 30)}`)
      .slice(0, 8)
  })
}

const loadEverything = async (page: Page) => {
  await openInvitation(page, `?invite=${TOKEN}`)
  await page.locator('#guestbook').scrollIntoViewIfNeeded()
  await expect(page.locator('#guestbook')).toContainText('Test wish')
  await page.locator('#rsvp').getByText('Joyfully accept').click()
}

for (const width of WIDTHS) {
  test(`no overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 700 ? 740 : 900 })
    await page.goto(`/?invite=${TOKEN}`)
    await expect(page.getByRole('dialog')).toContainText('Dear The Very Long')
    await page.screenshot({ path: `artifacts/screens/${width}-cover.png` })
    await expect(page.getByRole('button', { name: 'Open Invitation' })).toBeInViewport()
    await loadEverything(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect(await overflowing(page)).toEqual([])
    await page.screenshot({ path: `artifacts/screens/${width}-full.png`, fullPage: true })
  })
}

test('works on a phone held sideways', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto('/')
  await page.screenshot({ path: 'artifacts/screens/landscape-cover.png' })
  await expect(page.getByRole('button', { name: 'Open Invitation' })).toBeInViewport({ ratio: 1 })
  await page.getByRole('button', { name: 'Open Invitation' }).click()
  expect(await overflowing(page)).toEqual([])
})

const wcag = (page: Page) => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
const summarise = (violations: Awaited<ReturnType<AxeBuilder['analyze']>>['violations']) =>
  violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join(' | ')}`)

test('has no automatic accessibility violations on the invitation', async ({ page }) => {
  await page.goto(`/?invite=${TOKEN}`)
  await expect(page.getByRole('dialog')).toContainText('Dear')
  expect(summarise((await wcag(page).analyze()).violations)).toEqual([])
  await loadEverything(page)
  expect(summarise((await wcag(page).analyze()).violations)).toEqual([])
})

test('has no automatic accessibility violations in the admin', async ({ page }) => {
  await createUser(ADMIN.email, ADMIN.password, true)
  await page.goto('/admin')
  await expect(page.getByLabel('Email')).toBeVisible()
  expect(summarise((await wcag(page).analyze()).violations)).toEqual([])
  await page.getByLabel('Email').fill(ADMIN.email)
  await page.getByLabel('Password').fill(ADMIN.password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  for (const [name, ready] of [['Overview', 'Recent replies'], ['Guests', '1 of 1'], ['RSVPs', 'Reply deadline'], ['Content', 'Timeline'], ['Guestbook', 'Guestbook is open']]) {
    await page.getByRole('link', { name: name!, exact: true }).click()
    await expect(page.locator('main')).toContainText(ready!)
    expect(summarise((await wcag(page).analyze()).violations), name).toEqual([])
  }
  await page.setViewportSize({ width: 360, height: 740 })
  for (const name of ['Guests', 'RSVPs', 'Content']) {
    await page.getByRole('link', { name, exact: true }).click()
    await page.waitForTimeout(500)
    expect(await page.evaluate(() => document.documentElement.scrollWidth), name).toBeLessThanOrEqual(360)
    await page.screenshot({ path: `artifacts/screens/admin-${name.toLowerCase()}-360.png` })
  }
})
