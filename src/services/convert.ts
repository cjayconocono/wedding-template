import { Timestamp, type DocumentData } from 'firebase/firestore/lite'
import type { Invitation, Rsvp } from '../types/records'

export const toDate = (value: unknown): Date | null => (value instanceof Timestamp ? value.toDate() : null)

export const toInvitation = (d: DocumentData): Invitation => ({
  displayName: String(d.displayName ?? ''),
  seats: Number(d.seats ?? 1),
  type: d.type ?? 'individual',
  message: String(d.message ?? ''),
  active: d.active === true,
})

export const toRsvp = (d: DocumentData): Rsvp => ({
  attending: d.attending === true,
  count: Number(d.count ?? 0),
  attendeeNames: Array.isArray(d.attendeeNames) ? d.attendeeNames.map(String) : [],
  dietary: String(d.dietary ?? ''),
  contact: String(d.contact ?? ''),
  message: String(d.message ?? ''),
  submittedAt: toDate(d.submittedAt),
  updatedAt: toDate(d.updatedAt),
})
