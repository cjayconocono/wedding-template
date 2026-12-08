import type { GuestRecord } from '../types/records'
import { toCsv } from './csv'

export const inviteLink = (origin: string, token: string) => `${origin}/?invite=${token}`

export const rsvpStatus = (guest: GuestRecord) =>
  !guest.active ? 'Inactive' : !guest.rsvp ? 'Pending' : guest.rsvp.attending ? 'Attending' : 'Declined'

/** The first eight columns match the import format. */
export function guestListCsv(guests: GuestRecord[], origin: string): string {
  return toCsv([
    ['name', 'seats', 'type', 'category', 'email', 'phone', 'notes', 'message', 'status', 'link'],
    ...guests.map((g) => [g.displayName, g.seats, g.type, g.category, g.email, g.phone, g.notes, g.message, rsvpStatus(g), inviteLink(origin, g.token)]),
  ])
}

export function attendanceCsv(guests: GuestRecord[]): string {
  return toCsv([
    ['name', 'category', 'seats', 'status', 'attending', 'names', 'dietary', 'contact', 'message', 'updated'],
    ...guests.filter((g) => g.active).map((g) => [
      g.displayName, g.category, g.seats, rsvpStatus(g), g.rsvp?.count ?? '', g.rsvp?.attendeeNames.join('; ') ?? '',
      g.rsvp?.dietary ?? '', g.rsvp?.contact ?? '', g.rsvp?.message ?? '', g.rsvp?.updatedAt?.toISOString() ?? '',
    ]),
  ])
}

export function cateringCsv(guests: GuestRecord[]): string {
  const coming = guests.filter((g) => g.active && g.rsvp?.attending)
  return toCsv([
    ['name', 'category', 'headcount', 'names', 'dietary'],
    ...coming.map((g) => [g.displayName, g.category, g.rsvp!.count, g.rsvp!.attendeeNames.join('; '), g.rsvp!.dietary]),
    ['TOTAL', '', coming.reduce((sum, g) => sum + g.rsvp!.count, 0), '', ''],
  ])
}
