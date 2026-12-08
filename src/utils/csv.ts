// A leading = + - @ (or tab/CR) makes spreadsheets run a cell as a formula.
const FORMULA = /^[=+\-@\t\r]/

function cell(value: unknown): string {
  let text = value === null || value === undefined ? '' : String(value)
  if (FORMULA.test(text)) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function toCsv(rows: unknown[][]): string {
  return rows.map((row) => row.map(cell).join(',')).join('\r\n')
}

export function parseCsv(input: string): string[][] {
  const text = input.replace(/^﻿/, '')
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false

  const endRow = () => {
    row.push(field)
    if (row.some((f) => f.trim() !== '')) rows.push(row)
    row = []
    field = ''
  }

  for (let i = 0; i < text.length; i++) {
    const char = text[i]!
    if (quoted) {
      if (char !== '"') field += char
      else if (text[i + 1] === '"') { field += '"'; i++ }
      else quoted = false
    } else if (char === '"' && field === '') quoted = true
    else if (char === ',') { row.push(field); field = '' }
    else if (char === '\n') endRow()
    else if (char === '\r') { if (text[i + 1] !== '\n') endRow() }
    else field += char
  }
  endRow()
  return rows
}

/** Reverses the escaping done by toCsv so exports can be re-imported. */
export const unescapeCell = (value: string) => (value.startsWith("'") && FORMULA.test(value.slice(1)) ? value.slice(1) : value)
