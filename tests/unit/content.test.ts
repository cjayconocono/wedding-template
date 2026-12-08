import { describe, expect, it } from 'vitest'
import { defaultGifts, weddingConfig } from '../../src/config/wedding'
import { mergeContent, toPublicContent, visibleSections } from '../../src/utils/content'

describe('mergeContent', () => {
  it('lets published values override defaults field by field', () => {
    const merged = mergeContent(weddingConfig, { receptionTime: '6:30 PM', reception: { hall: 'Main Hall' } })
    expect(merged.receptionTime).toBe('6:30 PM')
    expect(merged.reception.hall).toBe('Main Hall')
    expect(merged.reception.name).toBe('Light of Love Events Place')
  })
  it('replaces lists as a whole', () => {
    expect(mergeContent(weddingConfig, { timeline: [] }).timeline).toEqual([])
  })
  it('ignores values of the wrong type and unknown keys', () => {
    const merged = mergeContent(weddingConfig, { timeline: 'oops', ceremony: null, couple: { first: 5 }, evil: 1 })
    expect(merged.timeline).toHaveLength(9)
    expect(merged.ceremony.name).toBe('Nuestra Señora de Gracia Parish')
    expect(merged.couple.first).toBe('Donna')
    expect('evil' in merged).toBe(false)
  })
  it('does not mutate the defaults', () => {
    mergeContent(weddingConfig, { couple: { first: 'X' } })
    expect(weddingConfig.couple.first).toBe('Donna')
  })
})

describe('toPublicContent', () => {
  const published = toPublicContent(weddingConfig)

  it('drops unconfirmed or unanswered FAQs and story milestones', () => {
    expect(published.faqs.map((f) => f.id)).toEqual(['when', 'where-ceremony', 'where-reception', 'dress'])
    expect(published.story).toEqual([])
  })
  it('keeps unconfirmed timeline events (shown as tentative) but drops hidden ones, in order', () => {
    const content = mergeContent(weddingConfig, {})
    content.timeline[0]!.visible = false
    content.timeline[1]!.order = 99
    const ids = toPublicContent(content).timeline.map((e) => e.id)
    expect(ids[0]).toBe('photos')
    expect(ids.at(-1)).toBe('ceremony')
    expect(ids).not.toContain('arrival')
  })
  it('drops entourage groups with no names and attire cards with no text', () => {
    expect(published.entourage).toEqual([])
    expect(published.attire.map((a) => a.id)).toEqual(['gentlemen', 'ladies', 'guests'])
  })
})

describe('visibleSections', () => {
  it('hides sections that have nothing to show', () => {
    const v = visibleSections(toPublicContent(weddingConfig), defaultGifts, { guestbookEnabled: false })
    expect(v).toMatchObject({ timeline: true, venues: true, story: false, entourage: false, gallery: false, gifts: false, guestbook: false })
  })
  it('honours the section switches', () => {
    const content = mergeContent(weddingConfig, { sections: { timeline: false } })
    expect(visibleSections(content, defaultGifts, { guestbookEnabled: true })).toMatchObject({ timeline: false, guestbook: true })
  })
  it('never shows gifts unless they are explicitly enabled', () => {
    const gifts = { ...defaultGifts, accounts: [{ label: 'GCash', accountName: 'x', accountNumber: '1' }] }
    expect(visibleSections(weddingConfig, gifts, { guestbookEnabled: false }).gifts).toBe(false)
    expect(visibleSections(weddingConfig, { ...gifts, enabled: true }, { guestbookEnabled: false }).gifts).toBe(true)
  })
})
