import type { GuestRecord } from '../types/records'

export interface RsvpStats {
  invitations: number
  seats: number
  acceptedInvitations: number
  declinedInvitations: number
  pendingInvitations: number
  /** People confirmed as coming. */
  attending: number
  /** Seats given up: declined invitations plus unused seats on accepted ones. */
  declinedSeats: number
  pendingSeats: number
  responseRate: number
}

export function computeStats(guests: GuestRecord[]): RsvpStats {
  const stats: RsvpStats = {
    invitations: 0, seats: 0, acceptedInvitations: 0, declinedInvitations: 0, pendingInvitations: 0,
    attending: 0, declinedSeats: 0, pendingSeats: 0, responseRate: 0,
  }
  for (const guest of guests) {
    if (!guest.active) continue
    stats.invitations++
    stats.seats += guest.seats
    if (!guest.rsvp) {
      stats.pendingInvitations++
      stats.pendingSeats += guest.seats
    } else if (guest.rsvp.attending) {
      stats.acceptedInvitations++
      stats.attending += guest.rsvp.count
      stats.declinedSeats += Math.max(0, guest.seats - guest.rsvp.count)
    } else {
      stats.declinedInvitations++
      stats.declinedSeats += guest.seats
    }
  }
  if (stats.invitations) {
    stats.responseRate = Math.round(((stats.invitations - stats.pendingInvitations) / stats.invitations) * 100)
  }
  return stats
}
