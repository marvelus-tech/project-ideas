# Fam.FM

Real-time Spotify listening matches for the [Listen-Fam](https://github.com/marvelus-tech/project-ideas) project. Same track within a short window, mutual opt-in chat, no feed and no in-app playback.

## Stack

- Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Framer Motion
- Supabase Postgres (+ RLS)
- Spotify Authorization Code flow with server-side refresh
- Deploy on Vercel

## Quick start

1. **Clone** this repository and install dependencies:

   ```bash
   npm install
   ```

2. **Copy environment variables:**

   ```bash
   cp .env.example .env.local
   ```

3. **Supabase**

   - Create a project at [supabase.com](https://supabase.com).
   - Run the migration in `supabase/migrations/20251214000000_initial_schema.sql` (SQL editor or CLI).
   - Copy **Project URL**, **anon key**, and **service role key** into `.env.local`.

4. **Spotify app**

   - Create an app in the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard).
   - Add **Redirect URIs** (must match exactly):
     - Local: `http://localhost:3000/api/auth/spotify/callback`
     - Production: `https://<your-domain>/api/auth/spotify/callback`
   - Set `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, and `SPOTIFY_REDIRECT_URI` in `.env.local`.

5. **Session**

   - Generate `SESSION_SECRET` (32+ random bytes).

6. **Run**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Matching behavior

- With **Matching** enabled on Home, the client calls `POST /api/playback/ingest` about every 20 seconds.
- The server stores ephemeral `listening_events` and creates `match_suggestions` when another listener shares the same `track_id` within `MATCH_WINDOW_MINUTES` (default 45).
- Both users **accept** to create a `connection` and chat thread.
- Events expire after 7 days; disconnecting or turning matching off deletes your listening rows.

### Production polling (optional)

`vercel.json` includes a cron entry for `POST /api/cron/poll-playback` every 5 minutes. Set `CRON_SECRET` in Vercel and send `Authorization: Bearer <CRON_SECRET>` (Vercel cron does this when configured). Use this if you want background polling when users are not on the web tab.

## API overview

| Route | Purpose |
| --- | --- |
| `GET /api/auth/spotify` | Start OAuth |
| `GET /api/auth/spotify/callback` | OAuth callback, session cookie |
| `POST /api/playback/ingest` | Snapshot now playing + run matcher |
| `GET /api/matches` | List suggestions |
| `POST /api/matches/:id` | `{ "action": "accept" \| "decline" }` |
| `GET/POST /api/connections/:id/messages` | Chat |
| `PATCH /api/profile` | Display name, matching toggle |
| `POST /api/auth/disconnect` | Revoke tokens + clear listening data |

## Deploy to Vercel

1. Import the Git repository into Vercel.
2. Set all variables from `.env.example`.
3. Set `NEXT_PUBLIC_APP_URL` to your production URL.
4. Update Spotify redirect URIs for production.
5. Apply the Supabase migration to your production database.

## PWA

`public/manifest.webmanifest` is wired in the root layout. Add PNG icons under `public/icons/` for full install support (SVG placeholder included).

## License

Private Fam.FM MVP scaffold for Listen-Fam; license TBD by project owners.