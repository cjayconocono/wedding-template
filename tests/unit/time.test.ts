import { describe, expect, it } from 'vitest'
import { formatTime, getTimeLeft } from '../../src/utils/time'

const target = '2027-07-17T16:00:00+08:00'

describe('getTimeLeft', () => {
  it('counts to 4 PM Manila time regardless of the offset "now" is written in', () => {
    const expected = { days: 1, hours: 2, minutes: 3, seconds: 4, done: false }
    // 1d 2h 3m 4s before 08:00:00Z on July 17
    expect(getTimeLeft(target, Date.parse('2027-07-16T05:56:56Z'))).toEqual(expected)
    expect(getTimeLeft(target, Date.parse('2027-07-15T22:56:56-07:00'))).toEqual(expected)
  })
  it('never goes negative and reports done from the target onwards', () => {
    const zero = { days: 0, hours: 0, minutes: 0, seconds: 0, done: true }
    expect(getTimeLeft(target, Date.parse(target))).toEqual(zero)
    expect(getTimeLeft(target, Date.parse('2028-01-01T00:00:00Z'))).toEqual(zero)
  })
})

describe('formatTime', () => {
  it('formats 24-hour times for guests', () => {
    expect(formatTime('15:30')).toBe('3:30 PM')
    expect(formatTime('00:05')).toBe('12:05 AM')
    expect(formatTime('12:00')).toBe('12:00 PM')
  })
  it('returns unrecognised input unchanged', () => {
    expect(formatTime('after dinner')).toBe('after dinner')
  })
})
