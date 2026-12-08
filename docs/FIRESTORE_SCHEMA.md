# Firestore schema

`{token}` is 22 URL-safe characters (128 random bits). It is the invitation's
password: anyone holding the link can read and answer that invitation.

## invitations/{token} — shown to the link holder

| Field | Type | Rule |
|---|---|---|
| displayName | string | 1–100 |
| seats | int | 1–10 |
| type | string | individual, couple, family, group |
| message | string | ≤500 |
| active | bool | false disables the link |
| createdAt, updatedAt | timestamp | server time |

## guests/{token} — admin only

category (string), email, phone, notes (strings), createdAt, updatedAt.

## rsvps/{token} — one per invitation

| Field | Type | Rule |
|---|---|---|
| attending | bool | |
| count | int | 1..seats when attending, otherwise 0 |
| attendeeNames | list of string | ≤count, each ≤80 |
| dietary | string | ≤500 |
| contact | string | ≤100 |
| message | string | ≤500 |
| submittedAt | timestamp | server time, never changes |
| updatedAt | timestamp | server time on every write |

## guestbook/{token} — pending wishes, private

name (1–80), message (1–500), createdAt; admin adds status
(approved, rejected, hidden) and wishId.

## wishes/{randomId} — approved copies

name, message, createdAt.

## public/content

| Field | Type | Meaning |
|---|---|---|
| content | map | Overrides of the default content |
| rsvpEnabled, allowRsvpEdits, guestbookEnabled, giftsEnabled | bool | Switches |
| rsvpDeadline | timestamp or null | Enforced by the rules |
| updatedAt | timestamp | |

## public/gifts

`{ enabled: false }` until switched on; then message, accounts, links, qrImage.

## admin/content — admin only

draft (all edits, including hidden and unconfirmed), gifts, updatedAt.

## administrators/{uid}

Existence grants admin rights. Created only in the Firebase console.

## Relationships and indexes

`invitations`, `guests`, `rsvps` and `guestbook` share the token as document id.
No composite indexes are needed.
