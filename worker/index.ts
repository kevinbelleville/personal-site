interface StoredMusing {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  body: string;
  createdAt: string;
  updatedAt?: string;
}

type ProjectPreviewKind = 'letter-toy' | 'minimal';

interface StoredProject {
  id: string;
  title: string;
  tagline: string;
  description: string;
  href?: string;
  path?: string;
  external?: boolean;
  linked: boolean;
  preview: ProjectPreviewKind;
  imageUrl?: string;
  cta?: string;
  tags: string[];
}

interface AccessJwk extends JsonWebKey {
  kid?: string;
}

interface AccessJwtHeader {
  alg?: string;
  kid?: string;
  typ?: string;
}

interface AccessJwtPayload {
  aud?: string | string[];
  iss?: string;
  exp?: number;
  nbf?: number;
  iat?: number;
  email?: string;
  sub?: string;
}

type AccessAuthResult =
  | { ok: true; email: string }
  | { ok: false; status: number; configured: boolean; error: string };

type WorkerEnv = Env & {
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  ACCESS_ALLOWED_EMAIL?: string;
};

const MUSINGS_KEY = 'musings_entries_v1';
const MUSINGS_HIDDEN_KEY = 'musings_hidden_v1';
const MAX_MUSINGS = 200;

const PROJECTS_KEY = 'site_projects_v1';
const MAX_PROJECTS = 30;

const JWKS_CACHE_TTL_MS = 10 * 60 * 1000;
const CLOCK_SKEW_SECONDS = 30;

let cachedJwks: { teamDomain: string; keys: AccessJwk[]; fetchedAt: number } | null = null;

const ALLOWED_PREVIEWS = new Set<ProjectPreviewKind>(['letter-toy', 'minimal']);

function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

async function readJsonArray<T>(
  kv: KVNamespace,
  key: string,
  eventName: string
): Promise<T[]> {
  const raw = await kv.get(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch (err) {
    console.error(
      JSON.stringify({
        event: eventName,
        error: err instanceof Error ? err.message : String(err),
      })
    );
    return [];
  }
}

async function readProjects(kv: KVNamespace): Promise<StoredProject[] | null> {
  const raw = await kv.get(PROJECTS_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredProject[]) : null;
  } catch (err) {
    console.error(
      JSON.stringify({
        event: 'projects_parse_error',
        error: err instanceof Error ? err.message : String(err),
      })
    );
    return null;
  }
}

function base64UrlToUint8Array(input: string): Uint8Array {
  const padded = input
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(input.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeJwtPart<T>(segment: string): T | null {
  try {
    const bytes = base64UrlToUint8Array(segment);
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

async function fetchAccessJwks(
  teamDomain: string,
  forceRefresh = false
): Promise<AccessJwk[]> {
  const now = Date.now();
  if (
    !forceRefresh &&
    cachedJwks &&
    cachedJwks.teamDomain === teamDomain &&
    now - cachedJwks.fetchedAt < JWKS_CACHE_TTL_MS
  ) {
    return cachedJwks.keys;
  }

  const res = await fetch(`${teamDomain}/cdn-cgi/access/certs`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch Cloudflare Access JWKS (HTTP ${res.status})`);
  }

  const data = (await res.json()) as { keys?: AccessJwk[] };
  const keys = Array.isArray(data.keys) ? data.keys : [];
  cachedJwks = { teamDomain, keys, fetchedAt: now };
  return keys;
}

async function verifyCloudflareAccessJwt(
  request: Request,
  env: WorkerEnv
): Promise<AccessAuthResult> {
  const rawTeamDomain = env.ACCESS_TEAM_DOMAIN?.trim().replace(/\/+$/, '');
  const expectedAud = env.ACCESS_AUD?.trim();
  const expectedEmail = env.ACCESS_ALLOWED_EMAIL?.trim().toLowerCase();

  if (!rawTeamDomain || !expectedAud || !expectedEmail) {
    return {
      ok: false,
      status: 503,
      configured: false,
      error: 'Cloudflare Access verification variables are not configured on this Worker.',
    };
  }

  const token = request.headers.get('Cf-Access-Jwt-Assertion')?.trim();
  if (!token) {
    return {
      ok: false,
      status: 401,
      configured: true,
      error: 'Missing Cloudflare Access assertion. Please sign in through Cloudflare Access.',
    };
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return {
      ok: false,
      status: 403,
      configured: true,
      error: 'Invalid Cloudflare Access token format.',
    };
  }

  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  const header = decodeJwtPart<AccessJwtHeader>(encodedHeader);
  const payload = decodeJwtPart<AccessJwtPayload>(encodedPayload);

  if (!header || !payload || header.alg !== 'RS256' || !header.kid) {
    return {
      ok: false,
      status: 403,
      configured: true,
      error: 'Unsupported or malformed Cloudflare Access token header.',
    };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || nowSec >= payload.exp + CLOCK_SKEW_SECONDS) {
    return {
      ok: false,
      status: 401,
      configured: true,
      error: 'Cloudflare Access session has expired. Reload to sign in again.',
    };
  }
  if (typeof payload.nbf === 'number' && nowSec + CLOCK_SKEW_SECONDS < payload.nbf) {
    return {
      ok: false,
      status: 403,
      configured: true,
      error: 'Cloudflare Access token is not valid yet.',
    };
  }

  const tokenIss = typeof payload.iss === 'string' ? payload.iss.replace(/\/+$/, '') : '';
  if (tokenIss !== rawTeamDomain) {
    return {
      ok: false,
      status: 403,
      configured: true,
      error: 'Cloudflare Access token issuer mismatch.',
    };
  }

  const audList = Array.isArray(payload.aud)
    ? payload.aud
    : typeof payload.aud === 'string'
    ? [payload.aud]
    : [];
  if (!audList.includes(expectedAud)) {
    return {
      ok: false,
      status: 403,
      configured: true,
      error: 'Cloudflare Access token audience mismatch.',
    };
  }

  const tokenEmail =
    typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  if (!tokenEmail || tokenEmail !== expectedEmail) {
    return {
      ok: false,
      status: 403,
      configured: true,
      error: 'Signed-in identity is not authorized for Owner Studio.',
    };
  }

  try {
    let keys = await fetchAccessJwks(rawTeamDomain, false);
    let jwk = keys.find((k) => k.kid === header.kid && k.kty === 'RSA');

    if (!jwk) {
      keys = await fetchAccessJwks(rawTeamDomain, true);
      jwk = keys.find((k) => k.kid === header.kid && k.kty === 'RSA');
    }

    if (!jwk) {
      return {
        ok: false,
        status: 403,
        configured: true,
        error: 'Matching Cloudflare Access signing key not found.',
      };
    }

    const cryptoKey = await crypto.subtle.importKey(
      'jwk',
      jwk,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify']
    );

    const signingInput = new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`);
    const signature = base64UrlToUint8Array(encodedSignature);
    const verified = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      cryptoKey,
      signature,
      signingInput
    );

    if (!verified) {
      return {
        ok: false,
        status: 403,
        configured: true,
        error: 'Cloudflare Access token signature verification failed.',
      };
    }

    return { ok: true, email: tokenEmail };
  } catch (err) {
    console.error(
      JSON.stringify({
        event: 'access_jwt_verify_error',
        error: err instanceof Error ? err.message : String(err),
      })
    );
    return {
      ok: false,
      status: 503,
      configured: true,
      error: 'Unable to verify Cloudflare Access token right now.',
    };
  }
}

function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return base || `item-${Date.now()}`;
}

function deriveSummary(body: string): string {
  const plain = body
    .replace(/[#>*_`[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= 160) return plain;
  return `${plain.slice(0, 157).trimEnd()}…`;
}

function normalizeDateKey(input: unknown): string {
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
    return input.trim();
  }
  return new Date().toISOString().slice(0, 10);
}

function normalizeTags(input: unknown): string[] {
  if (Array.isArray(input)) {
    const cleaned = input
      .filter((t): t is string => typeof t === 'string')
      .map((t) => t.trim().toLowerCase().slice(0, 24))
      .filter(Boolean)
      .slice(0, 5);
    return cleaned.length > 0 ? cleaned : ['note'];
  }
  if (typeof input === 'string') {
    const cleaned = input
      .split(',')
      .map((t) => t.trim().toLowerCase().slice(0, 24))
      .filter(Boolean)
      .slice(0, 5);
    return cleaned.length > 0 ? cleaned : ['note'];
  }
  return ['note'];
}

function sanitizeUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/')) return trimmed.slice(0, 300);
  if (/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, 300);
  return undefined;
}

function sanitizeProjects(raw: unknown): StoredProject[] | null {
  if (!Array.isArray(raw)) return null;
  if (raw.length > MAX_PROJECTS) return null;

  const seenIds = new Set<string>();
  const cleaned: StoredProject[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') return null;
    const obj = item as Record<string, unknown>;
    const rawId = typeof obj.id === 'string' ? obj.id.trim() : '';
    const title = typeof obj.title === 'string' ? obj.title.trim().slice(0, 80) : '';
    const tagline = typeof obj.tagline === 'string' ? obj.tagline.trim().slice(0, 220) : '';
    const description =
      typeof obj.description === 'string' ? obj.description.trim().slice(0, 600) : tagline;
    const linked = Boolean(obj.linked);
    const previewCandidate =
      typeof obj.preview === 'string' ? (obj.preview as ProjectPreviewKind) : 'minimal';
    const preview: ProjectPreviewKind = ALLOWED_PREVIEWS.has(previewCandidate)
      ? previewCandidate
      : 'minimal';

    if (!rawId || !title || !tagline) return null;
    const id = slugify(rawId);
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const href = sanitizeUrl(obj.href);
    const pathVal =
      typeof obj.path === 'string' && obj.path.trim().startsWith('/')
        ? obj.path.trim().slice(0, 200)
        : undefined;
    const imageUrl = sanitizeUrl(obj.imageUrl);
    const cta = typeof obj.cta === 'string' ? obj.cta.trim().slice(0, 40) : '';
    const tags = Array.isArray(obj.tags)
      ? obj.tags
          .filter((t): t is string => typeof t === 'string')
          .map((t) => t.trim().slice(0, 24))
          .filter(Boolean)
          .slice(0, 5)
      : [];

    const entry: StoredProject = {
      id,
      title,
      tagline,
      description,
      linked,
      preview,
      tags,
    };
    if (href) entry.href = href;
    if (pathVal) entry.path = pathVal;
    if (obj.external !== undefined) entry.external = Boolean(obj.external);
    if (imageUrl) entry.imageUrl = imageUrl;
    if (cta) entry.cta = cta;

    cleaned.push(entry);
  }

  return cleaned;
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    // --- Public Read Endpoints ---
    if (url.pathname === '/api/projects') {
      if (request.method === 'GET') {
        const projects = await readProjects(env.MUSINGS_KV);
        return jsonResponse({ projects });
      }
      return jsonResponse({ error: 'Method not allowed.' }, 405);
    }

    if (url.pathname === '/api/musings') {
      if (request.method === 'GET') {
        const [musings, hiddenSlugs] = await Promise.all([
          readJsonArray<StoredMusing>(env.MUSINGS_KV, MUSINGS_KEY, 'musings_parse_error'),
          readJsonArray<string>(env.MUSINGS_KV, MUSINGS_HIDDEN_KEY, 'musings_hidden_parse_error'),
        ]);
        return jsonResponse({ musings, hiddenSlugs });
      }
      return jsonResponse({ error: 'Method not allowed.' }, 405);
    }

    // --- Owner Admin API (Cloudflare Access + RS256 JWT verification) ---
    if (url.pathname === '/api/admin' || url.pathname.startsWith('/api/admin/')) {
      const auth = await verifyCloudflareAccessJwt(request, env);

      if (url.pathname === '/api/admin/session' && request.method === 'GET') {
        if (!auth.ok) {
          return jsonResponse(
            {
              authenticated: false,
              configured: auth.configured,
              provider: 'cloudflare-access',
              error: auth.error,
            },
            auth.status
          );
        }
        return jsonResponse({
          authenticated: true,
          configured: true,
          email: auth.email,
          provider: 'cloudflare-access',
        });
      }

      if (!auth.ok) {
        return jsonResponse({ error: auth.error }, auth.status);
      }

      // PUT /api/admin/projects
      if (url.pathname === '/api/admin/projects') {
        if (request.method !== 'PUT') {
          return jsonResponse({ error: 'Method not allowed.' }, 405);
        }

        let payload: { projects?: unknown };
        try {
          payload = (await request.json()) as { projects?: unknown };
        } catch {
          return jsonResponse({ error: 'Invalid JSON body.' }, 400);
        }

        const projects = sanitizeProjects(payload.projects);
        if (!projects) {
          return jsonResponse({ error: 'Invalid projects list.' }, 400);
        }

        await env.MUSINGS_KV.put(PROJECTS_KEY, JSON.stringify(projects));
        console.log(
          JSON.stringify({
            event: 'projects_updated',
            actor: auth.email,
            total: projects.length,
            linked: projects.filter((p) => p.linked).length,
          })
        );
        return jsonResponse({ projects });
      }

      // POST /api/admin/musings
      if (url.pathname === '/api/admin/musings') {
        if (request.method !== 'POST') {
          return jsonResponse({ error: 'Method not allowed.' }, 405);
        }

        let payload: {
          title?: unknown;
          body?: unknown;
          summary?: unknown;
          tags?: unknown;
          date?: unknown;
        };
        try {
          payload = (await request.json()) as typeof payload;
        } catch {
          return jsonResponse({ error: 'Invalid JSON body.' }, 400);
        }

        const title =
          typeof payload.title === 'string' ? payload.title.trim().slice(0, 120) : '';
        const body =
          typeof payload.body === 'string' ? payload.body.trim().slice(0, 20000) : '';
        const summaryInput =
          typeof payload.summary === 'string' ? payload.summary.trim().slice(0, 240) : '';
        const tags = normalizeTags(payload.tags);
        const date = normalizeDateKey(payload.date);

        if (title.length < 1 || body.length < 1) {
          return jsonResponse(
            { error: 'Please provide both a title and a markdown body.' },
            400
          );
        }

        const [existing, hiddenSlugs] = await Promise.all([
          readJsonArray<StoredMusing>(env.MUSINGS_KV, MUSINGS_KEY, 'musings_parse_error'),
          readJsonArray<string>(env.MUSINGS_KV, MUSINGS_HIDDEN_KEY, 'musings_hidden_parse_error'),
        ]);

        const baseSlug = slugify(title);
        const slugTaken = existing.some((m) => m.slug === baseSlug);
        const slug = slugTaken
          ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
          : baseSlug;

        const nowIso = new Date().toISOString();
        const musing: StoredMusing = {
          slug,
          title,
          date,
          summary: summaryInput || deriveSummary(body),
          tags,
          body,
          createdAt: nowIso,
        };

        const updated = [musing, ...existing].slice(0, MAX_MUSINGS);
        const nextHidden = hiddenSlugs.filter((s) => s !== slug);

        await Promise.all([
          env.MUSINGS_KV.put(MUSINGS_KEY, JSON.stringify(updated)),
          nextHidden.length !== hiddenSlugs.length
            ? env.MUSINGS_KV.put(MUSINGS_HIDDEN_KEY, JSON.stringify(nextHidden))
            : Promise.resolve(),
        ]);

        console.log(
          JSON.stringify({
            event: 'musing_published',
            actor: auth.email,
            slug: musing.slug,
            totalMusings: updated.length,
          })
        );

        return jsonResponse({ musing, musings: updated, hiddenSlugs: nextHidden }, 201);
      }

      // POST /api/admin/musings/:slug/restore
      const restoreMatch = url.pathname.match(/^\/api\/admin\/musings\/([^/]+)\/restore$/);
      if (restoreMatch) {
        if (request.method !== 'POST') {
          return jsonResponse({ error: 'Method not allowed.' }, 405);
        }

        const slug = decodeURIComponent(restoreMatch[1]);
        const [musings, hiddenSlugs] = await Promise.all([
          readJsonArray<StoredMusing>(env.MUSINGS_KV, MUSINGS_KEY, 'musings_parse_error'),
          readJsonArray<string>(env.MUSINGS_KV, MUSINGS_HIDDEN_KEY, 'musings_hidden_parse_error'),
        ]);
        const nextHidden = hiddenSlugs.filter((s) => s !== slug);
        await env.MUSINGS_KV.put(MUSINGS_HIDDEN_KEY, JSON.stringify(nextHidden));
        console.log(JSON.stringify({ event: 'musing_restored', actor: auth.email, slug }));
        return jsonResponse({ musings, hiddenSlugs: nextHidden });
      }

      // PUT / DELETE /api/admin/musings/:slug
      const singleMusingMatch = url.pathname.match(/^\/api\/admin\/musings\/([^/]+)$/);
      if (singleMusingMatch) {
        const slug = decodeURIComponent(singleMusingMatch[1]);

        if (request.method === 'PUT') {
          let payload: {
            title?: unknown;
            body?: unknown;
            summary?: unknown;
            tags?: unknown;
            date?: unknown;
          };
          try {
            payload = (await request.json()) as typeof payload;
          } catch {
            return jsonResponse({ error: 'Invalid JSON body.' }, 400);
          }

          const title =
            typeof payload.title === 'string' ? payload.title.trim().slice(0, 120) : '';
          const body =
            typeof payload.body === 'string' ? payload.body.trim().slice(0, 20000) : '';
          const summaryInput =
            typeof payload.summary === 'string' ? payload.summary.trim().slice(0, 240) : '';
          const tags = normalizeTags(payload.tags);
          const date = normalizeDateKey(payload.date);

          if (!title || !body) {
            return jsonResponse(
              { error: 'Please provide both a title and a markdown body.' },
              400
            );
          }

          const [existing, hiddenSlugs] = await Promise.all([
            readJsonArray<StoredMusing>(env.MUSINGS_KV, MUSINGS_KEY, 'musings_parse_error'),
            readJsonArray<string>(env.MUSINGS_KV, MUSINGS_HIDDEN_KEY, 'musings_hidden_parse_error'),
          ]);

          const nowIso = new Date().toISOString();
          const existingIdx = existing.findIndex((m) => m.slug === slug);
          const musing: StoredMusing = {
            slug,
            title,
            date,
            summary: summaryInput || deriveSummary(body),
            tags,
            body,
            createdAt: existingIdx >= 0 ? existing[existingIdx].createdAt : nowIso,
            updatedAt: nowIso,
          };

          const updated =
            existingIdx >= 0
              ? existing.map((m, idx) => (idx === existingIdx ? musing : m))
              : [musing, ...existing].slice(0, MAX_MUSINGS);

          const nextHidden = hiddenSlugs.filter((s) => s !== slug);

          await Promise.all([
            env.MUSINGS_KV.put(MUSINGS_KEY, JSON.stringify(updated)),
            nextHidden.length !== hiddenSlugs.length
              ? env.MUSINGS_KV.put(MUSINGS_HIDDEN_KEY, JSON.stringify(nextHidden))
              : Promise.resolve(),
          ]);

          console.log(JSON.stringify({ event: 'musing_updated', actor: auth.email, slug }));
          return jsonResponse({ musing, musings: updated, hiddenSlugs: nextHidden });
        }

        if (request.method === 'DELETE') {
          const isBundled = url.searchParams.get('bundled') === '1';
          const [existing, hiddenSlugs] = await Promise.all([
            readJsonArray<StoredMusing>(env.MUSINGS_KV, MUSINGS_KEY, 'musings_parse_error'),
            readJsonArray<string>(env.MUSINGS_KV, MUSINGS_HIDDEN_KEY, 'musings_hidden_parse_error'),
          ]);

          const updated = existing.filter((m) => m.slug !== slug);
          const nextHidden = isBundled
            ? Array.from(new Set([...hiddenSlugs, slug]))
            : hiddenSlugs.filter((s) => s !== slug);

          await Promise.all([
            env.MUSINGS_KV.put(MUSINGS_KEY, JSON.stringify(updated)),
            env.MUSINGS_KV.put(MUSINGS_HIDDEN_KEY, JSON.stringify(nextHidden)),
          ]);

          console.log(
            JSON.stringify({ event: 'musing_deleted', actor: auth.email, slug, isBundled })
          );
          return jsonResponse({ musings: updated, hiddenSlugs: nextHidden });
        }

        return jsonResponse({ error: 'Method not allowed.' }, 405);
      }

      return jsonResponse({ error: 'Not found.' }, 404);
    }

    return jsonResponse({ error: 'Not found.' }, 404);
  },
} satisfies ExportedHandler<WorkerEnv>;
