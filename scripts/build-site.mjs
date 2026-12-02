// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>.html        every example in its own theme and standard
//   site/examples/merge-volunteers.html the mail-merge example (three letters)
//   site/shots/<example>.jpg            page 1 of every example
//   site/shots/guides-<standard>.jpg    a letter with the standard's zones drawn on it
//   site/sitemap.xml                    the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderLetter, renderLetters } from '../skills/letter-md/scripts/lib/render.mjs';
import { validate } from '../skills/letter-md/scripts/lib/validate.mjs';
import { merge, parseCsv } from '../skills/letter-md/scripts/lib/merge.mjs';
import { inlineImage } from '../skills/letter-md/scripts/letter-md.mjs';

const SITE_URL = 'https://isatimur.github.io/letter-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
for (const d of [exDir, shotDir]) {
  rmSync(d, { recursive: true, force: true });
  mkdirSync(d, { recursive: true });
}

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
const shots = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const src = path.join(root, 'examples', file);
  const raw = JSON.parse(readFileSync(src, 'utf8'));
  const { errors } = validate(raw);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const doc = inlineImage(raw, src);
  const out = path.join(exDir, `${name}.html`);
  writeFileSync(out, renderLetter(doc));
  pages.push(out);
  shots.push({ html: out, jpg: `${name}.jpg` });
}

// The standards, drawn: one DIN letter and one US letter with their zones and sizes.
for (const [name, standard] of [['de-terminbestaetigung', 'din-b'], ['job-offer', 'us-block']]) {
  const src = path.join(root, 'examples', `${name}.json`);
  const doc = inlineImage(JSON.parse(readFileSync(src, 'utf8')), src);
  const out = path.join(root, '.cache', `guides-${standard}.html`);
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, renderLetter(doc, { standard, guides: true }));
  shots.push({ html: out, jpg: `guides-${standard}.jpg` });
}

// Mail merge.
const mdir = path.join(root, 'examples', 'merge');
const tplFile = path.join(mdir, 'volunteer-thanks.json');
const { docs } = merge(JSON.parse(readFileSync(tplFile, 'utf8')), parseCsv(readFileSync(path.join(mdir, 'volunteers.csv'), 'utf8')));
const mergeOut = path.join(exDir, 'merge-volunteers.html');
writeFileSync(mergeOut, renderLetters(docs.map((d) => inlineImage(d, tplFile))));
pages.push(mergeOut);
shots.push({ html: mergeOut, jpg: 'merge-volunteers.jpg', all: true });
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openLetter } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1200 }, deviceScaleFactor: 1.5 });
  for (const s of shots) {
    await openLetter(page, s.html);
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${s.html}: the text does not fit the page`);
    const target = path.join(shotDir, s.jpg);
    if (s.all) {
      // The first page of each merged letter, side by side.
      await page.addStyleTag({ content: 'body{flex-direction:row;align-items:flex-start;gap:40px;padding:40px;width:max-content;background:#fff}.letter{gap:0}.page-next{display:none}' });
      await page.setViewportSize({ width: 2700, height: 1200 });
      await (await page.$('body')).screenshot({ path: target, type: 'jpeg', quality: 82 });
      await page.setViewportSize({ width: 1000, height: 1200 });
    } else {
      await (await page.$('.page-1')).screenshot({ path: target, type: 'jpeg', quality: 86 });
    }
    console.log(`shot site/shots/${s.jpg}`);
  }
  await browser.close();
}
