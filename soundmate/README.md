# Syncdify

Real-time Spotify listening matches for the [Listen-Fam](https://github.com/marvelus-tech/project-ideas) project. Same track within the last **24 hours**, mutual opt-in chat, no feed and no in-app playback. Live at **syncdify.net** (legacy alias **samesies.wtf**).

## Background visualizer (Butterchurn)

Syncdify ships a Milkdrop-style **WebGL background** ([Butterchurn](https://github.com/jberg/butterchurn)) behind all pages.

| Mode | Behavior |
|------|----------|
| **Ambient (default)** | Curated presets crossfade on a timer; motion comes from an inaudible synthetic audio graph (not your speakers). |
| **Track-aware (logged in)** | When a current track is known, the app loads **Spotify Audio Features** (`energy`, `valence`, `tempo`, `danceability`) and maps them to preset choice and motion rates. This is **metadata-driven**, not FFT beat sync. |

**Why not true Milkdrop sync?** Spotify embed / Web Playback does not expose a Web Audio analyser path we can legally tap for FFT in this app. See `plans/butterchurn-background.plan.md` in the Syncdify project store.

**Performance:** visualizer code lazy-loads after idle; pauses when the tab is hidden; `prefers-reduced-motion` uses a static gradient. Presets live in `public/visualizer/presets/` (~6 KB total).

## Test in the wild (recommended)

Syncdify is meant to run on **Vercel**, not on your laptop.

1. Use the hosted checklist: **`docs/fam-fm-deploy.md`** in the Listen-Fam project store (or the deploy section below).
2. Open the **preview URL** for PR branch deployments, or the project URL after merge to `main`.
3. Configure **Supabase**, **Spotify**, and **Vercel env vars** once, then use **Connect Spotify** on the live site.

### Vercel project

| Setting | Value |
|---------|--------|
| Git repo | `marvelus-tech/project-ideas` |
| Root Directory | `soundmate` |
| Vercel project name | `fam-fm` |

**Preview (PR #31 branch):**  
https://fam-fm-git-cursor-soundmate-mvp-2fb7-marvelus-projects-436fa53a.vercel.app

**Project URL:**  
https://fam-fm-marvelus-projects-436fa53a.vercel.app

**Production custom domains (after DNS at Namecheap):**  
https://syncdify.net (primary) · https://samesies.wtf (alias; `www` → apex on Vercel)

Pushes to `cursor/soundmate-mvp-2fb7` trigger preview builds; merging to `main` updates production deployments from the same root directory. The branch preview URL stays usable for PR testing.

### One-time secrets (Vercel → Settings → Environment Variables)

Shared keys (Preview + Production): Supabase, Spotify client id/secret, `SESSION_SECRET`.

Environment-specific URLs:

| Variable | Preview | Production |
|----------|---------|------------|
| `NEXT_PUBLIC_APP_URL` | `https://fam-fm-git-cursor-soundmate-mvp-2fb7-marvelus-projects-436fa53a.vercel.app` | `https://syncdify.net` (or keep `samesies.wtf`; both hosts work) |
| `SPOTIFY_REDIRECT_URI` | `…vercel.app/api/auth/spotify/callback` | `https://syncdify.net/api/auth/spotify/callback` (fallback; request host used in prod) |

Also set for **Preview** and **Production**:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SPOTIFY_CLIENT_ID`
- `SPOTIFY_CLIENT_SECRET`
- `SPOTIFY_REDIRECT_URI` — fallback redirect for preview/local; production **samesies.wtf** and **syncdify.net** use the request host when multi-host OAuth is deployed
- `NEXT_PUBLIC_APP_URL` — same origin, no trailing slash
- `SESSION_SECRET` — random 32+ bytes
- `CRON_SECRET` — optional (Vercel Cron for background polling)

Redeploy after adding or changing variables.

### Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Run `supabase/migrations/20251214000000_initial_schema.sql` in the SQL Editor.
3. Copy API keys into Vercel as above.

### Spotify redirect URIs

In the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard), add the exact callback for the URL you test, for example:

```text
https://fam-fm-git-cursor-soundmate-mvp-2fb7-marvelus-projects-436fa53a.vercel.app/api/auth/spotify/callback
```

For **samesies.wtf**, also add:

```text
https://samesies.wtf/api/auth/spotify/callback
```

Production env vars on Vercel use the custom domain; preview keeps the `fam-fm-git-cursor-…` URL.

## Stack

- Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Framer Motion
- Supabase Postgres (+ RLS)
- Spotify Authorization Code flow with server-side refresh
- Deploy on Vercel

## Matching behavior

- With **Matching** enabled, the authenticated app shell calls `POST /api/playback/ingest` about every 20 seconds on any route (throttled). Ingest imports up to **50** recently-played rows from Spotify for the last **24 hours** (original timestamps, deduped). `GET /api/matches` also runs `refreshUserMatches` from stored events.
- The server stores ephemeral `listening_events` (default **24-hour** `expires_at` from each play time) and creates `match_suggestions` when another listener shares the same `track_id` within the match window (default **24 hours** via `MATCH_WINDOW_HOURS=24`). Pending cards stay connectable for **72 hours** (`MATCH_CONNECT_WINDOW_HOURS=72`) from the shared listen overlap. Cap suggestions via `MAX_MATCH_SUGGESTIONS` (default 5). Cron and ingest purge expired rows and expire stale suggestions.
- Both users **accept** to create a `connection` and chat thread.
- Disconnecting or turning matching off deletes your listening rows.

### Production polling (required for background matching)

`vercel.json` schedules `GET /api/cron/poll-playback` every 5 minutes (Vercel Cron uses GET). Set **`CRON_SECRET`** in Vercel; the route rejects unauthenticated calls, including when the secret is missing. Each cron run scans **all** matching-enabled users in batches of `CRON_USER_BATCH_SIZE` (default 100) with limited Spotify concurrency (`CRON_SPOTIFY_CONCURRENCY`, default 5).

Foreground app shell: `GET /api/playback/now` every 20s (one Spotify call) and `POST /api/playback/ingest` every 90s (two parallel Spotify calls + DB). Screenshot demo UI: set `NEXT_PUBLIC_MATCHES_DEMO=1` and open `/matches/demo`.

## API overview

| Route | Purpose |
| --- | --- |
| `GET /api/auth/spotify` | Start OAuth |
| `GET /api/auth/spotify/callback` | OAuth callback, session cookie |
| `POST /api/playback/ingest` | Import last-24h Spotify history + run matcher |
| `GET /api/cron/poll-playback` | Vercel Cron: background ingest (Bearer `CRON_SECRET`) |
| `GET /api/matches` | List suggestions |
| `POST /api/matches/:id` | `{ "action": "accept" \| "decline" }` |
| `GET/POST /api/connections/:id/messages` | Chat |
| `PATCH /api/profile` | Display name, matching toggle |
| `POST /api/auth/disconnect` | Revoke tokens + clear listening data |

## Optional local development

Only for UI work when you cannot use Vercel preview:

```bash
cd soundmate
cp .env.example .env.local
# fill secrets; use http://localhost:3000 for APP_URL and Spotify redirect
npm install
npm run dev
```

## PWA

`public/manifest.webmanifest` is wired in the root layout.

## License

Private Syncdify MVP scaffold for Listen-Fam; license TBD by project owners.