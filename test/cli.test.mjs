// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/letter-md/scripts/letter-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'letter-md.mjs');
const ENGINE = path.join(root, 'skills', 'letter-md', 'scripts', 'letter-md.mjs');
const example = path.join(root, 'examples', 'job-offer.json');
const mergeTpl = path.join(root, 'examples', 'merge', 'volunteer-thanks.json');
const mergeCsv = path.join(root, 'examples', 'merge', 'volunteers.csv');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'letter-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const minimal = {
  sender: { name: 'Fernhill Allotments' },
  recipient: { address: ['Ms. Ada Quill', '1 Lane End'] },
  date: '2026-11-14',
  salutation: 'Dear Ms. Quill,',
  body: 'Thank you.',
  closing: 'Yours sincerely,',
  signature: { name: 'Bo Reyes' },
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('standards lists every layout with its measurements', () => {
  const list = JSON.parse(run(['standards', '--json']).stdout);
  assert.deepEqual(list.map((s) => s.id), ['din-a', 'din-b', 'uk', 'us-block', 'us-modified']);
  assert.deepEqual(list[0].address, { x: 20, y: 27, w: 85, h: 40 });
  assert.match(run(['standards']).stdout, /DIN 5008 Form B \(A4\)/);
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { ...minimal, salutation: '', theme: 'neon', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /3 problems/);
  const broken = run(['validate', write('broken.json', '{ "sender": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(minimal))]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('render writes the HTML file; theme and standard flags apply', () => {
  const out = path.join(tmp, 'out', 'letter.html');
  const r = run(['render', example, '--theme', 'chambers', '--standard', 'din-a', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme chambers, DIN 5008 Form A on A4/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="page theme-chambers std-din-a page-1"/);
  assert.match(html, /@page\{size:210mm 297mm/);
  assert.match(html, /<img src="data:image\/svg\+xml;base64,/, 'the signature file is inlined');
});

test('render --guides draws the standard zones', () => {
  const out = path.join(tmp, 'guides.html');
  assert.equal(run(['render', example, '--guides', '--out', out]).status, 0);
  assert.match(fs.readFileSync(out, 'utf8'), /class="guide"/);
});

test('render defaults the output next to the input file', () => {
  const input = write('note.json', minimal);
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('a missing signature image exits 1 and names the path', () => {
  const r = run(['render', write('sig.json', { ...minimal, signature: { name: 'x', image: 'nope.png' } })]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /cannot read nope.png/);
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'chambers,launch', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 2);
  const all = path.join(tmp, 'all.html');
  assert.equal(run(['preview', example, '--themes', 'all', '--out', all]).status, 0);
  assert.equal((fs.readFileSync(all, 'utf8').match(/<figure/g) || []).length, 5);
});

test('merge writes one file with a letter per row, or one file per row', () => {
  const out = path.join(tmp, 'merged.html');
  const r = run(['merge', mergeTpl, mergeCsv, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /3 letters/);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<div class="letter">/g) || []).length, 3);
  const dir = path.join(tmp, 'split');
  assert.equal(run(['merge', mergeTpl, mergeCsv, '--split', dir, '--name-by', 'first_name']).status, 0);
  assert.deepEqual(fs.readdirSync(dir).sort(), ['001-ama.html', '002-henrik.html', '003-wen.html']);
});

test('merge fails clearly on a missing column', () => {
  const csv = write('short.csv', 'first_name\nAma\n');
  const r = run(['merge', mergeTpl, csv]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such column/);
  assert.equal(run(['merge', mergeTpl, mergeCsv, '--split', dir0(), '--name-by', 'nope']).status, 2);
});
function dir0() {
  return path.join(tmp, 'split0');
}

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--standard']).status, 2);
  assert.equal(run(['merge', mergeTpl]).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
