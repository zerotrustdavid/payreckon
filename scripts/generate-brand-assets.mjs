#!/usr/bin/env node
/**
 * Generates the PayReckon app icons and social card from a single source of
 * truth.
 *
 * Run with `npm run brand`. Everything below is derived geometry and text, so
 * changing a colour or a proportion here regenerates the whole set consistently
 * — no hand-edited binaries to drift out of sync.
 *
 * Output, in app/, picked up by Next.js: icon, apple-icon, opengraph-image and
 * twitter-image. The site no longer offers downloadable logo files.
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIR = join(ROOT, "app");

const COLOUR = {
  /** The brand blue. Fills the logo tile, and sets type on dark backgrounds
   *  where it reads at 7:1. Mirrors --pr-accent. */
  blue: "#7fb2ff",
  /** Near-black, used for the bars inside the mark. Mirrors --pr-accent-ink. */
  markInk: "#101418",
  darkBg: "#22262c",
  white: "#eef1f5",
  muted: "#b6bfca",
};

const FONT = "Helvetica Neue, Helvetica, Arial, sans-serif";

/**
 * The mark: three ascending bars in a rounded square — a pay figure resolving
 * into its parts, and legible down to a 16px favicon.
 *
 * (An earlier version split the tallest bar to echo the stacked breakdown chart.
 * It read as four unrelated bars at small sizes and destroyed the ascending
 * progression, so the bars are kept whole.)
 */
function markSVG({ size = 64, rounded = true } = {}) {
  const bars = [
    { x: 15, y: 36, h: 13 },
    { x: 27.5, y: 26.5, h: 22.5 },
    { x: 40, y: 17, h: 32 },
  ]
    .map(
      (b) =>
        `<rect x="${b.x}" y="${b.y}" width="9" height="${b.h}" rx="4.5" fill="${COLOUR.markInk}"/>`,
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="PayReckon">
<rect width="64" height="64" rx="${rounded ? 15 : 0}" fill="${COLOUR.blue}"/>
${bars}
</svg>`;
}

/** Social sharing card. */
function ogImageSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="${COLOUR.darkBg}"/>
<rect x="0" y="0" width="1200" height="4" fill="${COLOUR.blue}"/>
<g transform="translate(96, 150) scale(1.5)">${markSVG({ size: 64 })
    .replace(/<svg[^>]*>/, "")
    .replace("</svg>", "")}</g>
<text x="96" y="330" font-family="${FONT}" font-size="72" font-weight="700" letter-spacing="-2" fill="${COLOUR.white}">Work out what you</text>
<text x="96" y="410" font-family="${FONT}" font-size="72" font-weight="700" letter-spacing="-2" fill="${COLOUR.white}">actually keep</text>
<text x="96" y="480" font-family="${FONT}" font-size="30" font-weight="400" fill="${COLOUR.muted}">Inside IR35 · Outside IR35 · PAYE salary — UK take-home calculators</text>
<text x="96" y="560" font-family="${FONT}" font-size="28" font-weight="700" letter-spacing="-0.5" fill="${COLOUR.white}">Pay<tspan fill="${COLOUR.blue}">Reckon</tspan></text>
<text x="280" y="560" font-family="${FONT}" font-size="28" font-weight="400" fill="${COLOUR.muted}">payreckon.co.uk</text>
</svg>`;
}

const render = (svg, out) =>
  sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(out);

async function main() {
  const written = [];
  const note = (p) => written.push(p.replace(`${ROOT}/`, ""));

  // ---- Next.js app icons ----------------------------------------------------
  await render(markSVG({ size: 512 }), join(APP_DIR, "icon.png"));
  note(join(APP_DIR, "icon.png"));

  // Apple touch icons are composited onto a solid tile, so render without the
  // corner radius and let iOS apply its own mask.
  await render(markSVG({ size: 180, rounded: false }), join(APP_DIR, "apple-icon.png"));
  note(join(APP_DIR, "apple-icon.png"));

  await render(ogImageSVG(), join(APP_DIR, "opengraph-image.png"));
  note(join(APP_DIR, "opengraph-image.png"));

  // Reuse the social card for Twitter, which expects its own file name.
  await render(ogImageSVG(), join(APP_DIR, "twitter-image.png"));
  note(join(APP_DIR, "twitter-image.png"));

  console.log(`Generated ${written.length} files:`);
  for (const path of written) console.log(`  ${path}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
