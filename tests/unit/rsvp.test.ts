import { describe, expect, it } from 'vitest'
import { normaliseRsvp, rsvpClosedReason, validateRsvp } from '../../src/utils/rsvp'
import { computeStats } from '../../src/utils/stats'
import type { GuestRecord, RsvpInput } from '../../src/types/records'

const base: RsvpInput = { attending: true, count: 2, attendeeNames: ['Ana', 'Ben'], dietary: '', contact: '', message: '' }

describe('validateRsvp', () => {
  it('accepts a response within the allocation', () => {
    expect(validateRsvp(base, 2)).toEqual({})
  })
  it('rejects more guests than allocated, zero, and fractions', () => {
    for (const count of [3, 0, 1.5, NaN]) expect(validateRsvp({ ...base, count, attendeeNames: [] }, 2).count).toBeTruthy()
  })
  it('limits free text', () => {
    expect(validateRsvp({ ...base, message: 'x'.repeat(501) }, 2).message).toBeTruthy()
    expect(validateRsvp({ ...base, attendeeNames: ['x'.repeat(81)] }, 2).attendeeNames).toBeTruthy()
  })
})

describe('normaliseRsvp', () => {
  it('clears attendance details when declining', () => {
    expect(normaliseRsvp({ ...base, attending: false, dietary: 'none' })).toMatchObject({
      attending: false, count: 0, attendeeNames: [], dietary: '',
    })
  })
  it('trims text, drops blank names and never lists more names than the count', () => {
    expect(normaliseRsvp({ ...base, count: 1, attendeeNames: [' ', ' Ana ', 'Ben'], contact: ' 09 ' })).toMatchObject({
      attendeeNames: ['Ana'], contact: '09',
    })
  })
})

describe('rsvpClosedReason', () => {
  const open = { rsvpEnabled: true, rsvpDeadline: '', allowRsvpEdits: true, guestbookEnabled: false }
  const now = Date.parse('2027-06-01T00:00:00+08:00')

  it('is open by default', () => expect(rsvpClosedReason(open, false, now)).toBe(''))
  it('closes when disabled', () => expect(rsvpClosedReason({ ...open, rsvpEnabled: false }, false, now)).toBe('disabled'))
  it('closes after the deadline', () => {
    expect(rsvpClosedReason({ ...open, rsvpDeadline: '2027-05-31T23:59:59+08:00' }, false, now)).toBe('deadline')
  })
  it('locks existing responses when editing is off', () => {
    expect(rsvpClosedReason({ ...open, allowRsvpEdits: false }, true, now)).toBe('locked')
    expect(rsvpClosedReason({ ...open, allowRsvpEdits: false }, false, now)).toBe('')
  })
})

describe('computeStats', () => {
  const guest = (over: Partial<GuestRecord>): GuestRecord => ({
    token: 't', displayName: 'n', seats: 2, type: 'couple', message: '', active: true,
    category: 'Other guests', email: '', phone: '', notes: '', rsvp: null, ...over,
  })
  const answered = (attending: boolean, count: number) => ({ ...base, attending, count, submittedAt: null, updatedAt: null })

  it('separates invitations from people and ignores inactive invitations', () => {
    const stats = computeStats([
      guest({ seats: 4, rsvp: answered(true, 3) }),
      guest({ seats: 2, rsvp: answered(false, 0) }),
      guest({ seats: 1 }),
      guest({ seats: 5, active: false, rsvp: answered(true, 5) }),
    ])
    expect(stats).toEqual({
      invitations: 3, seats: 7, acceptedInvitations: 1, declinedInvitations: 1, pendingInvitations: 1,
      attending: 3, declinedSeats: 3, pendingSeats: 1, responseRate: 67,
    })
  })
  it('handles an empty list', () => expect(computeStats([]).responseRate).toBe(0))
})
