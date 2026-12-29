export interface Musing {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  body: string;
}

const rawFiles = import.meta.glob<string>('../content/musings/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function parseFrontmatter(raw: string): {
  meta: Record<string, string>;
  body: string;
} {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { meta: {}, body: raw.trim() };
  }

  const meta: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();
    meta[key] = value;
  }

  return { meta, body: match[2].trim() };
}

export const musings: Musing[] = Object.entries(rawFiles)
  .map(([path, raw]) => {
    const slug = path.split('/').pop()?.replace(/\.md$/, '') ?? 'untitled';
    const { meta, body } = parseFrontmatter(raw);
    const tags = meta.tags
      ? meta.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    return {
      slug,
      title: meta.title || slug,
      date: meta.date || '1999-01-01',
      summary: meta.summary || '',
      tags,
      body,
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date));

export function getMusingBySlug(slug: string): Musing | undefined {
  return musings.find((m) => m.slug === slug);
}

export function formatDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function estimateReadMinutes(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
