# DESIGN.md: Color System and Usage Guide

Project: online academy platform (working name: Timhirt)
Purpose: a palette-first guide that makes any screen, in any layout, look like the same professional product. It defines the colors, where each one goes, and how much of it to use. It deliberately does not dictate layouts: the agent building the UI is free to redesign screens, components and structure however it judges best, as long as it respects the fixed rules below.

This version replaces the earlier exercise-book concept.

---

## 1. The idea in one paragraph

Deep navy carries authority and structure. Slate blue supports it for secondary emphasis. Warm cream and sand soften the page so it feels human and not like a cold dashboard. White and off-white keep reading surfaces clean. The result is calm, credible and warm, suitable for a learning platform that wants to look trustworthy to students and to employers who read their certificates.

---

## Fixed rules and creative freedom

The agent (human or AI) that builds the interface has **full creative freedom over the UI**. This file protects the brand and usability, not a specific layout.

### Fixed: do not change without updating this file

| Area | Rule |
|---|---|
| Colors | Only the palette and tokens in this file. No new accent colors, no gradients |
| Contrast and accessibility | 4.5:1 for text, 3:1 for large text and UI borders; visible focus; 44 px touch targets; status never shown by color alone |
| Responsiveness | Works from 360 px phones up to desktop; mobile is designed first |
| Languages | English and Amharic both supported, with text that can grow by 30% |
| Performance | Lightweight pages: no heavy hero images or video backgrounds, fonts subset, images compressed |
| Tokens | Components use tokens, never raw hex values |
| Behavior | Redesigns must not break flows, permissions or data rules (for example, correct quiz answers stay on the server) |

### Free: the agent may change these however it wants

- Page layouts, section order, grids and navigation structure.
- Component shapes, sizes and interaction patterns (tabs, drawers, cards, lists, steppers).
- Typography choices, as long as body text stays highly readable and Ethiopic script is supported.
- Icon style, illustration style, spacing scale, density, and motion (respecting reduced-motion settings).
- Page copy and microcopy tone, empty states, onboarding flows.
- Adding, merging or removing sections and screens when it improves the experience.
- Restyling any existing screen, including ones that already look acceptable.

### Quality bar for free choices

1. **Consistent within the product.** Once a pattern is chosen (for example how cards or tables look), reuse it everywhere.
2. **Clear hierarchy.** One main action and one main heading per view, with obvious next steps.
3. **Intentional, not templated.** Prefer decisions that fit an academy for Ethiopian learners over generic SaaS layouts. Avoid decoration that carries no meaning.
4. **Verified.** Check every changed screen at 360 px, at desktop width, in dark mode, and with Amharic text.
5. **Logged.** When the agent introduces or changes a pattern, it adds a line to the Pattern log at the end of this file.

---

## 2. Core palette

| Role | Name | Hex | Alternate | Token |
|---|---|---|---|---|
| Primary brand | Deep navy | `#1D3557` | `#28466E` | `--brand` |
| Secondary accent | Slate blue | `#3B5F8A` | `#4A6FA5` | `--slate` |
| Warm accent (light) | Cream | `#F7F4EC` | | `--sand` |
| Warm accent (deeper) | Sand | `#E4DAC6` | | `--sand-2` |
| Surface | White | `#FFFFFF` | | `--bg` |
| Soft surface | Off-white | `#F8FAFC` | | `--soft` |
| Body text | Charcoal navy | `#1E293B` | | `--ink` |

Use `#1D3557` as the default navy, since white text on it has the highest contrast. Use `#28466E` where you want a slightly lighter navy, for example on large panels or illustrations. Do the same with slate: `#3B5F8A` by default, `#4A6FA5` for larger shapes.

### Supporting tokens (derived, use these instead of inventing new colors)

| Purpose | Hex | Token |
|---|---|---|
| Secondary text | `#566074` | `--mut` |
| Borders, dividers | `#E2E6EC` | `--line` |
| Navy pressed/hover | `#162A47` | `--brand-hover` |
| Navy tint (selected rows, active nav) | `#EAEFF6` | `--brand-50` |
| Slate tint (hover, soft badges) | `#EEF3F9` | `--slate-50` |
| Success | `#18794E` | `--ok` |
| Success tint | `#E5F3EC` | `--ok-50` |
| Error | `#B42318` | `--bad` |
| Error tint | `#FBEAE8` | `--bad-50` |
| Warning text on cream | `#8A5A00` | `--warn` |
| Warning tint | `#FFF4DB` | `--warn-50` |

---

## 3. How much of each color (the proportions)

```
~60%  White, off-white and text    the page itself, reading areas, forms
~25%  Cream / sand                 hero areas, callouts, quiz panels, highlights
~12%  Navy                         headings, primary buttons, one dark band per page
~3%   Slate blue                   links, sub-headers, secondary accents
```

Rules of thumb:
- A page has **one dominant dark moment** at most (a navy banner or a navy hero), not several.
- Cream is for **warmth and grouping**, never for text.
- Slate is a supporting voice. If slate and navy compete for attention in the same area, remove slate.

---

## 4. Role map: where each color goes

| Element | Color |
|---|---|
| Page background | `--bg` white (or `--soft` for alternating sections) |
| Hero or intro area | `--sand` cream with `--sand-2` bottom border |
| Page title, section headings (H1, H2) | `--brand` navy |
| Sub-headers (H3, card titles, labels) | `--slate` slate blue |
| Body text | `--ink` |
| Secondary text, captions, metadata | `--mut` |
| Primary button | Fill `--brand`, text white |
| Secondary button | Transparent, 1px `--brand` border, navy text |
| Quiet button or link | `--slate` text, underline on hover |
| Links in body text | `--slate`, underlined |
| Active nav item, selected row | `--brand-50` background, navy text, 3px navy left rule |
| Callout, tip, instructor note | `--sand` background, 1px `--sand-2` border, 3px navy left rule |
| Cards | White, 1px `--line` border (no heavy shadows) |
| Key banner or final call to action | `--brand` background, white text, cream button |
| Footer | `--soft` background, `--line` top border |
| Focus ring | 3px `--brand`, 2px offset (use `--slate` on navy backgrounds) |
| Completed or passed | `--ok` with a check icon and a text label |
| Error or failed | `--bad` with an icon and a text label |

Never rely on color alone. Success and error always carry an icon and words.

---

## 5. Component recipes

### Buttons
- **Primary:** `background: var(--brand); color: #fff;` hover `--brand-hover`; height 46 px; radius 4 px; label is a verb ("Enroll for ETB 1,200").
- **Secondary:** `border: 1px solid var(--brand); color: var(--brand); background: transparent;` hover `--brand-50`.
- **On navy backgrounds:** use a cream button (`--sand` background, navy text).
- One primary button per view area.

### Tables (admin and instructor dashboards)
- Header row: `--brand` background, white text, 600 weight.
- Body rows: white, 1px `--line` separators, no zebra striping.
- Row hover: `--slate-50`. Selected row: `--brand-50`.
- Totals row: `--sand` background, bold.
- Sort indicator and column actions in `--slate`.

### Forms
- Field: white background, 1px `#9AA3B5` border, 4px radius, 48 px height, label above in `--ink` 600.
- Focus: 3px `--brand` outline. Error: `--bad` border plus message and icon below.
- Helper text in `--mut`.

### Cards and thumbnails
- Cards are white with a 1px `--line` border; on cream sections they stay white so they lift off the background.
- Course thumbnails use a flat fill from the cover set below, white title text, no gradients.

### Quizzes
- Question panel: `--sand` background with `--sand-2` border.
- Options: white rows, 2px `--line` border; selected: `--brand` border and `--soft` fill.
- Result: passed uses `--ok` and `--ok-50`; not passed uses `--bad` and `--bad-50`, each with text.

### Progress
- Track `--line`, fill `--brand` for in-progress, `--ok` when complete.
- Always show a label ("8 of 24 lessons").

### Tags and badges
- Neutral tag: 1px `--line` border, `--mut` text.
- Info badge: `--slate-50` fill, `--slate` text.
- Status badges use the success, error and warning tints with matching text colors.

### Navigation bar
- White background, 1px `--line` bottom border, navy wordmark, text links in `--ink`, active link in `--brand`.

### Hero and banners
- Hero: cream background, navy headline, `--mut` supporting paragraph, one primary button.
- Closing banner: navy background, white headline, cream button.

---

## 6. Course cover and chart colors

### Cover fills (white text on all)

| Name | Hex | Contrast with white (approx.) |
|---|---|---|
| Deep navy | `#1D3557` | 12:1 |
| Navy | `#28466E` | 9:1 |
| Slate | `#3B5F8A` | 6.6:1 |
| Soft slate | `#4A6FA5` | 5.1:1 |
| Charcoal | `#1E293B` | 14:1 |
| Sand brown | `#6B5D3F` | 6.4:1 |

Assign the cover color automatically from the course id so the catalog looks varied but consistent. Keep at most two sand-brown covers in a grid of six.

---

## 10. Implementation tokens

### CSS

```css
:root {
  --bg: #FFFFFF;
  --soft: #F8FAFC;
  --ink: #1E293B;
  --mut: #566074;
  --line: #E2E6EC;

  --brand: #1D3557;
  --brand-hover: #162A47;
  --brand-50: #EAEFF6;
  --slate: #3B5F8A;
  --slate-50: #EEF3F9;
  --sand: #F7F4EC;
  --sand-2: #E4DAC6;

  --ok: #18794E;  --ok-50: #E5F3EC;
  --bad: #B42318; --bad-50: #FBEAE8;
  --warn: #8A5A00; --warn-50: #FFF4DB;

  --radius-sm: 4px;
  --radius-md: 8px;
  --focus: 0 0 0 2px var(--bg), 0 0 0 5px var(--brand);
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #0F1424; --soft: #171D33; --ink: #EEF1F8; --mut: #A3ACC2; --line: #2A3150;
    --brand: #9DB0FF; --brand-hover: #BBCBFF; --brand-50: #24355E;
    --slate: #8FB0E8; --slate-50: #1E2A47;
    --sand: #1A2236; --sand-2: #2A3550;
    --ok: #6FD3A0; --bad: #FF8A80;
  }
}
```

---

## Pattern log

| Date | Screen or component | Change | Reason |
|---|---|---|---|
| 2026-11-22 | Global Theme & All Screens | Replaced school exercise book concept with Timhirt authoritative palette (Deep Navy, Slate Blue, Warm Cream, Charcoal Ink) | Professional, credible, employer-grade aesthetic suitable for all ages and anytime learning |
| 2026-11-22 | Typography System | Migrated all headings, titles, and body to bold Lexend typography | Match exact Figma Ethiopian Learning Academy specifications for hyper-legibility and modern geometric authority |
