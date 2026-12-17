export interface ProjectEntry {
  id: string;
  title: string;
  tagline: string;
  description: string;
  /** Internal React Router path inside personal-site */
  path?: string;
  /** Full-page path routed to a sibling Cloudflare Worker (e.g. /photos/) */
  href?: string;
  status: 'live' | 'coming-soon';
  tags: string[];
}

/**
 * Add new mini web apps here and register a matching <Route> in src/App.tsx
 * (or set `href` for a sibling Worker mounted on kevinbelleville.com).
 */
export const projects: ProjectEntry[] = [
  {
    id: 'film-prints',
    title: '4×6 Film Prints',
    tagline: 'Flip through 4×6 & Polaroid photo rolls, spread them on a desk, or inspect uncut 35mm negatives.',
    description:
      'An interactive photo roll viewer modeled after opening an envelope of developed film prints—swipe through stacks, flip prints over to write handwritten notes on the back, spread photos on the table, or slide through a backlit Kodak Portra 400 negative reel.',
    href: '/photos/',
    status: 'live',
    tags: ['4×6 & polaroid', '35mm reel', 'handwritten notes'],
  },
  {
    id: 'phrase-chain',
    title: 'Phrase Chain',
    tagline: 'Bridge six everyday words in five minutes — each adjacent pair forms a common phrase.',
    description:
      'A daily word-bridge puzzle experiment: solve four hidden middle rungs connecting two anchor words before running out of letters or mistakes, with archive mode and spoiler-free share cards.',
    href: '/phrase-chain/',
    status: 'live',
    tags: ['daily puzzle', 'wordplay', 'experiment'],
  },
  {
    id: 'redacted-chart',
    title: 'Redacted Chart',
    tagline: 'Deduce real-world data journalism charts from their curves, years, and magnitudes.',
    description:
      'Redactle meets data journalism: un-redact the headline, subtitle, Y-axis, and legend of iconic charts by guessing single words, isolating curves, and using anti-slog clues, with daily & archive editions.',
    href: '/redacted-chart/',
    status: 'live',
    tags: ['daily puzzle', 'data journalism', 'svg charts'],
  },
  {
    id: 'letter-toy',
    title: 'Letter Scrambler',
    tagline: 'Drag big bold serif tiles to hunt for anagrams & pangrams.',
    description:
      'Type any word or phrase, rearrange the letters by dragging (mouse or touch), check A–Z pangram coverage, and pin favorite combinations.',
    path: '/projects/letter-toy',
    status: 'live',
    tags: ['wordplay', 'touch + mouse', 'client-side'],
  },
];
