import type { EntourageGroup, EntourageMember } from '../types/wedding'

export function parseMembers(text: string, layout: EntourageGroup['layout']): EntourageMember[] {
  return text
    .split('\n')
    .map((line) => line.split('|').map((part) => part.trim()))
    .filter(([name]) => name)
    .map(([name = '', second = '', third = '']) =>
      layout === 'pairs' ? { name, partner: second, role: third } : { name, partner: '', role: second })
}

export function formatMembers(members: readonly EntourageMember[], layout: EntourageGroup['layout']): string {
  return members
    .map((m) => (layout === 'pairs' ? [m.name, m.partner, m.role] : [m.name, m.role]))
    .map((parts) => {
      while (parts.length > 1 && !parts[parts.length - 1]) parts.pop()
      return parts.join(' | ')
    })
    .join('\n')
}

const MANILA_OFFSET_MS = 8 * 60 * 60 * 1000

/** <input type="datetime-local"> value -> ISO string in Asia/Manila. */
export const fromManilaInput = (value: string) => (value ? `${value}:00+08:00` : '')

export function toManilaInput(iso: string): string {
  const time = Date.parse(iso)
  return Number.isNaN(time) ? '' : new Date(time + MANILA_OFFSET_MS).toISOString().slice(0, 16)
}
