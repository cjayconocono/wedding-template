# Design system

Tokens live in `src/assets/main.css`.

## Colour

| Token | Hex | Sampled from swatch image | Use |
|---|---|---|---|
| `cream` | #E8DCC5 | (fabric photo; folds vary) | Piña backgrounds |
| `champagne` | #D5C3A9 | #D4C2AA | Secondary surfaces |
| `toffee` | #A66A47 | #A16646 | Illustration, spine, large accents |
| `choco` | #462D20 | #482C20 | Text, dark bands |
| `gold` | #BC974C | #C2984E | Borders and ornament |
| `ivory` | #FAF6EE | added | Paper |
| `ink` | #7F4A2E | added | Small accent text |
| `cocoa` | #6B4B3A | added | Secondary text |
| `goldlight` | #DCC07F | added | Text on chocolate |

**Contrast rule:** gold and toffee fail WCAG AA for small text on cream, so use
them for decoration only. Small accent text uses `ink`.

## Type (self-hosted, SIL Open Font License)

| Role | Font |
|---|---|
| Names and section titles | Pinyon Script |
| Headings, labels, numerals | Cormorant Garamond (lining figures) |
| Body | Lora |

## Components and motifs

| Class / component | Purpose |
|---|---|
| `.pina` | Woven piña texture |
| `.paper` | Fine-grain ivory |
| `.framed` | Double gold rule |
| `.arch` | Capiz-window arch |
| `.eyebrow`, `.script` | Small caps label, script title |
| `.btn`, `.btn-solid` | Buttons (44px minimum height) |
| `Sampaguita`, `Monogram`, `Divider`, `WeddingIcon` | Original SVG art |

## Motion, spacing, breakpoints

- Section padding `clamp(4.5rem, 10vw, 8rem)`; content width 64rem.
- Hover 200ms, scroll reveal 900ms, envelope about 1.9s.
- `prefers-reduced-motion` removes motion and opens the envelope immediately.
- Breakpoints: 360px (timeline alternates), 480px (`xs`), 768px, 1024px.

The admin dashboard uses its own plain styles (`src/assets/admin.css`).
