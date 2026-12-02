// Small words the engine prints by itself, per language, and date formatting.
// A document can override any label with its "labels" object.

export const LABEL_KEYS = ['yourRef', 'ourRef', 'date', 'page', 'enclosure', 'enclosures', 'cc'];

const LABELS = {
  en: { yourRef: 'Your ref', ourRef: 'Our ref', date: 'Date', page: 'Page {n} of {total}', enclosure: 'Enclosure', enclosures: 'Enclosures', cc: 'cc' },
  de: { yourRef: 'Ihr Zeichen', ourRef: 'Unser Zeichen', date: 'Datum', page: 'Seite {n} von {total}', enclosure: 'Anlage', enclosures: 'Anlagen', cc: 'Kopie an' },
  pt: { yourRef: 'V/ referência', ourRef: 'N/ referência', date: 'Data', page: 'Página {n} de {total}', enclosure: 'Anexo', enclosures: 'Anexos', cc: 'C/c' },
  fr: { yourRef: 'Votre référence', ourRef: 'Notre référence', date: 'Date', page: 'Page {n} sur {total}', enclosure: 'Pièce jointe', enclosures: 'Pièces jointes', cc: 'Copie à' },
  es: { yourRef: 'Su referencia', ourRef: 'Nuestra referencia', date: 'Fecha', page: 'Página {n} de {total}', enclosure: 'Anexo', enclosures: 'Anexos', cc: 'C. c.' },
  it: { yourRef: 'Vostro riferimento', ourRef: 'Nostro riferimento', date: 'Data', page: 'Pagina {n} di {total}', enclosure: 'Allegato', enclosures: 'Allegati', cc: 'Per conoscenza' },
  nl: { yourRef: 'Uw kenmerk', ourRef: 'Ons kenmerk', date: 'Datum', page: 'Pagina {n} van {total}', enclosure: 'Bijlage', enclosures: 'Bijlagen', cc: 'Kopie aan' },
};

/** Labels for a language tag, with the document's overrides on top. */
export function labelsFor(lang, overrides = {}) {
  const base = LABELS[String(lang || 'en').toLowerCase().split('-')[0]] || LABELS.en;
  return { ...base, ...(overrides && typeof overrides === 'object' ? overrides : {}) };
}

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Format the letter date. An ISO date (2026-11-14) becomes a long local date in
 * the letter's language; any other text is kept as the user wrote it.
 * Plain "en" follows the standard: US letters get "November 14, 2026", others "14 November 2026".
 */
export function formatDate(date, lang, standard) {
  const m = ISO.exec(String(date ?? '').trim());
  if (!m) return String(date ?? '');
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (Number.isNaN(d.getTime()) || d.getUTCDate() !== +m[3]) return String(date);
  let locale = String(lang || 'en');
  if (locale.toLowerCase() === 'en') locale = standard?.locale?.startsWith('en') ? standard.locale : 'en-GB';
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(d);
  } catch {
    return String(date);
  }
}
