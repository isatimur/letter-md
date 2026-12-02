---
name: letter-md
description: Turn what the user needs to say into a formal letter on their own letterhead, laid out to DIN 5008 (Form A or B), UK or US block standards, with the address in the envelope window, fold marks and page numbers, as one print-ready HTML file. Also mail merge from a CSV. Use when the user wants to write a business or personal letter, a job offer, a tenancy notice, a complaint, a cover letter, a thank-you letter, a Brief nach DIN 5008, or the same letter to many people.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/letter-md/
  repository: https://github.com/isatimur/letter-md
---

# letter-md

Turn what the user needs to say into one letter on their letterhead. The output is one HTML file. The user opens it and prints it, or saves it as PDF, then folds it into a window envelope.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/letter-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/letter-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/letter-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/letter-md.mjs`.

## Rules

- **Format; do not advise.** Write what the user wants to say, in clear plain sentences. Do not give legal, tax or employment advice, and do not add terms, deadlines, rights or threats the user did not state. If the user asks what the law requires, say you can only format the letter and suggest they check with a professional.
- **Never invent facts.** Use only the names, addresses, dates, amounts and references the user gives. Ask for what is missing. Never invent a company number, bank detail or signature.
- **Keep the user's words** where they gave them. Fix spelling, make lists tidy, and use the formal salutation and closing that fit the language and standard.
- **Keep the user's files.** Do not overwrite or delete their notes, JSON or CSV.
- Write the letter in the language the user wants. Set `lang` so dates and labels match; `ar`, `he`, `fa` and `ur` set the page right to left.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet:

- who sends it: name for the letterhead, address, and any contact lines;
- who gets it: the full postal address;
- what it must say, and the date (default today);
- who signs, with their title.

Ask for the country only if you cannot tell. It picks the standard: Germany, Austria, Switzerland → `din-b`; USA, Canada → `us-block`; elsewhere → `uk`. See [references/standards.md](references/standards.md).

If the user says "no questions", take the defaults: standard from the sender's address (else `uk`), theme `chambers`, today's date, no subject line unless the purpose is clear. Say which defaults you took.

### 2. Write the JSON

Write `letter.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md).

```json
{
  "standard": "uk",
  "sender": { "name": "Hartwell & Ode", "tagline": "Solicitors", "address": ["14 Quayside Chambers", "Bristol BS1 4QX"] },
  "recipient": { "address": ["Mr Callum Reyes", "Flat 3, 22 Windmill Row", "Bristol BS3 1JT"] },
  "date": "2026-11-09",
  "subject": "Your notice to end the tenancy",
  "salutation": "Dear Mr Reyes,",
  "body": ["Ms Holm accepts your notice.", "Before you leave, please:\n- return all keys\n- send a forwarding address"],
  "closing": "Yours sincerely,",
  "signature": { "name": "Amara Ode", "title": "Partner" }
}
```

Use the conventions of the standard: "Dear Ms. Raman:" and "Sincerely," in US letters; "Dear Mr Reyes," with "Yours sincerely," (name known) or "Dear Sir or Madam," with "Yours faithfully," in UK letters; "Sehr geehrte Frau …," and "Mit freundlichen Grüßen" in German, where the body starts with a lower-case word after the comma.

### 3. Validate

```bash
node "ENGINE" validate letter.json
```

Fix every error and run it again. Read the warnings too: an address with more lines than the window shows, or a very long body.

### 4. Show the letterheads

Skip this step when the user named a theme. Otherwise render three themes side by side and ask the user to pick one. Choose the three from [references/themes.md](references/themes.md) that fit the sender best.

```bash
node "ENGINE" preview letter.json --themes chambers,commons,studio --out letter-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 5. Render and open

```bash
node "ENGINE" render letter.json --theme chambers --standard uk --out letter.html
```

Open `letter.html`. To print: margins "None", "Background graphics" on, scale 100%. Long letters flow onto more pages by themselves, with a running header and page numbers.

`--guides` draws the address window, fold lines and zones with their sizes, to check a layout. `node "ENGINE" pdf letter.html --out letter.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

## Mail merge

For the same letter to many people, write the letter once with `{{column}}` placeholders and use the user's CSV. The first CSV line names the columns.

```bash
node "ENGINE" merge template.json people.csv --out letters.html
node "ENGINE" merge template.json people.csv --split letters --name-by last_name
```

The first writes one file with every letter on its own sheets. The second writes one file per row. A missing column stops the merge and lists the columns; an empty cell gives a warning with its row.

## Report back

Tell the user the output path, the theme, the standard and paper, the page count if over one, and any warnings. Remind them you formatted their words and did not check the content for legal effect. Keep it short.

## Troubleshooting

- **The address is cut off in the window.** Use at most four lines for US letters and six for DIN and UK. Put the company and the person on one line if needed.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints, or the address misses the window.** Set margins to "None" and scale to 100%. Check that the paper size in the print dialog matches the standard: A4 for `din-a`, `din-b` and `uk`; US Letter for `us-block` and `us-modified`.
