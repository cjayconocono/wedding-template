import type { GiftInfo, RsvpSettings, SectionId, WeddingContent } from '../types/wedding'

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function merge(base: unknown, remote: unknown): unknown {
  if (remote === undefined || remote === null) return structuredClone(base)
  if (Array.isArray(base)) return structuredClone(Array.isArray(remote) ? remote : base)
  if (isPlainObject(base)) {
    const source = isPlainObject(remote) ? remote : {}
    return Object.fromEntries(Object.keys(base).map((key) => [key, merge(base[key], source[key])]))
  }
  return typeof remote === typeof base ? remote : base
}

/** Published values win field by field; lists are replaced; wrong types are ignored. */
export function mergeContent<T extends object>(defaults: T, remote: unknown): T {
  return merge(defaults, remote) as T
}

const byOrder = <T extends { order: number }>(items: T[]) => [...items].sort((a, b) => a.order - b.order)

/** The subset guests may see. Unconfirmed timeline entries stay, marked tentative. */
export function toPublicContent(content: WeddingContent): WeddingContent {
  return {
    ...content,
    story: content.story.filter((s) => s.visible && s.confirmed && s.body.trim()),
    timeline: byOrder(content.timeline.filter((e) => e.visible)),
    entourage: byOrder(content.entourage.filter((g) => g.visible && g.members.some((m) => m.name.trim()))),
    attire: content.attire.filter((a) => a.visible && (a.suggestions.trim() || a.requirement.trim())),
    faqs: content.faqs.filter((f) => f.visible && f.confirmed && f.answer.trim()),
  }
}

export function visibleSections(
  content: WeddingContent,
  gifts: GiftInfo,
  settings: Pick<RsvpSettings, 'guestbookEnabled'>,
): Record<SectionId, boolean> {
  const has: Record<SectionId, boolean> = {
    invitation: true,
    countdown: true,
    story: content.story.length > 0 || content.storyIntro.trim() !== '',
    venues: true,
    timeline: content.timeline.length > 0,
    entourage: content.entourage.length > 0,
    attire: true,
    gallery: content.gallery.length > 0,
    gifts: gifts.enabled,
    faq: content.faqs.length > 0,
    rsvp: true,
    guestbook: settings.guestbookEnabled,
  }
  return Object.fromEntries(
    (Object.keys(has) as SectionId[]).map((id) => [id, has[id] && content.sections[id] !== false]),
  ) as Record<SectionId, boolean>
}

function stable(value: unknown): string {
  return JSON.stringify(value, (_key, v) =>
    isPlainObject(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b))) : v)
}

/** Top-level fields that differ from the defaults: all that needs storing. */
export function changedFields(defaults: WeddingContent, draft: WeddingContent): Partial<WeddingContent> {
  return Object.fromEntries(
    (Object.keys(defaults) as (keyof WeddingContent)[])
      .filter((key) => stable(defaults[key]) !== stable(draft[key]))
      .map((key) => [key, draft[key]]),
  )
}
