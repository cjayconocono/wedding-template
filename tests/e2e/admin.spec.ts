import { readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'
import { ADMIN, createUser, expect, openInvitation, read, reset, seed, settings, test } from './helpers'

test.beforeEach(async () => {
  await reset()
  await createUser(ADMIN.email, ADMIN.password, true)
})

async function signIn(page: Page, who = ADMIN, path = '/admin') {
  await page.goto(path)
  await page.getByLabel('Email').fill(who.email)
  await page.getByLabel('Password').fill(who.password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

test('keeps the dashboard closed to strangers and non-admins', async ({ page }) => {
  await page.goto('/admin/guests')
  await expect(page.getByRole('heading', { name: 'Wedding admin sign in' })).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)

  await page.getByLabel('Email').fill(ADMIN.email)
  await page.getByLabel('Password').fill('wrong-password')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('alert')).toHaveText('Email or password is incorrect.')

  await createUser('guest@example.test', 'local-testing-only', false)
  await signIn(page, { email: 'guest@example.test', password: 'local-testing-only' }, '/admin/guests')
  await expect(page.getByRole('heading', { name: 'Not authorised' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'New invitation' })).toHaveCount(0)
})

test('manages a guest from invitation to reply and reports', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await signIn(page, ADMIN, '/admin/guests')

  await page.getByRole('button', { name: 'New invitation' }).click()
  const form = page.getByRole('dialog', { name: 'New invitation' })
  await form.getByLabel('Guest or household name').fill('Test Couple')
  await form.getByLabel(/Seats/).fill('2')
  await form.getByLabel('Email (private)').fill('couple@example.test')
  await form.getByRole('button', { name: 'Save invitation' }).click()
  await expect(page.getByTestId('guest-row')).toHaveCount(1)

  await page.getByRole('button', { name: 'Copy link' }).click()
  const link = await page.evaluate(() => navigator.clipboard.readText())
  expect(link).toMatch(/\/\?invite=[A-Za-z0-9_-]{22}$/)
  expect(link).not.toContain('Test')

  // CSV import with a duplicate and a bad row
  await page.locator('input[type="file"]').setInputFiles({
    name: 'guests.csv', mimeType: 'text/csv',
    buffer: Buffer.from('name,seats,category\nTest Couple,2,\nTest Friend,1,Colleagues\nBroken,99,\n=HYPERLINK("x"),1,'),
  })
  const preview = page.getByRole('dialog', { name: 'Check before importing' })
  await expect(preview).toContainText('2 ready to import, 1 duplicates skipped, 1 rows with problems')
  await preview.getByRole('button', { name: 'Import 2' }).click()
  await expect(page.getByTestId('guest-row')).toHaveCount(3)

  await page.getByRole('combobox', { name: /^Category/ }).selectOption('Colleagues')
  await expect(page.getByTestId('guest-row')).toHaveCount(1)
  await page.getByRole('combobox', { name: /^Category/ }).selectOption('')
  await page.getByLabel('Search').fill('couple')
  await expect(page.getByTestId('guest-row')).toHaveCount(1)
  await page.getByLabel('Search').fill('')

  const [exported] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export CSV' }).click()])
  const csv = readFileSync(await exported.path(), 'utf8')
  expect(csv).toContain(link)
  expect(csv).toContain(`"'=HYPERLINK(""x"")"`)

  // The guest replies through the copied link
  const guestPage = await context.newPage()
  await openInvitation(guestPage, new URL(link).search)
  await guestPage.locator('#rsvp').getByText('Joyfully accept').click()
  await guestPage.locator('#rsvp').getByRole('button', { name: 'Send reply' }).click()
  await expect(guestPage.getByTestId('rsvp-summary')).toContainText('2 seats')
  await guestPage.close()

  await page.getByRole('link', { name: 'Overview' }).click()
  await expect(page.getByTestId('stat-invitations')).toContainText('3')
  await expect(page.getByTestId('stat-invited-seats')).toContainText('4')
  await expect(page.getByTestId('stat-attending')).toContainText('2')
  await expect(page.getByTestId('stat-response-rate')).toContainText('33%')
  const [backup] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download backup' }).click()])
  expect(Object.keys(JSON.parse(readFileSync(await backup.path(), 'utf8')).data.invitations)).toHaveLength(3)

  await page.getByRole('link', { name: 'RSVPs' }).click()
  const row = page.getByTestId('rsvp-row').filter({ hasText: 'Test Couple' })
  await row.getByRole('button', { name: 'Edit reply' }).click()
  const reply = page.getByRole('dialog', { name: 'Reply for Test Couple' })
  await reply.getByLabel(/Number attending/).fill('1')
  await reply.getByRole('button', { name: 'Save reply' }).click()
  await expect(row).toContainText('Attending 1 of 2')
  const [catering] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export catering headcount' }).click()])
  expect(readFileSync(await catering.path(), 'utf8')).toContain('TOTAL,,1')

  await page.getByRole('link', { name: 'Guests' }).click()
  page.on('dialog', (dialog) => dialog.accept())
  await page.getByTestId('guest-row').filter({ hasText: 'Test Friend' }).getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByTestId('guest-row')).toHaveCount(2)
  await page.getByTestId('guest-row').filter({ hasText: 'Test Couple' }).getByRole('button', { name: 'Deactivate' }).click()
  await expect(page.getByTestId('guest-row').filter({ hasText: 'Test Couple' })).toContainText('Inactive')
  const stranger = await context.newPage()
  await openInvitation(stranger, new URL(link).search)
  await expect(stranger.locator('#rsvp')).toContainText('not valid')

  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByRole('heading', { name: 'Wedding admin sign in' })).toBeVisible()
})

test('publishes content, settings and gifts to guests, keeping drafts private', async ({ page, context }) => {
  await signIn(page, ADMIN, '/admin/content')
  await page.getByLabel('Reception time').fill('6:30 PM')

  await page.getByText('Questions and answers').click()
  const plusOne = page.getByTestId('faq-editor').nth(5)
  await plusOne.getByLabel('Answer').fill('Draft answer not yet confirmed')

  await page.getByText('Entourage').first().click()
  const names = page.getByLabel('Names for Maid of Honor')
  await names.fill('Test Honor')
  await names.blur()

  await page.getByText('Gift guide').first().click()
  await page.getByRole('button', { name: 'Add account' }).click()
  await page.getByLabel('Account number').fill('09111111111')

  await page.getByRole('button', { name: 'Publish changes' }).click()
  await expect(page.getByText('Published.')).toBeVisible()

  const published = (await read('public/content'))!
  expect(Object.keys(published.content).sort()).toEqual(['entourage', 'receptionTime'])
  expect(JSON.stringify(published)).not.toContain('Draft answer')
  expect(await read('public/gifts')).toEqual({ enabled: false })
  expect((await read('admin/content'))!.gifts.accounts[0].accountNumber).toBe('09111111111')

  const guest = await context.newPage()
  await openInvitation(guest)
  await expect(guest.locator('#reception')).toContainText('6:30 PM')
  await expect(guest.locator('#entourage')).toContainText('Test Honor')
  await expect(guest.locator('#gifts')).toHaveCount(0)
  await expect(guest.locator('main')).not.toContainText('Draft answer')

  await page.getByLabel(/Show the gift guide/).check()
  await page.getByText('Section visibility').click()
  await page.getByLabel('Timeline', { exact: true }).uncheck()
  await page.getByRole('button', { name: 'Publish changes' }).click()
  await expect(page.getByText('Published.')).toBeVisible()
  await openInvitation(guest)
  await expect(guest.locator('#gifts')).toContainText('09111111111')
  await expect(guest.locator('#timeline')).toHaveCount(0)

  await page.getByRole('link', { name: 'RSVPs' }).click()
  await page.getByLabel(/Reply deadline/).fill('2027-06-01T23:59')
  await page.getByRole('button', { name: 'Save RSVP settings' }).click()
  await expect(page.getByText('RSVP settings published.')).toBeVisible()
  const after = (await read('public/content'))!
  expect(after.rsvpDeadline.toDate().toISOString()).toBe('2027-06-01T15:59:00.000Z')
  expect(after.content.receptionTime).toBe('6:30 PM')
  expect(after.giftsEnabled).toBe(true)
})

test('moderates the guestbook', async ({ page, context }) => {
  await seed('public/content', settings({ guestbookEnabled: true }))
  await seed('guestbook/ModerationTestToken001', { name: 'Test Wisher', message: 'Test wish message', createdAt: new Date() })
  await signIn(page, ADMIN, '/admin/guestbook')
  await page.getByRole('button', { name: 'Approve' }).click()
  await expect(page.getByRole('button', { name: 'Hide' })).toBeVisible()

  const guest = await context.newPage()
  await openInvitation(guest)
  await guest.locator('#guestbook').scrollIntoViewIfNeeded()
  await expect(guest.locator('#guestbook')).toContainText('Test wish message')

  await page.getByRole('button', { name: 'Hide' }).click()
  await expect(page.getByRole('button', { name: 'Approve' })).toBeVisible()
  await openInvitation(guest)
  await guest.locator('#guestbook').scrollIntoViewIfNeeded()
  await expect(guest.locator('#guestbook')).toContainText('Open your personal invitation link')
  await expect(guest.locator('#guestbook')).not.toContainText('Test wish message')
})

test('saving a switch does not undo content published meanwhile by someone else', async ({ page }) => {
  await signIn(page, ADMIN, '/admin/rsvps')
  await expect(page.getByLabel('RSVP is open')).toBeVisible()
  // The other partner publishes while this page is still open.
  await seed('admin/content', { draft: { receptionTime: '7:00 PM' }, gifts: {} })
  await seed('public/content', settings({ content: { receptionTime: '7:00 PM' } }))

  await page.getByLabel('Guests may change their reply').uncheck()
  await page.getByRole('button', { name: 'Save RSVP settings' }).click()
  await expect(page.getByText('RSVP settings published.')).toBeVisible()
  expect(await read('public/content')).toMatchObject({ content: { receptionTime: '7:00 PM' }, allowRsvpEdits: false })

  await page.getByRole('link', { name: 'Guestbook' }).click()
  await expect(page.getByLabel(/Guestbook is open/)).toBeVisible()
  await seed('admin/content', { draft: { receptionTime: '7:30 PM' }, gifts: {} })
  await page.getByLabel(/Guestbook is open/).check()
  await expect.poll(async () => (await read('public/content'))?.guestbookEnabled).toBe(true)
  expect(await read('public/content')).toMatchObject({ content: { receptionTime: '7:30 PM' }, allowRsvpEdits: false })

  await page.getByRole('link', { name: 'Content' }).click()
  await page.getByLabel('Reception time').fill('8:00 PM')
  await seed('public/content', settings({ guestbookEnabled: true, allowRsvpEdits: false, rsvpEnabled: false }))
  await page.getByRole('button', { name: 'Publish changes' }).click()
  await expect(page.getByText('Published.')).toBeVisible()
  expect(await read('public/content')).toMatchObject({ content: { receptionTime: '8:00 PM' }, rsvpEnabled: false, allowRsvpEdits: false })
})
