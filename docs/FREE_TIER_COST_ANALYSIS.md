# Free-tier cost analysis

**Expected recurring cost: ₱0.** On Spark there is no billing account, so
exceeding a limit pauses the service instead of charging you.

Limits read from Firebase documentation on 2026-12-08. Re-check before launch.

| Service | Free limit | Source |
|---|---|---|
| Hosting storage | 10 GB | [Hosting quotas](https://firebase.google.com/docs/hosting/usage-quotas-pricing) |
| Hosting transfer | **The two official pages disagree:** 10 GB/month, or 360 MB/day | [Hosting quotas](https://firebase.google.com/docs/hosting/usage-quotas-pricing), [Pricing](https://firebase.google.com/pricing) |
| Firestore | 1 GiB; 50,000 reads, 20,000 writes, 20,000 deletes per day; 10 GiB/month out | [Firestore quotas](https://firebase.google.com/docs/firestore/quotas) |
| Authentication (email) | 50,000 monthly users | [Pricing](https://firebase.google.com/pricing) |
| Cloud Functions, Cloud Storage | Not on Spark; not used | [Pricing](https://firebase.google.com/pricing) |

Daily quotas reset around midnight Pacific time (3–4 PM in Manila).

## Estimates (assumes 300 invitations)

**Transfer.** The first visit measured about 270 KB with no photos or music.
The build is 1.1 MB in total.

| Site contents | Per full visit (estimate) | Visits per day within 360 MB |
|---|---|---|
| As built today | 0.3 MB | about 1,300 |
| + 20 photos (thumbnails viewed, a few opened) | 1.5 MB | about 240 |
| + 1.5 MB music | 3 MB | about 120 |
| + 20 photos and 5 MB music | 6.5 MB | about 55 |

Repeat visits cost far less because files are cached. **Keep music small, and
send invitations in batches over a few days** rather than all at once.

**Database.** A guest visit reads about 2–5 documents, plus up to 60 if they
scroll to a full guestbook; a reply is 1 write. The rules' own checks also count
as reads. Even at 70 reads a visit, 50,000 covers about 700 visits a day. Each
refresh of the dashboard reads about 3 documents per guest (about 900 for 300
guests), so avoid refreshing it dozens of times a day. Storage use will be a
few megabytes.

## Staying free

- Do not upgrade to Blaze or add billing.
- Check Firebase console > Usage in the first week after sending invitations.
- Remove old Hosting releases occasionally.
- A custom domain is optional and **not** free; the `.web.app` address is.
