import { readFileSync } from 'node:fs'
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import {
  collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, setLogLevel, Timestamp, updateDoc, where, writeBatch,
} from 'firebase/firestore'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'

const TOKEN = 'AAAAAAAAAAAAAAAAAAAAAA'
const OTHER = 'BBBBBBBBBBBBBBBBBBBBBB'
const OFF = 'CCCCCCCCCCCCCCCCCCCCCC'

let env: RulesTestEnvironment

const guest = () => env.unauthenticatedContext().firestore()
const stranger = () => env.authenticatedContext('stranger').firestore()
const admin = () => env.authenticatedContext('boss').firestore()

const invitation = (over = {}) => ({ displayName: 'Test Household', seats: 2, type: 'couple', message: '', active: true, ...over })
const rsvp = (over = {}) => ({
  attending: true, count: 2, attendeeNames: ['A', 'B'], dietary: '', contact: '', message: '',
  submittedAt: serverTimestamp(), updatedAt: serverTimestamp(), ...over,
})
const settings = (over = {}) => ({
  content: {}, rsvpEnabled: true, rsvpDeadline: null, allowRsvpEdits: true, guestbookEnabled: true, ...over,
})
const wish = (over = {}) => ({ name: 'A', message: 'Congratulations!', createdAt: serverTimestamp(), ...over })

async function seed(path: string, data: Record<string, unknown>) {
  await env.withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), path), data) })
}
const seedRsvp = (token = TOKEN) =>
  seed(`rsvps/${token}`, rsvp({ submittedAt: Timestamp.fromMillis(1000), updatedAt: Timestamp.fromMillis(1000) }))

beforeAll(async () => {
  setLogLevel('silent')
  env = await initializeTestEnvironment({
    projectId: 'demo-itsdonnaberain',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8085 },
  })
})
afterAll(() => env.cleanup())
beforeEach(async () => {
  await env.clearFirestore()
  await seed('administrators/boss', {})
  await seed(`invitations/${TOKEN}`, invitation())
  await seed(`invitations/${OTHER}`, invitation({ seats: 1 }))
  await seed(`invitations/${OFF}`, invitation({ active: false }))
  await seed(`guests/${TOKEN}`, { category: 'Other guests', email: 'x@example.com', phone: '', notes: '' })
  await seed('public/content', settings())
})

describe('private data cannot be read or enumerated', () => {
  it('lets a link holder get only their own active invitation', async () => {
    await assertSucceeds(getDoc(doc(guest(), `invitations/${TOKEN}`)))
    await assertFails(getDoc(doc(guest(), `invitations/${OFF}`)))
    await assertFails(getDoc(doc(guest(), 'invitations/DDDDDDDDDDDDDDDDDDDDDD')))
  })
  it('blocks listing and querying every private collection', async () => {
    for (const db of [guest(), stranger()]) {
      for (const name of ['invitations', 'guests', 'rsvps', 'guestbook', 'administrators', 'admin', 'public']) {
        await assertFails(getDocs(collection(db, name)))
      }
      await assertFails(getDocs(query(collection(db, 'invitations'), where('active', '==', true))))
    }
  })
  it('blocks guest contact details, drafts and admin records', async () => {
    await assertFails(getDoc(doc(guest(), `guests/${TOKEN}`)))
    await assertFails(getDoc(doc(stranger(), `guests/${TOKEN}`)))
    await assertFails(getDoc(doc(stranger(), 'admin/content')))
    await assertFails(getDoc(doc(stranger(), 'administrators/boss')))
    await assertFails(getDoc(doc(guest(), 'anything/else')))
  })
})

describe('privilege escalation', () => {
  it('stops anyone creating administrators, including admins from the client', async () => {
    await assertFails(setDoc(doc(stranger(), 'administrators/stranger'), {}))
    await assertFails(setDoc(doc(admin(), 'administrators/friend'), {}))
  })
  it('stops non-admins writing content, invitations, guests or wishes', async () => {
    for (const db of [guest(), stranger()]) {
      await assertFails(setDoc(doc(db, 'public/content'), settings()))
      await assertFails(setDoc(doc(db, 'public/gifts'), { enabled: true }))
      await assertFails(setDoc(doc(db, 'invitations/EEEEEEEEEEEEEEEEEEEEEE'), invitation()))
      await assertFails(updateDoc(doc(db, `invitations/${TOKEN}`), { seats: 10 }))
      await assertFails(deleteDoc(doc(db, `invitations/${TOKEN}`)))
      await assertFails(setDoc(doc(db, `guests/${TOKEN}`), {}))
      await assertFails(setDoc(doc(db, 'wishes/x'), { name: 'x', message: 'y', createdAt: serverTimestamp() }))
    }
  })
})

describe('RSVP', () => {
  const write = (data = {}, token = TOKEN) => setDoc(doc(guest(), `rsvps/${token}`), rsvp(data))

  it('accepts a valid response and a decline', async () => {
    await assertSucceeds(write())
    await assertSucceeds(getDoc(doc(guest(), `rsvps/${TOKEN}`)))
    await assertSucceeds(write({ attending: false, count: 0, attendeeNames: [] }, OTHER))
  })
  it('enforces the seat allocation', async () => {
    await assertFails(write({ count: 3 }))
    await assertFails(write({ count: 2 }, OTHER))
    await assertFails(write({ count: 0, attendeeNames: [] }))
    await assertFails(write({ attending: false, count: 2 }))
    await assertFails(write({ count: 1.5, attendeeNames: [] }))
    await assertFails(write({ count: 1, attendeeNames: ['A', 'B'] }))
  })
  it('rejects bad shapes', async () => {
    await assertFails(write({ vip: true }))
    await assertFails(write({ attendeeNames: [5] }))
    await assertFails(write({ attendeeNames: ['x'.repeat(81)] }))
    await assertFails(write({ message: 'x'.repeat(501) }))
    await assertFails(write({ dietary: 'x'.repeat(501) }))
    await assertFails(write({ contact: 'x'.repeat(101) }))
    await assertFails(write({ attending: 'yes' }))
    await assertFails(setDoc(doc(guest(), `rsvps/${TOKEN}`), { attending: true }))
  })
  it('requires server timestamps', async () => {
    await assertFails(write({ submittedAt: Timestamp.fromMillis(0) }))
    await assertFails(write({ updatedAt: Timestamp.fromMillis(0) }))
  })
  it('needs a real, active invitation', async () => {
    await assertFails(write({}, OFF))
    await assertFails(write({}, 'DDDDDDDDDDDDDDDDDDDDDD'))
    await assertFails(write({}, 'short'))
    await assertFails(getDoc(doc(guest(), `rsvps/${OFF}`)))
  })
  it('keeps one record per invitation and preserves the first submission time', async () => {
    await seedRsvp()
    await assertFails(write())
    await assertSucceeds(updateDoc(doc(guest(), `rsvps/${TOKEN}`), { count: 1, attendeeNames: ['A'], updatedAt: serverTimestamp() }))
    await assertFails(deleteDoc(doc(guest(), `rsvps/${TOKEN}`)))
  })
  it('enforces the deadline on server time', async () => {
    await seed('public/content', settings({ rsvpDeadline: Timestamp.fromMillis(Date.now() - 60000) }))
    await assertFails(write())
    await seed('public/content', settings({ rsvpDeadline: Timestamp.fromMillis(Date.now() + 600000) }))
    await assertSucceeds(write())
  })
  it('honours the closed and no-editing switches', async () => {
    await seed('public/content', settings({ rsvpEnabled: false }))
    await assertFails(write())
    await seed('public/content', settings({ allowRsvpEdits: false }))
    await assertSucceeds(write())
    await assertFails(updateDoc(doc(guest(), `rsvps/${TOKEN}`), { message: 'changed', updatedAt: serverTimestamp() }))
  })
  it('works before any settings have been published', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => { await deleteDoc(doc(ctx.firestore(), 'public/content')) })
    await assertSucceeds(write())
  })
  it('lets admins list and correct responses, even after the deadline', async () => {
    await seedRsvp()
    await seed('public/content', settings({ rsvpDeadline: Timestamp.fromMillis(0) }))
    await assertSucceeds(getDocs(collection(admin(), 'rsvps')))
    await assertSucceeds(updateDoc(doc(admin(), `rsvps/${TOKEN}`), { count: 1, attendeeNames: [], updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(doc(admin(), `rsvps/${TOKEN}`), { count: 9, updatedAt: serverTimestamp() }))
    await assertSucceeds(deleteDoc(doc(admin(), `rsvps/${TOKEN}`)))
  })
})

describe('guestbook', () => {
  const post = (data = {}, token = TOKEN) => setDoc(doc(guest(), `guestbook/${token}`), wish(data))

  it('accepts one wish per invitation that the guest cannot change', async () => {
    await assertSucceeds(post())
    await assertFails(post({ message: 'again' }))
  })
  it('stops guests approving themselves or publishing directly', async () => {
    await assertFails(post({ status: 'approved' }))
    await assertSucceeds(post())
    await assertFails(updateDoc(doc(guest(), `guestbook/${TOKEN}`), { status: 'approved' }))
    await assertFails(setDoc(doc(guest(), 'wishes/mine'), wish()))
  })
  it('rejects empty, oversized or unlinked wishes', async () => {
    await assertFails(post({ message: '' }))
    await assertFails(post({ message: 'x'.repeat(501) }))
    await assertFails(post({ name: 'x'.repeat(81) }))
    await assertFails(post({}, OFF))
    await assertFails(post({}, 'DDDDDDDDDDDDDDDDDDDDDD'))
  })
  it('can be switched off, which also hides published wishes', async () => {
    await seed('wishes/w1', { name: 'A', message: 'm', createdAt: Timestamp.now() })
    await assertSucceeds(getDocs(collection(guest(), 'wishes')))
    await seed('public/content', settings({ guestbookEnabled: false }))
    await assertFails(post())
    await assertFails(getDocs(collection(guest(), 'wishes')))
  })
  it('lets admins moderate', async () => {
    await assertSucceeds(post())
    const db = admin()
    const batch = writeBatch(db)
    batch.set(doc(db, 'wishes/w1'), { name: 'A', message: 'Congratulations!', createdAt: serverTimestamp() })
    batch.update(doc(db, `guestbook/${TOKEN}`), { status: 'approved', wishId: 'w1' })
    await assertSucceeds(batch.commit())
    await assertSucceeds(deleteDoc(doc(db, 'wishes/w1')))
  })
})

describe('admin and public content', () => {
  it('serves published content to everyone', async () => {
    await assertSucceeds(getDoc(doc(guest(), 'public/content')))
  })
  it('serves gift details only when enabled', async () => {
    await seed('public/gifts', { enabled: false, accounts: [] })
    await assertFails(getDoc(doc(guest(), 'public/gifts')))
    await seed('public/gifts', { enabled: true, accounts: [] })
    await assertSucceeds(getDoc(doc(guest(), 'public/gifts')))
  })
  it('lets admins manage guests in one batch', async () => {
    const db = admin()
    const batch = writeBatch(db)
    for (let i = 0; i < 50; i++) {
      const token = `Z${String(i).padStart(21, '0')}`
      batch.set(doc(db, `invitations/${token}`), invitation())
      batch.set(doc(db, `guests/${token}`), { category: 'Colleagues', email: '', phone: '', notes: '' })
    }
    await assertSucceeds(batch.commit())
    await assertSucceeds(getDocs(collection(db, 'invitations')))
    await assertSucceeds(setDoc(doc(db, 'admin/content'), { draft: {} }))
    await assertSucceeds(setDoc(doc(db, 'public/content'), settings()))
    await assertSucceeds(getDoc(doc(db, 'administrators/boss')))
  })
  it('lets admins read every collection that goes into a backup', async () => {
    for (const name of ['invitations', 'guests', 'rsvps', 'guestbook', 'wishes', 'public', 'admin']) {
      await assertSucceeds(getDocs(collection(admin(), name)))
    }
  })
  it('validates what admins store so rules stay enforceable', async () => {
    await assertFails(setDoc(doc(admin(), 'invitations/FFFFFFFFFFFFFFFFFFFFFF'), invitation({ seats: 11 })))
    await assertFails(setDoc(doc(admin(), 'invitations/guessable'), invitation()))
    await assertFails(setDoc(doc(admin(), 'public/content'), settings({ rsvpDeadline: '2027-01-01' })))
  })
})
