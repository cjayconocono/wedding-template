# Security

Source of truth: `firestore.rules`. Tests: `tests/security/rules.test.ts`.
Everything not explicitly allowed is denied.

## Access

| Path | Link holder | Anyone | Admin |
|---|---|---|---|
| invitations/{token} | get if active | no listing | full |
| guests/{token} | none | none | full |
| rsvps/{token} | get, create, update | none | full |
| guestbook/{token} | get, create once | none | full |
| wishes/* | read while guestbook is open | same | full |
| public/content | get | get | write |
| public/gifts | get if enabled | get if enabled | full |
| admin/* | none | none | full |
| administrators/{uid} | none | none | read own; never written by the app |

## Enforced on the server

Seat limit, field types and lengths, no extra fields, reply deadline against
server time, "editing off" and "RSVP closed" switches, server timestamps,
guests cannot approve wishes, nobody can grant themselves admin.

## Browser protections

- Content-Security-Policy, `X-Frame-Options: DENY`, `nosniff`,
  `Referrer-Policy: no-referrer` (keeps tokens out of referrer headers).
- Guest text is always rendered as text; `v-html` is not used.
- Gift links must be https. CSV exports neutralise spreadsheet formulas.

The Firebase web config in the build is public by design. It identifies the
project; it grants no access.

## Known limitations

| Limitation | What it means | Mitigation |
|---|---|---|
| The link is the password | Whoever a guest forwards it to can change that reply | Deactivate and issue a new invitation; turn off editing after the deadline |
| No server-side rate limiting | Someone could hammer public reads and use up the day's free quota, making the site unavailable until it resets | Turn on App Check (below). It cannot create bills on Spark |
| Admins are fully trusted | Any admin can read and change all guest data | Add only people you trust; use strong, unique passwords |
| Console access bypasses rules | Project owners see everything | Protect the Google account with 2-step verification |

## Optional App Check

1. Create a reCAPTCHA Enterprise website key for `itsdonnaberain.web.app`.
2. Register it under Firebase console > App Check.
3. Set `VITE_RECAPTCHA_ENTERPRISE_KEY`, redeploy, watch the App Check metrics
   for a few days, then turn on enforcement for Firestore.

It is free up to 10,000 assessments a month. It has **not** been tested here
(it needs a real project), and the Content-Security-Policy may need adjusting.
Test an RSVP after enabling it.
