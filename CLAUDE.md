@~/code/blimplab-web/docs/briefing.md

# motorballoon.com website (Claude Code on blimplab-web-dev)

The import above covers the VM, accounts and Dan's working preferences. **This file and `docs/briefing.md` in this repo override it for motorballoon.com**: different domain, Google Cloud project (`motorballoon-website`) and repo (`nachbar-blimplab/motorballoon-web`). Never touch blimplab.com's, xlta.org's or personalblimp.com's Firebase projects, DNS or folders from here (`~/code/xlta-web`, `~/code/personalblimp-web` and their `-old` folders belong to other jobs).

Read before starting: `docs/briefing.md`, `docs/inventory.md`, `docs/modernization-plan.md`, `docs/firebase-dns-setup.md`.

The personalblimp.com migration (`~/code/personalblimp-web`, same VM) is the template. Copy and adapt its Eleventy setup (`eleventy.config.js`, `package.json`, `src/_data/`, `src/assets/site.css` structure), `firebase.json`, and its scripts (`photos.mjs`, `check-gps.py`, `linkcheck.py`, `favicons.mjs`) rather than writing new ones. Don't modify anything in `~/code/personalblimp-web` or `~/code/xlta-web`.

## Hard rules
- Never deploy (`firebase deploy`, `firebase hosting:channel:deploy`). Never change DNS, billing, buckets or other cloud resources. Dan does those. When he has to, give one command (or one click path) at a time and wait for his output.
- **DNS stays at DreamHost** (Dan, 2026-11-29). Email (`info@motorballoon.com`) and all other records stay there. Dan adds Firebase's records in DreamHost's panel himself.
- Push work to `claude/*` branches. Small docs-only changes may go to `main`.
- `~/code/motorballoon-old/` is the read-only source (a `wget` mirror of the live site). Never modify it, and never `git add` anything from it wholesale. Copy over only what a page needs.
- Never commit or publish: the WordPress export XML (it holds author logins and emails), `wp-config.php`, any `.htaccess`/`.htpasswd`, anything from `wp-admin/`, `wp-includes/` or `wp-json/`, or anything holding passwords, API keys or payment settings. If unsure, ask Dan.
- Email addresses and the Instagram handle already on the live pages may stay (`info@motorballoon.com`, `@dannachbar`). No phone numbers are on the site; don't add any.
- No file over 50 MB in git. No photos in git: they go through `npm run photos` into gitignored `photos/`. Strip EXIF GPS from every published image (`scripts/check-gps.py`).
- Drop the Avada theme demo content (lorem ipsum posts, portfolio items, slides) listed in `docs/inventory.md`. Port only Dan's real content.

## Build
- Eleventy (Node 22): `npm install`, `npm run photos`, `npm run build` into `_site/`, `npm run serve` for local preview on the VM.
- `firebase.json`: `"public": "_site"`, `cleanUrls: true`, `trailingSlash: false`, 301 redirects for old WordPress URLs (list in `docs/modernization-plan.md`), cache headers. `.firebaserc` default project: `motorballoon-website`.

## Phase 1: source, skeleton and home page
1. Mirror the live site into `~/code/motorballoon-old/` (command in `docs/modernization-plan.md`, "Getting the source"). Check the mirror against `docs/inventory.md` and add anything it finds that the inventory misses (header logo, favicon, other uploads).
2. Set up Eleventy (from personalblimp-web), `.gitignore` (`_site/`, `node_modules/`, `photos/`), `firebase.json`, `.firebaserc`, and a base layout: responsive HTML5, header with the menu (Home, About, Contact; Updates was dropped by Dan on 2026-11-29), footer (© Dan Nachbar, contact email).
3. Port the home page by hand into clean HTML/Markdown (not Avada markup), with its photos. Add `404.html`, `robots.txt`, `sitemap.xml`, favicons.
4. Push to `claude/phase1-skeleton` and give Dan the staging command: `firebase hosting:channel:deploy staging`.

## Phase 2 onward
Follow `docs/modernization-plan.md`. One branch per section. Keep `docs/briefing.md` current. Before each push, run `npm run linkcheck` on `_site/` and fix broken internal links.
