/** Drawn preview used when a project has no image. */
export type ProjectPreviewKind = 'letter-toy' | 'minimal';

export interface ProjectEntry {
  id: string;
  title: string;
  tagline: string;
  description: string;
  /** Internal React Router path inside personal-site */
  path?: string;
  /** Full-page path or external URL (e.g. /phrase-chain/ or https://atlas.kevinbelleville.com) */
  href?: string;
  external?: boolean;
  /** Controls whether the project is linked on the homepage and /projects */
  linked: boolean;
  preview: ProjectPreviewKind;
  /** Preview image; takes priority over the drawn preview */
  imageUrl?: string;
  /** Call to action, e.g. "Play today's puzzle" (falls back to "Open <title>") */
  cta?: string;
  tags: string[];
}

/**
 * Default project order & visibility before any Owner Studio overrides are saved in KV.
 * Add new mini web apps in /admin (or update defaults here).
 */
export const DEFAULT_PROJECTS: ProjectEntry[] = [
  {
    id: 'atlas-recap',
    title: 'Atlas Recap',
    tagline:
      'Turn a multi-stop travel itinerary into an animated vertical recap video.',
    description:
      'Plot your stops across a stylized map and export a smooth animated vertical route recap video ready to share with friends and family.',
    href: 'https://atlas.kevinbelleville.com',
    external: true,
    linked: true,
    preview: 'minimal',
    imageUrl: '/images/atlas-preview.webp',
    cta: 'Map a trip',
    tags: ['maps', 'travel', 'video'],
  },
  {
    id: 'flipside',
    title: 'Flipside',
    tagline:
      'Mobile film prints, Polaroid flips, and handwritten notes on the back.',
    description:
      'An interactive photo roll viewer modeled after opening an envelope of developed film prints—swipe through stacks, flip prints over to write handwritten notes on the back, spread photos on the table, or slide through a backlit 35mm negative reel.',
    href: 'https://flipside.kevinbelleville.com',
    external: true,
    linked: true,
    preview: 'minimal',
    imageUrl: '/images/flipside-preview.jpg',
    cta: 'Flip through prints',
    tags: ['35mm film', 'polaroid', 'handwritten notes'],
  },
  {
    id: 'phrase-chain',
    title: 'Phrase Chain',
    tagline:
      'Daily 6-word compound word ladder—connect the starting word to the target one link at a time.',
    description:
      'A daily word-bridge puzzle experiment: solve four hidden middle rungs connecting two anchor words before running out of letters or mistakes, with a full 365-day archive and spoiler-free share cards.',
    href: '/phrase-chain/',
    external: false,
    linked: true,
    preview: 'minimal',
    imageUrl: '/images/phrase-chain-preview.webp',
    cta: "Play today's puzzle",
    tags: ['daily puzzle', 'wordplay', '365 days'],
  },
  {
    id: 'redacted-chart',
    title: 'Redacted Chart',
    tagline:
      'Study the shape of the curves and un-redact the chart headline and legend.',
    description:
      'Redactle meets data journalism: un-redact the headline, subtitle, Y-axis, and legend of iconic charts by guessing single words, isolating curves, and using anti-slog clues, with daily & archive editions.',
    href: '/redacted-chart/',
    external: false,
    linked: false,
    preview: 'minimal',
    imageUrl: '/images/redacted-chart-preview.webp',
    cta: "Solve today's chart",
    tags: ['daily puzzle', 'data journalism', 'svg charts'],
  },
  {
    id: 'letter-toy',
    title: 'Letter Scrambler',
    tagline: 'Drag big bold serif tiles to hunt for anagrams & pangrams.',
    description:
      'Type any word or phrase, rearrange the letters by dragging (mouse or touch), check A–Z pangram coverage, and pin favorite combinations.',
    path: '/projects/letter-toy',
    external: false,
    linked: false,
    preview: 'letter-toy',
    cta: 'Scramble some letters',
    tags: ['wordplay', 'touch + mouse', 'client-side'],
  },
];

export const projects = DEFAULT_PROJECTS;
