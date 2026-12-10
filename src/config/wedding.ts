import type { GiftInfo, RsvpSettings, WeddingContent } from '../types/wedding'

/**
 * Single source of default wedding content. Values published from /admin
 * override these field by field. Only record confirmed facts as confirmed.
 */
export const weddingConfig: WeddingContent = {
  couple: { first: 'Donna', second: 'Rain', display: 'ItsDonnaBeRain', hashtag: '#ItsDonnaBeRain' },
  ceremonyStart: '2027-07-17T16:00:00+08:00',
  calendarEnd: '2027-07-17T22:00:00+08:00', // estimate, used for calendar entries only
  dateLabel: 'Saturday, July 17, 2027',
  ceremonyTimeLabel: '4:00 PM',
  receptionTime: '',
  theme: 'Classic Filipiniana Elegance',
  ceremony: {
    name: 'Nuestra Señora de Gracia Parish',
    alias: 'Guadalupe Church',
    address: '7440 Bernardino St., Brgy. Guadalupe Viejo, Makati City, Philippines',
    mapsQuery: 'Nuestra Señora de Gracia Parish, 7440 Bernardino St, Guadalupe Viejo, Makati',
    hall: '',
    photo: '',
  },
  reception: {
    name: 'Light of Love Events Place',
    alias: '',
    address: '1163 Santol St., Quezon City, Philippines',
    mapsQuery: 'Light of Love Events Place, 1163 Santol St, Quezon City',
    hall: '',
    photo: '',
  },
  invitation: {
    lead: 'Together with our families,',
    body: 'we joyfully invite you to celebrate our wedding.',
    brideParents: [],
    groomParents: [],
    verse: '',
    verseSource: '',
  },
  hero: { photo: '', focusMobile: '50% 30%', focusDesktop: '50% 40%' },
  celebrationMessage: 'Today we say “I do.” Thank you for celebrating with us!',
  storyIntro: '',
  story: [
    ['met', 'How we met'],
    ['first-date', 'Our first date'],
    ['milestones', 'Milestones'],
    ['proposal', 'The proposal'],
    ['journey', 'Our journey to marriage'],
  ].map(([id, title]) => ({
    id: id!, title: title!, dateLabel: '', body: '', photo: '', visible: true, confirmed: false,
  })),
  // Only the 4:00 PM ceremony is confirmed. Everything else is a proposal.
  timeline: ([
    ['arrival', '15:30', 'Guest Arrival', 'Please be seated before the ceremony begins.', 'church', false],
    ['ceremony', '16:00', 'Wedding Ceremony', 'Nuestra Señora de Gracia Parish', 'rings', true],
    ['photos', '17:00', 'Wedding Photos', 'Portraits with family and friends.', 'camera', false],
    ['travel', '17:30', 'Travel to Reception', 'Makati to Quezon City.', 'car', false],
    ['cocktails', '18:30', 'Cocktails & Welcome Toasts', 'Raise a glass with us.', 'toast', false],
    ['dinner', '19:00', 'Dinner & Reception Program', 'A shared meal and celebration.', 'dinner', false],
    ['dance', '20:00', 'First Dance & Cake Cutting', 'Our first dance as newlyweds.', 'cake', false],
    ['party', '21:00', 'Wedding Party', 'Join us on the dance floor.', 'party', false],
    ['sendoff', '22:00', 'Send-off', 'Wave us into forever.', 'sendoff', false],
  ] as const).map(([id, time, title, description, icon, confirmed], order) => ({
    id, time, title, description, icon, order, visible: true, confirmed,
  })),
  entourage: ([
    ['parents-bride', 'Parents of the Bride', 'list'],
    ['parents-groom', 'Parents of the Groom', 'list'],
    ['principal', 'Principal Sponsors', 'pairs'],
    ['maid-of-honor', 'Maid of Honor', 'list'],
    ['best-man', 'Best Man', 'list'],
    ['secondary', 'Secondary Sponsors', 'pairs'],
    ['candle', 'Candle Sponsors', 'pairs'],
    ['veil', 'Veil Sponsors', 'pairs'],
    ['cord', 'Cord Sponsors', 'pairs'],
    ['bridesmaids', 'Bridesmaids', 'list'],
    ['groomsmen', 'Groomsmen', 'list'],
    ['ring', 'Ring Bearer', 'list'],
    ['coin', 'Coin Bearer', 'list'],
    ['bible', 'Bible Bearer', 'list'],
    ['flower', 'Flower Girls', 'list'],
  ] as const).map(([id, title, layout], order) => ({
    id, title, layout, members: [], order, visible: true,
  })),
  attire: [
    { id: 'gentlemen', title: 'Gentlemen', suggestions: 'Traditional or modern Barong Tagalog with formal trousers and dress shoes.', requirement: '', visible: true },
    { id: 'ladies', title: 'Ladies', suggestions: 'Filipiniana or modern Filipiniana, or an elegant formal dress that complements our palette.', requirement: '', visible: true },
    { id: 'sponsors', title: 'Principal Sponsors', suggestions: '', requirement: '', visible: true },
    { id: 'entourage', title: 'Wedding Entourage', suggestions: '', requirement: '', visible: true },
    { id: 'guests', title: 'Guests', suggestions: 'Formal attire inspired by our Classic Filipiniana motif is warmly encouraged.', requirement: '', visible: true },
  ],
  gallery: [],
  faqs: [
    { id: 'when', question: 'When is the wedding?', answer: 'Saturday, July 17, 2027. The ceremony begins at 4:00 PM (Philippine time).', visible: true, confirmed: true },
    { id: 'where-ceremony', question: 'Where is the ceremony?', answer: 'Nuestra Señora de Gracia Parish (Guadalupe Church), 7440 Bernardino St., Brgy. Guadalupe Viejo, Makati City.', visible: true, confirmed: true },
    { id: 'where-reception', question: 'Where is the reception?', answer: 'Light of Love Events Place, 1163 Santol St., Quezon City.', visible: true, confirmed: true },
    { id: 'dress', question: 'What is the dress code?', answer: 'Our theme is Classic Filipiniana Elegance. Please see the attire section for inspiration.', visible: true, confirmed: true },
    ...[
      ['arrival', 'What time should I arrive?'],
      ['plus-one', 'May I bring a plus-one?'],
      ['children', 'Are children welcome?'],
      ['deadline', 'When is the RSVP deadline?'],
      ['parking', 'Is parking available?'],
      ['unplugged', 'Will the ceremony be unplugged?'],
      ['photos', 'May I take and share photos?'],
      ['gifts', 'Do you have a gift preference?'],
      ['reception-arrangements', 'How are the reception seats arranged?'],
      ['coordinator', 'Who can I contact on the day?'],
    ].map(([id, question]) => ({ id: id!, question: question!, answer: '', visible: true, confirmed: false })),
  ],
  closingMessage: 'Thank you for being part of our story. We cannot wait to celebrate with you.',
  closingPhoto: '',
  coordinator: { name: '', phone: '' },
  // TEMPORARY song, kept out of git (public repo): public/music/wedding-song.m4a exists only on the deploying machine.
  // If the file is missing the player hides itself. /music/placeholder-theme.m4a is an original fallback track.
  // To change the music, put a file in public/music/ under a NEW name and change src (docs/WEDDING_CONTENT_GUIDE.md).
  music: { enabled: true, src: '/music/wedding-song.m4a', title: 'Our song', volume: 0.45 },
  sections: {
    invitation: true, countdown: true, story: true, venues: true, timeline: true, entourage: true,
    attire: true, gallery: true, gifts: true, faq: true, rsvp: true, guestbook: true,
  },
}

export const defaultGifts: GiftInfo = {
  enabled: false,
  message: 'Your presence at our wedding is the greatest gift we could ask for.',
  accounts: [],
  links: [],
  qrImage: '',
}

export const defaultRsvpSettings: RsvpSettings = {
  rsvpEnabled: true,
  rsvpDeadline: '',
  allowRsvpEdits: true,
  guestbookEnabled: false,
}

export const siteUrl = 'https://itsdonnaberain.web.app'

/** Values compared against the swatch image supplied by the couple. */
export const palette = [
  { name: 'Piña Barong Cream', hex: '#E8DCC5' },
  { name: 'Champagne Beige', hex: '#D5C3A9' },
  { name: 'Toffee Caramel', hex: '#A66A47' },
  { name: 'Chocolate Brown', hex: '#462D20' },
  { name: 'Antique Metallic Gold', hex: '#BC974C' },
] as const
