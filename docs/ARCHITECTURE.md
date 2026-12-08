# Architecture

A static single-page app on Firebase Hosting that talks directly to Firestore.
There is no server code: Cloud Functions need the paid plan, so every rule that
matters is enforced by `firestore.rules`.

```
Guest browser ──► Firebase Hosting (HTML, JS, fonts, photos)
      └─────────► Firestore  (rules check the invitation token)
Admin browser ──► Firebase Authentication ──► Firestore (rules check administrators/{uid})
```

## Layout

| Path | Contents |
|---|---|
| `src/config/wedding.ts` | All default wedding content |
| `src/types/` | Content and database types |
| `src/utils/` | Pure logic, unit tested |
| `src/services/` | Firebase access (`public.ts` for guests, `admin.ts` for the dashboard) |
| `src/composables/` | Shared page state, countdown, music, scroll reveal |
| `src/components/wedding/` | One component per section |
| `src/pages/` | Invitation page and admin pages |
| `tests/` | `unit/`, `security/` (rules), `e2e/` (browser; includes integration with the emulator) |

## Content precedence

1. `src/config/wedding.ts` provides defaults.
2. A field published from the dashboard overrides its default. Objects merge
   field by field, lists are replaced whole, wrong types are ignored.
3. If the database cannot be read, defaults are shown.

Only fields that differ from the defaults are stored, so later code changes
still apply to everything the dashboard never touched.

Guests see a filtered copy: no unconfirmed FAQs or story entries, no empty
entourage groups, and no hidden items.

## Loading

The cover paints first. The Firestore library (about 44 KB gzipped) is fetched
afterwards, or immediately for a personal link because the guest's name is on
the cover. Admin code is in separate chunks that guests never download.
