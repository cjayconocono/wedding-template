import { computed, reactive, readonly } from 'vue'
import { defaultGifts, defaultRsvpSettings, weddingConfig } from '../config/wedding'
import { isConfigured } from '../services/env'
import type { Invitation, Rsvp } from '../types/records'
import type { GiftInfo, RsvpSettings, WeddingContent } from '../types/wedding'
import { mergeContent, toPublicContent, visibleSections } from '../utils/content'
import { isValidToken } from '../utils/token'

export type InvitationStatus = 'none' | 'loading' | 'valid' | 'invalid' | 'error'

const params = new URLSearchParams(typeof location === 'undefined' ? '' : location.search)

/** In `npm run dev`, unfinished sections show with placeholders. Add ?live=1 to see the guest view. */
export const showDrafts = import.meta.env.DEV && !params.has('live')

const state = reactive({
  content: mergeContent<WeddingContent>(weddingConfig, {}),
  settings: { ...defaultRsvpSettings } as RsvpSettings,
  gifts: { ...defaultGifts } as GiftInfo,
  token: '',
  status: 'none' as InvitationStatus,
  invitation: null as Invitation | null,
  rsvp: null as Rsvp | null,
})

async function loadContent() {
  const { fetchPublished } = await import('../services/public')
  const published = await fetchPublished()
  state.content = mergeContent(weddingConfig, published.content)
  state.settings = mergeContent(defaultRsvpSettings, published.settings)
  state.gifts = mergeContent(defaultGifts, published.gifts)
}

async function loadInvitation() {
  const raw = params.get('invite')
  if (raw === null) return
  if (!isValidToken(raw)) {
    state.status = 'invalid'
    return
  }
  state.token = raw
  if (!isConfigured) {
    state.status = 'error'
    return
  }
  state.status = 'loading'
  try {
    const { fetchInvitation } = await import('../services/public')
    const found = await fetchInvitation(raw)
    state.invitation = found?.invitation ?? null
    state.rsvp = found?.rsvp ?? null
    state.status = found ? 'valid' : 'invalid'
  } catch {
    state.status = 'error'
  }
}

/** Let the cover and its fonts paint before downloading the database library. */
const afterFirstPaint = () =>
  Promise.resolve(document.fonts?.ready).then(() => new Promise((resolve) => setTimeout(resolve, 60)))

let started = false
export async function startSite() {
  if (started) return
  started = true
  // A personal link needs the guest's name on the cover, so it cannot wait.
  if (!params.has('invite')) await afterFirstPaint()
  // If published content cannot be read, the built-in defaults stay on screen.
  if (isConfigured) loadContent().catch((error) => console.warn('Using built-in content:', error.code ?? error))
  loadInvitation()
}

const view = computed(() => (showDrafts ? state.content : toPublicContent(state.content)))
const sections = computed(() => {
  const visible = visibleSections(view.value, state.gifts, state.settings)
  if (showDrafts) for (const key of ['story', 'entourage', 'gallery'] as const) visible[key] = state.content.sections[key]
  return visible
})

export function useSite() {
  return {
    state: readonly(state),
    content: view,
    sections,
    retryInvitation: loadInvitation,
    setRsvp: (rsvp: Rsvp) => { state.rsvp = rsvp },
  }
}
