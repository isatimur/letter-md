# Letter JSON

One letter is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Any field not listed here is an error.

## Top level

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `sender` | yes | object | | The letterhead. See below. |
| `recipient` | yes | object | | The address in the window. See below. |
| `date` | yes | text | 40 | An ISO date (`2026-11-14`) prints in the letter's language. Other text prints as written. |
| `salutation` | yes | text | 120 | "Dear Ms. Raman:", "Sehr geehrte Frau Dr. Albers,". |
| `body` | yes | text or list | 12000 | The letter text. See the body rules. |
| `closing` | yes | text | 80 | "Yours sincerely,", "Mit freundlichen Grüßen". |
| `signature` | yes | object | | Who signs. See below. |
| `subject` | no | text | 200 | One line. DIN prints it before the salutation; UK and US after. |
| `reference` | no | text | 60 | Our reference. |
| `yourReference` | no | text | 60 | Their reference, or "Your letter of 2 November". |
| `place` | no | text | 60 | Printed before the date: "Porto, 18 de novembro de 2026". |
| `enclosures` | no | list | 10 × 120 | One line each. The label is singular or plural to match. |
| `cc` | no | list | 10 × 120 | People who get a copy. |
| `standard` | no | id | | `din-a`, `din-b`, `uk` (default), `us-block`, `us-modified`. See [standards.md](standards.md). |
| `theme` | no | id | | `chambers` (default), `atelier`, `commons`, `launch`, `studio`. See [themes.md](themes.md). |
| `lang` | no | language tag | | Default `en`. Sets the date format and labels. `ar`, `he`, `fa`, `ur` set the page right to left. |
| `labels` | no | object | 60 each | Override printed words: `yourRef`, `ourRef`, `date`, `page` (use `{n}` and `{total}`), `enclosure`, `enclosures`, `cc`. |
| `marks` | no | true or false | | Default true. Fold and hole marks at the left edge. |
| `$schema` | no | URL | | Lets editors check the file. |

Labels ship for `en`, `de`, `pt`, `fr`, `es`, `it` and `nl`. Other languages fall back to English; set `labels` to translate them.

## sender

| Field | Required | Limit | What it holds |
| --- | --- | --- | --- |
| `name` | yes | 80 | The name in the letterhead. |
| `tagline` | no | 100 | "Solicitors", "Hand-thrown stoneware". |
| `monogram` | no | 3 | Initials for themes with a mark. Default: from the name. |
| `address` | no | 5 × 80 | Lines. DIN also prints them as the return-address line. |
| `phone`, `email`, `web` | no | 40, 80, 80 | Contact details. |
| `details` | no | 4 × 160 | Footer lines: company number, registered office, bank. |

## recipient

| Field | Required | Limit | What it holds |
| --- | --- | --- | --- |
| `address` | yes | 9 × 80 | Lines as they appear in the window. Name first, town last. |
| `notice` | no | 60 | "Private and confidential", "Einschreiben", "By hand". |

## signature

| Field | Required | Limit | What it holds |
| --- | --- | --- | --- |
| `name` | yes | 80 | The typed name under the signature space. |
| `title` | no | 120 | Job title. |
| `company` | no | 100 | Printed under the closing, for "for and on behalf of". |
| `image` | no | | A PNG, JPEG, GIF, WebP or SVG file path next to the JSON, or a `data:image/...;base64` URI. Under 2 MB. |

## Body rules

- `body` is one text or a list of paragraphs.
- A blank line starts a new paragraph. A single line break stays a line break.
- Lines that start with `- ` form a list. A line just before a list ("Please:") stays with it on the page.
- All text is escaped. HTML in the text shows as text; it never runs.

Over 5000 characters, `validate` warns: the letter runs to three or more pages.

## Mail merge

A merge template is a letter JSON with `{{column}}` placeholders in any text field. The CSV's first line names the columns. Every placeholder must match a column; `merge` lists the columns when one is missing. Values are plain text and never filled twice: a cell that holds `{{x}}` prints `{{x}}`.

## Example

```json
{
  "standard": "uk",
  "theme": "chambers",
  "sender": { "name": "Hartwell & Ode", "tagline": "Solicitors", "address": ["14 Quayside Chambers", "Bristol BS1 4QX"] },
  "recipient": { "address": ["Mr Callum Reyes", "Flat 3, 22 Windmill Row", "Bristol BS3 1JT"], "notice": "Private and confidential" },
  "date": "2026-11-09",
  "reference": "TEN/0457/AO",
  "salutation": "Dear Mr Reyes,",
  "subject": "Your notice to end the tenancy",
  "body": ["Ms Holm accepts your notice.", "Before you leave, please:\n- return all keys\n- send a forwarding address"],
  "closing": "Yours sincerely,",
  "signature": { "name": "Amara Ode", "title": "Partner" },
  "cc": ["Ms Ingrid Holm"]
}
```
