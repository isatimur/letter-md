// Text helpers: HTML escaping, text direction, and the letter body to HTML.
// Every piece of user text goes through esc() before it reaches the page.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for HTML text and attribute positions. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

const RTL_CHAR = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;
const LETTER = /\p{L}/u;

/** Direction of the first strong letter: 'rtl', 'ltr', or 'auto' when there is none. */
export function textDir(text) {
  for (const ch of String(text ?? '')) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LETTER.test(ch)) return 'ltr';
  }
  return 'auto';
}

const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);

/** Page direction for a BCP 47 language tag. */
export function langDir(lang) {
  return RTL_LANGS.has(String(lang ?? '').toLowerCase().split('-')[0]) ? 'rtl' : 'ltr';
}

const BULLET = /^[-*•]\s+/;

/** The body as one list of paragraph strings. Accepts a string or an array of strings. */
export function bodyParagraphs(body) {
  const text = Array.isArray(body) ? body.map((p) => String(p ?? '')).join('\n\n') : String(body ?? '');
  return text
    .replace(/\r\n?/g, '\n')
    .trim()
    .split(/\n[ \t]*\n/)
    .map((b) => b.trim())
    .filter(Boolean);
}

/**
 * Turn the letter body into safe HTML blocks.
 * A blank line (or a new array item) starts a paragraph. Lines that start with
 * "- " become a list; a line just before a list ("Please:") stays with it.
 * A single newline inside a paragraph becomes <br>.
 */
export function bodyToHtml(body, cls = 'para f-p') {
  const out = [];
  for (const block of bodyParagraphs(body)) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    // Runs of bullet lines and of plain lines, in order.
    const runs = [];
    for (const line of lines) {
      const bullet = BULLET.test(line);
      const last = runs[runs.length - 1];
      if (last && last.bullet === bullet) last.lines.push(line);
      else runs.push({ bullet, lines: [line] });
    }
    runs.forEach((run, n) => {
      const tight = n > 0 ? ' f-tight' : '';
      const keep = runs[n + 1]?.bullet ? ' keep' : '';
      if (run.bullet) {
        out.push(`<ul class="${cls}${tight}">${run.lines.map((l) => `<li dir="auto">${esc(l.replace(BULLET, ''))}</li>`).join('')}</ul>`);
      } else {
        out.push(`<p class="${cls}${tight}${keep}" dir="auto">${run.lines.map(esc).join('<br>')}</p>`);
      }
    });
  }
  return out.join('\n');
}

/** Escaped lines joined with <br>. */
export function linesHtml(lines) {
  return (lines || []).map((l) => esc(l)).join('<br>');
}

/** Length in characters (code points), the way JSON Schema maxLength counts. */
export function charCount(text) {
  return [...String(text ?? '')].length;
}

/** Up to three initials from a name, skipping "&", "and" and similar joiners. */
export function initials(name, max = 2) {
  const skip = new Set(['&', 'and', 'und', 'e', 'et', 'y', 'of', 'the', 'de', 'da', 'do', 'von', 'van']);
  const words = String(name ?? '')
    .split(/[\s,.+/]+/)
    .filter((w) => w && !skip.has(w.toLowerCase()) && /\p{L}/u.test(w));
  return words
    .slice(0, max)
    .map((w) => [...w.replace(/^[^\p{L}]+/u, '')][0] || '')
    .join('')
    .toUpperCase();
}
