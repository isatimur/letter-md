// Engine tests: validation, rendering, standards, labels, body parsing, direction,
// mail merge and schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, SPEC, REQUIRED } from '../skills/letter-md/scripts/lib/validate.mjs';
import { renderLetter, renderLetters, renderPreview } from '../skills/letter-md/scripts/lib/render.mjs';
import { bodyToHtml, textDir, langDir, esc, initials } from '../skills/letter-md/scripts/lib/text.mjs';
import { STANDARDS, STANDARD_IDS } from '../skills/letter-md/scripts/lib/standards.mjs';
import { labelsFor, formatDate } from '../skills/letter-md/scripts/lib/labels.mjs';
import { parseCsv, merge, fill, placeholders } from '../skills/letter-md/scripts/lib/merge.mjs';
import { THEMES, THEME_IDS } from '../skills/letter-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
export const base = {
  sender: { name: 'Fernhill Allotments' },
  recipient: { address: ['Ms. Ada Quill', '1 Lane End', 'Testville'] },
  date: '2026-11-14',
  salutation: 'Dear Ms. Quill,',
  body: 'Thank you.',
  closing: 'Yours sincerely,',
  signature: { name: 'Bo Reyes' },
};

test('there are at least five examples, and every example is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('the examples cover a German DIN 5008 letter and a Portuguese letter', () => {
  const docs = examples.map(load);
  assert.ok(docs.some((d) => d.lang === 'de' && String(d.standard).startsWith('din')));
  assert.ok(docs.some((d) => d.lang?.startsWith('pt')));
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  for (const key of REQUIRED) {
    const doc = { ...base };
    delete doc[key];
    assert.match(validate(doc).errors.join(), new RegExp(`"${key}" is required`), key);
  }
  assert.match(validate({ ...base, body: '   ' }).errors.join(), /"body" is required/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, sender: { name: 'x', fax: '1' } }).errors.join(), /unknown field "sender.fax"/);
  assert.match(validate({ ...base, subject: 'x'.repeat(201) }).errors.join(), /201 characters; the limit is 200/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, standard: 'a3' }).errors.join(), /"standard" is "a3"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /language tag/);
  assert.match(validate({ ...base, recipient: { address: [''] } }).errors.join(), /needs at least one line/);
  assert.match(validate({ ...base, marks: 'yes' }).errors.join(), /true or false/);
  assert.match(validate({ ...base, signature: { name: 'x', image: 'https://x/y.png' } }).errors.join(), /signature.image/);
  assert.deepEqual(validate({ ...base, signature: { name: 'x', image: 'sig.png' } }).errors, []);
  assert.deepEqual(validate([]).errors, ['the file must hold one JSON object']);
});

test('validate warns when the address has more lines than the window shows', () => {
  const doc = { ...base, standard: 'us-block', recipient: { address: ['a', 'b', 'c', 'd', 'e'] } };
  assert.match(validate(doc).warnings.join(), /window shows 4/);
});

test('every theme renders every example in every standard', () => {
  for (const f of examples) {
    for (const theme of THEME_IDS) {
      for (const standard of STANDARD_IDS) {
        const html = renderLetter(load(f), { theme, standard, webfonts: false });
        assert.match(html, /^<!doctype html>/);
        assert.match(html, new RegExp(`theme-${theme} std-${standard}`));
        assert.match(html, new RegExp(`@page\\{size:${STANDARDS[standard].paper.w}mm`));
      }
    }
  }
});

test('every theme has an id, a label, a mood, fonts, css, a letterhead and a footer', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const id of THEME_IDS) {
    const t = THEMES[id];
    assert.equal(t.id, id);
    for (const key of ['label', 'mood', 'css']) assert.ok(t[key], `${id}.${key}`);
    assert.ok(t.fonts.length, `${id}.fonts`);
    assert.equal(typeof t.letterhead, 'function');
    assert.equal(typeof t.footer, 'function');
  }
  const families = THEME_IDS.map((id) => THEMES[id].fonts.join('|'));
  assert.equal(new Set(families).size, 5, 'each theme has its own type pairing');
});

test('standards: DIN 5008 address field, fold and hole marks', () => {
  const a = STANDARDS['din-a'];
  const b = STANDARDS['din-b'];
  assert.deepEqual([a.addr.x, a.addr.w, a.addr.h, a.addr.zone], [20, 85, 40, 12.7]);
  assert.deepEqual([b.addr.x, b.addr.w, b.addr.h, b.addr.zone], [20, 85, 45, 17.7]);
  for (const s of [a, b]) {
    assert.deepEqual([s.info.x, s.margin.l], [125, 25]);
    assert.equal(s.hole, 148.5);
    assert.equal(s.paper.label, 'A4');
  }
  assert.equal(a.addr.y, 27);
  assert.equal(b.addr.y, 45);
  assert.deepEqual(a.folds, [87, 192]);
  assert.deepEqual(b.folds, [105, 210]);
  assert.ok(a.subjectFirst && b.subjectFirst);
});

test('standards: US letters use US Letter and a #10 window; UK uses A4 and DL thirds', () => {
  const us = STANDARDS['us-block'];
  assert.equal(us.paper.label, 'US Letter');
  assert.ok(Math.abs(us.addr.w - 114.3) < 0.01, '4 1/2 in window');
  assert.ok(Math.abs(us.folds[0] - 93.13) < 0.01, 'thirds of 11 in');
  assert.equal(STANDARDS['us-modified'].dateBox.x, STANDARDS['us-modified'].paper.w / 2);
  assert.deepEqual(STANDARDS.uk.folds, [99, 198]);
  assert.equal(STANDARDS.uk.paper.label, 'A4');
});

test('render: marks, guides, subject order and the return line follow the standard', () => {
  const doc = { ...base, subject: 'Plot rent' };
  const din = renderLetter(doc, { standard: 'din-b', webfonts: false });
  assert.match(din, /mark mark-fold" style="top:105mm/);
  assert.match(din, /mark mark-hole" style="top:148.5mm/);
  assert.match(din, /class="addr-return"[^>]*>Fernhill Allotments</);
  assert.ok(din.indexOf('f-subject') < din.indexOf('f-salute'), 'DIN: subject before salutation');
  const uk = renderLetter(doc, { standard: 'uk', webfonts: false });
  assert.ok(uk.indexOf('class="f-subject') > uk.indexOf('class="f-salute'), 'UK: salutation before subject');
  assert.doesNotMatch(uk, /class="addr-return"/);
  assert.doesNotMatch(renderLetter({ ...doc, marks: false }, { webfonts: false }), /class="mark mark-fold"/);
  assert.doesNotMatch(uk, /class="guide/);
  assert.match(renderLetter(doc, { standard: 'din-a', guides: true, webfonts: false }), /address 85 × 40 mm at 20, 27/);
});

test('render: modified block indents the date and the sign-off', () => {
  const html = renderLetter(base, { standard: 'us-modified', webfonts: false });
  assert.match(html, / mod page-1/);
  assert.match(html, /--modx:/);
});

test('render: references, enclosures, cc and signature image', () => {
  const doc = {
    ...base, reference: 'R-1', yourReference: 'Y-2', enclosures: ['Plan'], cc: ['Board'],
    signature: { name: 'Bo', title: 'Chair', image: 'data:image/png;base64,iVBORw0KGgo=' },
  };
  const html = renderLetter(doc, { standard: 'uk', webfonts: false });
  for (const s of ['Our ref', 'R-1', 'Your ref', 'Y-2', 'Enclosure<', 'Plan', '>cc<', 'Board', 'Chair', '<img src="data:image/png']) assert.ok(html.includes(s), s);
  assert.ok(renderLetter({ ...doc, enclosures: ['a', 'b'] }, { webfonts: false }).includes('Enclosures<'));
});

test('render: a long letter carries a continuation page template and page numbers', () => {
  const html = renderLetter({ ...base, body: Array(30).fill('A paragraph of text.').join('\n\n') }, { webfonts: false });
  assert.match(html, /<template class="next">/);
  assert.match(html, /class="ch"/);
  assert.match(html, /data-fmt="Page \{n\} of \{total\}"/);
});

test('labels and dates follow the language and the standard', () => {
  assert.equal(labelsFor('de').enclosures, 'Anlagen');
  assert.equal(labelsFor('pt-PT').page, 'Página {n} de {total}');
  assert.equal(labelsFor('xx').cc, 'cc');
  assert.equal(labelsFor('en', { cc: 'Copy' }).cc, 'Copy');
  assert.equal(formatDate('2026-11-14', 'en', STANDARDS['us-block']), 'November 14, 2026');
  assert.equal(formatDate('2026-11-14', 'en', STANDARDS.uk), '14 November 2026');
  assert.equal(formatDate('2026-11-14', 'de', STANDARDS['din-a']), '14. November 2026');
  assert.equal(formatDate('2026-11-14', 'pt', STANDARDS.uk), '14 de novembro de 2026');
  assert.equal(formatDate('next Tuesday', 'en'), 'next Tuesday');
  assert.equal(formatDate('2026-02-30', 'en'), '2026-02-30');
});

test('body: paragraphs, line breaks and lists, all escaped', () => {
  const html = bodyToHtml('One\ntwo\n\nPlease:\n- a <b>\n- c');
  assert.match(html, /<p class="para f-p" dir="auto">One<br>two<\/p>/);
  assert.match(html, /<p class="para f-p keep" dir="auto">Please:<\/p>/);
  assert.match(html, /<ul class="para f-p f-tight"><li dir="auto">a &lt;b&gt;<\/li><li dir="auto">c<\/li><\/ul>/);
  assert.equal(bodyToHtml(['A', 'B']).match(/<p/g).length, 2);
});

test('text helpers: escape, direction, initials', () => {
  assert.equal(esc(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('Hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('he-IL'), 'rtl');
  assert.equal(langDir('de'), 'ltr');
  assert.equal(initials('Wren & Kiln'), 'WK');
  assert.equal(initials('Ateliê de Ouro'), 'AO');
});

test('right-to-left and non-Latin letters render', () => {
  const ar = renderLetter({ ...base, lang: 'ar', sender: { name: 'دار الحكمة' }, salutation: 'السيدة العزيزة،', body: 'شكرا لك.' }, { webfonts: false });
  assert.match(ar, /<html lang="ar" dir="rtl"/);
  assert.ok(ar.includes('دار الحكمة'));
  const he = renderLetter({ ...base, lang: 'he', body: 'תודה רבה' }, { webfonts: false });
  assert.match(he, /dir="rtl"/);
  for (const text of ['東京都渋谷区 山田太郎', 'Дорогой Иван Петрович', 'Zoë Ångström-Øberg', '김민준 님께']) {
    const html = renderLetter({ ...base, recipient: { address: [text] }, body: text }, { webfonts: false });
    assert.ok(html.includes(text), text);
    assert.match(html, /<html lang="en" dir="ltr"/);
  }
});

test('preview renders several themes side by side', () => {
  const html = renderPreview(base, { themes: ['chambers', 'launch', 'studio'], webfonts: false });
  assert.equal(html.match(/<figure class="preview">/g).length, 3);
  for (const t of ['chambers', 'launch', 'studio']) assert.match(html, new RegExp(`theme-${t}`));
});

test('web fonts: linked by default, left out with webfonts:false', () => {
  assert.match(renderLetter(base), /fonts.googleapis.com/);
  assert.doesNotMatch(renderLetter(base, { webfonts: false }), /fonts.googleapis.com/);
});

test('csv: quotes, doubled quotes, newlines, semicolons, BOM', () => {
  const r = parseCsv('﻿name,note\r\n"Ann, Jr.","She said ""hi""\nthen left"\nBo,\n');
  assert.deepEqual(r.header, ['name', 'note']);
  assert.deepEqual(r.rows, [{ name: 'Ann, Jr.', note: 'She said "hi"\nthen left' }, { name: 'Bo', note: '' }]);
  assert.equal(parseCsv('a;b\n1;2').rows[0].b, '2');
  assert.throws(() => parseCsv('a,b\n"x'), /never closes/);
  assert.throws(() => parseCsv('a,a\n1,2'), /twice/);
  assert.throws(() => parseCsv(''), /empty/);
  assert.throws(() => parseCsv('a\n1,2'), /2 cells/);
});

test('merge: one letter per row, missing columns fail, values are never re-scanned', () => {
  const tpl = { ...base, salutation: 'Dear {{ name }},', body: 'Your plot is {{plot}}.' };
  assert.deepEqual(placeholders(tpl).sort(), ['name', 'plot']);
  const { docs, warnings } = merge(tpl, parseCsv('name,plot\nAnn,14\nBo,'));
  assert.equal(docs.length, 2);
  assert.equal(docs[0].salutation, 'Dear Ann,');
  assert.match(warnings.join(), /row 3: empty plot/);
  assert.throws(() => merge(tpl, parseCsv('name\nAnn')), /\{\{plot\}\}/);
  assert.equal(fill({ a: '{{x}}' }, { x: '{{y}}', y: 'boom' }).a, '{{y}}');
  const html = renderLetters(docs, { webfonts: false });
  assert.equal(html.match(/<div class="letter">/g).length, 2);
});

test('the merge example matches its CSV', () => {
  const tpl = JSON.parse(fs.readFileSync(path.join(root, 'examples', 'merge', 'volunteer-thanks.json'), 'utf8'));
  const csv = parseCsv(fs.readFileSync(path.join(root, 'examples', 'merge', 'volunteers.csv'), 'utf8'));
  const { docs } = merge(tpl, csv);
  for (const d of docs) assert.deepEqual(validate(d).errors, []);
});

test('the two schema copies are identical and match the validator', () => {
  const a = fs.readFileSync(path.join(root, 'schema', 'letter-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills', 'letter-md', 'schema.json'), 'utf8');
  assert.equal(a, b);
  const schema = JSON.parse(a);
  assert.deepEqual(Object.keys(schema.properties).sort(), Object.keys(SPEC).sort());
  assert.deepEqual([...schema.required].sort(), [...REQUIRED].sort());
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.standard.enum, STANDARD_IDS);
  for (const obj of ['sender', 'recipient', 'signature', 'labels']) {
    assert.deepEqual(Object.keys(schema.properties[obj].properties).sort(), Object.keys(SPEC[obj].fields).sort(), obj);
  }
  for (const [key, s] of Object.entries(SPEC)) {
    if (s.type === 'text' && s.max) assert.equal(schema.properties[key].maxLength, s.max, key);
  }
});
