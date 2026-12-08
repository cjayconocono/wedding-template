import { describe, expect, it } from 'vitest'
import type { GuestRecord } from '../../src/types/records'
import { parseCsv } from '../../src/utils/csv'
import { parseGuestImport } from '../../src/utils/guestImport'
import { attendanceCsv, cateringCsv, guestListCsv } from '../../src/utils/reports'

const guest = (over: Partial<GuestRecord>): GuestRecord => ({
  token: 'AAAAAAAAAAAAAAAAAAAAAA', displayName: 'Test One', seats: 3, type: 'family', message: 'hello', active: true,
  category: 'Colleagues', email: 'a@example.com', phone: '+63 900', notes: '', rsvp: null, ...over,
})
const yes = { attending: true, count: 2, attendeeNames: ['Ana', 'Ben'], dietary: 'No pork', contact: '', message: '', submittedAt: null, updatedAt: null }

describe('reports', () => {
  const list = [
    guest({ rsvp: yes }),
    guest({ displayName: 'Test Two', rsvp: { ...yes, attending: false, count: 0, attendeeNames: [], dietary: '' } }),
    guest({ displayName: 'Test Three' }),
    guest({ displayName: 'Gone', active: false, rsvp: yes }),
  ]

  it('exports a guest list that can be imported again, with each link', () => {
    const csv = guestListCsv(list.slice(0, 1), 'https://example.test')
    expect(csv).toContain('https://example.test/?invite=AAAAAAAAAAAAAAAAAAAAAA')
    expect(parseGuestImport(csv, []).rows[0]).toMatchObject({ displayName: 'Test One', seats: 3, phone: '+63 900', message: 'hello' })
  })
  it('lists every active invitation with its status', () => {
    const rows = parseCsv(attendanceCsv(list))
    expect(rows.slice(1).map((r) => [r[0], r[3]])).toEqual([['Test One', 'Attending'], ['Test Two', 'Declined'], ['Test Three', 'Pending']])
  })
  it('totals the catering headcount from active acceptances only', () => {
    const rows = parseCsv(cateringCsv(list))
    expect(rows.slice(1)).toEqual([['Test One', 'Colleagues', '2', 'Ana; Ben', 'No pork'], ['TOTAL', '', '2', '', '']])
  })
})
