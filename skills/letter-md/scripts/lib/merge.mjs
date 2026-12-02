// Mail merge: one letter template plus CSV rows gives one letter per row.
// Placeholders look like {{field}} and may appear in any text of the template.
// Values are plain text: the renderer escapes them like any other user text,
// and a value is never scanned again, so "{{x}}" inside a value stays as written.

const PLACEHOLDER = /\{\{\s*([^{}]+?)\s*\}\}/g;

/**
 * Parse CSV (RFC 4180): quoted fields, doubled quotes, commas or semicolons,
 * CRLF or LF, and a leading byte-order mark. Returns { header, rows } where
 * each row is an object keyed by the header.
 */
export function parseCsv(text) {
  let src = String(text ?? '');
  if (src.charCodeAt(0) === 0xfeff) src = src.slice(1);
  const delimiter = detectDelimiter(src);
  const records = [];
  let row = [];
  let field = '';
  let quoted = false;
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        quoted = false;
        i++;
        continue;
      }
      field += ch;
      i++;
      continue;
    }
    if (ch === '"' && field === '') {
      quoted = true;
      i++;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      records.push(row);
      row = [];
      field = '';
      i += ch === '\r' && src[i + 1] === '\n' ? 2 : 1;
    } else {
      field += ch;
      i++;
    }
  }
  if (quoted) throw new Error('the CSV has a quote that never closes');
  if (field !== '' || row.length) {
    row.push(field);
    records.push(row);
  }
  const nonEmpty = records.filter((r) => r.some((c) => c.trim() !== ''));
  if (!nonEmpty.length) throw new Error('the CSV is empty; the first line must name the columns');
  const header = nonEmpty[0].map((h) => h.trim());
  const seen = new Set();
  header.forEach((h, n) => {
    if (!h) throw new Error(`the CSV header has an empty column name (column ${n + 1})`);
    if (seen.has(h)) throw new Error(`the CSV header names "${h}" twice`);
    seen.add(h);
  });
  const rows = nonEmpty.slice(1).map((r, n) => {
    if (r.length > header.length) throw new Error(`CSV row ${n + 2} has ${r.length} cells; the header has ${header.length}`);
    return Object.fromEntries(header.map((h, k) => [h, r[k] ?? '']));
  });
  return { header, rows, delimiter };
}

/** Comma unless the first line has more semicolons than commas (European spreadsheets). */
function detectDelimiter(src) {
  let commas = 0;
  let semis = 0;
  let quoted = false;
  for (const ch of src) {
    if (ch === '"') quoted = !quoted;
    else if (!quoted && (ch === '\n' || ch === '\r')) break;
    else if (!quoted && ch === ',') commas++;
    else if (!quoted && ch === ';') semis++;
  }
  return semis > commas ? ';' : ',';
}

/** Every placeholder name used anywhere in the template. */
export function placeholders(template) {
  const names = new Set();
  const walk = (v) => {
    if (typeof v === 'string') for (const m of v.matchAll(PLACEHOLDER)) names.add(m[1]);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(template);
  return [...names];
}

/** Fill one copy of the template with one row. Single pass: values are never re-scanned. */
export function fill(template, row) {
  const walk = (v) => {
    if (typeof v === 'string') return v.replace(PLACEHOLDER, (_, name) => String(row[name] ?? ''));
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return walk(template);
}

/**
 * Merge a template with parsed CSV rows. Throws when the template names a
 * column the CSV does not have. Returns the filled documents and warnings.
 */
export function merge(template, { header, rows }) {
  const names = placeholders(template);
  const missing = names.filter((n) => !header.includes(n));
  if (missing.length) {
    throw new Error(`the template uses ${missing.map((m) => `{{${m}}}`).join(', ')}, but the CSV has no such column. Columns: ${header.join(', ')}`);
  }
  if (!rows.length) throw new Error('the CSV has a header but no rows');
  const warnings = [];
  rows.forEach((row, n) => {
    const empty = names.filter((name) => String(row[name] ?? '').trim() === '');
    if (empty.length) warnings.push(`row ${n + 2}: empty ${empty.join(', ')}`);
  });
  return { docs: rows.map((row) => fill(template, row)), warnings, names };
}
