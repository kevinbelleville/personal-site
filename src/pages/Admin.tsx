import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDate } from '../lib/musings';
import { useMusings } from '../lib/musingsContext';
import { usePageMeta } from '../lib/usePageMeta';
import type { ProjectEntry, ProjectPreviewKind } from '../projects/registry';

type AdminTab = 'projects' | 'musings';

const PREVIEW_OPTIONS: Array<{ value: ProjectPreviewKind; label: string }> = [
  { value: 'minimal', label: 'Project title' },
  { value: 'letter-toy', label: 'Letter Scrambler tiles' },
];

function slugifyId(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || `project-${Date.now()}`
  );
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function isSpaRoute(url: string): boolean {
  return (
    url.startsWith('/') &&
    !url.startsWith('/phrase-chain') &&
    !url.startsWith('/redacted-chart') &&
    !url.startsWith('/photos')
  );
}

interface ProjectDraft {
  id: string | null;
  title: string;
  tagline: string;
  description: string;
  url: string;
  external: boolean;
  preview: ProjectPreviewKind;
  imageUrl: string;
  cta: string;
  tags: string;
  linked: boolean;
}

const EMPTY_PROJECT_DRAFT: ProjectDraft = {
  id: null,
  title: '',
  tagline: '',
  description: '',
  url: '',
  external: true,
  preview: 'minimal',
  imageUrl: '',
  cta: '',
  tags: '',
  linked: true,
};

function draftFromProject(p: ProjectEntry): ProjectDraft {
  return {
    id: p.id,
    title: p.title,
    tagline: p.tagline,
    description: p.description,
    url: p.href || p.path || '',
    external: Boolean(p.external),
    // Older saved projects may hold a retired preview kind.
    preview: p.preview === 'letter-toy' ? 'letter-toy' : 'minimal',
    imageUrl: p.imageUrl || '',
    cta: p.cta || '',
    tags: p.tags.join(', '),
    linked: p.linked,
  };
}

export function Admin() {
  usePageMeta('Owner Studio');
  const {
    storageMode,
    adminStatus,
    authenticated,
    authConfigured,
    ownerEmail,
    checkAdminSession,
    signIn,
    logout,
    allProjects,
    saveProjects,
    allMusings,
    bundledMusings,
    bundledSlugs,
    dynamicSlugs,
    hiddenSlugs,
    publishMusing,
    updateMusing,
    deleteMusing,
    restoreMusing,
  } = useMusings();

  const [tab, setTab] = useState<AdminTab>('projects');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (storageMode !== 'loading') {
      void checkAdminSession();
    }
  }, [storageMode, checkAdminSession]);

  // Projects state
  const [projectsBusy, setProjectsBusy] = useState(false);
  const [projectDraft, setProjectDraft] = useState<ProjectDraft | null>(null);
  const [confirmDeleteProjectId, setConfirmDeleteProjectId] = useState<string | null>(null);

  // Musings state
  const musingEditorRef = useRef<HTMLFormElement | null>(null);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [musingTitle, setMusingTitle] = useState('');
  const [musingDate, setMusingDate] = useState(todayKey);
  const [musingTags, setMusingTags] = useState('note');
  const [musingSummary, setMusingSummary] = useState('');
  const [musingBody, setMusingBody] = useState('');
  const [musingBusy, setMusingBusy] = useState(false);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);

  const hiddenBundledPosts = useMemo(
    () => bundledMusings.filter((m) => hiddenSlugs.includes(m.slug)),
    [bundledMusings, hiddenSlugs]
  );

  function flashStatus(msg: string) {
    setActionError(null);
    setStatusMsg(msg);
    window.setTimeout(() => {
      setStatusMsg((curr) => (curr === msg ? null : curr));
    }, 3500);
  }

  // --- Project handlers ---
  async function persistProjects(next: ProjectEntry[], message: string) {
    setActionError(null);
    setProjectsBusy(true);
    const res = await saveProjects(next);
    setProjectsBusy(false);
    if (!res.ok) {
      setActionError(res.error || 'Could not save projects.');
      return false;
    }
    flashStatus(message);
    return true;
  }

  async function handleToggleLinked(id: string) {
    const target = allProjects.find((p) => p.id === id);
    if (!target) return;
    const next = allProjects.map((p) =>
      p.id === id ? { ...p, linked: !p.linked } : p
    );
    await persistProjects(
      next,
      !target.linked ? `Linked ${target.title}` : `Unlinked ${target.title}`
    );
  }

  async function handleMoveProject(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= allProjects.length) return;
    const next = [...allProjects];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    await persistProjects(next, `Reordered ${moved.title}`);
  }

  async function handleDeleteProject(id: string) {
    const target = allProjects.find((p) => p.id === id);
    const next = allProjects.filter((p) => p.id !== id);
    const ok = await persistProjects(next, `Removed ${target?.title || 'project'}`);
    if (ok) {
      setConfirmDeleteProjectId(null);
      if (projectDraft?.id === id) setProjectDraft(null);
    }
  }

  async function handleSaveProjectDraft(e: FormEvent) {
    e.preventDefault();
    if (!projectDraft) return;
    const title = projectDraft.title.trim();
    const tagline = projectDraft.tagline.trim();
    const rawUrl = projectDraft.url.trim();
    if (!title || !tagline) {
      setActionError('Please enter both a project title and tagline.');
      return;
    }

    const tags = projectDraft.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 5);

    const entry: ProjectEntry = {
      id: projectDraft.id || slugifyId(title),
      title,
      tagline,
      description: projectDraft.description.trim() || tagline,
      linked: projectDraft.linked,
      preview: projectDraft.preview,
      external: projectDraft.external,
      tags,
    };

    if (rawUrl) {
      if (!projectDraft.external && isSpaRoute(rawUrl)) {
        entry.path = rawUrl;
      } else {
        entry.href = rawUrl;
      }
    }
    if (projectDraft.imageUrl.trim()) {
      entry.imageUrl = projectDraft.imageUrl.trim();
    }
    if (projectDraft.cta.trim()) {
      entry.cta = projectDraft.cta.trim();
    }

    const exists = allProjects.some((p) => p.id === entry.id);
    const next = exists
      ? allProjects.map((p) => (p.id === entry.id ? entry : p))
      : [...allProjects, entry];

    const ok = await persistProjects(
      next,
      exists ? `Saved ${entry.title}` : `Added ${entry.title}`
    );
    if (ok) setProjectDraft(null);
  }

  // --- Musing handlers ---
  function resetMusingForm() {
    setEditingSlug(null);
    setMusingTitle('');
    setMusingDate(todayKey());
    setMusingTags('note');
    setMusingSummary('');
    setMusingBody('');
  }

  function startEditMusing(slug: string) {
    const post = allMusings.find((m) => m.slug === slug);
    if (!post) return;
    setEditingSlug(post.slug);
    setMusingTitle(post.title);
    setMusingDate(post.date);
    setMusingTags(post.tags.join(', '));
    setMusingSummary(post.summary);
    setMusingBody(post.body);
    setActionError(null);
    musingEditorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function handleSubmitMusing(e: FormEvent) {
    e.preventDefault();
    setActionError(null);
    setMusingBusy(true);

    const payload = {
      title: musingTitle,
      date: musingDate,
      tags: musingTags,
      summary: musingSummary,
      body: musingBody,
    };

    const res = editingSlug
      ? await updateMusing(editingSlug, payload)
      : await publishMusing(payload);

    setMusingBusy(false);

    if (!res.ok) {
      setActionError(res.error || 'Could not save musing.');
      return;
    }

    flashStatus(editingSlug ? `Updated "${payload.title.trim()}"` : `Published "${payload.title.trim()}"`);
    resetMusingForm();
  }

  async function handleDeleteMusing(slug: string) {
    setActionError(null);
    setMusingBusy(true);
    const res = await deleteMusing(slug);
    setMusingBusy(false);
    if (!res.ok) {
      setActionError(res.error || 'Could not delete musing.');
      return;
    }
    setConfirmDeleteSlug(null);
    if (editingSlug === slug) resetMusingForm();
    flashStatus('Removed musing');
  }

  async function handleRestoreMusing(slug: string) {
    setActionError(null);
    setMusingBusy(true);
    const res = await restoreMusing(slug);
    setMusingBusy(false);
    if (!res.ok) {
      setActionError(res.error || 'Could not restore musing.');
      return;
    }
    flashStatus('Restored starter musing');
  }

  // --- Signed-out / loading view ---
  if (
    storageMode === 'loading' ||
    adminStatus === 'idle' ||
    adminStatus === 'checking'
  ) {
    return (
      <div className="admin-shell">
        <p className="editorial-section-note">Verifying Cloudflare Access session…</p>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="admin-shell admin-shell-narrow">
        <div className="admin-card">
          <p className="eyebrow">owner backend</p>
          <h1 className="admin-title">Owner Studio</h1>
          <p className="admin-subtitle">
            {storageMode === 'cloudflare'
              ? 'Protected by Cloudflare Access. Sign in with your authorized owner identity to manage projects and musings.'
              : 'Manage linked projects and musings locally in preview mode.'}
          </p>

          {storageMode === 'local' && (
            <div className="admin-banner">
              local preview mode — changes save to your browser&rsquo;s{' '}
              <code>localStorage</code>.
            </div>
          )}

          {!authConfigured && storageMode === 'cloudflare' && (
            <div className="admin-banner admin-banner-error">
              Cloudflare Access verification variables are not configured on this
              Worker yet.
            </div>
          )}

          <div className="admin-form-actions">
            <Link to="/" className="admin-btn">
              ← Back Home
            </Link>
            <button
              type="button"
              className="admin-btn admin-btn-primary"
              onClick={signIn}
            >
              {storageMode === 'cloudflare'
                ? 'Sign in with Cloudflare Access'
                : 'Enter local preview'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Signed-in Owner Studio ---
  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div>
          <p className="eyebrow">owner backend</p>
          <h1 className="admin-title">Owner Studio</h1>
        </div>
        <div className="admin-header-actions">
          <span
            className={`pill ${
              storageMode === 'cloudflare' ? 'pill-sage' : 'pill-buttercream'
            }`}
          >
            {storageMode === 'cloudflare'
              ? ownerEmail
                ? `● ${ownerEmail}`
                : '● cloudflare access'
              : '○ local preview'}
          </span>
          <Link to="/" className="admin-btn admin-btn-sm">
            View Site
          </Link>
          <button
            type="button"
            className="admin-btn admin-btn-sm"
            onClick={logout}
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="admin-tabs" role="tablist" aria-label="Owner Studio sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'projects'}
          className={`admin-tab ${tab === 'projects' ? 'is-active' : ''}`}
          onClick={() => setTab('projects')}
        >
          Projects ({allProjects.filter((p) => p.linked).length}/{allProjects.length} linked)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'musings'}
          className={`admin-tab ${tab === 'musings' ? 'is-active' : ''}`}
          onClick={() => setTab('musings')}
        >
          Musings ({allMusings.length})
        </button>
      </div>

      {statusMsg && (
        <div className="admin-banner admin-banner-success" role="status">
          {statusMsg}
        </div>
      )}
      {actionError && (
        <div className="admin-banner admin-banner-error" role="alert">
          {actionError}
        </div>
      )}

      {tab === 'projects' && (
        <section className="admin-section" aria-label="Manage projects">
          <div className="admin-toolbar">
            <p className="admin-hint">
              Linked projects appear in order on the homepage and{' '}
              <code>/projects</code>. Unlinked ones stay saved here.
            </p>
            <button
              type="button"
              className="admin-btn admin-btn-primary admin-btn-sm"
              onClick={() => setProjectDraft({ ...EMPTY_PROJECT_DRAFT })}
              disabled={projectsBusy}
            >
              + Add project
            </button>
          </div>

          {projectDraft && (
            <form className="admin-card admin-form" onSubmit={handleSaveProjectDraft}>
              <div className="admin-card-header">
                <h2 className="admin-section-heading">
                  {projectDraft.id ? `Edit ${projectDraft.title}` : 'New Project'}
                </h2>
                <button
                  type="button"
                  className="admin-btn admin-btn-sm"
                  onClick={() => setProjectDraft(null)}
                >
                  Cancel
                </button>
              </div>

              <div className="admin-form-grid">
                <label className="admin-field">
                  <span className="admin-label">title</span>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    className="admin-input"
                    value={projectDraft.title}
                    onChange={(e) =>
                      setProjectDraft({ ...projectDraft, title: e.target.value })
                    }
                    placeholder="My Project"
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">url or path</span>
                  <input
                    type="text"
                    className="admin-input admin-input-mono"
                    value={projectDraft.url}
                    onChange={(e) =>
                      setProjectDraft({ ...projectDraft, url: e.target.value })
                    }
                    placeholder="https://... or /my-app/"
                  />
                </label>
              </div>

              <label className="admin-field">
                <span className="admin-label">tagline (homepage)</span>
                <input
                  type="text"
                  required
                  maxLength={220}
                  className="admin-input"
                  value={projectDraft.tagline}
                  onChange={(e) =>
                    setProjectDraft({ ...projectDraft, tagline: e.target.value })
                  }
                  placeholder="One-line summary shown under the preview."
                />
              </label>

              <label className="admin-field">
                <span className="admin-label">description (/projects page, optional)</span>
                <textarea
                  rows={2}
                  maxLength={600}
                  className="admin-textarea admin-textarea-compact"
                  value={projectDraft.description}
                  onChange={(e) =>
                    setProjectDraft({
                      ...projectDraft,
                      description: e.target.value,
                    })
                  }
                  placeholder="Longer description for the Projects page…"
                />
              </label>

              <div className="admin-form-grid">
                <label className="admin-field">
                  <span className="admin-label">preview without an image</span>
                  <select
                    className="admin-input admin-input-mono"
                    value={projectDraft.preview}
                    onChange={(e) =>
                      setProjectDraft({
                        ...projectDraft,
                        preview: e.target.value as ProjectPreviewKind,
                      })
                    }
                  >
                    {PREVIEW_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="admin-field">
                  <span className="admin-label">tags (comma-separated)</span>
                  <input
                    type="text"
                    className="admin-input admin-input-mono"
                    value={projectDraft.tags}
                    onChange={(e) =>
                      setProjectDraft({ ...projectDraft, tags: e.target.value })
                    }
                    placeholder="maps, travel, video"
                  />
                </label>
              </div>

              <div className="admin-form-grid">
                <label className="admin-field">
                  <span className="admin-label">preview image url (optional)</span>
                  <input
                    type="text"
                    className="admin-input admin-input-mono"
                    value={projectDraft.imageUrl}
                    onChange={(e) =>
                      setProjectDraft({ ...projectDraft, imageUrl: e.target.value })
                    }
                    placeholder="/images/flipside-preview.jpg"
                  />
                </label>

                <label className="admin-field">
                  <span className="admin-label">link label (optional)</span>
                  <input
                    type="text"
                    maxLength={40}
                    className="admin-input"
                    value={projectDraft.cta}
                    onChange={(e) =>
                      setProjectDraft({ ...projectDraft, cta: e.target.value })
                    }
                    placeholder="Play today's puzzle"
                  />
                </label>
              </div>

              <div className="admin-checkbox-row">
                <label className="admin-checkbox">
                  <input
                    type="checkbox"
                    checked={projectDraft.linked}
                    onChange={(e) =>
                      setProjectDraft({
                        ...projectDraft,
                        linked: e.target.checked,
                      })
                    }
                  />
                  <span>Linked on site</span>
                </label>

                <label className="admin-checkbox">
                  <input
                    type="checkbox"
                    checked={projectDraft.external}
                    onChange={(e) =>
                      setProjectDraft({
                        ...projectDraft,
                        external: e.target.checked,
                      })
                    }
                  />
                  <span>Open in new tab (↗)</span>
                </label>
              </div>

              <div className="admin-form-actions">
                <button
                  type="submit"
                  className="admin-btn admin-btn-primary"
                  disabled={projectsBusy}
                >
                  {projectsBusy ? 'Saving…' : 'Save project'}
                </button>
              </div>
            </form>
          )}

          <div className="admin-list">
            {allProjects.map((project, idx) => (
              <div
                key={project.id}
                className={`admin-row ${project.linked ? '' : 'is-unlinked'}`}
              >
                <div className="admin-row-main">
                  <div className="admin-row-heading">
                    <span className="admin-order-badge">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="admin-row-title">{project.title}</span>
                    <span
                      className={`pill ${
                        project.linked ? 'pill-sage' : 'pill-buttercream'
                      }`}
                    >
                      {project.linked ? 'linked' : 'unlinked'}
                    </span>
                  </div>
                  <div className="admin-row-meta">
                    {project.href || project.path || 'no URL'}
                  </div>
                </div>

                <div className="admin-row-actions">
                  <button
                    type="button"
                    className={`admin-btn admin-btn-sm ${
                      project.linked ? '' : 'admin-btn-primary'
                    }`}
                    disabled={projectsBusy}
                    onClick={() => void handleToggleLinked(project.id)}
                  >
                    {project.linked ? 'Unlink' : 'Link'}
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-sm"
                    disabled={projectsBusy || idx === 0}
                    aria-label={`Move ${project.title} up`}
                    onClick={() => void handleMoveProject(idx, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-sm"
                    disabled={projectsBusy || idx === allProjects.length - 1}
                    aria-label={`Move ${project.title} down`}
                    onClick={() => void handleMoveProject(idx, 1)}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-sm"
                    disabled={projectsBusy}
                    onClick={() => setProjectDraft(draftFromProject(project))}
                  >
                    Edit
                  </button>
                  {confirmDeleteProjectId === project.id ? (
                    <>
                      <button
                        type="button"
                        className="admin-btn admin-btn-sm admin-btn-danger"
                        disabled={projectsBusy}
                        onClick={() => void handleDeleteProject(project.id)}
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn-sm"
                        onClick={() => setConfirmDeleteProjectId(null)}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="admin-btn admin-btn-sm admin-btn-ghost-danger"
                      disabled={projectsBusy}
                      onClick={() => setConfirmDeleteProjectId(project.id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'musings' && (
        <section className="admin-section" aria-label="Manage musings">
          <form
            ref={musingEditorRef}
            className="admin-card admin-form"
            onSubmit={handleSubmitMusing}
          >
            <div className="admin-card-header">
              <h2 className="admin-section-heading">
                {editingSlug ? `Edit Musing` : 'New Musing'}
              </h2>
              {editingSlug && (
                <button
                  type="button"
                  className="admin-btn admin-btn-sm"
                  onClick={resetMusingForm}
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span className="admin-label">title</span>
                <input
                  type="text"
                  required
                  maxLength={120}
                  className="admin-input"
                  value={musingTitle}
                  onChange={(e) => setMusingTitle(e.target.value)}
                  placeholder="A short title..."
                />
              </label>

              <label className="admin-field">
                <span className="admin-label">date</span>
                <input
                  type="date"
                  required
                  className="admin-input admin-input-mono"
                  value={musingDate}
                  onChange={(e) => setMusingDate(e.target.value)}
                />
              </label>
            </div>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span className="admin-label">tags (comma-separated)</span>
                <input
                  type="text"
                  className="admin-input admin-input-mono"
                  value={musingTags}
                  onChange={(e) => setMusingTags(e.target.value)}
                  placeholder="note, film, sf"
                />
              </label>

              <label className="admin-field">
                <span className="admin-label">summary (optional)</span>
                <input
                  type="text"
                  maxLength={240}
                  className="admin-input"
                  value={musingSummary}
                  onChange={(e) => setMusingSummary(e.target.value)}
                  placeholder="Auto-generated from body if blank"
                />
              </label>
            </div>

            <label className="admin-field">
              <span className="admin-label">markdown body</span>
              <textarea
                rows={7}
                required
                maxLength={20000}
                className="admin-textarea"
                value={musingBody}
                onChange={(e) => setMusingBody(e.target.value)}
                placeholder="Write your note in Markdown…"
              />
            </label>

            <div className="admin-form-actions">
              <button
                type="submit"
                className="admin-btn admin-btn-primary"
                disabled={musingBusy}
              >
                {musingBusy
                  ? 'Saving…'
                  : editingSlug
                  ? 'Save changes'
                  : 'Publish musing'}
              </button>
            </div>
          </form>

          <div className="admin-list">
            {allMusings.map((post) => {
              const isBundled = bundledSlugs.has(post.slug);
              const isOverridden = isBundled && dynamicSlugs.has(post.slug);
              const sourceLabel = isOverridden
                ? 'edited'
                : isBundled
                ? 'starter .md'
                : 'kv';

              return (
                <div key={post.slug} className="admin-row">
                  <div className="admin-row-main">
                    <div className="admin-row-heading">
                      <span className="admin-row-title">{post.title}</span>
                      <span
                        className={`pill ${
                          sourceLabel === 'starter .md'
                            ? 'pill-lavender'
                            : 'pill-sage'
                        }`}
                      >
                        {sourceLabel}
                      </span>
                    </div>
                    <div className="admin-row-meta">
                      {formatDate(post.date)} · /musings/{post.slug}
                    </div>
                  </div>

                  <div className="admin-row-actions">
                    <Link
                      to={`/musings/${post.slug}`}
                      className="admin-btn admin-btn-sm"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      className="admin-btn admin-btn-sm"
                      disabled={musingBusy}
                      onClick={() => startEditMusing(post.slug)}
                    >
                      Edit
                    </button>
                    {confirmDeleteSlug === post.slug ? (
                      <>
                        <button
                          type="button"
                          className="admin-btn admin-btn-sm admin-btn-danger"
                          disabled={musingBusy}
                          onClick={() => void handleDeleteMusing(post.slug)}
                        >
                          Confirm delete
                        </button>
                        <button
                          type="button"
                          className="admin-btn admin-btn-sm"
                          onClick={() => setConfirmDeleteSlug(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="admin-btn admin-btn-sm admin-btn-ghost-danger"
                        disabled={musingBusy}
                        onClick={() => setConfirmDeleteSlug(post.slug)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {hiddenBundledPosts.length > 0 && (
            <div className="admin-card">
              <h3 className="admin-section-heading">
                Hidden starter posts
              </h3>
              <div className="admin-list">
                {hiddenBundledPosts.map((post) => (
                  <div key={post.slug} className="admin-row is-unlinked">
                    <div className="admin-row-main">
                      <span className="admin-row-title">{post.title}</span>
                      <span className="admin-row-meta">
                        {formatDate(post.date)} · hidden
                      </span>
                    </div>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="admin-btn admin-btn-sm"
                        disabled={musingBusy}
                        onClick={() => void handleRestoreMusing(post.slug)}
                      >
                        Restore
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
