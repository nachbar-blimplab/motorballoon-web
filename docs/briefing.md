# motorballoon.com: project briefing

As of 2026-11-29. Update this file whenever accounts, infrastructure, DNS or the workflow change.

## Accounts and places
- Domain **motorballoon.com**. Registered and hosted at DreamHost (to confirm in the panel).
- **DNS stays at DreamHost** (Dan, 2026-11-29). Only the website moves to Firebase Hosting; email (`info@motorballoon.com`, MX) and other records are untouched.
- Google Cloud project **`motorballoon-website`** (created by Dan 2026-11-29). Firebase is added, with Hosting site `motorballoon-website`, https://motorballoon-website.web.app (checked 2026-11-29).
- GitHub: **nachbar-blimplab/motorballoon-web** (private, created by Dan 2026-11-29).
- Dev VM: **blimplab-web-dev** (shared with blimplab.com, xlta.org and personalblimp.com). Clone at `~/code/motorballoon-web` (`gh repo clone nachbar-blimplab/motorballoon-web ~/code/motorballoon-web`; the VM has no GitHub SSH key). Source mirror at `~/code/motorballoon-old/` (read-only, never committed).
- WordPress export `motorballoon.WordPress.2026-11-29.xml` (832 K) is on Dan's Mac. Never commit it. It was used for `docs/inventory.md`; the port works from the live site.

## Current state
- Old site: **live WordPress 7.1.5 at DreamHost**, Avada theme, HTTPS working. It is the reference for how pages render. After the cutover it stays up as **legacy.motorballoon.com** (Dan, 2026-11-29) (`docs/firebase-dns-setup.md` step 3a).
- Scope (Dan, 2026-11-29): go **static**; future updates are Markdown files in this repo, written by Dan or by Claude. No CMS. Keep the current look (Dan, 2026-11-29).
- Real content: 4 pages (Home, Updates, About, Contact) and 13 images. Everything else in WordPress is theme demo filler (see `docs/inventory.md`).
- **Phase 1 done** (2026-11-29) on branch `claude/phase1-skeleton`: Eleventy skeleton, base layout (header with 4-item menu, footer), home page, `404.html`, `robots.txt`, `sitemap.xml`, favicons, `firebase.json` with all redirects (tested in the local Hosting emulator).
- Phase 1 staged 2026-11-29 (https://motorballoon-website--staging-ge52fd99.web.app, expires 2026-12-06). Not merged: the plan is to go live after Phase 3.
- **Phase 2 done** (2026-11-29) on branch `claude/phase2-pages` (built on `claude/phase1-skeleton`, so it holds both): About, Contact, Updates (Markdown collection, empty state, Atom feed at `/updates/feed.xml`), sitemap entries; trailing-slash and old-URL redirects tested in the emulator. Each inner page has the old site's coloured title band: About charcoal, Contact red `#b40121`, Updates darker orange `#b35900` (white on `#ff9f1d` would be 2:1). Contact details are white on red (the old orange on red was 1.9:1). Instagram handle is now a link.
- Next: Phase 3 (Lighthouse 95+ on every page, external link check).

## Decisions (Dan, 2026-11-29)
- Body text in a sans-serif stack (the old theme's Source Sans Pro never loaded, so it showed Times). Headings stay Montserrat.
- Home page typos fixed ("typpically", "several load of", "help keep", "One of shrouds", "a aluminum blocks", "built around on a").
- Dropped the stale "I hope to start flight testing in the Fall of 2025." line.
- Orange on white uses `#b35900` (4.8:1 contrast); the bright `#ff9f1d` stays on dark backgrounds.
- Footer reads "© Dan Nachbar" (per `CLAUDE.md`; the old footer said Daniel).

## Workflow
Build before staging (on the VM, in `~/code/motorballoon-web`): `npm install`, `npm run photos`, `npm run build`. `photos/` is gitignored, so a fresh checkout needs `npm run photos`.

Same as personalblimp.com: Claude pushes to `claude/*` branches. Dan stages with `firebase hosting:channel:deploy staging`, reviews the Channel URL, merges to `main` and runs `firebase deploy --only hosting`. Claude never deploys and never changes DNS or cloud resources.

## Posting an update
1. Add `src/updates/YYYY-MM-DD-slug.md` (format in `src/updates/README.md`): front matter `title`, `date`, and optional `image` (`/images/<file>`) with `imageAlt`. It's published at `/updates/slug`, listed newest first on `/updates`, and added to the feed and sitemap.
2. Photos: put the original in `~/code/motorballoon-photos/` on the VM (outside git; create it the first time), then `npm run photos`. It's resized, stripped of all metadata including GPS, and served at `/images/<same file name>`. Names must not clash with existing images (the script stops if they do). That folder exists only on the VM, so keep the originals backed up elsewhere too.
3. `npm run build`, `npm run linkcheck`, then stage, merge and deploy as above.
