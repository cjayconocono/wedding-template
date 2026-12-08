/** Everything a guest's browser may read or write. Loaded on demand. */
import {
  collection, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, updateDoc,
} from 'firebase/firestore/lite'
import type { Invitation, Rsvp, RsvpInput } from '../types/records'
import type { GiftInfo, RsvpSettings } from '../types/wedding'
import { toDate, toInvitation, toRsvp } from './convert'
import { db } from './firebase'

export interface PublishedSite {
  content: unknown
  settings: Partial<RsvpSettings>
  gifts: GiftInfo | null
}

const isDenied = (error: unknown) => (error as { code?: string }).code === 'permission-denied'

export async function fetchPublished(): Promise<PublishedSite> {
  const firestore = await db()
  const snapshot = await getDoc(doc(firestore, 'public', 'content'))
  if (!snapshot.exists()) return { content: {}, settings: {}, gifts: null }

  const data = snapshot.data()
  const gifts = data.giftsEnabled ? (await getDoc(doc(firestore, 'public', 'gifts'))).data() : undefined
  return {
    content: data.content,
    settings: {
      rsvpEnabled: data.rsvpEnabled,
      allowRsvpEdits: data.allowRsvpEdits,
      guestbookEnabled: data.guestbookEnabled,
      rsvpDeadline: toDate(data.rsvpDeadline)?.toISOString() ?? '',
    },
    gifts: (gifts as GiftInfo | undefined) ?? null,
  }
}

/** null means the link is unknown or has been deactivated. */
export async function fetchInvitation(token: string): Promise<{ invitation: Invitation; rsvp: Rsvp | null } | null> {
  const firestore = await db()
  try {
    const invitation = await getDoc(doc(firestore, 'invitations', token))
    if (!invitation.exists()) return null
    const rsvp = await getDoc(doc(firestore, 'rsvps', token))
    return { invitation: toInvitation(invitation.data()), rsvp: rsvp.exists() ? toRsvp(rsvp.data()) : null }
  } catch (error) {
    if (isDenied(error)) return null
    throw error
  }
}

/** One document per invitation, so repeat submissions update rather than duplicate. */
export async function submitRsvp(token: string, input: RsvpInput, hasResponse: boolean): Promise<Rsvp> {
  const ref = doc(await db(), 'rsvps', token)
  const update = () => updateDoc(ref, { ...input, updatedAt: serverTimestamp() })

  if (hasResponse) await update()
  else {
    try {
      await setDoc(ref, { ...input, submittedAt: serverTimestamp(), updatedAt: serverTimestamp() })
    } catch (error) {
      // Another tab or device may have replied first.
      if (!isDenied(error) || !(await getDoc(ref)).exists()) throw error
      await update()
    }
  }
  return toRsvp((await getDoc(ref)).data()!)
}

export interface Wish { id: string; name: string; message: string; createdAt: Date | null }

export async function fetchWishes(): Promise<Wish[]> {
  const snapshot = await getDocs(query(collection(await db(), 'wishes'), orderBy('createdAt', 'desc'), limit(60)))
  return snapshot.docs.map((d) => ({
    id: d.id,
    name: String(d.data().name),
    message: String(d.data().message),
    createdAt: toDate(d.data().createdAt),
  }))
}

export async function hasSentWish(token: string): Promise<boolean> {
  return (await getDoc(doc(await db(), 'guestbook', token))).exists()
}

export async function sendWish(token: string, name: string, message: string): Promise<void> {
  await setDoc(doc(await db(), 'guestbook', token), { name, message, createdAt: serverTimestamp() })
}
