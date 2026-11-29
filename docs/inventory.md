# Old motorballoon.com site: inventory

Source: WordPress export `motorballoon.WordPress.2026-11-29.xml` (WXR 1.2, 832 K, from Dan's Tools > Export, 2026-11-29), read in the design session, plus a fetch of the live home page. The site is **WordPress 7.1.5 with the Avada theme** (Fusion Builder shortcodes in every page). The VM's `wget` mirror in Phase 1 should confirm this list.

## What the export holds
| Type | Count | Decision |
|---|---:|---|
| Published pages | 4 | **Port**: Home `/`, Updates `/updates/`, About `/about/`, Contact `/contact/` |
| Draft pages | 5 | Drop: Privacy Policy (WordPress default text), Test Page (empty), Home (Cloned), Updates (Cloned), Coming Soon Page (Cloned) |
| Posts | 3 | **Drop: Avada demo lorem ipsum** ("Part Fabrication" 2016-01-27, "Test Ride" and "Envelope Construction" 2024-09-27). Real titles, filler bodies. Not linked from the menu |
| `avada_portfolio` | 6 | Drop: theme demo (lorem ipsum, "Trusted by global brands") under `/portfolio-items/` |
| `slide` | 10 | Drop: theme demo |
| `fusion_form` | 1 | "Contact" form. Contact page doesn't seem to embed it (only email and Instagram). Drop; static site uses `mailto:` |
| `fusion_tb_section`, `fusion_tb_layout`, `fusion_element`, `fusion_icons`, `wp_template`, `wp_global_styles`, `wp_navigation` | 24 | Theme/layout data. Use only to read the header/footer design |
| `nav_menu_item` | 11 | Menu: Home, Updates, About, Contact (plus demo items) |
| Attachments | 13 | **Port** the ones the 4 pages use (below) |
| Comments | 0 | |

Categories: Design, Uncategorized. Authors: 3 (Dan; Gerry LeBlanc, probably the site builder; `sam-mi`). Author logins and emails are in the export only: **never publish**.

## The four pages
- **Home** (`/`): "Dan Nachbar's Motor Balloon". Overview (shorter repeated rides, "Leave 'em beggin' for more"), structural schematic, the V1.0 configuration (four 1 m props, ~5 mph), FAQ (personalblimp.com, drone motors at ~1,000 RPM, prop placement), link to the EAA AirVenture 2024 slides (Google Slides, public link), Construction Status (140,000 cu ft envelope, first inflation Sept 2023, flight testing hoped for Fall 2025), "Photos from the Shop". About 3,900 characters of text. Images: `structural_schematic.webp`, `Image.jpg`, `Image-1.jpg`, `first_inflation.webp`, `battery_box_prototype_closed(.webp, _crop.png)`, `block_and_line_geometry.webp`, `first_shroud.webp`, `prototype_motor_arm.webp`. The Phase 1 mirror confirms which are shown.
- **Updates** (`/updates/`): "No updates posted yet. Please contact info@motorballoon.com to be added to the list of folks who receive updates by email." Becomes a list of Markdown updates. Same text when there are none.
- **About** (`/about/`): Dan's bio (Bell Labs, Google, startups; glider/airplane/balloon ratings; Cessna 182Q; the 2007 Personal Blimp, linking www.personalblimp.com, which becomes `https://personalblimp.com`).
- **Contact** (`/contact/`): Email `info@motorballoon.com`; Instagram `@dannachbar`.
- `/home/` is a link in the home page body that returns the same page; redirect it to `/`.

## Attachments (all under `/wp-content/uploads/`)
`2024/09/`: `first_inflation.webp`, `battery_box_prototype_closed.webp`, `battery_box_prototype_open.webp`, `block_and_line_geometry.webp`, `first_shroud.webp`, `prototype_motor_arm.webp`, `structural_schematic.webp`, `Image.jpg`, `Image-1.jpg`, `battery_box_prototype_closed_crop.png`, `balloons_crop.png`, `top_crop.png`. `2016/01/`: `shop_crop.png`. WordPress also made resized copies (`-300x200` etc.); use the originals. The theme demo images in `2016/01/` (`Vector_Smart_Object*.png`, `logo_demo*.png`, `quotes-1.png`, `testimonial_bkgd.jpg`) are dropped.

## Personal data
- Emails in the export: `info@motorballoon.com` (on the pages: keep), and author/admin emails (export only: never publish).
- No phone numbers anywhere in the export.
- Instagram `@dannachbar` (on the Contact page: keep).

## Other notes
- The home page's meta description is leftover Avada boilerplate about freelancer websites. Write a real one.
- The site uses no analytics that need keeping. Drop any tracking scripts the mirror finds.
