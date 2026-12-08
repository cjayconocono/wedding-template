import { describe, expect, it } from 'vitest'
import { generateToken, isValidToken } from '../../src/utils/token'
import { safeHttpsUrl } from '../../src/utils/url'

describe('invitation tokens', () => {
  it('creates 22 URL-safe characters carrying 128 random bits', () => {
    const tokens = Array.from({ length: 500 }, generateToken)
    expect(tokens.every(isValidToken)).toBe(true)
    expect(new Set(tokens).size).toBe(500)
  })
  it('rejects anything that is not a token', () => {
    for (const bad of ['', 'abc', '../administrators/x', 'a'.repeat(23), 'a'.repeat(21) + '/', null, undefined]) {
      expect(isValidToken(bad)).toBe(false)
    }
  })
})

describe('safeHttpsUrl', () => {
  it('allows only https links', () => {
    expect(safeHttpsUrl('https://example.com/list')).toBe('https://example.com/list')
    for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'http://example.com', '//evil.com', 'nonsense']) {
      expect(safeHttpsUrl(bad)).toBe('')
    }
  })
})
