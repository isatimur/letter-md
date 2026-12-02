# Layout standards

Set `"standard"` in the letter, or pass `--standard <id>`. All sizes are in millimetres from the top-left corner of the sheet. `render --guides` draws every zone on the letter with its size. The numbers live in `scripts/lib/standards.mjs`.

| id | Paper | Address field (w × h at x, y) | Info or date | Folds | Hole |
| --- | --- | --- | --- | --- | --- |
| `din-a` | A4 | 85 × 40 at 20, 27 | info block at 125, 32 | 87, 192 | 148.5 |
| `din-b` | A4 | 85 × 45 at 20, 45 | info block at 125, 50 | 105, 210 | 148.5 |
| `uk` | A4 | 90 × 34 at 20, 50 | info block at 125, 50 | 99, 198 | 148.5 |
| `us-block` | US Letter | 114.3 × 16.9 at 22.2, 63.5 | date at 25.4, 46 | 93.1, 186.3 | none |
| `us-modified` | US Letter | 114.3 × 16.9 at 22.2, 63.5 | date at 108, 46 | 93.1, 186.3 | none |

## Pick a standard

- German, Austrian or Swiss business letter: `din-b` (most common), or `din-a` when the letterhead must be short.
- UK, Ireland, Portugal and most A4 countries: `uk`.
- USA or Canada: `us-block`. Choose `us-modified` when the user wants the date and the sign-off in the right half.

## DIN 5008 Form A and Form B

Source: DIN 5008:2020-03 *Schreib- und Gestaltungsregeln für die Text- und Informationsverarbeitung*, Anhang A (Form A and Form B layouts). Envelope windows: DIN 680 (DL window 90 × 45 mm, 20 mm from the left, 15 mm from the bottom).

- Letterhead: 27 mm (Form A) or 45 mm (Form B).
- Address field: 85 mm wide, 20 mm from the left edge. Form A is 40 mm tall: a 12.7 mm return-address and notice zone plus a 27.3 mm address zone. Form B is 45 mm tall: 17.7 mm plus 27.3 mm. The address zone holds six lines.
- The return address prints in small type in the top zone. A notice such as "Einschreiben" (`recipient.notice`) prints under it.
- Information block: 125 mm from the left, level with the address field (32 mm or 50 mm from the top). It holds "Ihr Zeichen", "Unser Zeichen" and "Datum".
- Text: 25 mm left margin, at least 20 mm right margin.
- Fold marks at 87 and 192 mm (Form A) or 105 and 210 mm (Form B); hole mark at 148.5 mm.
- The subject comes before the salutation, with no word "Betreff". Two blank lines sit between the subject and the salutation.

## UK business letter

There is no national standard for the page. The layout follows common UK practice and the envelope:

- A4 (ISO 216, 210 × 297 mm) folded in thirds (99 mm) into a DL envelope (ISO 269, 110 × 220 mm).
- A DL window is 90 × 45 mm, 20 mm from the left and 15 mm from the bottom (the same window as DIN 680). The folded sheet is 11 mm shorter than the envelope, so it can slide. The strip in view in every position is 50 to 84 mm below the top of the sheet. The engine puts the address there: 90 × 34 mm at 20, 50.
- Date and references sit at the right, level with the address. The date reads "14 November 2026". The salutation comes before the subject.

## US block and modified block

Source for the envelope: the #10 envelope (4 1/8 × 9 1/2 in) with the standard window (4 1/2 × 1 1/8 in, 7/8 in from the left and 1/2 in from the bottom), as listed by US envelope makers and USPS Publication 25 (*Designing Letter and Reply Mail*).

- US Letter, 8 1/2 × 11 in (215.9 × 279.4 mm), 1 in margins, folded in thirds at 93.1 and 186.3 mm.
- The folded sheet is 3 2/3 in tall and can slide 0.46 in in the envelope. The strip in view in every position runs from 2 1/2 in to 3 1/6 in below the top of the sheet: 16.9 mm, room for four short lines. Keep the address to four lines; `validate` warns at five.
- Block: every line starts at the left margin. Modified block: the date and the sign-off start at the centre of the page.
- The date reads "November 14, 2026". The salutation comes before the subject. "Dear Ms. Raman:" with a colon is the formal US style.

## Continuation pages

A letter longer than one page flows onto continuation pages. Each has a small running header (sender, first address line, date, "Page 2 of 3") and no letterhead. Paragraphs split at a line break and never leave one line alone at the foot or the head of a page. The sign-off never starts a page alone; two lines of text come with it. Fold marks print on page 1 only.

## Marks

Fold and hole marks are short grey lines at the left edge of page 1. Set `"marks": false` to leave them out, for example on pre-printed paper that has them.
