import { describe, expect, it } from 'vitest'
import { buildIcs, googleCalendarUrl, outlookCalendarUrl, type CalendarEvent } from '../../src/utils/calendar'

const event: CalendarEvent = {
  uid: 'wedding@itsdonnaberain',
  title: 'Donna & Rain, Wedding',
  start: '2027-07-17T16:00:00+08:00',
  end: '2027-07-17T22:00:00+08:00',
  location: 'Nuestra Señora de Gracia Parish; Makati City',
  description: 'Ceremony at 4:00 PM.\nReception: Light of Love Events Place, 1163 Santol St., Quezon City.',
}

describe('buildIcs', () => {
  const ics = buildIcs(event)
  const unfolded = ics.replace(/\r\n /g, '')

  it('writes start and end in UTC', () => {
    expect(unfolded).toContain('DTSTART:20270717T080000Z')
    expect(unfolded).toContain('DTEND:20270717T140000Z')
  })
  it('escapes commas, semicolons and newlines', () => {
    expect(unfolded).toContain('SUMMARY:Donna & Rain\\, Wedding')
    expect(unfolded).toContain('LOCATION:Nuestra Señora de Gracia Parish\; Makati City')
    expect(unfolded).toContain('4:00 PM.\\nReception')
  })
  it('uses CRLF and folds every line to 75 bytes or fewer', () => {
    expect(ics.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true)
    expect(ics.replace(/\r\n/g, '')).not.toContain('\n')
  })
})

describe('calendar links', () => {
  it('builds a Google link with UTC dates and Manila timezone', () => {
    const url = new URL(googleCalendarUrl(event))
    expect(url.searchParams.get('dates')).toBe('20270717T080000Z/20270717T140000Z')
    expect(url.searchParams.get('ctz')).toBe('Asia/Manila')
  })
  it('builds an Outlook link with the offset preserved', () => {
    const url = new URL(outlookCalendarUrl(event))
    expect(url.searchParams.get('startdt')).toBe('2027-07-17T16:00:00+08:00')
    expect(url.searchParams.get('subject')).toBe(event.title)
  })
})
