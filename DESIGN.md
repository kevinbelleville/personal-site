# Design: kevinbelleville.com

The overview. Details live in:

- [Colors](docs/design/colors.md): palette, roles, contrast
- [Components](docs/design/components.md): what each piece looks like and when to use it
- [Mechanisms](docs/design/mechanisms.md): how navigation, content and interactions behave

`src/styles/global.css` is the source of truth. If a doc and the CSS disagree, fix the doc.

## Idea

A quiet, warm notebook. Paper tones, a bookish serif, one terracotta accent. The projects supply the personality; the site around them stays calm.

## Principles

1. **Show the real thing.** Projects use real screenshots, not decorative drawings.
2. **No dead ends.** Never link to an empty section. Every empty or missing page offers a way onward.
3. **Speak to visitors.** No storage names, file formats, slugs or build details on public pages.
4. **One accent.** Terracotta marks links, primary actions and the current page. Pastels are for backgrounds and hover.
5. **Everyone can play.** Anything that can be dragged can also be tapped and used from a keyboard.

## Typography

| Family | Token | Used for |
| :-- | :-- | :-- |
| Fraunces | `--font-serif` | Headings, wordmark, letter tiles, quotes |
| Inter | `--font-sans` | Body text, navigation, buttons, form labels |
| IBM Plex Mono | `--font-mono` | Dates, tags, captions, hero buttons, word chips |

| Role | Desktop | Phone |
| :-- | :-- | :-- |
| Page title (`.display-heading`, `.home-hero-title`) | 44/50 | 30/36 |
| Message title (`.section-heading`) | 32/38 | 24/30 |
| Featured project title | 28/34 | 24/30 |
| Section title (`.editorial-section-title`) | 24/30 | same |
| Card title | 20/28 | same |
| Article text | 17/28 | same |
| Page intro (`.hero-copy`) | 17/28 | 15/24 |
| Body and card text | 15/24 | same |
| Navigation, buttons, card links | 14/20 | same; menu links 16 |
| Metadata, tags, captions | 13 | same |

13px is the floor for text people need to read. The only exceptions are the letter tiles' corner numbers (11px) and the alphabet tracker and a few admin details (12px).

## Layout

- Content is at most 1024px wide (`--max-width`), with 32px side padding, or 16px on phones.
- One breakpoint: below 768px, grids become one column and the menu collapses.
- Articles are at most 65 characters wide.
- Homepage sections are 48px apart, or 36px on phones.

## Shape and depth

| Token | Value | Used for |
| :-- | :-- | :-- |
| `--radius-sm` | 6px | Hero buttons, list rows |
| `--radius` | 10px | Buttons, fields, project images |
| `--radius-md` | 12px | Letter tiles, inner panels |
| `--radius-lg` | 16px | Cards |
| `9999px` | full | Tags, chips, menu button |

Separate things with a 1px `--outline-variant` line or a shift in paper tone. Shadows stay barely visible, except on the tile being dragged.

## Motion

- Color changes take 120ms.
- The hero photo drifts slowly over 14 seconds, and stops for people who prefer reduced motion.
- Avoid adding other ambient motion.

## Voice

First person, plain and friendly. Link labels say what happens: "Play today's puzzle", not a web address. Hero buttons and small section notes are lowercase; headings and navigation use capitals.

## Avoid

- A second accent color, cold blues or heavy black outlines
- Pure white as a page background (white is for cards and fields)
- One-off inline styles; use an existing class or add one
- Labeling a generated image as a photograph
