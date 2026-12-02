#!/usr/bin/env node
// letter-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './lib/validate.mjs';
import { renderLetter, renderLetters, renderPreview } from './lib/render.mjs';
import { parseCsv, merge } from './lib/merge.mjs';
import { STANDARDS, STANDARD_IDS, DEFAULT_STANDARD } from './lib/standards.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `letter-md ${VERSION}: formal letters on your own letterhead

Usage:
  letter-md validate <letter.json>
  letter-md render   <letter.json> [--theme <id>] [--standard <id>] [--guides] [--out letter.html]
  letter-md preview  <letter.json> [--themes a,b,c|all] [--standard <id>] [--out previews.html]
  letter-md merge    <template.json> <rows.csv> [--theme <id>] [--standard <id>]
                     [--out letters.html | --split <dir> [--name-by <column>]]
  letter-md pdf      <letter.html> [--out letter.pdf]      (needs Playwright)
  letter-md themes   [--json]
  letter-md standards [--json]
  letter-md help | --version

Themes:    ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Standards: ${STANDARD_IDS.join(', ')} (default ${DEFAULT_STANDARD})
Options:
  --guides        Draw the address window, fold lines and zones with their sizes.
  --no-webfonts   Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json', 'guides']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

function readText(file, what) {
  if (!file) throw new UsageError(`Missing the ${what}.`);
  try {
    const text = fs.readFileSync(file, 'utf8');
    return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
}

function readDoc(file) {
  const text = readText(file, 'letter JSON file');
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml' };

/** Inline a signature image given as a file path, relative to the JSON file. */
export function inlineImage(doc, file) {
  const img = doc?.signature?.image;
  if (typeof img !== 'string' || !img || img.startsWith('data:') || img.includes('{{')) return doc;
  const ext = path.extname(img).slice(1).toLowerCase();
  if (!MIME[ext]) return doc; // validate() reports it
  const p = path.resolve(path.dirname(file), img);
  let buf;
  try {
    buf = fs.readFileSync(p);
  } catch {
    throw new Error(`signature.image: cannot read ${img} (looked in ${p})`);
  }
  if (buf.length > 2_000_000) throw new Error(`signature.image: ${img} is ${Math.round(buf.length / 1024)} KB; use an image under 2 MB`);
  return { ...doc, signature: { ...doc.signature, image: `data:${MIME[ext]};base64,${buf.toString('base64')}` } };
}

function report(label, { errors, warnings }) {
  for (const w of warnings) process.stderr.write(`warning: ${label}${w}\n`);
  return errors.map((e) => `${label}${e}`);
}

/** Validate and print warnings; throw with every error listed. */
function checked(file) {
  const doc = readDoc(file);
  const errors = report('', validate(doc));
  if (errors.length) throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  return inlineImage(doc, file);
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: notes.json -> notes.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.json$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

/** A safe file name from a cell value. */
const slug = (s) =>
  String(s ?? '')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file, second] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      checked(file);
      process.stdout.write(`ok: ${file} is valid\n`);
      return;
    }
    case 'render': {
      const doc = checked(file);
      const theme = option(args.theme, THEME_IDS, 'theme') || doc.theme || DEFAULT_THEME;
      const standard = option(args.standard, STANDARD_IDS, 'standard') || doc.standard || DEFAULT_STANDARD;
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '.html');
      write(out, renderLetter(doc, { theme, standard, guides: !!args.guides, webfonts }));
      process.stdout.write(`wrote ${out}: theme ${theme}, ${STANDARDS[standard].label} on ${STANDARDS[standard].paper.label}\n`);
      return;
    }
    case 'preview': {
      const doc = checked(file);
      let themes = THEME_IDS.slice(0, 3);
      if (args.themes === 'all') themes = THEME_IDS;
      else if (typeof args.themes === 'string') themes = args.themes.split(',').map((s) => s.trim()).filter(Boolean);
      else if (args.themes !== undefined) throw new UsageError('--themes needs a list such as chambers,launch,studio or "all"');
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const standard = option(args.standard, STANDARD_IDS, 'standard');
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(doc, { themes, standard, webfonts }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'merge': {
      if (!second) throw new UsageError('merge needs a template JSON file and a CSV file.');
      const template = readDoc(file);
      const csv = parseCsvFile(second);
      const { docs, warnings } = merge(template, csv);
      for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
      const problems = docs.flatMap((d, n) => report(`row ${n + 2}: `, validate(d)));
      if (problems.length) throw new Error(`${problems.length} problem${problems.length > 1 ? 's' : ''} after merging\n${problems.map((e) => `  - ${e}`).join('\n')}`);
      const filled = docs.map((d) => inlineImage(d, file));
      const theme = option(args.theme, THEME_IDS, 'theme');
      const standard = option(args.standard, STANDARD_IDS, 'standard');
      if (args.split !== undefined) {
        if (typeof args.split !== 'string') throw new UsageError('--split needs a folder name.');
        if (args['name-by'] !== undefined && !csv.header.includes(args['name-by'])) {
          throw new UsageError(`--name-by needs a CSV column: ${csv.header.join(', ')}`);
        }
        const used = new Set();
        filled.forEach((d, n) => {
          let name = String(n + 1).padStart(3, '0');
          if (typeof args['name-by'] === 'string') name += `-${slug(csv.rows[n][args['name-by']]) || 'letter'}`;
          while (used.has(name)) name += '-x';
          used.add(name);
          write(path.join(args.split, `${name}.html`), renderLetter(d, { theme, standard, webfonts }));
        });
        process.stdout.write(`wrote ${filled.length} letters into ${args.split}/\n`);
        return;
      }
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-merged.html');
      write(out, renderLetters(filled, { theme, standard, webfonts }));
      process.stdout.write(`wrote ${out}: ${filled.length} letter${filled.length === 1 ? '' : 's'}, each on its own sheets\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(10)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    case 'standards': {
      const list = STANDARD_IDS.map((id) => {
        const s = STANDARDS[id];
        return { id, label: s.label, paper: s.paper.label, description: s.short, address: { x: s.addr.x, y: s.addr.y, w: s.addr.w, h: s.addr.h }, folds: s.folds.map((f) => Math.round(f * 10) / 10) };
      });
      if (args.json) process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      else for (const s of list) process.stdout.write(`${s.id.padEnd(12)} ${s.label} (${s.paper}): ${s.description}\n`);
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

function parseCsvFile(file) {
  const text = readText(file, 'CSV file');
  try {
    return parseCsv(text);
  } catch (e) {
    throw new Error(`${file}: ${e.message}`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
