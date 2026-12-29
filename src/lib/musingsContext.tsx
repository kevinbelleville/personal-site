import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { DEFAULT_PROJECTS, type ProjectEntry } from '../projects/registry';
import { musings as markdownMusings, type Musing } from './musings';

export type StorageMode = 'loading' | 'cloudflare' | 'local';
export type AdminStatus = 'idle' | 'checking' | 'authenticated' | 'unauthenticated';

export interface MusingInput {
  title: string;
  body: string;
  date?: string;
  summary?: string;
  tags?: string[] | string;
}

interface ActionResult {
  ok: boolean;
  error?: string;
}

interface PublishResult extends ActionResult {
  musing?: Musing;
}

interface MusingsContextValue {
  // Musings
  allMusings: Musing[];
  /** True once loading is done and at least one musing is visible. */
  hasMusings: boolean;
  bundledMusings: Musing[];
  bundledSlugs: Set<string>;
  dynamicSlugs: Set<string>;
  hiddenSlugs: string[];
  getBySlug: (slug: string) => Musing | undefined;
  publishMusing: (input: MusingInput) => Promise<PublishResult>;
  updateMusing: (slug: string, input: MusingInput) => Promise<PublishResult>;
  deleteMusing: (slug: string) => Promise<ActionResult>;
  restoreMusing: (slug: string) => Promise<ActionResult>;
  // Projects
  allProjects: ProjectEntry[];
  linkedProjects: ProjectEntry[];
  saveProjects: (nextProjects: ProjectEntry[]) => Promise<ActionResult>;
  // Admin session (Cloudflare Access / local preview)
  storageMode: StorageMode;
  adminStatus: AdminStatus;
  authenticated: boolean;
  authConfigured: boolean;
  ownerEmail: string | null;
  checkAdminSession: () => Promise<void>;
  signIn: () => void;
  logout: () => void;
}

const LOCAL_MUSINGS_KEY = 'personal_site_musings_local_v1';
const LOCAL_HIDDEN_KEY = 'personal_site_hidden_musings_local_v1';
const LOCAL_PROJECTS_KEY = 'personal_site_projects_local_v1';
const LOCAL_ADMIN_KEY = 'personal_site_admin_local_v1';

const MusingsContext = createContext<MusingsContextValue | null>(null);

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private mode errors.
  }
}

function slugify(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return base || `musing-${Date.now()}`;
}

function deriveSummary(body: string): string {
  const plain = body
    .replace(/[#>*_`[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= 160) return plain;
  return `${plain.slice(0, 157).trimEnd()}…`;
}

function parseTags(input?: string[] | string): string[] {
  if (Array.isArray(input)) {
    const cleaned = input
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 5);
    return cleaned.length > 0 ? cleaned : ['note'];
  }
  if (typeof input === 'string') {
    const cleaned = input
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 5);
    return cleaned.length > 0 ? cleaned : ['note'];
  }
  return ['note'];
}

function hasJsonContentType(res: Response): boolean {
  const ct = res.headers.get('content-type') || '';
  return ct.includes('application/json');
}

function isJsonResponse(res: Response): boolean {
  return res.ok && hasJsonContentType(res);
}

function isAccessExpiredResponse(res: Response): boolean {
  return (
    res.type === 'opaqueredirect' ||
    res.status === 0 ||
    res.status === 401 ||
    res.status === 403 ||
    !hasJsonContentType(res)
  );
}

export function MusingsProvider({ children }: { children: ReactNode }) {
  const [dynamicMusings, setDynamicMusings] = useState<Musing[]>([]);
  const [hiddenSlugs, setHiddenSlugs] = useState<string[]>([]);
  const [allProjects, setAllProjects] = useState<ProjectEntry[]>(DEFAULT_PROJECTS);
  const [storageMode, setStorageMode] = useState<StorageMode>('loading');
  const [adminStatus, setAdminStatus] = useState<AdminStatus>('idle');
  const [authConfigured, setAuthConfigured] = useState(true);
  const [ownerEmail, setOwnerEmail] = useState<string | null>(null);

  const bundledSlugs = useMemo(
    () => new Set(markdownMusings.map((m) => m.slug)),
    []
  );

  const dynamicSlugs = useMemo(
    () => new Set(dynamicMusings.map((m) => m.slug)),
    [dynamicMusings]
  );

  // Public data load only — never touches /api/admin/* so public visitors never hit Access redirects.
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [musingsRes, projectsRes] = await Promise.all([
          fetch('/api/musings', {
            headers: { Accept: 'application/json' },
            credentials: 'same-origin',
          }),
          fetch('/api/projects', {
            headers: { Accept: 'application/json' },
            credentials: 'same-origin',
          }),
        ]);

        if (isJsonResponse(musingsRes) && isJsonResponse(projectsRes)) {
          const [musingsData, projectsData] = (await Promise.all([
            musingsRes.json(),
            projectsRes.json(),
          ])) as [
            { musings?: Musing[]; hiddenSlugs?: string[] },
            { projects?: ProjectEntry[] | null }
          ];

          if (!cancelled) {
            setDynamicMusings(
              Array.isArray(musingsData.musings) ? musingsData.musings : []
            );
            setHiddenSlugs(
              Array.isArray(musingsData.hiddenSlugs)
                ? musingsData.hiddenSlugs
                : []
            );
            if (
              Array.isArray(projectsData.projects) &&
              projectsData.projects.length > 0
            ) {
              setAllProjects(projectsData.projects);
            } else {
              setAllProjects(DEFAULT_PROJECTS);
            }
            setStorageMode('cloudflare');
          }
          return;
        }
      } catch {
        // Fall through to local preview mode under plain Vite dev.
      }

      if (!cancelled) {
        const localMusings = readLocalJson<Musing[]>(LOCAL_MUSINGS_KEY, []);
        const localHidden = readLocalJson<string[]>(LOCAL_HIDDEN_KEY, []);
        const localProjects = readLocalJson<ProjectEntry[] | null>(
          LOCAL_PROJECTS_KEY,
          null
        );

        setDynamicMusings(Array.isArray(localMusings) ? localMusings : []);
        setHiddenSlugs(Array.isArray(localHidden) ? localHidden : []);
        setAllProjects(
          Array.isArray(localProjects) && localProjects.length > 0
            ? localProjects
            : DEFAULT_PROJECTS
        );
        setStorageMode('local');
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const checkAdminSession = useCallback(async () => {
    if (storageMode === 'loading') return;

    if (storageMode === 'local') {
      const localAdmin = readLocalJson<boolean>(LOCAL_ADMIN_KEY, false);
      setAuthConfigured(true);
      setOwnerEmail(localAdmin ? 'local@preview' : null);
      setAdminStatus(localAdmin ? 'authenticated' : 'unauthenticated');
      return;
    }

    setAdminStatus('checking');
    try {
      const res = await fetch('/api/admin/session', {
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
        redirect: 'manual',
      });

      if (res.type === 'opaqueredirect' || res.status === 0) {
        setAuthConfigured(true);
        setOwnerEmail(null);
        setAdminStatus('unauthenticated');
        return;
      }

      if (hasJsonContentType(res)) {
        const data = (await res.json()) as {
          authenticated?: boolean;
          configured?: boolean;
          email?: string;
        };
        setAuthConfigured(data.configured !== false);
        if (res.ok && data.authenticated) {
          setOwnerEmail(typeof data.email === 'string' ? data.email : null);
          setAdminStatus('authenticated');
          return;
        }
      }

      setOwnerEmail(null);
      setAdminStatus('unauthenticated');
    } catch {
      setOwnerEmail(null);
      setAdminStatus('unauthenticated');
    }
  }, [storageMode]);

  const signIn = useCallback(() => {
    if (storageMode === 'cloudflare') {
      window.location.assign('/admin');
      return;
    }
    writeLocalJson(LOCAL_ADMIN_KEY, true);
    setOwnerEmail('local@preview');
    setAdminStatus('authenticated');
  }, [storageMode]);

  const logout = useCallback(() => {
    if (storageMode === 'cloudflare') {
      const returnTo = encodeURIComponent(`${window.location.origin}/`);
      window.location.assign(`/cdn-cgi/access/logout?returnTo=${returnTo}`);
      return;
    }
    writeLocalJson(LOCAL_ADMIN_KEY, false);
    setOwnerEmail(null);
    setAdminStatus('unauthenticated');
  }, [storageMode]);

  const allMusings = useMemo(() => {
    const hiddenSet = new Set(hiddenSlugs);
    const seen = new Set<string>();
    const merged: Musing[] = [];

    // Prefer KV/override entries over bundled .md starter posts
    for (const item of [...dynamicMusings, ...markdownMusings]) {
      if (hiddenSet.has(item.slug) || seen.has(item.slug)) continue;
      seen.add(item.slug);
      merged.push(item);
    }

    return merged.sort((a, b) => b.date.localeCompare(a.date));
  }, [dynamicMusings, hiddenSlugs]);

  const linkedProjects = useMemo(
    () => allProjects.filter((p) => p.linked),
    [allProjects]
  );

  const getBySlug = useCallback(
    (slug: string) => allMusings.find((m) => m.slug === slug),
    [allMusings]
  );

  // Wait for loading: bundled posts may turn out to be hidden.
  const hasMusings = storageMode !== 'loading' && allMusings.length > 0;

  const publishMusing = useCallback(
    async (input: MusingInput): Promise<PublishResult> => {
      const title = input.title.trim();
      const body = input.body.trim();
      const date =
        input.date && /^\d{4}-\d{2}-\d{2}$/.test(input.date)
          ? input.date
          : new Date().toISOString().slice(0, 10);
      const summary = input.summary?.trim() || deriveSummary(body);
      const tags = parseTags(input.tags);

      if (!title || !body) {
        return { ok: false, error: 'Please enter both a title and markdown body.' };
      }

      if (storageMode === 'cloudflare') {
        try {
          const res = await fetch('/api/admin/musings', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            credentials: 'same-origin',
            redirect: 'manual',
            body: JSON.stringify({ title, body, date, summary, tags }),
          });
          if (isAccessExpiredResponse(res)) {
            setAdminStatus('unauthenticated');
            return {
              ok: false,
              error: 'Your Cloudflare Access session expired. Sign in again to publish.',
            };
          }
          const data = (await res.json()) as {
            musing?: Musing;
            musings?: Musing[];
            hiddenSlugs?: string[];
            error?: string;
          };
          if (!res.ok) {
            return { ok: false, error: data.error || 'Could not publish musing.' };
          }
          if (Array.isArray(data.musings)) setDynamicMusings(data.musings);
          if (Array.isArray(data.hiddenSlugs)) setHiddenSlugs(data.hiddenSlugs);
          return { ok: true, musing: data.musing };
        } catch {
          return { ok: false, error: 'Network error while publishing.' };
        }
      }

      const baseSlug = slugify(title);
      const slug = dynamicMusings.some((m) => m.slug === baseSlug)
        ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
        : baseSlug;

      const localMusing: Musing = { slug, title, date, summary, tags, body };
      const nextMusings = [localMusing, ...dynamicMusings];
      const nextHidden = hiddenSlugs.filter((s) => s !== slug);
      setDynamicMusings(nextMusings);
      setHiddenSlugs(nextHidden);
      writeLocalJson(LOCAL_MUSINGS_KEY, nextMusings);
      writeLocalJson(LOCAL_HIDDEN_KEY, nextHidden);
      return { ok: true, musing: localMusing };
    },
    [storageMode, dynamicMusings, hiddenSlugs]
  );

  const updateMusing = useCallback(
    async (slug: string, input: MusingInput): Promise<PublishResult> => {
      const title = input.title.trim();
      const body = input.body.trim();
      const date =
        input.date && /^\d{4}-\d{2}-\d{2}$/.test(input.date)
          ? input.date
          : new Date().toISOString().slice(0, 10);
      const summary = input.summary?.trim() || deriveSummary(body);
      const tags = parseTags(input.tags);

      if (!title || !body) {
        return { ok: false, error: 'Please enter both a title and markdown body.' };
      }

      if (storageMode === 'cloudflare') {
        try {
          const res = await fetch(
            `/api/admin/musings/${encodeURIComponent(slug)}`,
            {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
              },
              credentials: 'same-origin',
              redirect: 'manual',
              body: JSON.stringify({ title, body, date, summary, tags }),
            }
          );
          if (isAccessExpiredResponse(res)) {
            setAdminStatus('unauthenticated');
            return {
              ok: false,
              error: 'Your Cloudflare Access session expired. Sign in again to save.',
            };
          }
          const data = (await res.json()) as {
            musing?: Musing;
            musings?: Musing[];
            hiddenSlugs?: string[];
            error?: string;
          };
          if (!res.ok) {
            return { ok: false, error: data.error || 'Could not update musing.' };
          }
          if (Array.isArray(data.musings)) setDynamicMusings(data.musings);
          if (Array.isArray(data.hiddenSlugs)) setHiddenSlugs(data.hiddenSlugs);
          return { ok: true, musing: data.musing };
        } catch {
          return { ok: false, error: 'Network error while updating musing.' };
        }
      }

      const updatedItem: Musing = { slug, title, date, summary, tags, body };
      const existingIdx = dynamicMusings.findIndex((m) => m.slug === slug);
      const nextMusings =
        existingIdx >= 0
          ? dynamicMusings.map((m, idx) => (idx === existingIdx ? updatedItem : m))
          : [updatedItem, ...dynamicMusings];
      const nextHidden = hiddenSlugs.filter((s) => s !== slug);

      setDynamicMusings(nextMusings);
      setHiddenSlugs(nextHidden);
      writeLocalJson(LOCAL_MUSINGS_KEY, nextMusings);
      writeLocalJson(LOCAL_HIDDEN_KEY, nextHidden);
      return { ok: true, musing: updatedItem };
    },
    [storageMode, dynamicMusings, hiddenSlugs]
  );

  const deleteMusing = useCallback(
    async (slug: string): Promise<ActionResult> => {
      const isBundled = bundledSlugs.has(slug);

      if (storageMode === 'cloudflare') {
        try {
          const query = isBundled ? '?bundled=1' : '';
          const res = await fetch(
            `/api/admin/musings/${encodeURIComponent(slug)}${query}`,
            {
              method: 'DELETE',
              headers: { Accept: 'application/json' },
              credentials: 'same-origin',
              redirect: 'manual',
            }
          );
          if (isAccessExpiredResponse(res)) {
            setAdminStatus('unauthenticated');
            return {
              ok: false,
              error: 'Your Cloudflare Access session expired. Sign in again to delete.',
            };
          }
          const data = (await res.json()) as {
            musings?: Musing[];
            hiddenSlugs?: string[];
            error?: string;
          };
          if (!res.ok) {
            return { ok: false, error: data.error || 'Could not delete musing.' };
          }
          if (Array.isArray(data.musings)) setDynamicMusings(data.musings);
          if (Array.isArray(data.hiddenSlugs)) setHiddenSlugs(data.hiddenSlugs);
          return { ok: true };
        } catch {
          return { ok: false, error: 'Network error while deleting musing.' };
        }
      }

      const nextMusings = dynamicMusings.filter((m) => m.slug !== slug);
      const nextHidden = isBundled
        ? Array.from(new Set([...hiddenSlugs, slug]))
        : hiddenSlugs.filter((s) => s !== slug);

      setDynamicMusings(nextMusings);
      setHiddenSlugs(nextHidden);
      writeLocalJson(LOCAL_MUSINGS_KEY, nextMusings);
      writeLocalJson(LOCAL_HIDDEN_KEY, nextHidden);
      return { ok: true };
    },
    [storageMode, bundledSlugs, dynamicMusings, hiddenSlugs]
  );

  const restoreMusing = useCallback(
    async (slug: string): Promise<ActionResult> => {
      if (storageMode === 'cloudflare') {
        try {
          const res = await fetch(
            `/api/admin/musings/${encodeURIComponent(slug)}/restore`,
            {
              method: 'POST',
              headers: { Accept: 'application/json' },
              credentials: 'same-origin',
              redirect: 'manual',
            }
          );
          if (isAccessExpiredResponse(res)) {
            setAdminStatus('unauthenticated');
            return {
              ok: false,
              error: 'Your Cloudflare Access session expired. Sign in again to restore.',
            };
          }
          const data = (await res.json()) as {
            musings?: Musing[];
            hiddenSlugs?: string[];
            error?: string;
          };
          if (!res.ok) {
            return { ok: false, error: data.error || 'Could not restore musing.' };
          }
          if (Array.isArray(data.musings)) setDynamicMusings(data.musings);
          if (Array.isArray(data.hiddenSlugs)) setHiddenSlugs(data.hiddenSlugs);
          return { ok: true };
        } catch {
          return { ok: false, error: 'Network error while restoring musing.' };
        }
      }

      const nextHidden = hiddenSlugs.filter((s) => s !== slug);
      setHiddenSlugs(nextHidden);
      writeLocalJson(LOCAL_HIDDEN_KEY, nextHidden);
      return { ok: true };
    },
    [storageMode, hiddenSlugs]
  );

  const saveProjects = useCallback(
    async (nextProjects: ProjectEntry[]): Promise<ActionResult> => {
      if (storageMode === 'cloudflare') {
        try {
          const res = await fetch('/api/admin/projects', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            credentials: 'same-origin',
            redirect: 'manual',
            body: JSON.stringify({ projects: nextProjects }),
          });
          if (isAccessExpiredResponse(res)) {
            setAdminStatus('unauthenticated');
            return {
              ok: false,
              error: 'Your Cloudflare Access session expired. Sign in again to save.',
            };
          }
          const data = (await res.json()) as {
            projects?: ProjectEntry[];
            error?: string;
          };
          if (!res.ok) {
            return { ok: false, error: data.error || 'Could not save projects.' };
          }
          if (Array.isArray(data.projects)) {
            setAllProjects(data.projects);
          } else {
            setAllProjects(nextProjects);
          }
          return { ok: true };
        } catch {
          return { ok: false, error: 'Network error while saving projects.' };
        }
      }

      setAllProjects(nextProjects);
      writeLocalJson(LOCAL_PROJECTS_KEY, nextProjects);
      return { ok: true };
    },
    [storageMode]
  );

  const authenticated = adminStatus === 'authenticated';

  const value = useMemo(
    () => ({
      allMusings,
      hasMusings,
      bundledMusings: markdownMusings,
      bundledSlugs,
      dynamicSlugs,
      hiddenSlugs,
      getBySlug,
      publishMusing,
      updateMusing,
      deleteMusing,
      restoreMusing,
      allProjects,
      linkedProjects,
      saveProjects,
      storageMode,
      adminStatus,
      authenticated,
      authConfigured,
      ownerEmail,
      checkAdminSession,
      signIn,
      logout,
    }),
    [
      allMusings,
      hasMusings,
      bundledSlugs,
      dynamicSlugs,
      hiddenSlugs,
      getBySlug,
      publishMusing,
      updateMusing,
      deleteMusing,
      restoreMusing,
      allProjects,
      linkedProjects,
      saveProjects,
      storageMode,
      adminStatus,
      authenticated,
      authConfigured,
      ownerEmail,
      checkAdminSession,
      signIn,
      logout,
    ]
  );

  return (
    <MusingsContext.Provider value={value}>{children}</MusingsContext.Provider>
  );
}

export function useMusings(): MusingsContextValue {
  const ctx = useContext(MusingsContext);
  if (!ctx) {
    throw new Error('useMusings must be used inside MusingsProvider');
  }
  return ctx;
}
