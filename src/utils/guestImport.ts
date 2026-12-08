import {
  GUEST_CATEGORIES, INVITATION_TYPES, MAX_SEATS,
  type GuestCategory, type GuestDetails, type Invitation, type InvitationType,
} from '../types/records'
import { parseCsv, unescapeCell } from './csv'

export type GuestDraft = Invitation & GuestDetails
export interface ImportError { line: number; message: string }
export interface ImportResult { rows: GuestDraft[]; errors: ImportError[]; duplicates: string[] }

export const IMPORT_COLUMNS = ['name', 'seats', 'type', 'category', 'email', 'phone', 'notes', 'message'] as const
export const MAX_IMPORT_ROWS = 500

const collapse = (value: string) => value.trim().replace(/\s+/g, ' ')
export const nameKey = (value: string) => collapse(value).toLowerCase()

export function parseGuestImport(text: string, existingNames: string[]): ImportResult {
  const result: ImportResult = { rows: [], errors: [], duplicates: [] }
  const [header, ...body] = parseCsv(text)
  const columns = (header ?? []).map((h) => h.trim().toLowerCase())

  if (!columns.includes('name')) {
    result.errors.push({ line: 1, message: 'The first row must contain a "name" column.' })
    return result
  }
  if (body.length > MAX_IMPORT_ROWS) {
    result.errors.push({ line: 1, message: `Import at most ${MAX_IMPORT_ROWS} rows at a time.` })
    return result
  }

  const seen = new Set(existingNames.map(nameKey))

  body.forEach((cells, index) => {
    const line = index + 2
    const get = (name: string) => {
      const at = columns.indexOf(name)
      return at < 0 ? '' : unescapeCell((cells[at] ?? '').trim())
    }
    const fail = (message: string) => result.errors.push({ line, message })

    const displayName = collapse(get('name'))
    if (!displayName || displayName.length > 100) return fail('Name is required (100 characters at most).')

    const seats = get('seats') === '' ? 1 : Number(get('seats'))
    if (!Number.isInteger(seats) || seats < 1 || seats > MAX_SEATS) return fail(`Seats must be a whole number from 1 to ${MAX_SEATS}.`)

    const type = (get('type').toLowerCase() || 'individual') as InvitationType
    if (!INVITATION_TYPES.includes(type)) return fail(`Type must be one of: ${INVITATION_TYPES.join(', ')}.`)

    const category = (get('category') || 'Other guests') as GuestCategory
    if (!GUEST_CATEGORIES.includes(category)) return fail(`Unknown category "${category}".`)

    const [email, phone, notes, message] = [get('email'), get('phone'), get('notes'), get('message')]
    if (email.length > 120 || phone.length > 40 || notes.length > 500 || message.length > 500) return fail('A field is too long.')

    const key = nameKey(displayName)
    if (seen.has(key)) return result.duplicates.push(displayName)
    seen.add(key)

    result.rows.push({ displayName, seats, type, category, email, phone, notes, message, active: true })
  })

  return result
}
