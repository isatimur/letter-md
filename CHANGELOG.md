# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-02

First release.

### Added

- Agent skill `letter-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a letter JSON file, validates it, shows letterhead previews and renders the letter. It formats what the user says and gives no legal advice.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `merge`, `pdf`, `themes` and `standards`.
- Five layout standards with measured address fields, fold marks and hole marks: DIN 5008 Form A and Form B, UK A4 for DL window envelopes, US block and US modified block for #10 window envelopes. `--guides` draws every zone with its size.
- Multi-page letters: continuation pages with a running header and page numbers, no single lines at a page break.
- Mail merge: a template with `{{column}}` placeholders and a CSV give one letter per row, in one file or one file each.
- Five letterheads: `chambers`, `atelier`, `commons`, `launch` and `studio`.
- Dates and labels in English, German, Portuguese, French, Spanish, Italian and Dutch. Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Seven fictional examples, one German DIN 5008 letter and one Portuguese letter among them, plus a mail-merge example.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/letter-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/letter-md/releases/tag/v0.1.0
