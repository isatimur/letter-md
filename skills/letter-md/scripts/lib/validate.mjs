// Validate a letter document. Zero dependencies: this mirrors schema/letter-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { STANDARDS, STANDARD_IDS } from './standards.mjs';
import { LABEL_KEYS } from './labels.mjs';
import { charCount, bodyParagraphs } from './text.mjs';

// Field specs. type: text | lines (array of text) | object | bool | body | enum.
export const SPEC = {
  $schema: { type: 'text' },
  standard: { type: 'enum', values: STANDARD_IDS },
  theme: { type: 'enum', values: THEME_IDS },
  lang: { type: 'text', pattern: /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/ },
  sender: {
    type: 'object',
    required: true,
    fields: {
      name: { type: 'text', max: 80, required: true },
      tagline: { type: 'text', max: 100 },
      monogram: { type: 'text', max: 3 },
      address: { type: 'lines', max: 80, items: 5 },
      phone: { type: 'text', max: 40 },
      email: { type: 'text', max: 80 },
      web: { type: 'text', max: 80 },
      details: { type: 'lines', max: 160, items: 4 },
    },
  },
  recipient: {
    type: 'object',
    required: true,
    fields: {
      address: { type: 'lines', max: 80, items: 9, required: true },
      notice: { type: 'text', max: 60 },
    },
  },
  date: { type: 'text', max: 40, required: true },
  place: { type: 'text', max: 60 },
  reference: { type: 'text', max: 60 },
  yourReference: { type: 'text', max: 60 },
  subject: { type: 'text', max: 200 },
  salutation: { type: 'text', max: 120, required: true },
  body: { type: 'body', max: 12000, required: true },
  closing: { type: 'text', max: 80, required: true },
  signature: {
    type: 'object',
    required: true,
    fields: {
      name: { type: 'text', max: 80, required: true },
      title: { type: 'text', max: 120 },
      company: { type: 'text', max: 100 },
      image: { type: 'text', max: 3000000 },
    },
  },
  enclosures: { type: 'lines', max: 120, items: 10 },
  cc: { type: 'lines', max: 120, items: 10 },
  labels: { type: 'object', fields: Object.fromEntries(LABEL_KEYS.map((k) => [k, { type: 'text', max: 60 }])) },
  marks: { type: 'bool' },
};

export const REQUIRED = Object.entries(SPEC).filter(([, s]) => s.required).map(([k]) => k);
const IMAGE = /^data:image\/(png|jpeg|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=\s]+$/;
const IMAGE_FILE = /\.(png|jpe?g|gif|webp|svg)$/i;
const LONG_BODY = 5000;

const isText = (v) => typeof v === 'string';
const nonEmpty = (v) => isText(v) && v.trim() !== '';

function checkFields(obj, spec, where, errors) {
  for (const key of Object.keys(obj)) {
    if (!spec[key]) errors.push(`unknown field "${where}${key}" (allowed: ${Object.keys(spec).filter((k) => k !== '$schema').join(', ')})`);
  }
  for (const [key, s] of Object.entries(spec)) {
    const v = obj[key];
    const name = `"${where}${key}"`;
    if (v === undefined) {
      if (s.required) errors.push(`${name} is required`);
      continue;
    }
    switch (s.type) {
      case 'text':
        if (!isText(v)) errors.push(`${name} must be text`);
        else if (s.required && !nonEmpty(v)) errors.push(`${name} is required and must be non-empty text`);
        else if (s.max && charCount(v) > s.max) errors.push(`${name} has ${charCount(v)} characters; the limit is ${s.max}`);
        else if (s.pattern && !s.pattern.test(v)) errors.push(`${name} is "${v}"; use a language tag such as "en", "pt-PT" or "de"`);
        break;
      case 'enum':
        if (!s.values.includes(v)) errors.push(`${name} is "${v}"; use one of: ${s.values.join(', ')}`);
        break;
      case 'bool':
        if (typeof v !== 'boolean') errors.push(`${name} must be true or false`);
        break;
      case 'lines':
        if (!Array.isArray(v) || !v.every(isText)) errors.push(`${name} must be a list of text lines`);
        else {
          if (s.required && !v.some(nonEmpty)) errors.push(`${name} needs at least one line`);
          if (v.length > s.items) errors.push(`${name} has ${v.length} lines; the limit is ${s.items}`);
          v.forEach((line, i) => {
            if (charCount(line) > s.max) errors.push(`${name} line ${i + 1} has ${charCount(line)} characters; the limit is ${s.max}`);
          });
        }
        break;
      case 'body': {
        const ok = isText(v) || (Array.isArray(v) && v.every(isText));
        if (!ok) errors.push(`${name} must be text or a list of paragraphs`);
        else if (!bodyParagraphs(v).length) errors.push(`${name} is required and must hold at least one paragraph`);
        else {
          const n = charCount(Array.isArray(v) ? v.join('\n\n') : v);
          if (n > s.max) errors.push(`${name} has ${n} characters; the limit is ${s.max}`);
        }
        break;
      }
      case 'object':
        if (!v || typeof v !== 'object' || Array.isArray(v)) errors.push(`${name} must be an object`);
        else checkFields(v, s.fields, `${where}${key}.`, errors);
        break;
    }
  }
}

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    return { errors: ['the file must hold one JSON object'], warnings };
  }
  checkFields(doc, SPEC, '', errors);

  const img = doc.signature?.image;
  if (isText(img) && img && !IMAGE.test(img) && !(IMAGE_FILE.test(img) && !/^[a-z][a-z0-9+.-]*:/i.test(img))) {
    errors.push('"signature.image" must be a PNG, JPEG, GIF, WebP or SVG file path, or a data:image/...;base64 URI');
  }

  const std = STANDARDS[doc.standard] || STANDARDS.uk;
  const lines = Array.isArray(doc.recipient?.address) ? doc.recipient.address.flatMap((l) => String(l).split('\n')).filter((l) => l.trim()).length : 0;
  if (lines > std.addr.lines) {
    warnings.push(`the recipient address has ${lines} lines; the ${std.label} window shows ${std.addr.lines}. Merge lines or the last ones may hide behind the envelope.`);
  }
  const body = doc.body;
  if ((isText(body) || Array.isArray(body)) && charCount(Array.isArray(body) ? body.join('\n\n') : body) > LONG_BODY) {
    warnings.push('the body is long; the letter runs to three or more pages. Consider a shorter letter.');
  }
  return { errors, warnings };
}
