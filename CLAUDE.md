# Viscan YouthMappers website — project guide

Official website of Viscan YouthMappers (VYM), the YouthMappers chapter of Visayas State University.
Live: https://viscan-youthmappers-website.vercel.app

## Stack
- Static site, no build step. Vercel auto-deploys every push to `main`.
- Backend: Supabase (project ref `jocfelmrhqoqagomhxzw`) — Postgres + row-level security, email/password Auth (PKCE), Storage bucket `media`.
- Fonts Poppins + Inter. Palette: green, orange, black, white, a little red.

## Files
- `index.html` loads, in order: `js/config.js` → Supabase UMD (CDN) → `js/store.js` → `app.js`.
- `js/config.js` — Supabase URL + **anon public** key only. Never put the service_role key anywhere in this repo.
- `js/store.js` — adapter exposing `window.claude.use('db'|'user'|'auth'|'roles'|'assets')` on top of Supabase. All content lives in one table `docs(path pk, collection, data jsonb, updated_at)`; `path` is `collection/id`.
- `app.js` — vanilla JS single-page app with hash routing: `#home #about #projects #project-<id> #events #event-<id> #news #article-<id> #awards #people #join #contact #admin`.
- `styles.css`, `images/` (logo, hero, `fb-*.jpg` photos from the Facebook page).
- `seed/content.json` — starter content (projects, events, news, awards, terms, people, site/settings); loaded via the dashboard's "Import starter content" button. Already imported into production — re-importing overwrites edits.
- `supabase/schema.sql` — tables, RLS policies, storage bucket, grants. Already run on production.
- `vercel.json` — clean URLs, caching, security headers.

## Data conventions
- Images: `@images/<name>.jpg` = bundled file in `images/`; uploaded images are full Supabase public URLs under `/storage/v1/object/public/media/`. Resolved by `srcOf()` in app.js.
- Dates may be `YYYY`, `YYYY-MM` or `YYYY-MM-DD` (unknown day/month); use the `precision()`, `fmtDate`, `ayOf`, `yearOf` helpers.
- Collections: projects, events, news, awards, people, terms (officers per academic year), site/settings, applications + messages (anonymous insert-only from Join/Contact forms).
- `site/merch` holds the merch shop (enabled flag, headline, order link, how-to text, `items` array); edited in Dashboard → Merch, shown at `#merch`. Kept in the `site` collection so existing RLS applies.
- Page header photos are settings keys `bgAbout`, `bgProjects`, `bgEvents`, `bgNews`, `bgAwards`, `bgPeople`, `bgJoin`, `bgContact`, `bgMerch` (+ `…Pos` = top/center/bottom), edited by the Super Administrator in Dashboard → Page backgrounds. `#calendar` opens Events on the calendar tab.
- Dashboard → Website controls (Super Administrator only) writes settings keys: `annOn/annText/annLink/annLabel/annTone/annUntil` (announcement bar), `homeOrder`/`homeHidden` (home sections, keyed by the `<!--§key-->` markers in `V.home`), `navHidden` (menu pages), `theme` ('' = follow device, 'light', 'dark'). It also offers a JSON backup download of public content.

## Roles (enforced in the database)
`profiles.role` ∈ `super` (Super Administrator), `website` (Website Administrator), `content` (Content Editor). Super admin assigns roles in the dashboard → Roles and access.

## Rules
- **No fabricated content**: no invented stats, projects, awards, partners or history. Use editable placeholders when information is missing.
- Commit as "Viscan YouthMappers" <viscan.youthmappers@vsu.edu.ph>.
- Test changes locally (`python3 -m http.server` in the repo root) before pushing; a push to `main` goes live.
