# letter-md

[![CI](https://github.com/isatimur/letter-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/letter-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/letter-md)](https://github.com/isatimur/letter-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-111726)](https://isatimur.github.io/letter-md/)

Say what you need to write, get a properly laid-out letter on your own letterhead.

![A German DIN 5008 Form B letter with its address field, info block, fold lines and hole mark drawn on in dashed lines](site/shots/guides-din-b.jpg)

letter-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/letter-md/

## What it does

- Turns what you need to say into a small JSON file, and the JSON into one print-ready HTML letter.
- Lays the page out to a real standard: DIN 5008 Form A and Form B, UK A4 for DL window envelopes, and US block or modified block for #10 window envelopes. The address lands in the window; fold and hole marks sit where they should.
- Flows long letters onto continuation pages with a running header and "Page 2 of 3".
- Mail merge: one template plus a CSV gives one letter per row.
- Ships five letterheads, each with its own type and layout.
- Prints dates and labels in the letter's language. Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

It formats what you say. It does not give legal advice.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/letter-md
/plugin install letter-md@letter-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/letter-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/letter-md render letter.json --theme chambers --standard din-b
```

## Ask your agent

> Write to my tenant Callum Reyes at Flat 3, 22 Windmill Row, Bristol. We accept his notice; the tenancy ends on 31 January. Ask him to return the keys and send a forwarding address.

The skill will:

1. Ask for the details it does not have yet, like who signs.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show the letter in three letterheads, so you can pick one.
5. Render the letter and open it for you to print.

The skill never invents names, dates, amounts or terms.

## Letterheads

| | | |
| --- | --- | --- |
| ![Chambers: a solicitors' letter with centred spaced serif capitals](site/shots/tenancy-notice.jpg) **chambers**: law firm | ![Atelier: an architect's cover letter with a scale bar](site/shots/cover-letter.jpg) **atelier**: architect | ![Commons: a nonprofit thank-you with a round green emblem](site/shots/thank-you.jpg) **commons**: nonprofit |
| ![Launch: a startup job offer with a lime wordmark](site/shots/job-offer.jpg) **launch**: startup | ![Studio: a potter's complaint with italic initials in a ring](site/shots/complaint.jpg) **studio**: artisan | |

More in [skills/letter-md/references/themes.md](skills/letter-md/references/themes.md). The layout standards and their sources are in [skills/letter-md/references/standards.md](skills/letter-md/references/standards.md).

## Use the CLI

From a clone, run `node cli/letter-md.mjs <command>`.

```text
letter-md validate  <letter.json>
letter-md render    <letter.json> [--theme <id>] [--standard <id>] [--guides] [--out letter.html]
letter-md preview   <letter.json> [--themes a,b,c|all] [--out previews.html]
letter-md merge     <template.json> <rows.csv> [--out letters.html | --split <dir> --name-by <column>]
letter-md pdf       <letter.html> [--out letter.pdf]    # only when Playwright is installed
letter-md themes
letter-md standards
```

The input format is in [skills/letter-md/references/schema.md](skills/letter-md/references/schema.md) and [schema/letter-md.schema.json](schema/letter-md.schema.json). The examples in [examples/](examples/) are fictional: a job offer, a tenancy notice, a thank-you letter, a complaint, a cover letter, a German DIN 5008 letter, a Portuguese letter and a mail merge.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x standard prints to its pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
