# Reference website audit

Reference: <https://www.youareinvited.co/>
Date: 2026-12-08

## Access

| Method | Result |
|---|---|
| Automated page fetcher | HTTP 403 Forbidden |
| Ordinary Playwright Chromium, one visit, default settings, no stealth | HTTP 200 |

## What was observed

![Reference homepage](audit/youareinvited-home-2026-12-08.png)

The whole homepage (title "Home - You Are Invited") is:

1. A script-lettered graphic reading "more samples soon".
2. The line "For more details, visit our".
3. A single button to a Facebook page.

The only link on the page goes to Facebook. **No wedding templates, demos,
envelope animation, sections, RSVP, gallery or music were publicly available.**

The only design traits visible were a white background, a flourished script
graphic and a single muted wine accent. Nothing was copied from the site.

## Consequence

Visual fidelity to this reference **cannot be assessed**. No feature of it has
been inspected beyond the placeholder above.

## Design sources actually used

| Source | What it drives |
|---|---|
| "Final Wedding Details" sheet (attached image) | Date, venues, time, theme, five-colour palette |
| Wedding timeline screenshot (attached image) | Central spine, alternating illustrated events, script title |
| Written project brief | Section list, behaviour, features |

## Implementation plan derived from those sources

| Pattern | Implementation |
|---|---|
| Invitation cover | Envelope with D&R wax seal, flap and card reveal |
| Script title over fine-line art | Pinyon Script headings with original SVG line icons |
| Vertical timeline | Central spine, alternating sides, single column on small phones |
| Heritage motif | Capiz-window arches, calado (drawn-thread) borders, sampaguita sprigs |

If a specific sample invitation link becomes available, repeat this audit
against it and revise the design.
