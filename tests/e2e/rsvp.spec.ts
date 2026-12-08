import { Timestamp } from 'firebase/firestore'
import { expect, openInvitation, read, reset, seed, seedInvitation, settings, test, TOKEN } from './helpers'

test.beforeEach(async () => {
  await reset()
  await seedInvitation()
})

const link = `?invite=${TOKEN}`

test('greets the guest, accepts a reply, persists it and allows a change', async ({ page }) => {
  await page.goto(`/${link}`)
  await expect(page.getByRole('dialog')).toContainText('Dear Test Household')
  await page.getByRole('button', { name: 'Open Invitation' }).click()
  await expect(page.getByTestId('greeting')).toContainText('We have reserved 3 seats')

  const rsvp = page.locator('#rsvp')
  await rsvp.getByRole('button', { name: 'Send reply' }).click()
  await expect(rsvp.getByRole('alert')).toContainText('choose whether')

  await rsvp.getByText('Joyfully accept').click()
  await expect(rsvp.locator('select option')).toHaveText(['1', '2', '3'])
  await rsvp.locator('select').selectOption('2')
  await rsvp.getByLabel('Guest 1 name').fill('Ana')
  await rsvp.getByLabel('Guest 2 name').fill('Ben')
  await rsvp.getByLabel(/Dietary/).fill('No shellfish')
  await rsvp.getByRole('button', { name: 'Send reply' }).dblclick()

  await expect(page.getByTestId('rsvp-summary')).toContainText('2 seats confirmed')
  expect(await read(`rsvps/${TOKEN}`)).toMatchObject({ attending: true, count: 2, attendeeNames: ['Ana', 'Ben'], dietary: 'No shellfish' })

  await openInvitation(page, link)
  await expect(page.getByTestId('rsvp-summary')).toContainText('2 seats confirmed')
  await rsvp.getByRole('button', { name: 'Change my reply' }).click()
  await rsvp.getByText('Regretfully decline').click()
  await rsvp.getByRole('button', { name: 'Send reply' }).click()
  await expect(page.getByTestId('rsvp-summary')).toContainText('can’t make it')
  expect(await read(`rsvps/${TOKEN}`)).toMatchObject({ attending: false, count: 0, attendeeNames: [] })
})

test('closes after the deadline', async ({ page }) => {
  await seed('public/content', settings({ rsvpDeadline: Timestamp.fromMillis(Date.now() - 1000) }))
  await openInvitation(page, link)
  await expect(page.locator('#rsvp')).toContainText('deadline has passed')
  await expect(page.locator('#rsvp form')).toHaveCount(0)
})

test('shows a clear error if the server refuses the reply', async ({ page }) => {
  await openInvitation(page, link)
  const rsvp = page.locator('#rsvp')
  await rsvp.getByText('Joyfully accept').click()
  await seed('public/content', settings({ rsvpEnabled: false })) // closed while the form was open
  await rsvp.getByRole('button', { name: 'Send reply' }).click()
  await expect(rsvp.getByRole('alert')).toContainText('could not be accepted')
  expect(await read(`rsvps/${TOKEN}`)).toBeUndefined()
})

test('rejects a deactivated link', async ({ page }) => {
  await seedInvitation(TOKEN, { active: false })
  await openInvitation(page, link)
  await expect(page.locator('#rsvp')).toContainText('no longer active')
  await expect(page.getByTestId('greeting')).toHaveCount(0)
})

test('takes one wish, holds it for approval and never runs markup', async ({ page }) => {
  const payload = '<img src=x onerror="window.__xss=1">'
  await seed('public/content', settings({ guestbookEnabled: true }))
  await seed('wishes/approved1', { name: payload, message: payload, createdAt: Timestamp.now() })
  await openInvitation(page, link)
  const book = page.locator('#guestbook')
  await book.scrollIntoViewIfNeeded()
  await expect(book.getByText(`“${payload}”`)).toBeVisible()
  await book.getByLabel('Your wish for us').fill(payload)
  await book.getByRole('button', { name: 'Send wish' }).click()
  await expect(book).toContainText('will appear once')
  expect(await read(`guestbook/${TOKEN}`)).toMatchObject({ message: payload })
  expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined()
  await expect(book.locator('img')).toHaveCount(0)
})
