// Prove the print layout: render every example in every theme and every standard
// (A4 and US Letter), print each to PDF in Chromium, and require that
//   - the PDF has exactly as many pages as the page-flow script laid out,
//   - no text box overflows (data-fit="ok"),
//   - the text is at a readable size (at least 8 pt),
//   - a short example stays on one page and no example runs past two.
// A long stress letter and the mail-merge example are checked the same way.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openLetter, countPdfPages } from './load-playwright.mjs';
import { renderLetter, renderLetters } from '../skills/letter-md/scripts/lib/render.mjs';
import { validate } from '../skills/letter-md/scripts/lib/validate.mjs';
import { merge, parseCsv } from '../skills/letter-md/scripts/lib/merge.mjs';
import { STANDARD_IDS } from '../skills/letter-md/scripts/lib/standards.mjs';
import { THEME_IDS } from '../skills/letter-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

const MIN_PT = 8;
const MAX_PAGES = 2;
const pt = (px) => Math.round((px * 72) / 96 * 10) / 10;

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

/** A signature path in an example becomes a data URI, as the CLI does. */
function inline(doc, dir) {
  const img = doc.signature?.image;
  if (!img || img.startsWith('data:')) return doc;
  const buf = readFileSync(path.join(dir, img));
  return { ...doc, signature: { ...doc.signature, image: `data:image/svg+xml;base64,${buf.toString('base64')}` } };
}

const jobs = [];
for (const file of examples) {
  const doc = inline(JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8')), path.join(root, 'examples'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    for (const standard of STANDARD_IDS) {
      jobs.push({ name: `${path.basename(file, '.json')}-${theme}-${standard}`, html: renderLetter(doc, { theme, standard }), max: MAX_PAGES });
    }
  }
}

// A long letter must flow onto continuation pages without losing text.
const long = JSON.parse(readFileSync(path.join(root, 'examples', 'tenancy-notice.json'), 'utf8'));
long.body = Array.from({ length: 4 }, () => long.body).flat();
for (const theme of THEME_IDS) {
  for (const standard of ['din-b', 'us-block']) {
    jobs.push({ name: `stress-long-${theme}-${standard}`, html: renderLetter(long, { theme, standard }), min: 3, max: 4, words: true });
  }
}

// Mail merge: each letter starts on its own sheet.
const mdir = path.join(root, 'examples', 'merge');
const merged = merge(JSON.parse(readFileSync(path.join(mdir, 'volunteer-thanks.json'), 'utf8')), parseCsv(readFileSync(path.join(mdir, 'volunteers.csv'), 'utf8')));
jobs.push({ name: 'merge-volunteers', html: renderLetters(merged.docs), max: 6 });

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
for (const job of jobs) {
  const file = path.join(outDir, `${job.name}.html`);
  writeFileSync(file, job.html);
  await openLetter(page, file);
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  const info = await page.evaluate(() => {
    const blocks = [...document.querySelectorAll('.flow p, .flow li')];
    const sizes = blocks.map((el) => parseFloat(getComputedStyle(el).fontSize));
    const paras = [...document.querySelectorAll('.flow .para')];
    const words = paras.reduce((n, el) => n + el.innerText.split(/\s+/).filter(Boolean).length, 0);
    return { fit: document.documentElement.dataset.fit, pages: Number(document.documentElement.dataset.pages), minPx: Math.min(...sizes), words };
  });
  const pdf = await page.pdf({ path: file.replace(/\.html$/, '.pdf'), preferCSSPageSize: true, printBackground: true });
  await page.emulateMedia({ media: 'screen' });
  const pdfPages = countPdfPages(pdf);
  const problems = [];
  if (info.fit !== 'ok') problems.push(`fit=${info.fit}`);
  if (pdfPages !== info.pages) problems.push(`PDF has ${pdfPages} pages, layout has ${info.pages}`);
  if (pt(info.minPx) < MIN_PT) problems.push(`text at ${pt(info.minPx)} pt`);
  if (job.max && info.pages > job.max) problems.push(`more than ${job.max} pages`);
  if (job.min && info.pages < job.min) problems.push(`fewer than ${job.min} pages`);
  if (job.words) {
    const expected = long.body.join('\n\n').replace(/^[-*•]\s+/gm, '').split(/\s+/).filter(Boolean).length;
    if (info.words !== expected) problems.push(`the flow holds ${info.words} words of the body's ${expected}`);
  }
  if (problems.length) failures++;
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${job.name}: ${pdfPages} page${pdfPages === 1 ? '' : 's'}, smallest text ${pt(info.minPx)} pt${problems.length ? ` (${problems.join('; ')})` : ''}`);
}
await browser.close();
console.log(failures ? `${failures} of ${jobs.length} layouts failed` : `all ${jobs.length} layouts print to the expected pages at ${MIN_PT} pt or more (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
