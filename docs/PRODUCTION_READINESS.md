# Production readiness

**Status: ready to deploy for a test run; not yet ready to send to guests.**

The software passes its checks locally. It has never run against a real
Firebase project or a real phone, and much of the wedding content is missing.

## Before deploying (you)

- [ ] Confirm the project ID / address
- [ ] Create the project, database, sign-in and admin records ([guide](FIREBASE_DEPLOYMENT.md))
- [ ] Add `.env.production.local`
- [ ] Confirm both Google Maps searches open the correct pins

## Before sending invitations

- [ ] Test RSVP on a real iPhone and Android phone, and inside Messenger
- [ ] Check `.ics` / "Apple Calendar" on an iPhone (in-app browsers often block downloads)
- [ ] Check the Messenger link preview
- [ ] Set the RSVP deadline, and answer the matching FAQ
- [ ] Add content below
- [ ] Download a first backup

## Content and assets still needed from Donna and Rain

| Item | Effect until supplied |
|---|---|
| Hero photo | Illustrated capiz window |
| Prenup photos and captions | Gallery hidden |
| Love story: introduction, how you met, first date, milestones, proposal, journey, photos | Section hidden |
| Parents' names | Not shown |
| Entourage names, roles and pairings | Section hidden |
| Reception time and hall or room | "Time to be announced" |
| Confirmed timeline times | Marked "subject to change" |
| Attire rules, colours to avoid, notes for sponsors and entourage | Suggestions only |
| FAQ answers: arrival, plus-ones, children, RSVP deadline, parking, unplugged ceremony, photos, gifts, seating, coordinator | Hidden |
| Gift preference, GCash / bank details, QR, registry | Section off |
| Coordinator name and number | Not shown |
| Licensed music track | No music button |
| Bible verse or quote (optional) | Not shown |
| Church and venue photos (optional) | Illustrations |
| Guest list with seats and categories | No personal links |

## Known limitations

See [security limitations](SECURITY_RULES.md#known-limitations). In addition:
no automatic backups or one-click restore on the free plan; changing the date
needs a code edit for link previews; at most 10 seats per invitation.
