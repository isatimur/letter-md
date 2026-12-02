// Launch: a minimal tech-startup letterhead. A tight Geist wordmark beside a
// lime tile, Geist Mono metadata, wide white space and nothing else.

import { address, contacts, details, spans } from './parts.mjs';

const INK = '#121419';
const GREY = '#6b7180';
const LIME = '#c6f135';

export default {
  id: 'launch',
  label: 'Launch',
  mood: 'Tech startup minimal: a tight wordmark with a lime tile, mono metadata, lots of air.',
  fonts: ['Geist:wght@400;500;600;700', 'Geist+Mono:wght@400;500'],
  letterhead(s, { esc }) {
    const c = contacts(s);
    return `<div class="l-head">
<div><p class="l-mark" dir="auto"><i aria-hidden="true"></i>${esc(s.name)}</p>${s.tagline ? `<p class="l-tag" dir="auto">${esc(s.tagline)}</p>` : ''}</div>
<p class="l-meta">${spans(c)}</p>
</div>`;
  },
  footer(s) {
    const a = address(s);
    const d = details(s);
    return `<div class="l-foot"><p class="l-addr">${spans(a)}</p>${d.length ? `<p class="l-legal">${spans(d)}</p>` : ''}</div>`;
  },
  css: `
.theme-launch{--fs:9.4pt;--lhr:1.6;color:${INK};font-family:"Geist","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;letter-spacing:-.003em}
.theme-launch .l-head{position:absolute;left:var(--ml);right:var(--mr);top:13mm;display:flex;justify-content:space-between;align-items:flex-start;gap:8mm}
.theme-launch.std-din-a .l-head{top:8mm}
.theme-launch .l-mark{display:flex;align-items:center;gap:2.4mm;font-weight:650;font-size:15.5pt;line-height:1;letter-spacing:-.04em}
.theme-launch .l-mark i{flex:none;position:relative;width:5.4mm;height:5.4mm;border-radius:1.3mm;background:${LIME}}
.theme-launch .l-mark i::after{content:"";position:absolute;left:1.5mm;top:1.5mm;width:2.4mm;height:2.4mm;border-radius:50%;background:${INK}}
.theme-launch .l-tag{margin-top:1.8mm;padding-inline-start:7.8mm;font-size:7.8pt;color:${GREY};letter-spacing:0}
.theme-launch .l-meta{display:flex;flex-direction:column;align-items:flex-end;text-align:end;font-family:"Geist Mono",ui-monospace,Menlo,monospace;font-size:6.8pt;line-height:1.6;color:${GREY}}
.theme-launch .addr-return{font-family:"Geist Mono",ui-monospace,monospace;font-size:5.8pt;color:${GREY};text-decoration:none}
.theme-launch .addr-notice{font-family:"Geist Mono",ui-monospace,monospace;font-size:6.8pt;font-weight:500}
.theme-launch .info dt,.theme-launch .datebox .refs{font-family:"Geist Mono",ui-monospace,monospace;font-size:6pt;letter-spacing:.04em;color:${GREY}}
.theme-launch .info dd{font-size:8.4pt;font-weight:500}
.theme-launch .datebox .date{font-weight:500}
.theme-launch .flow .f-subject{font-weight:600;font-size:1.12em;letter-spacing:-.015em}
.theme-launch .flow ul.para li::before{content:"";top:.6em;width:1.4mm;height:1.4mm;border-radius:.3mm;background:${LIME};box-shadow:0 0 0 .2mm ${INK}}
.theme-launch .f-sign .sig-name{font-weight:600}
.theme-launch .f-sign .sig-title,.theme-launch .f-sign .sig-company{color:${GREY}}
.theme-launch .f-enc .lbl,.theme-launch .f-cc .lbl{font-family:"Geist Mono",ui-monospace,monospace;font-size:.76em;color:${GREY}}
.theme-launch .l-foot{position:absolute;left:0;right:0;bottom:9mm;font-family:"Geist Mono",ui-monospace,Menlo,monospace;font-size:6.1pt;line-height:1.6;color:${GREY}}
.theme-launch .l-foot p{display:flex;flex-wrap:wrap;column-gap:4.5mm}
.theme-launch .l-foot .l-addr span:first-child::before{content:"";display:inline-block;width:1.5mm;height:1.5mm;border-radius:50%;background:${LIME};box-shadow:0 0 0 .2mm ${INK};margin-inline-end:1.6mm;vertical-align:.05em}
.theme-launch .pno{font-family:"Geist Mono",ui-monospace,monospace;font-size:6.4pt;color:${GREY}}
.theme-launch .ch{font-family:"Geist Mono",ui-monospace,monospace;font-size:6.6pt;color:${GREY}}
.theme-launch .ch .ch-from{font-family:"Geist",Arial,sans-serif;font-weight:650;font-size:9pt;letter-spacing:-.03em;color:${INK}}
`,
};
