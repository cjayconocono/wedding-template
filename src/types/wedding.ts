export type SectionId =
  | 'invitation' | 'countdown' | 'story' | 'venues' | 'timeline' | 'entourage'
  | 'attire' | 'gallery' | 'gifts' | 'faq' | 'rsvp' | 'guestbook'

export type TimelineIconName =
  | 'church' | 'rings' | 'camera' | 'car' | 'toast' | 'dinner' | 'cake' | 'party' | 'sendoff'

export interface Venue {
  name: string
  alias: string
  address: string
  /** Search text used for Google Maps links. */
  mapsQuery: string
  /** Specific hall or room, once confirmed. */
  hall: string
  /** Path under /public, e.g. /images/church.webp. Empty shows the illustration. */
  photo: string
}

export interface TimelineEvent {
  id: string
  /** 24-hour HH:mm, Asia/Manila. */
  time: string
  title: string
  description: string
  icon: TimelineIconName
  order: number
  visible: boolean
  confirmed: boolean
}

export interface EntourageMember {
  name: string
  role: string
  /** Second name when the group is shown in pairs. */
  partner: string
}

export interface EntourageGroup {
  id: string
  title: string
  layout: 'list' | 'pairs'
  members: EntourageMember[]
  order: number
  visible: boolean
}

export interface FaqItem {
  id: string
  question: string
  answer: string
  visible: boolean
  confirmed: boolean
}

export interface AttireGuide {
  id: string
  title: string
  suggestions: string
  /** Firm instructions from the couple, e.g. restricted colours. */
  requirement: string
  visible: boolean
}

export interface StoryMilestone {
  id: string
  title: string
  dateLabel: string
  body: string
  photo: string
  visible: boolean
  confirmed: boolean
}

export interface GalleryPhoto {
  src: string
  /** Smaller version for the grid. Falls back to src. */
  thumb: string
  alt: string
  caption: string
  width: number
  height: number
}

export interface WeddingContent {
  couple: { first: string; second: string; display: string; hashtag: string }
  /** ISO 8601 with offset. */
  ceremonyStart: string
  calendarEnd: string
  dateLabel: string
  ceremonyTimeLabel: string
  /** Empty until confirmed. */
  receptionTime: string
  theme: string
  ceremony: Venue
  reception: Venue
  invitation: {
    lead: string
    body: string
    brideParents: string[]
    groomParents: string[]
    verse: string
    verseSource: string
  }
  hero: { photo: string; focusMobile: string; focusDesktop: string }
  celebrationMessage: string
  storyIntro: string
  story: StoryMilestone[]
  timeline: TimelineEvent[]
  entourage: EntourageGroup[]
  attire: AttireGuide[]
  gallery: GalleryPhoto[]
  faqs: FaqItem[]
  closingMessage: string
  closingPhoto: string
  coordinator: { name: string; phone: string }
  music: { enabled: boolean; src: string; title: string; volume: number }
  sections: Record<SectionId, boolean>
}

export interface GiftAccount { label: string; accountName: string; accountNumber: string }
export interface GiftLink { label: string; url: string }

export interface GiftInfo {
  enabled: boolean
  message: string
  accounts: GiftAccount[]
  links: GiftLink[]
  qrImage: string
}

export interface RsvpSettings {
  rsvpEnabled: boolean
  /** ISO string, or empty for no deadline. */
  rsvpDeadline: string
  allowRsvpEdits: boolean
  guestbookEnabled: boolean
}
