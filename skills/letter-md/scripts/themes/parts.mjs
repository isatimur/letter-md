// Shared pieces for letterheads and footers. Every value is escaped here.

import { esc } from '../lib/text.mjs';

/** Contact items as escaped strings: phone, email, web. */
export function contacts(s) {
  return [s.phone, s.email, s.web].filter((v) => v && String(v).trim()).map(esc);
}

/** Address lines as escaped strings. */
export function address(s) {
  return (s.address || []).filter((v) => String(v).trim()).map(esc);
}

/** Footer detail lines (company number, bank, registered office) as escaped strings. */
export function details(s) {
  return (s.details || []).filter((v) => String(v).trim()).map(esc);
}

/** Join escaped items with a separator span. */
export function joined(items, sep = '·') {
  return items.join(`<span class="sep" aria-hidden="true">${sep}</span>`);
}

/** Wrap each item in a span with dir="auto". */
export function spans(items, cls = '') {
  return items.map((v) => `<span${cls ? ` class="${cls}"` : ''} dir="auto">${v}</span>`).join('');
}
