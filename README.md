# Viscan YouthMappers website

Official website of Viscan YouthMappers, the YouthMappers chapter of Visayas State University.

- **Hosting:** Vercel (static site, no build step)
- **Database, logins and photo storage:** Supabase
- **Maps:** OpenStreetMap tiles (© OpenStreetMap contributors)

## How it is organized

| Path | What it is |
|---|---|
| `index.html`, `styles.css`, `app.js` | The website and the officers' dashboard |
| `js/config.js` | Supabase project URL and public anon key |
| `js/store.js` | Connects the site to Supabase |
| `images/` | Logo and photos from the Facebook page |
| `seed/content.json` | Starter content (projects, events, news, awards, officers by year, site text) |
| `supabase/schema.sql` | Database tables, access rules and photo storage |

## One-time setup

1. **Supabase project:** create a project at supabase.com. Region: Southeast Asia (Singapore).
2. **Database:** open SQL Editor → New query, paste all of `supabase/schema.sql`, and click Run.
3. **Site address for emails:** in Authentication → URL Configuration, set *Site URL* to the Vercel address (for example `https://viscan-youthmappers.vercel.app`) and add the same address to *Redirect URLs*.
4. **Keys:** in Project Settings → API, copy the *Project URL* and the *anon public* key into `js/config.js`.
5. **Deploy:** on vercel.com choose Add New → Project, import this GitHub repository, leave every setting at its default and click Deploy.
6. **First Super Administrator:** on the live site open *Officer sign-in → Create account*, confirm the email, then in Supabase SQL Editor run:
   ```sql
   update public.profiles set role = 'super' where email = 'your-email@example.com';
   ```
7. **Content:** sign in, open the dashboard and click **Import starter content** on the Overview page.

## Roles

| Role | Can manage |
|---|---|
| Super Administrator | Everything, including who gets which role |
| Website Administrator | Projects, events, news, people, awards, officers by year, statistics, site content, applications, messages |
| Content Editor | Projects, events, news |

Officers create their own account from *Officer sign-in*; it has no access until the Super Administrator assigns a role in **Dashboard → Roles and access**. These rules are enforced by the database (row-level security), not just the dashboard.

Anyone can submit the membership application and contact forms without an account. Only Website Administrators and the Super Administrator can read submissions.

## Updating the site

Content is edited from the dashboard; no code changes needed. Code changes pushed to the `main` branch on GitHub are deployed by Vercel automatically.
