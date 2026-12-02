// Atelier: a modernist architect's letterhead. Wide grotesk capitals, a black
// square, a three-column contact grid with mono labels and a millimetre scale bar.

import { address, contacts, details, spans } from './parts.mjs';

const INK = '#111214';
const GREY = '#6c7078';
const HAIR = '#c9ccd1';

export default {
  id: 'atelier',
  label: 'Atelier',
  mood: 'Architect modernist: wide grotesk capitals, a contact grid and a millimetre scale bar.',
  fonts: ['Archivo:wdth,wght@62..125,300..700', 'IBM+Plex+Mono:wght@400;500'],
  letterhead(s, { esc }) {
    const a = address(s);
    const c = contacts(s);
    const col = (label, items) => (items.length ? `<div class="a-col"><span class="a-lbl">${label}</span>${spans(items)}</div>` : '');
    return `<div class="a-head">
<div class="a-id"><p class="a-name" dir="auto"><i aria-hidden="true"></i>${esc(s.name)}</p>${s.tagline ? `<p class="a-tag" dir="auto">${esc(s.tagline)}</p>` : ''}</div>
<div class="a-cols">${col('01', a)}${col('02', c)}</div>
</div><div class="a-scale" aria-hidden="true"></div>`;
  },
  footer(s) {
    const d = details(s);
    return `<div class="a-foot"><div class="a-scale" aria-hidden="true"></div>${d.length ? `<p class="a-legal">${spans(d)}</p>` : ''}</div>`;
  },
  css: `
.theme-atelier{--fs:9pt;--lhr:1.58;color:${INK};font-family:"Archivo","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;font-stretch:100%}
.theme-atelier .a-head{position:absolute;left:var(--ml);right:var(--mr);top:12mm;display:flex;justify-content:space-between;align-items:flex-start;gap:8mm}
.theme-atelier.std-din-a .a-head{top:7mm}
.theme-atelier .a-name{display:flex;align-items:center;gap:2.6mm;font-stretch:125%;font-weight:600;font-size:9pt;line-height:1.1;letter-spacing:.26em;text-transform:uppercase}
.theme-atelier .a-name i{flex:none;width:3.4mm;height:3.4mm;background:${INK}}
.theme-atelier .a-tag{margin-top:1.6mm;padding-inline-start:6mm;font-size:7.6pt;line-height:1.3;color:${GREY};letter-spacing:.02em}
.theme-atelier .a-cols{display:flex;gap:7mm}
.theme-atelier .a-col{display:flex;flex-direction:column;font-size:7pt;line-height:1.42;min-width:22mm}
.theme-atelier .a-lbl{font-family:"IBM Plex Mono",ui-monospace,Menlo,monospace;font-size:5.6pt;letter-spacing:.14em;text-transform:uppercase;color:${GREY};margin-bottom:.8mm}
.theme-atelier .a-scale{position:absolute;left:var(--ml);right:var(--mr);bottom:4.5mm;height:2.2mm;border-bottom:.25mm solid ${INK};
  background:repeating-linear-gradient(to right,${INK} 0 .2mm,transparent .2mm 10mm) left bottom/100% 2.2mm no-repeat,repeating-linear-gradient(to right,${GREY} 0 .15mm,transparent .15mm 2mm) left bottom/100% 1mm no-repeat}
.theme-atelier.std-din-a .a-head + .a-scale{bottom:2.5mm}
.theme-atelier .addr-return{font-size:6pt;color:${GREY};text-decoration:none;font-family:"IBM Plex Mono",ui-monospace,monospace;letter-spacing:.02em}
.theme-atelier .addr-notice{font-family:"IBM Plex Mono",ui-monospace,monospace;font-weight:500;font-size:7pt;letter-spacing:.1em;text-transform:uppercase}
.theme-atelier .addr-lines{font-size:9pt}
.theme-atelier .info dt,.theme-atelier .datebox .refs{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:5.8pt;letter-spacing:.12em;text-transform:uppercase;color:${GREY}}
.theme-atelier .info dd{font-size:8.4pt}
.theme-atelier .flow .f-subject{font-weight:600;font-size:.94em;letter-spacing:.09em;text-transform:uppercase}
.theme-atelier .flow ul.para li::before{content:"";top:.62em;width:.9mm;height:.9mm;background:${INK}}
.theme-atelier .f-sign .sig-name{font-weight:600}
.theme-atelier .f-sign .sig-title,.theme-atelier .f-sign .sig-company{color:${GREY}}
.theme-atelier .f-enc .lbl,.theme-atelier .f-cc .lbl{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.72em;letter-spacing:.14em;text-transform:uppercase;color:${GREY}}
.theme-atelier .a-foot{position:absolute;left:0;right:0;bottom:9mm;height:10mm}
.theme-atelier .a-foot .a-scale{left:0;right:0;top:0;bottom:auto;border-bottom:0;border-top:.25mm solid ${INK};
  background:repeating-linear-gradient(to right,${INK} 0 .2mm,transparent .2mm 10mm) left top/100% 2mm no-repeat}
.theme-atelier .a-legal{position:absolute;left:0;right:0;top:4.4mm;display:flex;flex-wrap:wrap;gap:1mm 6mm;font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:5.9pt;line-height:1.4;color:${GREY}}
.theme-atelier .pno{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:6.6pt;letter-spacing:.1em;text-transform:uppercase;color:${GREY}}
.theme-atelier .ch{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:6.6pt;letter-spacing:.06em;color:${GREY};border-bottom:.25mm solid ${INK}}
.theme-atelier .ch .ch-from{font-family:"Archivo",Arial,sans-serif;font-stretch:125%;font-weight:600;font-size:7pt;letter-spacing:.24em;text-transform:uppercase;color:${INK}}
.theme-atelier .mark{border-color:${HAIR}}
`,
};
