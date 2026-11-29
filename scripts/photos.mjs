// Make web copies of the old site's uploads in photos/ (gitignored).
//
// Usage: node scripts/photos.mjs [--force] [<old-dir-or-file> ...]
//   default dirs: the upload folders listed in DEFAULT_DIRS
//   OLD_SITE overrides the old site root (default ~/code/motorballoon-old)
//   PHOTOS_SRC overrides the folder of new photos for updates (default ~/code/motorballoon-photos,
//   outside git; skipped if it doesn't exist)
//
// Each image is auto-rotated, resized to fit 1600x1600 (never enlarged) and
// re-encoded in its own format (JPEG, WebP or PNG) with all metadata stripped
// (no EXIF, no GPS). WordPress's dated folders are flattened:
// uploads/2024/09/first_shroud.webp -> photos/images/first_shroud.webp, which
// Eleventy copies to _site/images/ and firebase.json redirects the old
// /wp-content/uploads/:y/:m/:file URLs to. Existing outputs are skipped unless --force.
// (Adapted from personalblimp-web's scripts/photos.mjs.)
import sharp from "sharp";
import { readdirSync, statSync, mkdirSync, existsSync } from "node:fs";
import { join, relative, dirname, basename } from "node:path";
import { homedir, availableParallelism } from "node:os";

const OLD = process.env.OLD_SITE || join(homedir(), "code/motorballoon-old");
const OUT = "photos";
const MAX = 1600;
// The originals fetched from /wp-content/uploads/ (docs/inventory.md, Attachments).
const DEFAULT_DIRS = ["uploads/2024/09", "uploads/2016/01"];
// Originals of photos for updates (src/updates/*.md): never in git, kept here on the VM.
const NEW = process.env.PHOTOS_SRC || join(homedir(), "code/motorballoon-photos");
const outPath = (src) => join(OUT, "images", basename(src));

const args = process.argv.slice(2);
const force = args.includes("--force");
const targets = args.filter((a) => !a.startsWith("--"));

// Skip macOS forks, editor backups and WordPress's resized copies (name-300x200.jpg).
const junk = (name) => name.startsWith(".") || name.endsWith("~") || /-\d+x\d+\.\w+$/.test(name);

function* walk(p) {
  if (statSync(p).isFile()) { yield p; return; }
  for (const name of readdirSync(p)) if (!junk(name)) yield* walk(join(p, name));
}

const files = [];
const sources = targets.length ? targets : [...DEFAULT_DIRS, ...(existsSync(NEW) ? [NEW] : [])];
for (const t of sources) {
  const abs = t.startsWith("/") ? t : join(OLD, t);
  if (!existsSync(abs)) { console.error(`missing: ${t}`); process.exitCode = 1; continue; }
  for (const f of walk(abs)) if (/\.(jpe?g|webp|png)$/i.test(f)) files.push(f);
}

const seen = new Map();
for (const f of files) {
  const dst = outPath(f);
  if (seen.has(dst)) { console.error(`name clash: ${f} and ${seen.get(dst)} both map to ${dst}`); process.exit(1); }
  seen.set(dst, f);
}

let done = 0, skipped = 0, failed = 0;

async function one(src) {
  const dst = outPath(src);
  if (!force && existsSync(dst)) { skipped++; return; }
  mkdirSync(dirname(dst), { recursive: true });
  try {
    let img = sharp(src, { failOn: "none" })
      .rotate()
      .resize(MAX, MAX, { fit: "inside", withoutEnlargement: true });
    if (/\.webp$/i.test(src)) img = img.webp({ quality: 80 });
    else if (/\.png$/i.test(src)) img = img.png({ compressionLevel: 9, effort: 10 });
    else img = img.jpeg({ quality: 80, mozjpeg: true });
    await img.toFile(dst);  // sharp writes no metadata unless asked to
    done++;
  } catch (e) {
    failed++;
    console.error(`failed: ${relative(OLD, src)}: ${e.message}`);
  }
}

const queue = [...files];
const workers = Array.from({ length: Math.max(2, availableParallelism()) }, async () => {
  while (queue.length) await one(queue.shift());
});
await Promise.all(workers);
console.log(`photos/: ${done} written, ${skipped} already there, ${failed} failed (of ${files.length})`);
if (failed) process.exitCode = 1;
