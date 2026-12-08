# Performance report

Measured 2026-12-08 with Lighthouse 13 against the production build served by
`vite preview` on this Mac, with the database emulator running so the Firestore
library and reads are included. Phone runs use Lighthouse's simulated slow 4G.

| Run | Performance | Accessibility | Best practices | SEO | LCP | CLS | Blocking time |
|---|---|---|---|---|---|---|---|
| Phone, public (3 runs) | 98–100 | 100 | 100 | 100 | 1.3–2.3 s | 0 | 0–30 ms |
| Phone, personal link | 93 | 100 | 100 | 66 | **3.2 s** | 0 | 0 ms |
| Desktop, public | 100 | 100 | 100 | 100 | 0.5 s | 0 | 0 ms |

Targets: Performance 90+, Accessibility 95+, Best practices 95+, SEO 90+,
LCP ≤ 2.5 s, CLS ≤ 0.1.

## Deviations

- **Personal-link LCP is 3.2 s, over the 2.5 s target.** The largest text is
  "Dear <name>", which needs the Firestore library and a database read. Closing
  this would mean putting names in the link, which is ruled out for privacy.
- **Personal-link SEO 66** is intentional: these pages are marked `noindex`.
- **INP was not measured.** It needs real users; blocking time is only a proxy.

## Caveats

Localhost has no real network distance, and the database was local. Real
Firestore from the Philippines adds latency to personal links. Re-measure after
deploying with <https://pagespeed.web.dev>, and again once photos are added.

## Size

| Asset | Gzipped |
|---|---|
| App JavaScript | 61 KB |
| Firestore library (loaded after first paint) | 44 KB |
| CSS | 11 KB |
| Fonts (Latin subsets actually used) | about 145 KB |
| First visit, total transfer | about 270 KB |
