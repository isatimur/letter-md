// Chambers: a law-firm letterhead. Centred spaced capitals in Cormorant Garamond,
// a hairline rule with a lozenge, Libre Caslon text set justified. Navy and black.

import { address, contacts, details, joined } from './parts.mjs';

const INK = '#1a1a1c';
const NAVY = '#1d2b48';
const SOFT = '#5b6273';

export default {
  id: 'chambers',
  label: 'Chambers',
  mood: 'Law-firm classic: spaced serif capitals, a lozenge rule, justified Caslon text.',
  fonts: ['Cormorant+Garamond:ital,wght@0,500;0,600;1,500', 'Libre+Caslon+Text:ital,wght@0,400;0,700;1,400'],
  letterhead(s, { esc }) {
    return `<div class="c-head">
<p class="c-name" dir="auto">${esc(s.name)}</p>
<p class="c-rule" aria-hidden="true"><span></span><i></i><span></span></p>
${s.tagline ? `<p class="c-tag" dir="auto">${esc(s.tagline)}</p>` : ''}
</div>`;
  },
  footer(s) {
    const a = address(s);
    const c = contacts(s);
    const d = details(s);
    return `<div class="c-foot">
${a.length ? `<p dir="auto">${joined(a)}</p>` : ''}${c.length ? `<p dir="auto">${joined(c)}</p>` : ''}${d.length ? `<p class="c-legal" dir="auto">${joined(d)}</p>` : ''}
</div>`;
  },
  css: `
.theme-chambers{--fs:9.6pt;--lhr:1.56;color:${INK};font-family:"Libre Caslon Text","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif}
.theme-chambers .c-head{position:absolute;left:var(--ml);right:var(--mr);top:11mm;text-align:center}
.theme-chambers.std-din-a .c-head{top:5.5mm}
.theme-chambers .c-name{font-family:"Cormorant Garamond","Cormorant",Garamond,"Times New Roman",serif;font-weight:600;font-size:21pt;line-height:1;letter-spacing:.22em;text-transform:uppercase;color:${NAVY};padding-inline-start:.22em}
.theme-chambers.std-din-a .c-name{font-size:17pt}
.theme-chambers .c-rule{display:flex;align-items:center;justify-content:center;gap:2.2mm;margin:2.6mm auto 2.2mm;width:64mm}
.theme-chambers.std-din-a .c-rule{margin:1.8mm auto 1.4mm}
.theme-chambers .c-rule span{flex:1;height:0;border-top:.2mm solid ${NAVY}}
.theme-chambers .c-rule i{width:1.5mm;height:1.5mm;background:${NAVY};transform:rotate(45deg)}
.theme-chambers .c-tag{font-family:"Cormorant Garamond","Cormorant",Garamond,serif;font-style:italic;font-weight:500;font-size:11pt;line-height:1.1;color:${SOFT};letter-spacing:.02em}
.theme-chambers.std-din-a .c-tag{font-size:9.5pt}
.theme-chambers .addr-return{color:${SOFT}}
.theme-chambers .addr-lines{font-size:9.6pt}
.theme-chambers .info dt{font-variant-caps:all-small-caps;letter-spacing:.08em;color:${SOFT};font-size:7.4pt}
.theme-chambers .info dd{font-size:8.8pt}
.theme-chambers .flow .para{text-align:justify;hyphens:auto;-webkit-hyphens:auto}
.theme-chambers .flow .split-head{text-align-last:justify}
.theme-chambers .flow .f-subject{font-weight:700;font-size:.92em;letter-spacing:.07em;text-transform:uppercase;color:${NAVY}}
.theme-chambers .f-sign .sig-name{font-weight:700}
.theme-chambers .f-sign .sig-title,.theme-chambers .f-sign .sig-company{font-style:italic;color:${SOFT}}
.theme-chambers .f-enc .lbl,.theme-chambers .f-cc .lbl{font-variant-caps:all-small-caps;letter-spacing:.08em;color:${NAVY}}
.theme-chambers .c-foot{position:absolute;left:0;right:0;bottom:9mm;border-top:.2mm solid ${NAVY};padding-top:2.6mm;text-align:center;font-size:6.6pt;line-height:1.65;letter-spacing:.09em;text-transform:uppercase;color:${SOFT}}
.theme-chambers .c-foot .sep{display:inline-block;margin:0 .9em;color:${NAVY}}
.theme-chambers .c-foot .c-legal{text-transform:none;letter-spacing:.02em;font-style:italic;font-size:6.5pt}
.theme-chambers .pno{font-family:"Cormorant Garamond",Garamond,serif;font-style:italic;font-size:9pt;color:${SOFT}}
.theme-chambers .ch{font-family:"Cormorant Garamond",Garamond,serif;font-size:9.5pt;color:${SOFT};border-bottom:.2mm solid ${NAVY}}
.theme-chambers .ch .ch-from{font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:${NAVY};font-style:normal;font-size:8.5pt}
.theme-chambers .ch .pno{font-size:9.5pt}
`,
};
