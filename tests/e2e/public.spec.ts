import { readFileSync } from 'node:fs'
import { expect, openInvitation, reset, test } from './helpers'

test.beforeEach(reset)

test('opens from the envelope and shows the confirmed details', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Donna & Rain | July 17, 2027 | ItsDonnaBeRain')
  const cover = page.getByRole('dialog', { name: /Donna/ })
  await expect(cover).toContainText('Saturday, July 17, 2027')
  await page.getByRole('button', { name: 'Open Invitation' }).click()
  await expect(cover).toBeHidden()

  await expect(page.locator('#ceremony')).toContainText('Nuestra Señora de Gracia Parish')
  await expect(page.locator('#ceremony')).toContainText('4:00 PM')
  await expect(page.locator('#reception')).toContainText('1163 Santol St., Quezon City')
  await expect(page.locator('#reception')).toContainText('Time to be announced')
  await expect(page.locator('#timeline li')).toHaveCount(9)
  await expect(page.locator('#timeline').getByText('subject to change', { exact: true })).toHaveCount(8)
})

test('hides everything that has not been supplied yet', async ({ page }) => {
  await openInvitation(page)
  for (const id of ['story', 'entourage', 'gallery', 'gifts', 'guestbook']) await expect(page.locator(`#${id}`)).toHaveCount(0)
  await expect(page.locator('main')).not.toContainText('[Draft')
  await expect(page.locator('#faq details')).toHaveCount(4)
  await expect(page.getByRole('button', { name: 'Background music' })).toHaveCount(0)
})

test('counts down to 4 PM Manila time in any device timezone', async ({ browser, baseURL }) => {
  for (const timezoneId of ['America/Los_Angeles', 'Asia/Manila', 'Pacific/Auckland']) {
    const context = await browser.newContext({ timezoneId, baseURL })
    const page = await context.newPage()
    await page.clock.setFixedTime(new Date('2027-07-16T14:00:00+08:00')) // 1 day 2 hours before
    await openInvitation(page)
    await expect(page.getByTestId('countdown-days')).toHaveText('01')
    await expect(page.getByTestId('countdown-hours')).toHaveText('02')
    await context.close()
  }
})

test('celebrates instead of counting below zero', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-07-18T09:00:00+08:00'))
  await openInvitation(page)
  await expect(page.locator('#countdown')).toContainText('Today we say')
  await expect(page.getByTestId('countdown-days')).toHaveCount(0)
})

test('offers directions, a map on request and calendar entries', async ({ page }) => {
  await page.route('https://maps.google.com/**', (route) => route.fulfill({ contentType: 'text/html', body: 'map' }))
  await openInvitation(page)
  const directions = page.locator('#ceremony').getByRole('link', { name: 'Get Directions' })
  await expect(directions).toHaveAttribute('href', /google\.com\/maps\/dir\/\?api=1&destination=Nuestra/)
  await expect(page.locator('iframe')).toHaveCount(0)
  await page.locator('#ceremony').getByRole('button', { name: 'View Map' }).click()
  await expect(page.locator('#ceremony iframe')).toHaveAttribute('src', /output=embed/)

  const countdown = page.locator('#countdown')
  await countdown.getByText('Add to Calendar').click()
  await expect(countdown.getByRole('link', { name: 'Google Calendar' })).toHaveAttribute('href', /20270717T080000Z/)
  await expect(countdown.getByRole('link', { name: 'Outlook Calendar' })).toHaveAttribute('href', /outlook\.live\.com/)
  const [download] = await Promise.all([page.waitForEvent('download'), countdown.getByRole('button', { name: 'Download .ics file' }).click()])
  const ics = readFileSync(await download.path(), 'utf8')
  expect(ics).toContain('DTSTART:20270717T080000Z')
  expect(ics.replace(/\r\n /g, '')).toContain('Light of Love Events Place')
})

test('answers questions in an accordion', async ({ page }) => {
  await openInvitation(page)
  const item = page.locator('#faq details').first()
  await expect(item.getByText('The ceremony begins at 4:00 PM')).toBeHidden()
  await item.locator('summary').click()
  await expect(item.getByText('The ceremony begins at 4:00 PM')).toBeVisible()
})

test('treats a visitor without a link, or with a bad one, safely', async ({ page }) => {
  await openInvitation(page)
  await expect(page.locator('#rsvp')).toContainText('open the personal invitation link')
  await openInvitation(page, '?invite=<script>alert(1)</script>')
  await expect(page.locator('#rsvp')).toContainText('not valid')
  await openInvitation(page, '?invite=ZZZZZZZZZZZZZZZZZZZZZZ')
  await expect(page.locator('#rsvp')).toContainText('not valid')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
})
