# Colors

Defined as CSS variables at the top of `src/styles/global.css`. Use the variable, never the hex value.

## Core

| Token | Hex | Role |
| :-- | :-- | :-- |
| `--surface` | `#faf6f0` | Page background |
| `--surface-container-lowest` | `#ffffff` | Cards, secondary buttons |
| `--surface-bright` | `#fefcf9` | Text fields, admin cards |
| `--surface-container-low` | `#f4f0ea` | Footer, recessed panels, tags |
| `--on-surface` | `#211a14` | Headings and strong text |
| `--on-surface-variant` | `#55433e` | Body text, captions, inactive navigation |
| `--outline-variant` | `#d2c4ba` | Hairlines and card borders |
| `--outline` | `#88726d` | Stronger borders, tile numbers |
| `--primary` | `#96452d` | Terracotta: links, primary buttons, current page, focus ring |
| `--on-primary-container` | `#5b1a06` | Hover for primary buttons and links |

## Pastels

Backgrounds only. Each has a matching text color.

| Background | Hex | Text | Used for |
| :-- | :-- | :-- | :-- |
| `--peach-wash` | `#ffede4` | `--on-peach-wash` | Hover, quotes, picked tile, page gradient |
| `--lavender-wash` | `#f4effc` | `--on-lavender-wash` | Hover, page gradient |
| `--buttercream-soft` | `#fff0c7` | `--on-buttercream-soft` | Letter tiles, active word chip |
| `--secondary-container` | `#ddf8dc` | `--on-secondary-container` | Success, letters used |
| `--error-container` | `#ffdad6` | `--on-error-container` | Errors |

Lists of musings rotate peach, lavender and buttercream on hover.

## Homepage sections

Each homepage section has one background, set by `--section-bg` under `[data-section='…']`. The same rule redefines the text tokens, so cards, links, the header and the footer recolor themselves.

| Section | Background | Text |
| :-- | :-- | :-- |
| Intro | `--surface` | Standard |
| Projects | `--terracotta-light` `#d08a72` | `--on-surface`, `--on-terracotta-light` `#3b1a0e` |
| Musings | `--lavender-wash` | Standard |
| About | `#211a14`, panels `#2b221b` | `#faf6f0`, `#d2c4ba` |

Never put white text on `--terracotta-light`: it only reaches 2.8.

## Contrast

Measured ratios. WCAG AA needs 4.5 for normal text and 3 for control outlines.

| Pair | Ratio | Result |
| :-- | :-- | :-- |
| `--on-surface` on `--surface` | 15.9 | Pass |
| `--on-surface-variant` on `--surface` | 8.6 | Pass |
| White on `--primary` | 6.6 | Pass |
| `--primary` on `--surface` | 6.1 | Pass |
| `--on-surface` on `--terracotta-light` | 6.2 | Pass |
| `--on-terracotta-light` on `--terracotta-light` | 5.6 | Pass |
| `#d2c4ba` on `#211a14` | 10.1 | Pass |
| `--outline` on `--surface` | 4.2 | Borders only, not normal text |
| `--outline-variant` on white | 1.7 | Decorative lines only |

**Known gap:** text fields use `--outline-variant` for their border, which is faint. Switching it to `--outline` would fix that.

## Page gradient

On every page except the homepage, `.ambient-wash` runs peach → page background → lavender behind the top 24rem (18rem on phones) and fades out at the bottom. It should never end in a visible edge.

## Older names

Aliases such as `--bg`, `--muted` and `--accent` still point to these colors. Use the names above in new code. The site has no dark theme; only the About section is dark.
