# ApplyMundo – design rules

Brand: wordmark APPLY**MUNDO** (Bricolage Grotesque 800, "MUNDO" in coral) with the pin-and-globe mark (docs/logo.svg). The mark is a coral map pin whose head is a globe; on dark backgrounds use the pin alone, on light backgrounds the navy rounded square.

The site is a working tool for researchers: the list of open positions is the product. Every page starts with search and data, not with marketing copy. Decoration only appears when it carries information (the country map shows real counts).

## Colour (light / dark)

| Role | Light | Dark | Use |
|---|---|---|---|
| `--bg` | #f5f6f8 | #0b111c | page background |
| `--surface` | #ffffff | #131b29 | cards, filter panel |
| `--ink` | #0f1b2d | #e8edf5 | text, primary buttons |
| `--muted` | #566174 | #97a3b6 | secondary text (≥4.5:1 on surface) |
| `--line` | #e2e6ed | #243044 | borders, dividers |
| `--band` | #0f1b2d | #0f1b2d | top band behind search and map |
| `--coral` | #ff6b3d | #ff7a50 | map countries, score bars, focus ring; never small text on white |
| `--coral-ink` | #b23d15 | #ff9a78 | "New", deadline within 7 days (text) |
| `--coral-soft` | #ffe9e1 | #3a1f17 | background of "New" and urgent deadline pills |

One accent only (coral). No gradients, no glass, no decorative patterns.

## Type

- Headings: **Bricolage Grotesque** 700, tight tracking (-0.02em). Only the band headline and section titles.
- Text and UI: **IBM Plex Sans** 400/500/600, 15px base.
- Numbers (counts, scores, dates): **IBM Plex Mono** 500, so columns line up.

## Shape and spacing

- Radius: 10px for cards and inputs, 6px for chips and pills, 999px only for the count bubbles on the map.
- Spacing steps: 4, 8, 12, 16, 24, 32, 48.
- No drop shadows except a 1px border; cards lift with a border colour change on hover.

## Components

- **Position row**: title (link), meta line (institution · city · country code), small grey line (type · source · topics), "New" pill only when found in the last 7 days. Right side: scores A/B as thin bars with mono numbers, deadline in mono with days left, Applied tick, "View" button (ink).
- **Filters**: segmented buttons and selects in the left column on desktop, behind a "Filters" toggle on phones.
- **Focus**: 2px coral outline, 2px offset, on every interactive element.

## Copy

Plain and exact. Say what the score is (a comparison with profiles A and B), never imply it is personal to the visitor. No invented numbers, testimonials or logos.
