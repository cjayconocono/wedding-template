/** Admin operations. Authorisation is enforced by firestore.rules, not here. */
import {
  browserLocalPersistence, connectAuthEmulator, indexedDBLocalPersistence, initializeAuth, onAuthStateChanged,
  signInWithEmailAndPassword, signOut, type Auth,
} from 'firebase/auth'
import {
  collection, deleteDoc, deleteField, doc, getDoc, getDocs, serverTimestamp, setDoc, Timestamp, updateDoc, writeBatch,
} from 'firebase/firestore/lite'
import { defaultGifts, defaultRsvpSettings, weddingConfig } from '../config/wedding'
import type { GuestDetails, GuestRecord, Invitation, Rsvp, RsvpInput, WishStatus } from '../types/records'
import type { GiftInfo, RsvpSettings, WeddingContent } from '../types/wedding'
import { changedFields, mergeContent, toPublicContent } from '../utils/content'
import type { GuestDraft } from '../utils/guestImport'
import { generateToken } from '../utils/token'
import { toDate, toInvitation, toRsvp } from './convert'
import { useEmulators } from './env'
import { db, firebaseApp } from './firebase'

let authInstance: Auth | undefined
function auth(): Auth {
  if (!authInstance) {
    // No popup/redirect resolver: email sign-in needs none, and it keeps third-party scripts out.
    authInstance = initializeAuth(firebaseApp(), { persistence: [indexedDBLocalPersistence, browserLocalPersistence] })
    if (useEmulators) connectAuthEmulator(authInstance, 'http://127.0.0.1:9099', { disableWarnings: true })
  }
  return authInstance
}

export type Session =
  | { state: 'signed-out' }
  | { state: 'unauthorised'; email: string }
  | { state: 'admin'; email: string }

export function watchSession(callback: (session: Session) => void): () => void {
  return onAuthStateChanged(auth(), async (user) => {
    if (!user) return callback({ state: 'signed-out' })
    const email = user.email ?? ''
    try {
      const record = await getDoc(doc(await db(), 'administrators', user.uid))
      callback({ state: record.exists() ? 'admin' : 'unauthorised', email })
    } catch {
      callback({ state: 'unauthorised', email })
    }
  })
}

export const signIn = (email: string, password: string) => signInWithEmailAndPassword(auth(), email, password)
export const logout = () => signOut(auth())

// ---------- Guests ----------

const invitationFields = (g: Invitation) => ({
  displayName: g.displayName, seats: g.seats, type: g.type, message: g.message, active: g.active,
})
const detailFields = (g: GuestDetails) => ({ category: g.category, email: g.email, phone: g.phone, notes: g.notes })

export async function loadGuests(): Promise<GuestRecord[]> {
  const firestore = await db()
  const [invitations, guests, rsvps] = await Promise.all(
    ['invitations', 'guests', 'rsvps'].map((name) => getDocs(collection(firestore, name))),
  )
  const details = new Map(guests!.docs.map((d) => [d.id, d.data()]))
  const replies = new Map(rsvps!.docs.map((d) => [d.id, toRsvp(d.data())]))
  return invitations!.docs.map((d) => {
    const extra = details.get(d.id) ?? {}
    return {
      token: d.id,
      ...toInvitation(d.data()),
      category: extra.category ?? 'Other guests',
      email: String(extra.email ?? ''),
      phone: String(extra.phone ?? ''),
      notes: String(extra.notes ?? ''),
      rsvp: replies.get(d.id) ?? null,
    }
  })
}

export async function createGuests(drafts: GuestDraft[]): Promise<void> {
  const firestore = await db()
  for (let start = 0; start < drafts.length; start += 100) {
    const batch = writeBatch(firestore)
    for (const draft of drafts.slice(start, start + 100)) {
      const token = generateToken()
      const stamps = { createdAt: serverTimestamp(), updatedAt: serverTimestamp() }
      batch.set(doc(firestore, 'invitations', token), { ...invitationFields(draft), ...stamps })
      batch.set(doc(firestore, 'guests', token), { ...detailFields(draft), ...stamps })
    }
    await batch.commit()
  }
}

export async function updateGuest(token: string, draft: GuestDraft): Promise<void> {
  const firestore = await db()
  const batch = writeBatch(firestore)
  batch.update(doc(firestore, 'invitations', token), { ...invitationFields(draft), updatedAt: serverTimestamp() })
  batch.set(doc(firestore, 'guests', token), { ...detailFields(draft), updatedAt: serverTimestamp() }, { merge: true })
  await batch.commit()
}

export async function removeGuest(token: string): Promise<void> {
  const firestore = await db()
  const wish = (await getDoc(doc(firestore, 'guestbook', token))).data()
  const batch = writeBatch(firestore)
  for (const name of ['invitations', 'guests', 'rsvps', 'guestbook']) batch.delete(doc(firestore, name, token))
  if (wish?.wishId) batch.delete(doc(firestore, 'wishes', wish.wishId))
  await batch.commit()
}

export async function saveRsvp(token: string, input: RsvpInput, existing: Rsvp | null): Promise<void> {
  const ref = doc(await db(), 'rsvps', token)
  if (existing) await updateDoc(ref, { ...input, updatedAt: serverTimestamp() })
  else await setDoc(ref, { ...input, submittedAt: serverTimestamp(), updatedAt: serverTimestamp() })
}

/** Returns the invitation to "pending". */
export const clearRsvp = async (token: string) => deleteDoc(doc(await db(), 'rsvps', token))

// ---------- Guestbook ----------

export interface WishEntry {
  token: string
  name: string
  message: string
  createdAt: Date | null
  status: WishStatus
  wishId: string
}

export async function loadWishes(): Promise<WishEntry[]> {
  const snapshot = await getDocs(collection(await db(), 'guestbook'))
  return snapshot.docs
    .map((d) => ({
      token: d.id,
      name: String(d.data().name ?? ''),
      message: String(d.data().message ?? ''),
      createdAt: toDate(d.data().createdAt),
      status: (d.data().status ?? 'pending') as WishStatus,
      wishId: String(d.data().wishId ?? ''),
    }))
    .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0))
}

/** Approval copies the wish to a public document with an unrelated id. */
export async function moderateWish(entry: WishEntry, action: 'approved' | 'rejected' | 'hidden' | 'delete'): Promise<void> {
  const firestore = await db()
  const batch = writeBatch(firestore)
  const own = doc(firestore, 'guestbook', entry.token)

  if (action === 'approved') {
    const publicRef = entry.wishId ? doc(firestore, 'wishes', entry.wishId) : doc(collection(firestore, 'wishes'))
    batch.set(publicRef, {
      name: entry.name,
      message: entry.message,
      createdAt: entry.createdAt ? Timestamp.fromDate(entry.createdAt) : serverTimestamp(),
    })
    batch.update(own, { status: action, wishId: publicRef.id })
  } else {
    if (entry.wishId) batch.delete(doc(firestore, 'wishes', entry.wishId))
    if (action === 'delete') batch.delete(own)
    else batch.update(own, { status: action, wishId: deleteField() })
  }
  await batch.commit()
}

// ---------- Site content and settings ----------

export interface SiteModel {
  content: WeddingContent
  settings: RsvpSettings
  gifts: GiftInfo
}

export async function loadSite(): Promise<SiteModel> {
  const firestore = await db()
  const [draft, published] = await Promise.all([
    getDoc(doc(firestore, 'admin', 'content')),
    getDoc(doc(firestore, 'public', 'content')),
  ])
  const live = published.data()
  return {
    content: mergeContent(weddingConfig, draft.data()?.draft),
    gifts: mergeContent(defaultGifts, draft.data()?.gifts),
    settings: mergeContent(defaultRsvpSettings, live && { ...live, rsvpDeadline: toDate(live.rsvpDeadline)?.toISOString() ?? '' }),
  }
}

export async function publishSite({ content, settings, gifts }: SiteModel): Promise<void> {
  const firestore = await db()
  const batch = writeBatch(firestore)
  const plain = <T>(value: T): T => JSON.parse(JSON.stringify(value))

  batch.set(doc(firestore, 'admin', 'content'), {
    draft: plain(changedFields(weddingConfig, content)),
    gifts: plain(gifts),
    updatedAt: serverTimestamp(),
  })
  batch.set(doc(firestore, 'public', 'content'), {
    content: plain(changedFields(toPublicContent(weddingConfig), toPublicContent(content))),
    rsvpEnabled: settings.rsvpEnabled,
    allowRsvpEdits: settings.allowRsvpEdits,
    guestbookEnabled: settings.guestbookEnabled,
    rsvpDeadline: settings.rsvpDeadline ? Timestamp.fromDate(new Date(settings.rsvpDeadline)) : null,
    giftsEnabled: gifts.enabled,
    updatedAt: serverTimestamp(),
  })
  // Account details leave the private draft only once the section is switched on.
  batch.set(doc(firestore, 'public', 'gifts'), gifts.enabled ? plain(gifts) : { enabled: false })
  await batch.commit()
}

/** Changes only switches, on top of whatever is published right now. */
export async function publishSettings(changes: Partial<RsvpSettings>): Promise<void> {
  const site = await loadSite()
  Object.assign(site.settings, changes)
  await publishSite(site)
}

// ---------- Backup ----------

export async function exportBackup(): Promise<string> {
  const firestore = await db()
  const names = ['invitations', 'guests', 'rsvps', 'guestbook', 'wishes', 'public', 'admin']
  const snapshots = await Promise.all(names.map((name) => getDocs(collection(firestore, name))))
  const data = Object.fromEntries(
    snapshots.map((s, i) => [names[i], Object.fromEntries(s.docs.map((d) => [d.id, d.data()]))]),
  )
  return JSON.stringify({ exportedAt: new Date().toISOString(), data }, (_key, value) =>
    value && typeof value === 'object' && typeof value.seconds === 'number' && typeof value.nanoseconds === 'number'
      ? new Date(value.seconds * 1000).toISOString()
      : value, 2)
}
