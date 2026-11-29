// Generates favicon-32.png, apple-touch-icon.png and favicon.ico from src/favicon.svg.
// Run with: npm run favicons  (outputs are committed; rerun only when the SVG changes)
import sharp from "sharp";
import { readFile, writeFile } from "node:fs/promises";

const svg = await readFile("src/favicon.svg");
const png = (size, opts = {}) =>
  sharp(svg, { density: 384 }).resize(size, size, opts).png({ compressionLevel: 9 }).toBuffer();

await writeFile("src/favicon-32.png", await png(32));

// Apple touch icon: opaque white background with some padding.
const inner = await png(150);
await writeFile(
  "src/apple-touch-icon.png",
  await sharp({ create: { width: 180, height: 180, channels: 4, background: "#ffffff" } })
    .composite([{ input: inner, gravity: "center" }])
    .png({ compressionLevel: 9 })
    .toBuffer(),
);

// favicon.ico holding PNG images (16, 32, 48), which all current browsers accept.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((s) => png(s)));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const entries = sizes.map((s, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(s, 0);
  e.writeUInt8(s, 1);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(images[i].length, 8);
  e.writeUInt32LE(offset, 12);
  offset += images[i].length;
  return e;
});
await writeFile("src/favicon.ico", Buffer.concat([header, ...entries, ...images]));
console.log("Wrote src/favicon-32.png, src/apple-touch-icon.png, src/favicon.ico");
