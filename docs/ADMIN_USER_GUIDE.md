# Admin guide

Open `https://itsdonnaberain.web.app/admin` and sign in with the email and
password set up for you. Sign out on shared devices.

## Add guests

**One at a time:** Guests > New invitation. Give the household or guest name
and the number of seats (up to 10). Email, phone and notes are private.

**Many at once:** Guests > CSV template, fill it in a spreadsheet, save as CSV,
then Import CSV. Only `name` is required. You will see what will be imported,
which rows are duplicates and which have mistakes before anything is saved.

## Send invitations

Press **Copy link** beside a guest and paste it into Messenger, Viber or email.
Each link is personal. Anyone who has it can reply for that guest, so do not
post links publicly. To post publicly, share the plain site address instead.

If a link leaks: delete that invitation and create a new one.

## Replies

- **Overview** shows invitations (households) and people separately.
- **RSVPs** lists replies, dietary notes and messages. "Record reply" enters an
  answer you received by phone or in person.
- Set the **reply deadline** (Philippine time), or close RSVP, at the top of the
  RSVPs page. If you set a deadline, also answer the RSVP deadline question
  under Content.
- **Export catering headcount** gives your caterer the total and dietary notes.

## Content

Edit, then press **Publish changes** at the bottom. Guests see it next time they
open the link. A FAQ appears only once it has an answer and is "Confirmed".
Tick "Time confirmed" on a timeline entry to remove "subject to change".

## Guestbook

Turn it on at the top of the Guestbook page. Nothing is public until you
approve it. Hide removes an approved wish; Delete removes it for good.

## Back up

Overview > **Download backup** saves everything as one file. Do this weekly
while replies are coming in, and again the day before the wedding. The file
contains personal details: keep it private. There is no automatic backup on the
free plan, and no one-click restore; the guest list export can be re-imported,
which creates **new** links.

## Trouble

| Symptom | Fix |
|---|---|
| "Not authorised" | The account is missing from `administrators` (see the deployment guide) |
| Guest says the link is invalid | Check it was copied whole, and that the invitation is active |
| Guest cannot reply | Check RSVP is open and the deadline has not passed |
| Forgot password | Reset it in Firebase console > Authentication |
