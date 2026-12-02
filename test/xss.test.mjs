// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme and standard;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderLetter, renderLetters, renderPreview } from '../skills/letter-md/scripts/lib/render.mjs';
import { merge, parseCsv } from '../skills/letter-md/scripts/lib/merge.mjs';
import { THEME_IDS } from '../skills/letter-md/scripts/themes/index.mjs';
import { STANDARD_IDS } from '../skills/letter-md/scripts/lib/standards.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '</template><b onmouseover=alert(1)>x</b>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

const base = () => ({
  sender: { name: 'S', tagline: 'T', monogram: 'AB', address: ['A1'], phone: 'P', email: 'E', web: 'W', details: ['D'] },
  recipient: { address: ['R1', 'R2'], notice: 'N' },
  date: 'D', place: 'Pl', reference: 'Ref', yourReference: 'YRef', subject: 'Sub',
  salutation: 'Sal', body: 'Body', closing: 'Clo',
  signature: { name: 'SN', title: 'ST', company: 'SC' },
  enclosures: ['E1'], cc: ['C1'],
  labels: { yourRef: 'a', ourRef: 'b', date: 'c', page: 'p {n} {total}', enclosure: 'e', enclosures: 'es', cc: 'cc' },
});

// Every text path in a document: [object key or null, field, isList].
const PATHS = [
  ['sender', 'name'], ['sender', 'tagline'], ['sender', 'monogram'], ['sender', 'address', true], ['sender', 'phone'],
  ['sender', 'email'], ['sender', 'web'], ['sender', 'details', true],
  ['recipient', 'address', true], ['recipient', 'notice'],
  [null, 'date'], [null, 'place'], [null, 'reference'], [null, 'yourReference'], [null, 'subject'],
  [null, 'salutation'], [null, 'body'], [null, 'closing'],
  ['signature', 'name'], ['signature', 'title'], ['signature', 'company'], ['signature', 'image'],
  [null, 'enclosures', true], [null, 'cc', true],
  ['labels', 'yourRef'], ['labels', 'ourRef'], ['labels', 'date'], ['labels', 'page'], ['labels', 'enclosure'], ['labels', 'enclosures'], ['labels', 'cc'],
  [null, 'lang'],
];

function set(doc, [obj, field, list], value) {
  const v = list ? [value] : value;
  if (obj) doc[obj] = { ...doc[obj], [field]: v };
  else doc[field] = v;
  return doc;
}

/** The only <script> in a page is the page-flow script; no tag carries an on* handler. */
function assertSafe(html, label, scripts = 1) {
  assert.equal((html.match(/<script\b/gi) || []).length, scripts, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  // The size guides use bare <b> labels; an injected <b> would carry attributes.
  assert.doesNotMatch(html, /<(svg|iframe)\b|<b\s(?!style="right:auto;left:10mm">)/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<img\b(?![^>]*src="data:image\/)/i, `${label}: injected img`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/="(?!\s*javascript:)[^"]*"/g, '=""'), /\s(href|src|action)\s*=\s*"?\s*javascript:/i, `${label}: javascript: URL in ${tag.slice(0, 80)}`);
  }
  assert.equal((html.match(/<\/template>/g) || []).length, (html.match(/<template\b/g) || []).length, `${label}: template closed early`);
}

test('attack strings in every field, theme and standard are escaped', () => {
  for (const attack of ATTACKS) {
    for (const p of PATHS) {
      const doc = set(base(), p, attack);
      for (const theme of THEME_IDS) {
        for (const standard of STANDARD_IDS) assertSafe(renderLetter(doc, { theme, standard, guides: true }), `${p.join('.')}/${theme}/${standard}: ${attack}`);
      }
    }
  }
});

test('preview and merged output are escaped too', () => {
  for (const attack of ATTACKS) {
    const doc = set(base(), ['sender', 'name'], attack);
    assertSafe(renderPreview(doc, { themes: THEME_IDS }), `preview: ${attack}`);
  }
  const tpl = { ...base(), salutation: 'Dear {{name}},', body: '{{note}}' };
  const csv = parseCsv(`name,note\n"<script>alert(1)</script>","<img src=x onerror=alert(1)>"\n"{{note}}",x`);
  const { docs } = merge(tpl, csv);
  const html = renderLetters(docs);
  assertSafe(html, 'merge');
  assert.ok(html.includes('Dear {{note}},'), 'a value is never filled again');
});

test('a signature image must be a base64 data URI to reach an img tag', () => {
  for (const image of ['javascript:alert(1)', 'data:text/html;base64,PHNjcmlwdD4=', 'data:image/svg+xml,<svg onload=alert(1)>', 'x.png" onerror="alert(1)']) {
    const html = renderLetter({ ...base(), signature: { name: 'x', image } });
    assert.doesNotMatch(html, /<img\b/, image);
  }
});

// Small seeded PRNG (mulberry32) so a failure can be replayed.
function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('seeded property test: random hostile text never escapes', () => {
  const seed = Number(process.env.XSS_SEED || 20261202);
  const rand = rng(seed);
  const pieces = ['<', '>', '"', "'", '&', 'script', 'onerror=', 'javascript:', '</style>', '</template>', '{{x}}', 'é', 'ש', '\n', '\n\n', '- ', ' ', 'a'];
  const text = () => Array.from({ length: 1 + Math.floor(rand() * 24) }, () => pieces[Math.floor(rand() * pieces.length)]).join('');
  for (let i = 0; i < 300; i++) {
    const doc = base();
    for (const p of PATHS) if (p[1] !== 'lang' && rand() < 0.5) set(doc, p, text());
    const theme = THEME_IDS[i % THEME_IDS.length];
    const standard = STANDARD_IDS[Math.floor(i / THEME_IDS.length) % STANDARD_IDS.length];
    assertSafe(renderLetter(doc, { theme, standard }), `seed ${seed} case ${i}`);
  }
});
