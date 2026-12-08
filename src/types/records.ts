export const GUEST_CATEGORIES = [
  "Bride's family", "Groom's family", "Bride's friends", "Groom's friends",
  'Colleagues', 'Principal sponsors', 'Wedding entourage', 'Other guests',
] as const
export type GuestCategory = (typeof GUEST_CATEGORIES)[number]

export const INVITATION_TYPES = ['individual', 'couple', 'family', 'group'] as const
export type InvitationType = (typeof INVITATION_TYPES)[number]

export const MAX_SEATS = 10

/** invitations/{token}: readable by anyone holding the link. No contact data. */
export interface Invitation {
  displayName: string
  seats: number
  type: InvitationType
  message: string
  active: boolean
}

/** guests/{token}: admin only. */
export interface GuestDetails {
  category: GuestCategory
  email: string
  phone: string
  notes: string
}

export interface RsvpInput {
  attending: boolean
  count: number
  attendeeNames: string[]
  dietary: string
  contact: string
  message: string
}

/** rsvps/{token} */
export interface Rsvp extends RsvpInput {
  submittedAt: Date | null
  updatedAt: Date | null
}

export type WishStatus = 'pending' | 'approved' | 'rejected' | 'hidden'

export interface GuestRecord extends Invitation, GuestDetails {
  token: string
  rsvp: Rsvp | null
}
