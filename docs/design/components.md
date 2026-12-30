# Components

Styles are in `src/styles/global.css`. Shared React components are in `src/components/`.

## Header (`Layout.tsx`)

- Stays at the top while scrolling: 61px tall, translucent paper with a hairline below.
- Terracotta dot and the `kevinbelleville.com` wordmark on the left; Projects, Musings and About on the right.
- The current page is terracotta and marked with `aria-current`. On the homepage, the link for the section on screen is highlighted, and underlined on terracotta, where color alone doesn't show.
- On the homepage it is solid and takes the color of the section behind it.
- Below 768px the links move into a drawer behind a labeled "Menu" button.

## Footer (`Layout.tsx`)

Copyright, city and a thank-you. The middle dot is a deliberately quiet link to `/admin`.

## Homepage section (`.home-section`)

- At least one full screen tall. Taller content grows the section.
- Holds a `.home-section-tint` (its sheet of color) and a `.home-section-inner` (its content, at the normal page width).
- Needs an `id` and a `data-section` for its colors.
- Only the color and height are special. Type, buttons and cards are the same as everywhere else.
- The last section leaves room for the footer, so both fit on one screen.

## Project card (`ProjectCard.tsx`)

Use `ProjectGrid`; it is the only way projects are listed.

- **Contents:** 16:10 image, title, description, link label. The whole card is one link.
- **Featured:** with an odd number of projects, the first is full width with its image beside the text, so the grid never has a gap.
- **Homepage on laptop-height screens (up to 1040px):** the smaller cards put text beside the image, so every project fits on one screen.
- **Detailed:** `/projects` shows the long description and tags. The homepage shows the tagline.
- **Hover:** terracotta image border and title, underlined link label.
- **Arrows:** `→` stays in this tab, `↗` opens a new one (also announced to screen readers).
- **No image:** falls back to letter tiles or the project's title.

Images should be real screenshots, 16:10 and at least 1280px wide, in WebP, stored in `public/images/`.

## Musing card and row

- **Card** (`.feature-card`): date and reading time, title, summary, tags. Used on `/musings` and under articles.
- **Row** (`.compact-musing-row`): date, title, reading time. Used on the homepage.

## Buttons

| Class | Use |
| :-- | :-- |
| `.btn` | Default: white with a hairline border |
| `.btn-primary` | The one main action in an area |
| `.btn-sm` | Minor tools, such as Reverse and Reset |
| `.btn-highlight` | Save-like extras, such as Pin |
| `.hero-cta-primary`, `.hero-cta-secondary` | Homepage hero only; mono and lowercase |

Disabled buttons fade to 45%. Admin has its own `.admin-btn` set.

## Tags and chips

- `.pill` is a label and is never clickable. Color variants show status.
- `.seed-pill` and `.word-chip` are clickable word choices in the Letter Scrambler.

## Fields

`.input` with a visible `.field-label` above it. Focus turns the border terracotta. Text is 16px on touch screens so iPhones don't zoom in.

## Message card

`.editorial-card.message-card` holds empty and not-found states: a title, one sentence, one button onward.

## Article (`.prose-article`)

Meta line, title, summary and tags, then the body. Quotes sit on peach in serif type.

## Letter tile

56×64px, or 48×56px on phones. Serif letter on buttercream with its position in the corner.

| State | Look |
| :-- | :-- |
| Hover | Lifts 2px |
| Picked | Peach with a terracotta ring |
| Dragging | Faded in place, with a raised copy under the pointer |

## Accessibility rules

- Keyboard focus shows a 2px terracotta outline. Don't remove it without a replacement.
- Buttons, menu links and chips are at least 44px tall on phones and touch screens.
- Use `.visually-hidden` for text meant only for screen readers.
