export interface ProjectEntry {
  id: string;
  title: string;
  tagline: string;
  description: string;
  path?: string;
  status: 'live' | 'coming-soon';
  tags: string[];
}

/**
 * Add new mini web apps here and register a matching <Route> in src/App.tsx.
 */
export const projects: ProjectEntry[] = [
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
  {
    id: 'your-next-app',
    title: 'Local File Studio (Slot Ready)',
    tagline: 'Placeholder slot for your upcoming local-first web app.',
    description:
      'Ready to wire up your existing app—processes files right in the browser with zero server uploads. Drop the component into src/projects/ and register its route.',
    status: 'coming-soon',
    tags: ['local-only', 'next up'],
  },
];
