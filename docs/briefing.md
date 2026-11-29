# motorballoon.com: project briefing

As of 2026-11-29. Update this file whenever accounts, infrastructure, DNS or the workflow change.

## Accounts and places
- Domain **motorballoon.com**. Registered and hosted at DreamHost (to confirm in the panel).
- **DNS stays at DreamHost** (Dan, 2026-11-29). Only the website moves to Firebase Hosting; email (`info@motorballoon.com`, MX) and other records are untouched.
- Google Cloud project **`motorballoon-website`** (created by Dan 2026-11-29). Firebase not yet added. Expected Hosting site ID `motorballoon-website`, https://motorballoon-website.web.app.
- GitHub: **nachbar-blimplab/motorballoon-web** (private, created by Dan 2026-11-29).
- Dev VM: **blimplab-web-dev** (shared with blimplab.com, xlta.org and personalblimp.com). Clone at `~/code/motorballoon-web` (`gh repo clone nachbar-blimplab/motorballoon-web ~/code/motorballoon-web`; the VM has no GitHub SSH key). Source mirror at `~/code/motorballoon-old/` (read-only, never committed).
- WordPress export `motorballoon.WordPress.2026-11-29.xml` (832 K) is on Dan's Mac. Never commit it. It was used for `docs/inventory.md`; the port works from the live site.

## Current state
- Old site: **live WordPress 7.1.5 at DreamHost**, Avada theme, HTTPS working. It is the reference for how pages render. After the cutover it stays up as **legacy.motorballoon.com** (Dan, 2026-11-29) (`docs/firebase-dns-setup.md` step 3a).
- Scope (Dan, 2026-11-29): go **static**; future updates are Markdown files in this repo, written by Dan or by Claude. No CMS. Keep the current look (Dan, 2026-11-29).
- Real content: 4 pages (Home, Updates, About, Contact) and 13 images. Everything else in WordPress is theme demo filler (see `docs/inventory.md`).
- Next: Phase 1 on the VM (`CLAUDE.md`).

## Workflow
Build before staging (on the VM, in `~/code/motorballoon-web`): `npm install`, `npm run photos`, `npm run build`. `photos/` is gitignored, so a fresh checkout needs `npm run photos`.

Same as personalblimp.com: Claude pushes to `claude/*` branches. Dan stages with `firebase hosting:channel:deploy staging`, reviews the Channel URL, merges to `main` and runs `firebase deploy --only hosting`. Claude never deploys and never changes DNS or cloud resources.

## Posting an update
Add `src/updates/YYYY-MM-DD-slug.md` with front matter `title`, `date` and optional `image`. Photos go in the photos source folder and through `npm run photos`. Build, stage, merge, deploy as above.
