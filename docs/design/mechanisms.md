# Mechanisms

How the site behaves. It is a React single-page app served by a Cloudflare Worker, which also provides `/api/*`.

## Pages

| Address | Page |
| :-- | :-- |
| `/` | Hero, projects, musings, about |
| `/projects` | All linked projects, in detail |
| `/projects/letter-toy` | Letter Scrambler |
| `/musings`, `/musings/:slug` | List and article |
| `/admin` | Owner Studio |

Phrase Chain and Redacted Chart share the domain but are separate apps, as are Atlas Recap and Flipside on their own subdomains. Their headers are maintained in their own projects. Some link back to `/#apps`, `/#musings` and `/#about`, so keep those section ids.

## Navigation and scrolling

- Projects, Musings and About all scroll to their homepage section. `/projects` and `/musings` open from the link beside each section heading.
- New pages start at the top. Back and forward restore the earlier position.
- Section links wait for content to load, then scroll until the section fills the screen.
- `.site-shell` must use `overflow-x: clip`. With `hidden`, the header stops sticking.

## Homepage sections (`src/lib/useSectionScroll.ts`)

| Input | Behavior |
| :-- | :-- |
| Mouse wheel, trackpad, arrow and page keys | One flick or press glides one section |
| Section links | Glide to that section; from another page, open directly on it |
| Touch | The browser's own scroll snapping |
| Reduced motion | Normal scrolling: no snapping or glides |

- The glide is a spring: it eases in, lands softly and keeps its speed when you reverse. `STIFFNESS` sets how fast it lands.
- Trackpad momentum after a flick is ignored. Only a clear rise in speed counts as the next flick.
- Sections taller than the screen scroll normally until their edge.
- The color blend is the only effect. Each section has a screen-sized sheet of color, and only its opacity changes while scrolling, which keeps it smooth. Don't animate the page background or the content instead.

## Musings visibility

Posts come from two places: Markdown files in `src/content/musings/` and posts written in Owner Studio (stored in `MUSINGS_KV`). A stored post replaces a file with the same slug, and either kind can be hidden or removed in Owner Studio.

| State | What visitors see |
| :-- | :-- |
| Loading | No musings section or menu link yet |
| None visible | Section, menu link and hero button stay hidden; `/musings` shows a message |
| One or more | Everything appears |

The check is `hasMusings` in `src/lib/musingsContext.tsx`.

## Projects

Defaults are in `src/projects/registry.ts`. Once projects are saved in Owner Studio, the stored list replaces the defaults **completely**, so later edits to the registry won't show.

| Field | Effect |
| :-- | :-- |
| `linked` | Shows or hides the project. Hidden ones still work by direct address |
| `imageUrl` | Card image |
| `cta` | Link label; falls back to "Open <title>" |
| `preview` | Drawing used without an image: `letter-toy` or `minimal` |
| `external` | Opens in a new tab |

List order is display order, and the first project is the one that gets featured.

## Titles and sharing

- `usePageMeta(title, description)` sets the browser title and description. Call it on every page.
- Shared links always show the site-wide card from `index.html` and `public/images/share-card.png`, because most link previews don't run JavaScript. Per-post cards would need the Worker to write the tags.

## Letter Scrambler

| Input | Move a tile | Swap two tiles |
| :-- | :-- | :-- |
| Mouse or touch | Drag | Tap one, then the other |
| Keyboard | Left and right arrows | Enter or Space on one, then the other |

- A press becomes a drag after 6px of movement.
- Focus follows the moved tile, and moves are announced to screen readers.
- Text is limited to 64 characters. Pinned words last until the page is closed.
- Anagrams come from a small built-in word list, so some real words won't be found.

## Owner Studio

- On the live site, Cloudflare Access handles sign-in and the Worker checks it on every admin request.
- Under `npm run dev` there is no Worker, so changes save only in that browser.
