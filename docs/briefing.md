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
- **https://motorballoon.com is live on Firebase Hosting** (2026-11-29), from `main`. https://www.motorballoon.com redirects to it. Certificates issued for both (about 8 minutes each after the DNS records appeared).
- Old site: WordPress 7.1.5 (Avada) at DreamHost, now at **https://legacy.motorballoon.com** (`docs/firebase-dns-setup.md` step 3a).
- Scope (Dan, 2026-11-29): go **static**; future changes are edits to files in this repo, by Dan or by Claude. No CMS. Keep the current look (Dan, 2026-11-29).
- Real content: 3 pages (Home, About, Contact) and 13 images. The old Updates page ("No updates posted yet") was **dropped** (Dan, 2026-11-29); `/updates` and the old post URLs redirect to `/`. Everything else in WordPress is theme demo filler (see `docs/inventory.md`).
- **Phase 1 done** (2026-11-29) on branch `claude/phase1-skeleton`: Eleventy skeleton, base layout (header with 4-item menu, footer), home page, `404.html`, `robots.txt`, `sitemap.xml`, favicons, `firebase.json` with all redirects (tested in the local Hosting emulator).
- Phase 1 staged 2026-11-29 (https://motorballoon-website--staging-ge52fd99.web.app, expires 2026-12-06). Not merged: the plan is to go live after Phase 3.
- **Phase 2 done** (2026-11-29) on branch `claude/phase2-pages` (built on `claude/phase1-skeleton`, so it holds both): About and Contact, sitemap entries; trailing-slash and old-URL redirects tested in the emulator. Inner pages have the old site's coloured title band: About charcoal, Contact red `#b40121`. Contact details are white on red (the old orange on red was 1.9:1). Instagram handle is now a link. An Updates page with a Markdown collection and feed was built, then dropped at Dan's request (2026-11-29); it's in the branch history (commit `eced001`) if wanted later.
- **Phase 3 done** (2026-11-29) on branch `claude/phase3-polish` (holds Phases 1–3). Lighthouse 12.8, run on the VM against the Hosting emulator: every page 96–100 on mobile and 100 on desktop for performance, 100 for accessibility, best practices and SEO (the 404 page's SEO is 63 only because it's deliberately `noindex`). On the staging channel, SEO shows 66–69: Firebase adds `x-robots-tag: noindex` to preview channels; production doesn't. Mobile performance on this 2-vCPU VM varies by a few points between runs (Chrome's own work under 4× CPU throttling, not page code). Changes: CSS inlined into each page, WebP copies of the JPEGs/PNG used on the home page, one-year caching for fonts. External links checked: personalblimp.com, the AirVenture slides (public, no sign-in), Creative Commons all 200; Instagram blocks automated checks (Dan to click it). No horizontal scrolling from 320 px up. Alt text on every image.
- **Phase 4 done** (2026-11-29): `claude/phase3-polish` merged to `main` (fast-forward to `84ec738`) and deployed to production, https://motorballoon-website.web.app (checked). DNS records before the switch saved in `docs/firebase-dns-setup.md` step 3. Cutover done the same day:
  - legacy.motorballoon.com added at DreamHost (fully hosted, web directory `/home/nachbar/motorballoon.com`, the existing WordPress folder); `wp-config.php` on the server sets `WP_HOME`/`WP_SITEURL` to `https://legacy.motorballoon.com` (guarded with `!defined`, after DreamHost's `*.dream.website` block). Legacy site and `/wp-admin` checked working.
  - DreamHost: TXT `hosting-site=motorballoon-website` added; motorballoon.com switched to DNS Only (removed `@` and `www` A records after about 6 minutes; email, `mail`, `webmail`, `blog`, `legacy` records kept); A `@ 199.36.158.100` added; CNAME `www motorballoon-website.web.app` added.
  - Firebase: custom domains `motorballoon.com` and `www.motorballoon.com` (redirect to apex) added; both verified with certificates the same afternoon. Final public DNS checked: only `@` (A `199.36.158.100`) and `www` (CNAME `motorballoon-website.web.app.`) changed; MX, SPF, DKIM, `mail`, `webmail`, `legacy` and `blog` unchanged.
  - To do after go-live: Dan to change the WordPress database password and secret keys (they were pasted into a Claude session on 2026-11-29); Settings > Reading > Discourage search engines on the legacy WordPress.
  - Test email to info@motorballoon.com after the switch: received (Dan, 2026-11-29).
- Found: **blog.motorballoon.com** is a live Blogger blog ("Building a Motor Balloon", CNAME `blog` → `ghs.google.com` at DreamHost). Not part of this site; the DNS switch leaves it alone.

## Decisions (Dan, 2026-11-29)
- Body text in a sans-serif stack (the old theme's Source Sans Pro never loaded, so it showed Times). Headings stay Montserrat.
- Home page typos fixed ("typpically", "several load of", "help keep", "One of shrouds", "a aluminum blocks", "built around on a").
- Dropped the stale "I hope to start flight testing in the Fall of 2025." line.
- Orange on white uses `#b35900` (4.8:1 contrast); the bright `#ff9f1d` stays on dark backgrounds.
- No Updates page: dropped from the menu and the site; its URLs redirect home.

## Notes for later changes
- `src/assets/site.css` is inlined into every page at build time; edit it as normal.
- Fonts are cached for a year under a fixed name. If `montserrat-latin-variable.woff2` is ever replaced, give the new file a new name (and update `site.css` and the preload in `base.njk`).
- Pages use `/images/<name>.webp`; `npm run photos` makes a WebP copy of every JPEG and PNG. The original names stay for old links.
- Footer reads "© Dan Nachbar" (per `CLAUDE.md`; the old footer said Daniel).

## Workflow
Build before staging (on the VM, in `~/code/motorballoon-web`): `npm install`, `npm run photos`, `npm run build`. `photos/` is gitignored, so a fresh checkout needs `npm run photos`.

Same as personalblimp.com: Claude pushes to `claude/*` branches. Dan stages with `firebase hosting:channel:deploy staging`, reviews the Channel URL, merges to `main` and runs `firebase deploy --only hosting`. Claude never deploys and never changes DNS or cloud resources.

