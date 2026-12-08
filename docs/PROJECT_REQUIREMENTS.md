# Project requirements

Source: the couple's brief ("Build a Complete Premium Wedding Invitation Web
Application"), the "Final Wedding Details" sheet and a wedding timeline
screenshot, received 2026-12-08.

## Confirmed facts

| Item | Value |
|---|---|
| Couple | Donna and Rain, `#ItsDonnaBeRain` |
| Date | Saturday, July 17, 2027 |
| Ceremony | 4:00 PM (Asia/Manila), Nuestra Señora de Gracia Parish (Guadalupe Church), 7440 Bernardino St., Brgy. Guadalupe Viejo, Makati City |
| Reception | Light of Love Events Place, 1163 Santol St., Quezon City. Time not yet confirmed |
| Theme | Classic Filipiniana Elegance |
| Palette | Piña Barong Cream, Champagne Beige, Toffee Caramel, Chocolate Brown, Antique Metallic Gold |

Nothing else about the wedding is treated as confirmed.

## Scope and status

| Brief section | Status |
|---|---|
| 7.1–7.2 Loader and envelope opening | Built |
| 7.3–7.4 Hero and countdown | Built; illustration until a photo is supplied |
| 7.5 Love story | Built; hidden until written |
| 7.6–7.8 Invitation, ceremony, reception | Built |
| 7.9 Timeline | Built; unconfirmed times marked "subject to change" |
| 7.10 Entourage | Built; hidden until names are entered |
| 7.11 Attire | Built with suggestions |
| 7.12 Gallery | Built; hidden until photos are added |
| 7.13 Music | Built; hidden until a licensed track is added |
| 7.14 Gift guide | Built; off until enabled |
| 7.15 FAQ | Built; only confirmed answers show |
| 7.16–7.17 RSVP and personal links | Built |
| 7.18 Guestbook | Built; off until enabled |
| 7.19–7.20 Calendar and footer | Built |
| 8 Admin dashboard | Built |
| 17 Deployment | Prepared, **not deployed** |

## Decisions made during the build

| Decision | Reason |
|---|---|
| Show all proposed times, marked tentative | Couple's choice |
| Timeline alternates from 360px; single column only below that (the build plan said below 480px) | At 480px almost no phone would show the alternating layout from the couple's reference |
| Guests can send one wish and cannot edit it | An edit after approval would otherwise bypass moderation |
| Admin sign-in by email and password | Works in every browser with no third-party script |
| No Pinia | Two small composables hold the shared state |
| At most 10 seats per invitation | Rules must check each name individually; split larger groups |
