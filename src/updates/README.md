# Updates

Each update is a Markdown file here named `YYYY-MM-DD-slug.md`. It's published at
`/updates/slug` and listed newest first on `/updates` and in `/updates/feed.xml`.

```markdown
---
title: First tethered flight
date: 2026-12-15
image: /images/tethered_flight.jpg
imageAlt: The balloon on a tether a few feet off the field, with its four propellers turning
---
Text of the update, in Markdown.
```

`image` and `imageAlt` are optional. Put the original photo in `~/code/motorballoon-photos/`
on the VM and run `npm run photos`: it appears at `/images/<same file name>`.
Photos never go in git.
