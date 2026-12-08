/** Obviously-fake content that switches every section on, for layout and media tests. */
import type { Page } from '@playwright/test'
import { Timestamp } from 'firebase/firestore'
import { seed, seedInvitation, settings, TOKEN } from './helpers'

const long = 'A deliberately long test name of the Wedding Entourage'

export const everything = {
  receptionTime: '6:30 PM',
  storyIntro: 'Test introduction.',
  story: [1, 2].map((n) => ({ id: `s${n}`, title: `Test milestone ${n}`, dateLabel: 'Test date', body: 'Test body text. '.repeat(12), photo: '', visible: true, confirmed: true })),
  invitation: { brideParents: [long, 'Test Parent'], groomParents: ['Test Parent', long], verse: 'Test verse text. '.repeat(4), verseSource: 'Test source' },
  entourage: [
    { id: 'p', title: 'Principal Sponsors', layout: 'pairs', members: [{ name: long, partner: long, role: '' }, { name: 'Mr. Test', partner: 'Mrs. Test', role: 'Test role' }], order: 0, visible: true },
    { id: 'm', title: 'Maid of Honor', layout: 'list', members: [{ name: long, partner: '', role: '' }], order: 1, visible: true },
    { id: 'b', title: 'Best Man', layout: 'list', members: [{ name: 'Test Name', partner: '', role: '' }], order: 2, visible: true },
  ],
  gallery: [[600, 800], [800, 600], [600, 600], [600, 900]].map(([width, height], i) => ({
    src: `/test-media/photo-${i}.svg`, thumb: '', alt: `Test photo ${i + 1}`, caption: `Test caption ${i + 1}`, width, height,
  })),
  coordinator: { name: 'Test Coordinator', phone: '+63 900 000 0000' },
  music: { enabled: true, src: '/test-media/tone.wav', title: 'Test tone', volume: 0.2 },
}

const gifts = {
  enabled: true,
  message: 'Test gift message.',
  accounts: [{ label: 'GCash', accountName: 'Test Account', accountNumber: '09000000000' }],
  links: [{ label: 'Test registry', url: 'https://example.com/registry' }, { label: 'Unsafe', url: 'javascript:alert(1)' }],
  qrImage: '',
}

function wav(): Buffer {
  const samples = 8000
  const buffer = Buffer.alloc(44 + samples, 128)
  buffer.write('RIFF', 0)
  buffer.writeUInt32LE(36 + samples, 4)
  buffer.write('WAVEfmt ', 8)
  buffer.writeUInt32LE(16, 16)
  for (const [value, at] of [[1, 20], [1, 22], [1, 32], [8, 34]]) buffer.writeUInt16LE(value!, at)
  buffer.writeUInt32LE(8000, 24)
  buffer.writeUInt32LE(8000, 28)
  buffer.write('data', 36)
  buffer.writeUInt32LE(samples, 40)
  return buffer
}

export async function fillEverything(page: Page) {
  await seed('public/content', settings({ content: everything, guestbookEnabled: true, giftsEnabled: true, rsvpDeadline: Timestamp.fromDate(new Date('2027-06-01T00:00:00+08:00')) }))
  await seed('public/gifts', gifts)
  await seed('wishes/w1', { name: long, message: 'Test wish. '.repeat(20), createdAt: Timestamp.now() })
  await seedInvitation(TOKEN, { displayName: 'The Very Long Test Family Name Household', seats: 10 })
  await page.route('**/test-media/*.svg', (route) =>
    route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><rect width="100%" height="100%" fill="#d5c3a9"/><text x="50%" y="50%" font-size="48" text-anchor="middle" fill="#462d20">TEST</text></svg>' }))
  await page.route('**/test-media/tone.wav', (route) => route.fulfill({ contentType: 'audio/wav', body: wav() }))
}
