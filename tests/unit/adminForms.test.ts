import { describe, expect, it } from 'vitest'
import { formatMembers, fromManilaInput, parseMembers, toManilaInput } from '../../src/utils/adminForms'

describe('entourage text boxes', () => {
  it('reads one member per line, with an optional role', () => {
    expect(parseMembers(' Ana Cruz \n\nBen Diaz | Uncle ', 'list')).toEqual([
      { name: 'Ana Cruz', partner: '', role: '' },
      { name: 'Ben Diaz', partner: '', role: 'Uncle' },
    ])
  })
  it('reads pairs as name | partner | role', () => {
    expect(parseMembers('Mr. A | Mrs. B | Ninong and Ninang', 'pairs')).toEqual([
      { name: 'Mr. A', partner: 'Mrs. B', role: 'Ninong and Ninang' },
    ])
  })
  it('round-trips', () => {
    for (const [text, layout] of [['A\nB | R', 'list'], ['A | B\nC |  | R', 'pairs']] as const) {
      expect(parseMembers(formatMembers(parseMembers(text, layout), layout), layout)).toEqual(parseMembers(text, layout))
    }
  })
})

describe('Manila date inputs', () => {
  it('treats the typed time as Philippine time whatever the admin device says', () => {
    expect(fromManilaInput('2027-06-30T23:59')).toBe('2027-06-30T23:59:00+08:00')
    expect(toManilaInput('2027-06-30T15:59:00.000Z')).toBe('2027-06-30T23:59')
  })
  it('keeps empty as empty', () => {
    expect(fromManilaInput('')).toBe('')
    expect(toManilaInput('')).toBe('')
    expect(toManilaInput('garbage')).toBe('')
  })
})
