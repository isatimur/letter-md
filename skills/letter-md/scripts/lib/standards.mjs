// Letter layout standards. Every measurement is in millimetres from the top-left
// corner of the sheet. Sources and reasoning: references/standards.md.
//
//   paper      sheet size
//   margin     left and right text margins
//   head       height of the letterhead zone on page 1
//   addr       recipient address field (x, y, width, height); zone = the
//              return-address and notice zone at the top of the field (DIN 5008);
//              pad = indent of the address text inside the field; lines = how many
//              address lines fit the window
//   info       information block (references and date), or null
//   dateBox    date and references above the address (US), or null
//   flowTop    where the letter text starts on page 1
//   foot       height kept free at the foot of page 1 for the footer
//   folds      fold marks; hole = punch mark (null when not used)
//   subjectFirst  subject line before the salutation (DIN) or after it (US, UK)

const A4 = { w: 210, h: 297, label: 'A4' };
const LETTER = { w: 215.9, h: 279.4, label: 'US Letter' };
const IN = 25.4;
const LINE = 4.23; // one line at 12 pt, the DIN 5008 line pitch

// DIN 5008: the address field is 85 mm wide. Form A: 40 mm tall (12.7 mm
// return-address and notice zone + 27.3 mm address zone). Form B: 45 mm tall
// (17.7 mm + 27.3 mm). The address zone holds six lines.
const din = (form, head, h, zone, info, folds) => ({
  label: `DIN 5008 Form ${form}`,
  short: `German business letter, Form ${form}`,
  paper: A4,
  margin: { l: 25, r: 20 },
  head,
  addr: { x: 20, y: head, w: 85, h, zone, pad: 5, lines: 6 },
  info: { x: 125, y: info, w: 75 },
  dateBox: null,
  flowTop: head + h + 2 * LINE,
  foot: 24,
  folds,
  hole: 148.5,
  subjectFirst: true,
  returnLine: true,
  locale: 'de',
});

const us = (modified) => ({
  label: modified ? 'US modified block' : 'US block',
  short: modified ? 'US business letter, modified block format' : 'US business letter, block format',
  paper: LETTER,
  margin: { l: IN, r: IN },
  head: 40,
  // #10 window: 4 1/2 x 1 1/8 in, 7/8 in from the left, 1/2 in from the bottom
  // of a 4 1/8 in envelope. A sheet folded in thirds is 3 2/3 in tall, so it can
  // slide 0.46 in. The strip seen in every position runs from 2 1/2 in to
  // 3 1/6 in below the top of the sheet: 16.9 mm, four lines.
  addr: { x: (7 / 8) * IN, y: 2.5 * IN, w: 4.5 * IN, h: (2 / 3) * IN, zone: 0, pad: IN / 8, lines: 4 },
  info: null,
  dateBox: { x: modified ? LETTER.w / 2 : IN, y: 46 },
  flowTop: 2.5 * IN + (2 / 3) * IN + 5,
  foot: 22,
  folds: [LETTER.h / 3, (2 * LETTER.h) / 3],
  hole: null,
  subjectFirst: false,
  returnLine: false,
  modified,
  locale: 'en-US',
});

export const STANDARDS = {
  'din-a': din('A', 27, 40, 12.7, 32, [87, 192]),
  'din-b': din('B', 45, 45, 17.7, 50, [105, 210]),
  // UK: A4 folded in thirds (99 mm) into a DL envelope (110 x 220 mm) with a
  // 90 x 45 mm window, 20 mm from the left and 15 mm from the bottom. The sheet
  // can slide 11 mm, so the strip seen in every position is 50 to 84 mm.
  uk: {
    label: 'UK business letter',
    short: 'UK and international A4 letter for a DL window envelope',
    paper: A4,
    margin: { l: 25, r: 20 },
    head: 44,
    addr: { x: 20, y: 50, w: 90, h: 34, zone: 0, pad: 5, lines: 6 },
    info: { x: 125, y: 50, w: 65 },
    dateBox: null,
    flowTop: 50 + 34 + 2 * LINE,
    foot: 24,
    folds: [99, 198],
    hole: 148.5,
    subjectFirst: false,
    returnLine: false,
    locale: 'en-GB',
  },
  'us-block': us(false),
  'us-modified': us(true),
};
for (const [id, s] of Object.entries(STANDARDS)) s.id = id;

export const STANDARD_IDS = Object.keys(STANDARDS);
export const DEFAULT_STANDARD = 'uk';

/** Continuation pages: header band at the top, text from contTop, footer band at the foot. */
export const CONTINUATION = { headerTop: 12, flowTop: 30, foot: 18 };
