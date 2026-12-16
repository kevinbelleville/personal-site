# Personal Site — Musings, Little Web Apps & Guestbook

A responsive React + TypeScript + Vite personal website styled with an understated warm pastel palette, configured for **Cloudflare Workers with Static Assets**.

## Local Development

- **Frontend with HMR:**
  ```bash
  npm run dev
  ```
- **Full stack with local Cloudflare Worker + KV (`/api/guestbook`):**
  ```bash
  npm run preview:cf
  ```

## Adding Content

- **New Musing:** Drop a `.md` file into `src/content/musings/` with `title`, `date`, `summary`, and `tags` frontmatter.
- **Wire Up Your Existing Web App:**
  1. Add your app folder under `src/projects/<your-app>/`.
  2. Register a `<Route path="/projects/<your-app>" element={<YourApp />} />` in `src/App.tsx`.
  3. Add its card metadata to `src/projects/registry.ts`.

## Deploying to Cloudflare Workers

`wrangler.jsonc` is already wired to your `GUESTBOOK_KV` namespace (`personal-site-guestbook`).

### Option A — Deploy straight from your terminal
```bash
npx wrangler login
npm run deploy
```

### Option B — Auto-deploy on every GitHub push (Workers Builds)
1. Push this project to a GitHub repository.
2. In the Cloudflare Dashboard go to **Workers & Pages → Create → Import a repository**.
3. Select the repo with build command `npm run build` and deploy command `npx wrangler deploy`.

### Custom Domain
1. Buy a domain in **Cloudflare Dashboard → Domain Registration** (or add an existing domain to Cloudflare DNS).
2. Open your Worker's **Settings → Domains & Routes → Add → Custom Domain** and enter your domain—DNS and HTTPS configure automatically.
