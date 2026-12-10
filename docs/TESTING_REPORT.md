# Testing report

Run on 2026-12-08, macOS, Node 22.22.1, Java 21, Firebase Emulator Suite,
Playwright 1.65.2.

| Check | Command | Result |
|---|---|---|
| Lint | `npm run lint` | pass |
| Types | `npm run typecheck` | pass |
| Unit | `npm test` | 54 / 54 |
| Security rules | `npm run test:rules` | 25 / 25 |
| Browser | `npm run test:e2e` | 76 / 76 |
| Build | `npm run build` | pass |
| Dependencies shipped to guests | `npm audit --omit=dev` | 0 vulnerabilities |
| Dependencies incl. developer tools | `npm audit` | 15 (14 moderate, 1 high), see below |

## What was covered

- **Browsers:** desktop Chromium (all tests); public page and RSVP also on
  iPhone-sized WebKit, Android-sized Chromium and Firefox. All profiles are
  emulated on a Mac.
- **Widths:** 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440, 1920px and
  an 844×390 landscape, with every section filled with long test text. No
  horizontal overflow. Screenshots reviewed.
- **Functional:** envelope, greeting, countdown in three device timezones and
  after the date, venues and maps, calendar links and `.ics`, FAQ, gallery and
  lightbox, music, gifts, menu, RSVP submit / edit / decline / deadline /
  refused, invalid and deactivated links, guestbook, admin sign-in, guest CRUD,
  CSV import and export, reports, backup, content publishing, moderation.
- **Security (direct database requests):** listing and enumeration, private
  record access, privilege escalation, seat-limit bypass, malformed data,
  forged timestamps, expired deadline, duplicate replies, self-approval, XSS
  payloads, Content-Security-Policy violations.
- **Accessibility:** automated axe scan (WCAG 2.2 A/AA rules) of cover,
  invitation and all admin pages: no violations.

## Defects found by testing and fixed

| Defect | Fix |
|---|---|
| CSV import dropped quotation marks in names like `Juan "JJ" Cruz` | Quotes open a field only at its start |
| Backup was refused by the rules | Admins may read the `public` collection |
| Saving on one admin page could undo another admin's recent publish | Pages write on top of the latest data |
| "Open Invitation" was off-screen on a sideways phone | Compact layout for short screens |
| Envelope animation covered the names | Cover text fades while opening |
| Music could play with no button if switched off mid-load | Playback pauses when disabled |

## Developer-tool advisories left in place

They are inside the Firebase CLI and test tooling, run only on your computer and
are not part of the website. The "high" one is `tar` inside `firebase-tools`;
its fix is a new major version the CLI does not yet accept. Re-run `npm audit`
after updating `firebase-tools`.

`@grpc/grpc-js` is pinned to a patched version through `overrides` in
`package.json`.

## Not tested

- Real iPhone, Android, Messenger, Facebook or Viber in-app browsers.
- Real Safari and Edge (WebKit and Chromium engines only).
- Screen readers, by a person.
- A real Firebase project: deployment, live headers, quotas, App Check.
- Real photos and music.
- Load testing (deliberately none).
