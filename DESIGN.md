# DESIGN.md — kevinbelleville.com (Claude / Warm Parchment Editorial)

Shared design system for **kevinbelleville.com** (`personal-site`) and **kevinbelleville.com/photos/** (`film-prints-app`), adapted from the Claude / Anthropic `DESIGN.md` aesthetic.

## 1. Visual Theme & Atmosphere
A quiet, warm-canvas editorial interface inspired by quality archival parchment, thoughtful typography, and tactile printed artifacts. Avoid stark cold `#ffffff` or sterile slate grays—use tinted cream paper canvases, deep charcoal ink, hairline warm borders, and a restrained terracotta accent.

## 2. Color Palette & Roles

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Parchment Canvas** | `--bg` | `#faf9f5` | Primary page canvas across personal site & photo desk |
| **Soft Surface** | `--bg-subtle` | `#f5f0e8` | Inputs, subtle pills, recessed panels, subtle desk gradient |
| **Warm Card Surface** | `--surface-warm` | `#efe9de` | Hover states, grouped metadata strips, tactile containers |
| **Crisp Paper Surface** | `--surface` | `#fffdf9` | Cards, modals, floating pills, 4×6 & Polaroid photo paper |
| **Deep Ink** | `--ink-strong` | `#141413` | Primary headlines, primary CTA buttons, brand mark |
| **Body Ink** | `--ink` | `#3d3d3a` | Paragraphs, primary UI text, labels |
| **Muted Ink** | `--muted` | `#6c6a64` | Secondary captions, timestamps, mono metadata |
| **Hairline Border** | `--border` | `#e6dfd8` | 1px dividers, card outlines, sticky header rule |
| **Strong Border** | `--border-strong` | `#d8cfc4` | Interactive hover borders, active inputs |
| **Primary Accent** | `--accent` | `#cc785c` | Links, active nav indicators, subtle editorial highlights |
| **Accent Hover** | `--accent-hover` | `#a9583e` | Link hover, active terracotta controls |
| **Accent Soft** | `--accent-soft` | `#f6e8e1` | Active pills, soft callouts, badge fills |
| **Darkroom Surface** | `--darkroom` | `#141210` | Backlit lightbox mode for uncut 35mm Portra 400 negatives |

## 3. Typography Rules
- **Display / Headlines (`h1`, `h2`, `h3`, brand wordmark):** `Fraunces`, Georgia, serif — weight `600`–`700`, tight letter-spacing (`-0.02em`), line-height `1.2`.
- **Body & Controls:** `Inter`, system sans — `16px` base (`14px`–`15px` compact UI), line-height `1.65`, `-webkit-font-smoothing: antialiased`.
- **Metadata / Lab Stamps / Counters:** `IBM Plex Mono`, `JetBrains Mono`, monospace — uppercase small tracking (`0.12em`–`0.16em`), `tabular-nums`.

## 4. Layout, Geometry & Elevation
- **Shared Top Navigation:** Sticky translucent parchment bar (`rgba(250, 249, 245, 0.88)` + `backdrop-filter: blur(12px)` + `1px solid #e6dfd8`) with the `* kevin.web` serif wordmark on the left and clean lowercase links (`home`, `musings`, `projects`, `photos`, `guestbook`).
- **Borders & Radii:** Prefer crisp `1px solid #e6dfd8` hairline borders and surface tone shifts over heavy drop shadows. Cards use `14px` radius, interactive controls `8px`–`10px`, pills `9999px`.
- **Tactile Exceptions:** Physical 4×6 prints, Polaroids, Kraft envelopes, and the backlit darkroom Film Reel retain realistic paper/film depth so the photos stay the centerpiece.

## 5. Do's and Don'ts
- **Do** use warm parchment (`#faf9f5`) and terracotta (`#cc785c`) consistently across both Workers so navigating between `/` and `/photos/` feels seamless.
- **Do** use standard `<a href="/photos/">` and `<a href="/">` links across the Worker boundary between `personal-site` and `film-prints-app`.
- **Don't** introduce cold neon blues, generic purple gradients, or heavy black outlines.
