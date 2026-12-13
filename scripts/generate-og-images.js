// Generates a 1200x630 Open Graph image for every journal article from its hero image.
// Hero = schema.article.image in the page front matter. Output: assets/images/og/journal/<slug>.jpg
// Runs before src/build.js (see package.json "build"), so new articles are picked up automatically.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const PAGES = path.join(ROOT, 'src', 'pages', 'journal');
const OUT = path.join(ROOT, 'assets', 'images', 'og', 'journal');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const file of fs.readdirSync(PAGES).filter((f) => f.endsWith('.html'))) {
    const raw = fs.readFileSync(path.join(PAGES, file), 'utf8');
    const m = raw.match(/^<!--json([\s\S]*?)-->/);
    if (!m) continue;
    const meta = JSON.parse(m[1]);
    const hero = meta.schema && meta.schema.article && meta.schema.article.image;
    if (!hero) { console.warn(`og: ${file} has no schema.article.image, skipped`); continue; }
    const src = path.join(ROOT, hero.replace(/^\//, ''));
    const slug = file.replace(/\.html$/, '');
    const dest = path.join(OUT, `${slug}.jpg`);
    if (!fs.existsSync(src)) throw new Error(`og: hero image missing for ${file}: ${hero}`);
    if (fs.existsSync(dest) && fs.statSync(dest).mtimeMs > fs.statSync(src).mtimeMs && fs.statSync(dest).mtimeMs > fs.statSync(path.join(PAGES, file)).mtimeMs) continue;
    await sharp(src)
      .resize(1200, 630, { fit: 'cover', position: 'centre' })
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(dest);
    console.log(`og: wrote ${path.relative(ROOT, dest)}`);
  }
})();
