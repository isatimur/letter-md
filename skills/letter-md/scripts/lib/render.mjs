// Render a letter document to one self-contained HTML file.
// The page geometry comes from the standard (lib/standards.mjs); the look comes
// from the theme (themes/*.mjs). A small inline script flows long letters onto
// continuation pages (lib/paginate.mjs).

import { esc, langDir, bodyToHtml, linesHtml, initials } from './text.mjs';
import { STANDARDS, STANDARD_IDS, DEFAULT_STANDARD, CONTINUATION } from './standards.mjs';
import { labelsFor, formatDate } from './labels.mjs';
import { PAGINATE_SCRIPT } from './paginate.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d9dde3;min-height:100vh;padding:40px 16px;display:flex;flex-direction:column;align-items:center;gap:40px}
.letter{display:flex;flex-direction:column;align-items:center;gap:28px}
.page{position:relative;flex:none;width:var(--pw);height:var(--ph);overflow:hidden;background:#fff;
  box-shadow:0 1px 2px rgba(20,30,50,.10),0 18px 40px rgba(20,30,50,.16);overflow-wrap:break-word;
  font-size:var(--fs);line-height:var(--lhr);--line:calc(var(--fs) * var(--lhr))}
.lh{position:absolute;left:0;right:0;top:0;height:var(--head)}
.lf{position:absolute;left:var(--ml);right:var(--mr);bottom:0;height:var(--foot)}
.addr{position:absolute;left:var(--ax);top:var(--ay);width:var(--aw);height:var(--ah);padding-inline:var(--apad)}
.addr-zone{height:var(--azone);display:flex;flex-direction:column;justify-content:space-between;padding-top:1.2mm;padding-bottom:1mm}
.addr-return{font-size:6.5pt;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-decoration:underline;text-decoration-thickness:.15mm;text-underline-offset:.5mm}
.addr-notice{font-size:8pt;line-height:1.25;font-weight:600;letter-spacing:.02em}
.addr-lines{line-height:1.2}
.addr-lines .notice-inline{display:block;font-size:.85em;font-weight:600;letter-spacing:.04em;text-transform:uppercase;margin-bottom:1.2mm}
.info{position:absolute;left:var(--ix);top:var(--iy);width:var(--iw)}
.info-row+.info-row{margin-top:1.4mm}
.info dt{font-size:6.8pt;line-height:1.25}
.info dd{font-size:8.6pt;line-height:1.3}
.datebox{position:absolute;left:var(--dx);top:var(--dy);right:var(--mr)}
.datebox .refs{margin-top:.2em;font-size:.88em}
.flow{position:absolute;left:var(--ml);right:var(--mr);top:var(--ft);bottom:var(--fb);overflow:hidden}
.flow>*{margin-top:var(--line)}
.flow>:first-child{margin-top:0!important}
.flow .f-subject{font-weight:700}
.flow>.f-tight{margin-top:.3em}
.flow .split-tail{text-indent:0!important}
.flow ul.para{list-style:none}
.flow ul.para li{position:relative;padding-inline-start:1.3em}
.flow ul.para li::before{content:"–";position:absolute;inset-inline-start:.2em}
.flow ul.para li+li{margin-top:.15em}
.std-din-a .flow .f-salute,.std-din-b .flow .f-salute{margin-top:calc(var(--line) * 2)}
.f-sign{break-inside:avoid}
.f-sign .sig-space{height:calc(var(--line) * 3);display:flex;align-items:flex-end}
.f-sign .sig-space img{display:block;max-height:calc(var(--line) * 3);max-width:62mm;object-fit:contain;object-position:left bottom}
.f-sign .sig-name{display:block}
.f-sign .sig-title{display:block}
.mod .f-sign,.mod .f-close-col{margin-inline-start:var(--modx)}
.f-enc,.f-cc{font-size:.92em}
.f-tail>*+*{margin-top:calc(var(--line) * .6)}
.f-enc .lbl,.f-cc .lbl{display:block}
.pno{position:absolute;right:var(--mr);bottom:calc(var(--foot) + 2mm);font-size:7.5pt;line-height:1;letter-spacing:.04em}
.ch{position:absolute;left:var(--ml);right:var(--mr);top:${CONTINUATION.headerTop}mm;display:flex;gap:4mm;align-items:baseline;font-size:7.5pt;line-height:1.3;padding-bottom:2mm}
.ch .ch-to{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ch .pno{position:static;margin-inline-start:auto;white-space:nowrap}
.page-next{--foot:${CONTINUATION.foot}mm}
.page-next .pno-foot{display:none}
.mark{position:absolute;left:0;height:0;border-top:.25mm solid #9aa1ab}
.mark-fold{width:5mm}
.mark-hole{width:8mm}
.guide{position:absolute;border:.3mm dashed #e0115f;pointer-events:none;z-index:5}
.guide b{position:absolute;left:0;top:-3.6mm;font:600 6.4pt/1 ui-monospace,Menlo,monospace;color:#e0115f;white-space:nowrap;background:rgba(255,255,255,.85);padding:.3mm .8mm}
.guide-line{position:absolute;left:0;right:0;height:0;border-top:.3mm dashed #0b72e7;z-index:5}
.guide-line b{position:absolute;right:2mm;top:-3.4mm;font:600 6.4pt/1 ui-monospace,Menlo,monospace;color:#0b72e7;background:rgba(255,255,255,.85);padding:.3mm .8mm}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview .letter{zoom:.56}
.previews{display:flex;flex-wrap:wrap;gap:36px;justify-content:center;align-items:flex-start}
.preview figcaption{font:500 15px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1d2430}
.preview figcaption span{color:#5d6675;font-weight:400}
@media print{
  html,body{width:var(--pw);background:none}
  body{padding:0;display:block;min-height:0}
  .letter{display:block}
  .page{box-shadow:none;break-before:page;margin:0}
  .letter:first-of-type>.page:first-child{break-before:auto}
}`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickStandard(id) {
  const std = STANDARDS[id];
  if (!std) throw new Error(`unknown standard "${id}"; use one of: ${STANDARD_IDS.join(', ')}`);
  return std;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const mm = (v) => `${Math.round(v * 100) / 100}mm`;
const SAFE_IMAGE = /^data:image\/(png|jpeg|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=\s]+$/;

/** The address lines; a value with newlines (from a CSV cell) becomes several lines. */
function addressLines(doc) {
  return (doc.recipient?.address || []).flatMap((l) => String(l).split(/\r?\n/)).map((l) => l.trim()).filter(Boolean);
}

/** One letter: page 1 plus a template for continuation pages. Every user string is escaped. */
function letterHtml(doc, theme, std, { guides = false } = {}) {
  const L = labelsFor(doc.lang, doc.labels);
  const sender = doc.sender || {};
  const sig = doc.signature || {};
  const lines = addressLines(doc);
  const date = [doc.place, formatDate(doc.date, doc.lang, std)].filter(Boolean).join(', ');
  const ctx = { std, labels: L, initials: sender.monogram || initials(sender.name), esc, linesHtml };
  const { paper, margin, addr } = std;
  const vars = [
    `--pw:${mm(paper.w)}`, `--ph:${mm(paper.h)}`, `--ml:${mm(margin.l)}`, `--mr:${mm(margin.r)}`,
    `--head:${mm(std.head)}`, `--foot:${mm(std.foot)}`,
    `--ax:${mm(addr.x)}`, `--ay:${mm(addr.y)}`, `--aw:${mm(addr.w)}`, `--ah:${mm(addr.h)}`, `--apad:${mm(addr.pad)}`, `--azone:${mm(addr.zone)}`,
    std.info && `--ix:${mm(std.info.x)};--iy:${mm(std.info.y)};--iw:${mm(std.info.w)}`,
    std.dateBox && `--dx:${mm(std.dateBox.x)};--dy:${mm(std.dateBox.y)}`,
    `--ft:${mm(std.flowTop)}`, `--fb:${mm(std.foot + 7)}`,
    std.modified && `--modx:${mm(paper.w / 2 - margin.l)}`,
  ].filter(Boolean).join(';');
  const nextVars = vars.replace(/--ft:[^;]+/, `--ft:${mm(CONTINUATION.flowTop)}`).replace(/--fb:[^;]+/, `--fb:${mm(CONTINUATION.foot + 7)}`);

  // Fold and hole marks at the left edge (page 1 only).
  const marks = doc.marks === false ? '' : [
    ...std.folds.map((y) => `<span class="mark mark-fold" style="top:${mm(y)}"></span>`),
    std.hole ? `<span class="mark mark-hole" style="top:${mm(std.hole)}"></span>` : '',
  ].join('');

  // Address field.
  const returnLine = std.returnLine ? [sender.name, ...(sender.address || [])].filter(Boolean).join(' · ') : '';
  const notice = doc.recipient?.notice;
  const addrHtml = addr.zone
    ? `<div class="addr"><div class="addr-zone"><p class="addr-return" dir="auto">${esc(returnLine)}</p>${notice ? `<p class="addr-notice" dir="auto">${esc(notice)}</p>` : '<p class="addr-notice"></p>'}</div><p class="addr-lines" dir="auto">${linesHtml(lines)}</p></div>`
    : `<div class="addr"><p class="addr-lines" dir="auto">${notice ? `<span class="notice-inline">${esc(notice)}</span>` : ''}${linesHtml(lines)}</p></div>`;

  // Date and references.
  const refs = [
    doc.yourReference && [L.yourRef, doc.yourReference],
    doc.reference && [L.ourRef, doc.reference],
  ].filter(Boolean);
  let meta = '';
  if (std.info) {
    const rows = [...refs, [L.date, date]].map(([k, v]) => `<div class="info-row"><dt dir="auto">${esc(k)}</dt><dd dir="auto">${esc(v)}</dd></div>`);
    meta = `<dl class="info">${rows.join('')}</dl>`;
  } else if (std.dateBox) {
    meta = `<div class="datebox"><p class="date" dir="auto">${esc(date)}</p>${refs.length ? `<p class="refs" dir="auto">${refs.map(([k, v]) => `${esc(k)}: ${esc(v)}`).join('<br>')}</p>` : ''}</div>`;
  }

  // The letter text, in reading order.
  const subject = doc.subject ? `<p class="f-subject keep" dir="auto">${esc(doc.subject)}</p>` : '';
  const salute = `<p class="f-salute keep" dir="auto">${esc(doc.salutation)}</p>`;
  const image = typeof sig.image === 'string' && SAFE_IMAGE.test(sig.image) ? `<img src="${esc(sig.image)}" alt="">` : '';
  const sign = `<div class="f-sign${doc.enclosures?.length || doc.cc?.length ? ' keep' : ''}"><p class="sig-close" dir="auto">${esc(doc.closing)}</p>${sig.company ? `<p class="sig-company" dir="auto">${esc(sig.company)}</p>` : ''}<div class="sig-space">${image}</div><p dir="auto"><span class="sig-name">${esc(sig.name)}</span>${sig.title ? `<span class="sig-title">${esc(sig.title)}</span>` : ''}</p></div>`;
  const enc = (doc.enclosures || []).filter((e) => String(e).trim());
  const cc = (doc.cc || []).filter((e) => String(e).trim());
  const tailItems = [
    enc.length ? `<p class="f-enc" dir="auto"><span class="lbl">${esc(enc.length === 1 ? L.enclosure : L.enclosures)}</span>${linesHtml(enc)}</p>` : '',
    cc.length ? `<p class="f-cc" dir="auto"><span class="lbl">${esc(L.cc)}</span>${linesHtml(cc)}</p>` : '',
  ].join('');
  const tail = tailItems ? `<div class="f-tail">${tailItems}</div>` : '';
  const flow = [std.subjectFirst ? subject + salute : salute + subject, bodyToHtml(doc.body), sign, tail].join('\n');

  const pno = `<p class="pno pno-foot" data-fmt="${esc(L.page)}" hidden></p>`;
  const guideHtml = guides ? guidesHtml(std) : '';
  const cls = `page theme-${theme.id} std-${std.id}${std.modified ? ' mod' : ''}`;
  const page1 = `<article class="${cls} page-1" style="${vars}">
${marks}<header class="lh">${theme.letterhead(sender, ctx)}</header>
${addrHtml}
${meta}
<div class="flow">${flow}</div>
${pno}
<footer class="lf">${theme.footer(sender, ctx)}</footer>${guideHtml}
</article>`;
  const next = `<template class="next"><article class="${cls} page-next" style="${nextVars}">
<header class="ch"><span class="ch-from" dir="auto">${esc(sender.name)}</span><span class="ch-to" dir="auto">${esc(lines[0] || '')}</span><span class="ch-date" dir="auto">${esc(date)}</span><span class="pno" data-fmt="${esc(L.page)}"></span></header>
<div class="flow"></div>
</article></template>`;
  return `<div class="letter">\n${page1}\n${next}\n</div>`;
}

/** Dashed outlines that show where the standard puts each zone, with sizes in mm. */
function guidesHtml(std) {
  const box = (x, y, w, h, label) =>
    `<div class="guide" style="left:${mm(x)};top:${mm(y)};width:${mm(w)};height:${mm(h)}"><b>${esc(label)}</b></div>`;
  const out = [box(std.addr.x, std.addr.y, std.addr.w, std.addr.h, `address ${fmt(std.addr.w)} × ${fmt(std.addr.h)} mm at ${fmt(std.addr.x)}, ${fmt(std.addr.y)}`)];
  if (std.addr.zone) out.push(box(std.addr.x, std.addr.y, std.addr.w, std.addr.zone, `return + notice zone ${fmt(std.addr.zone)} mm`).replace('class="guide"', 'class="guide guide-zone"'));
  if (std.info) out.push(box(std.info.x, std.info.y, std.info.w, 24, `info block at ${fmt(std.info.x)}, ${fmt(std.info.y)} mm`));
  if (std.dateBox) out.push(box(std.dateBox.x, std.dateBox.y, std.paper.w - std.dateBox.x - std.margin.r, 10, `date at ${fmt(std.dateBox.x)}, ${fmt(std.dateBox.y)} mm`));
  for (const y of std.folds) out.push(`<div class="guide-line" style="top:${mm(y)}"><b>fold ${fmt(y)} mm</b></div>`);
  if (std.hole) out.push(`<div class="guide-line" style="top:${mm(std.hole)};right:auto;width:30mm"><b style="right:auto;left:10mm">hole ${fmt(std.hole)} mm</b></div>`);
  return out.join('');
}
const fmt = (v) => String(Math.round(v * 10) / 10);

function page({ title, lang, themes, std, body, webfonts }) {
  return `<!doctype html>
<html lang="${esc(lang || 'en')}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${std.paper.w}mm ${std.paper.h}mm;margin:0}
:root{--pw:${std.paper.w}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${PAGINATE_SCRIPT}</script>
</body>
</html>
`;
}

const titleOf = (doc) => [doc.subject || doc.salutation, doc.sender?.name].filter(Boolean).join(' · ');

function resolve(doc, opts) {
  return {
    theme: pickTheme(opts.theme || doc.theme || DEFAULT_THEME),
    std: pickStandard(opts.standard || doc.standard || DEFAULT_STANDARD),
  };
}

/** Render one print-ready letter. Options override the document's theme and standard. */
export function renderLetter(doc, { theme, standard, guides = false, webfonts = true } = {}) {
  const r = resolve(doc, { theme, standard });
  return page({ title: titleOf(doc), lang: doc.lang, themes: [r.theme], std: r.std, body: letterHtml(doc, r.theme, r.std, { guides }), webfonts });
}

/** Render many letters into one file (mail merge). Each letter starts on a new sheet. */
export function renderLetters(docs, { theme, standard, webfonts = true } = {}) {
  if (!docs.length) throw new Error('no letters to render');
  const r = resolve(docs[0], { theme, standard });
  const body = docs.map((d) => letterHtml(d, r.theme, r.std)).join('\n');
  return page({ title: `${docs.length} letters · ${docs[0].sender?.name || ''}`, lang: docs[0].lang, themes: [r.theme], std: r.std, body, webfonts });
}

/** Render the same letter in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS.slice(0, 3), standard, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const std = pickStandard(standard || doc.standard || DEFAULT_STANDARD);
  const figures = list
    .map((t) => `<figure class="preview">${letterHtml(doc, t, std)}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ title: `Themes · ${titleOf(doc)}`, lang: doc.lang, themes: list, std, body: `<div class="previews">${figures}</div>`, webfonts });
}
