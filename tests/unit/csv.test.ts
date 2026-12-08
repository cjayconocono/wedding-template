import { describe, expect, it } from 'vitest'
import { parseCsv, toCsv } from '../../src/utils/csv'
import { parseGuestImport } from '../../src/utils/guestImport'

describe('toCsv', () => {
  it('quotes separators, quotes and newlines', () => {
    expect(toCsv([['a,b', 'say "hi"', 'x\ny']])).toBe('"a,b","say ""hi""","x\ny"')
  })
  it('neutralises spreadsheet formulas', () => {
    expect(toCsv([['=HYPERLINK("x")', '+63 917', '-1', '@cmd']])).toBe(
      '"\'=HYPERLINK(""x"")",\'+63 917,\'-1,\'@cmd',
    )
  })
})

describe('parseCsv', () => {
  it('reads quoted fields, CRLF and a byte-order mark', () => {
    expect(parseCsv('﻿name,note\r\n"Cruz, Ana","line1\nline2"\r\n\r\n')).toEqual([
      ['name', 'note'],
      ['Cruz, Ana', 'line1\nline2'],
    ])
  })
})

describe('parseCsv with nicknames', () => {
  it('keeps quotation marks that appear inside an unquoted field', () => {
    expect(parseCsv('Juan "JJ" Cruz,2')).toEqual([['Juan "JJ" Cruz', '2']])
  })
})

describe('parseGuestImport', () => {
  const header = 'name,seats,type,category,email,phone,notes,message\n'

  it('accepts a valid row and restores an escaped phone number', () => {
    const result = parseGuestImport(header + "Sample Household,4,family,Bride's family,,'+63 900,,", [])
    expect(result.errors).toEqual([])
    expect(result.rows[0]).toMatchObject({
      displayName: 'Sample Household', seats: 4, type: 'family', category: "Bride's family", phone: '+63 900', active: true,
    })
  })
  it('fills defaults for optional columns', () => {
    expect(parseGuestImport('name\nSolo Guest', []).rows[0]).toMatchObject({
      seats: 1, type: 'individual', category: 'Other guests',
    })
  })
  it('reports bad rows with their line number and skips them', () => {
    const result = parseGuestImport(header + ',2,,,,,,\nA,11,,,,,,\nB,1.5,,,,,,\nC,1,clan,,,,,\nD,1,,Enemies,,,,', [])
    expect(result.rows).toEqual([])
    expect(result.errors.map((e) => e.line)).toEqual([2, 3, 4, 5, 6])
  })
  it('detects duplicates against existing guests and within the file, ignoring case and spacing', () => {
    const result = parseGuestImport('name\n  ANA   cruz \nBen\nben', ['Ana Cruz'])
    expect(result.rows.map((r) => r.displayName)).toEqual(['Ben'])
    expect(result.duplicates).toEqual(['ANA cruz', 'ben'])
  })
  it('refuses a file without a name column', () => {
    expect(parseGuestImport('full,seats\nx,1', []).errors[0]?.message).toContain('name')
  })
})
