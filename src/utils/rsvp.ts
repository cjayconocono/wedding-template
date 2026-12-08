import type { RsvpInput } from '../types/records'
import type { RsvpSettings } from '../types/wedding'

export const LIMITS = { name: 80, dietary: 500, contact: 100, message: 500 } as const

export type RsvpErrors = Partial<Record<keyof RsvpInput, string>>

export function validateRsvp(input: RsvpInput, seats: number): RsvpErrors {
  const errors: RsvpErrors = {}
  if (input.attending && (!Number.isInteger(input.count) || input.count < 1 || input.count > seats)) {
    errors.count = `Choose from 1 to ${seats} ${seats === 1 ? 'guest' : 'guests'}.`
  }
  if (input.attendeeNames.some((n) => n.trim().length > LIMITS.name)) errors.attendeeNames = `Keep each name under ${LIMITS.name} characters.`
  for (const field of ['dietary', 'contact', 'message'] as const) {
    if (input[field].trim().length > LIMITS[field]) errors[field] = `Keep this under ${LIMITS[field]} characters.`
  }
  return errors
}

export function normaliseRsvp(input: RsvpInput): RsvpInput {
  const count = input.attending ? input.count : 0
  return {
    attending: input.attending,
    count,
    attendeeNames: input.attendeeNames.map((n) => n.trim()).filter(Boolean).slice(0, count),
    dietary: input.attending ? input.dietary.trim() : '',
    contact: input.contact.trim(),
    message: input.message.trim(),
  }
}

export type ClosedReason = '' | 'disabled' | 'deadline' | 'locked'

/** Mirrors firestore.rules so guests see why before they try to submit. */
export function rsvpClosedReason(settings: RsvpSettings, hasResponse: boolean, now: number): ClosedReason {
  if (!settings.rsvpEnabled) return 'disabled'
  if (settings.rsvpDeadline && now >= Date.parse(settings.rsvpDeadline)) return 'deadline'
  if (hasResponse && !settings.allowRsvpEdits) return 'locked'
  return ''
}
