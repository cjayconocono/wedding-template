import { describe, expect, it } from 'vitest'
import { weddingConfig } from '../../src/config/wedding'
import { changedFields, mergeContent, toPublicContent } from '../../src/utils/content'

describe('changedFields', () => {
  it('publishes nothing when nothing was edited, so later code changes still apply', () => {
    expect(changedFields(weddingConfig, mergeContent(weddingConfig, {}))).toEqual({})
    expect(changedFields(toPublicContent(weddingConfig), toPublicContent(mergeContent(weddingConfig, {})))).toEqual({})
  })
  it('publishes only the edited top-level fields', () => {
    const draft = mergeContent(weddingConfig, { receptionTime: '6:30 PM' })
    expect(changedFields(weddingConfig, draft)).toEqual({ receptionTime: '6:30 PM' })
  })
  it('publishes an emptied list', () => {
    const draft = mergeContent(weddingConfig, { faqs: [] })
    expect(changedFields(weddingConfig, draft)).toEqual({ faqs: [] })
  })
  it('does not treat reordered object keys as a change', () => {
    const draft = mergeContent(weddingConfig, {})
    const { name, ...rest } = draft.ceremony
    draft.ceremony = { ...rest, name }
    expect(changedFields(weddingConfig, draft)).toEqual({})
  })
})
