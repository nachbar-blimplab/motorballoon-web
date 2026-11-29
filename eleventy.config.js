import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import sharp from "sharp";

export default function (eleventyConfig) {
  // Static files copied as-is into _site/.
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy("src/robots.txt");
  // Small committed graphics (favicons) under src/.
  eleventyConfig.addPassthroughCopy("src/**/*.{ico,png,PNG,gif,GIF,jpg,JPG,jpeg,svg,pdf,PDF,mp4}");
  // Web copies of photos made by scripts/photos.mjs (gitignored): photos/images/* -> /images/*.
  eleventyConfig.addPassthroughCopy({ photos: "/" });

  // src/about.html -> _site/about.html, which Firebase cleanUrls serves at
  // /about (and 301s /about.html to it; trailingSlash: false 301s /about/).
  eleventyConfig.addGlobalData("permalink", () => (data) => `${data.page.filePathStem}.html`);

  // The URL a page is actually served at under cleanUrls.
  eleventyConfig.addFilter("clean", (url = "") =>
    url.replace(/index\.html$/, "").replace(/\.html$/, ""));

  eleventyConfig.addFilter("year", () => new Date().getFullYear());

  // Updates: src/updates/YYYY-MM-DD-slug.md (see src/updates/README.md).
  eleventyConfig.ignores.add("src/updates/README.md");
  eleventyConfig.addCollection("updatesNewestFirst", (api) =>
    api.getFilteredByTag("updates").sort((a, b) => b.date - a.date));
  // Front matter dates like 2026-12-15 are UTC midnight; format them in UTC
  // so they don't shift a day.
  eleventyConfig.addFilter("readableDate", (d) =>
    new Date(d).toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" }));
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("isoDateTime", (d) => new Date(d).toISOString());
  eleventyConfig.addFilter("newest", (posts) =>
    posts.length ? new Date(Math.max(...posts.map((p) => p.date))) : new Date());

  // Curly quotes and dashes in Markdown, like the hand-written pages.
  eleventyConfig.amendLibrary("md", (md) => md.set({ typographer: true }));

  // Cache-busting version for the stylesheet: a short hash of its contents, so
  // browsers fetch the new file as soon as it changes (CSS is cached for a day).
  eleventyConfig.addGlobalData("cssVersion", () =>
    createHash("sha256").update(readFileSync("src/assets/site.css")).digest("hex").slice(0, 10));

  // Give every local <img> without dimensions its intrinsic width and height,
  // so the browser reserves space and the page doesn't jump as images load
  // (CSS keeps them responsive: max-width 100%, height auto).
  const sizes = new Map();
  async function sizeOf(src) {
    if (!sizes.has(src)) {
      const rel = decodeURIComponent(src.split(/[?#]/)[0]);
      const file = ["photos", "src"].map((d) => d + rel).find((p) => existsSync(p));
      sizes.set(src, file ? sharp(file).metadata().then((m) => m, () => null) : null);
    }
    return sizes.get(src);
  }
  eleventyConfig.addTransform("img-dimensions", async function (html) {
    if (!(this.page.outputPath || "").endsWith(".html")) return html;
    const tags = [...new Set(html.match(/<img\b[^>]*>/gi) || [])]
      .filter((t) => !/\swidth=/i.test(t) && !/\sheight=/i.test(t));
    for (const tag of tags) {
      const src = tag.match(/\ssrc="(\/[^"]+)"/i)?.[1];
      const m = src && (await sizeOf(src));
      if (!m?.width || !m?.height) continue;
      const [w, h] = (m.orientation || 1) >= 5 ? [m.height, m.width] : [m.width, m.height];
      html = html.split(tag).join(tag.replace(/^<img\b/i, `<img width="${w}" height="${h}"`));
    }
    return html;
  });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md", "html"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
