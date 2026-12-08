# Changing wedding content

## Two places to edit

| Change | Where |
|---|---|
| Times, wording, parents, entourage, story, FAQ, attire, gifts, section on/off | `/admin` > Content. No rebuild needed |
| Photos, music, share image, default text | Files in this project, then redeploy |

Once you publish a field from the dashboard, it wins over the code file. To go
back to code defaults for everything, delete `public/content` and
`admin/content` in the Firebase console (this also resets the RSVP switches).

## Photos

1. Resize to about 1600px on the long side and save as WebP or JPEG
   (<https://squoosh.app> works well). Aim for under 250 KB each.
2. For the gallery, also make a ~600px thumbnail.
3. Put the files in `public/images/`.
4. Edit `src/config/wedding.ts`:

```ts
hero: { photo: '/images/hero.webp', focusMobile: '50% 30%', focusDesktop: '50% 40%' },
gallery: [
  { src: '/images/g01.webp', thumb: '/images/g01-small.webp', alt: 'Donna and Rain at the beach',
    caption: '', width: 600, height: 800 },
],
closingPhoto: '/images/closing.webp',
```

`focusMobile` / `focusDesktop` choose which part of the hero photo stays visible
when cropped. `width` and `height` are the thumbnail's size and prevent jumping.
Reorder or delete entries to reorder or remove photos. Church and venue photo
paths, and story photos, can be set in the dashboard.

## Music

Use only a track you own or have a licence to use. Save it as MP3, mono or
~96 kbps, ideally under 1.5 MB (see the cost analysis), in `public/music/`:

```ts
music: { enabled: true, src: '/music/our-song.mp3', title: 'Our song', volume: 0.45 },
```

It starts when the guest taps "Open Invitation"; a button pauses it.

## Sections that stay hidden until filled

Love story (needs text and "Ready to publish"), entourage (needs names),
gallery (needs photos), gifts (must be switched on), guestbook (must be opened),
FAQs (need an answer and "Confirmed"). `npm run dev` shows them all as drafts.

## Date or venue changes

Update them in the dashboard, then also edit `index.html` (page title, link
preview text) and run `node scripts/make-assets.mjs` after editing the date in
that script, so shared links show the new date.

## Redeploy

```bash
npm run deploy
```
