# motorballoon.com modernization plan

Goal: replace the live WordPress site at DreamHost (see `docs/inventory.md`) with a static site on Firebase Hosting, the same way as personalblimp.com (`~/code/personalblimp-web`). DNS and email stay at DreamHost.

## Principles
- Static only: no PHP or WordPress at runtime. Future updates are Markdown files in git (Dan, 2026-11-29).
- Keep the content of the 4 real pages and their images; keep the current look (Dan, 2026-11-29): read the colours, fonts, logo and layout from the live site and reproduce them in clean, responsive HTML/CSS. Theme demo content is dropped.
- Nothing secret or personal goes into git or onto the site (list in `CLAUDE.md`).
- Old URLs keep working through 301 redirects in `firebase.json`.

## Approach
- **Eleventy**, reusing the personalblimp.com setup. Pages: `index`, `updates`, `about`, `contact`, `404`. Hand-port the four pages; they're small and the Avada markup isn't worth converting automatically.
- **Updates as Markdown**: an `updates` collection from `src/updates/*.md` (front matter `title`, `date`, optional `image`), newest first on `/updates`, each at `/updates/<slug>`. Optional Atom feed at `/updates/feed.xml`. No posts exist yet; keep the "no updates yet" text when the collection is empty.
- **No Phase 0.** The site is up, so DreamHost keeps serving it until the new site is ready on `*.web.app`. Then Dan switches the DNS records (`docs/firebase-dns-setup.md`). The old site stays at DreamHost as **legacy.motorballoon.com**, set up before the cutover.
- **Images:** 13 files, a few MB. Web copies (max 1600 px, metadata and GPS stripped) into gitignored `photos/` with `npm run photos`, served by Firebase Hosting. `.webp` stays `.webp`.

## Getting the source (Phase 1, on the VM)
The live site is the source. Mirror it read-only:
```
mkdir -p ~/code/motorballoon-old && cd ~/code/motorballoon-old && wget --mirror --page-requisites --adjust-extension --no-parent --reject-regex '/(wp-admin|wp-json|wp-login|xmlrpc|feed|comments)' -e robots=off https://motorballoon.com/
```
Then fetch the original uploads listed in `docs/inventory.md` (the mirror may only hold resized copies) into `~/code/motorballoon-old/uploads/`.

## Server-side features
| Old | New |
|---|---|
| WordPress pages and posts | Static pages; updates as Markdown |
| Avada contact form (`fusion_form`) | `mailto:info@motorballoon.com` link (the page already shows the address) |
| Email list for updates ("contact info@ to be added") | Unchanged: Dan keeps the list by hand. Optional feed |
| Search, comments, RSS | Dropped (no comments exist) |

## Redirects (301)
| From | To |
|---|---|
| `/home{,/}` | `/` |
| `/updates/`, `/about/`, `/contact/` (trailing slash) | without slash (`trailingSlash: false` handles it) |
| `/20[0-9][0-9]/**` (old post URLs) | `/updates` |
| `/portfolio-items/**`, `/portfolio{,/**}`, `/lets-talk{,/}`, `/fusion_form/**`, `/slide/**` | `/` (`/lets-talk` and `/fusion_form/**` to `/contact`) |
| `/category/**`, `/author/**`, `/tag/**`, `/feed{,/**}`, `/comments/**` | `/updates` |
| `/wp-content/uploads/:y/:m/:file` | `/images/:file` (keeps old image links, and the legacy site's, working) |
| `/wp-admin{,/**}`, `/wp-login.php`, `/xmlrpc.php`, `**/*.php` | `/` |
| `/?page_id=*`, `/?p=*` | Firebase redirects can't match query strings; these fall through to `/` (fine) |

## "Modern standards" checklist
Same as personalblimp.com: HTML5 and viewport, responsive, HTTPS-only links, relative links, alt text on every image, favicons, `robots.txt`, `sitemap.xml`, custom `404.html`, cache headers, real meta description, Open Graph tags (title, description, a photo), Lighthouse and a link check before each release.

## Phases
1. **Source, skeleton and home page** (see `CLAUDE.md`).
2. **Other pages and updates:** Updates (collection, empty state, one sample post on a branch only if Dan asks), About, Contact, redirects, sitemap, feed.
3. **Polish:** Lighthouse 95+ on every page, external link check, alt text. Done before go-live, so the version that goes live is the polished one.
4. **Go live:** Dan stages, deploys, sets up the legacy site, adds the custom domain and switches the DreamHost DNS records (`docs/firebase-dns-setup.md`).

## Open questions for Dan
1. (Answered 2026-11-29: yes, keep the old site as legacy.motorballoon.com.)
2. (Answered 2026-11-29: keep the current look.)
