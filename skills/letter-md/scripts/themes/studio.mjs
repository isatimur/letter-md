// Studio: an artisan studio letterhead. Italic Bodoni initials inside a double
// ring, the name in widely spaced Jost capitals, Newsreader for the text. Bronze ink.

import { address, contacts, details, joined } from './parts.mjs';

const INK = '#2a2521';
const BRONZE = '#8a6a3c';
const SOFT = '#7a7169';

export default {
  id: 'studio',
  label: 'Studio',
  mood: 'Artisan studio: italic initials in a double ring, spaced capitals, a bookish serif.',
  fonts: ['Bodoni+Moda:ital,opsz,wght@1,6..96,500', 'Jost:wght@400;500', 'Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400'],
  letterhead(s, { esc, initials }) {
    return `<div class="s-head">
<span class="s-ring" aria-hidden="true"><span>${esc(initials)}</span></span>
<p class="s-name" dir="auto">${esc(s.name)}</p>
${s.tagline ? `<p class="s-tag" dir="auto">${esc(s.tagline)}</p>` : ''}
</div>`;
  },
  footer(s) {
    const a = address(s);
    const c = contacts(s);
    const d = details(s);
    return `<div class="s-foot">
<p dir="auto">${joined([...a, ...c], '◇')}</p>${d.length ? `<p class="s-legal" dir="auto">${joined(d, '◇')}</p>` : ''}
</div>`;
  },
  css: `
.theme-studio{--fs:10.2pt;--lhr:1.5;color:${INK};font-family:"Newsreader","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif}
.theme-studio .s-head{position:absolute;left:var(--ml);right:var(--mr);top:7mm;display:flex;flex-direction:column;align-items:center;text-align:center}
.theme-studio.std-din-a .s-head{top:3.2mm}
.theme-studio .s-ring{display:grid;place-items:center;width:16mm;height:16mm;border-radius:50%;border:.3mm solid ${BRONZE};box-shadow:inset 0 0 0 .9mm #fff,inset 0 0 0 1.15mm ${BRONZE}}
.theme-studio.std-din-a .s-ring{width:12mm;height:12mm;box-shadow:inset 0 0 0 .7mm #fff,inset 0 0 0 .9mm ${BRONZE}}
.theme-studio .s-ring span{font-family:"Bodoni Moda","Didot","Bodoni 72",serif;font-style:italic;font-weight:500;font-size:15pt;line-height:1;color:${BRONZE};letter-spacing:-.02em;font-variation-settings:"opsz" 48;transform:translateY(-.2mm)}
.theme-studio.std-din-a .s-ring span{font-size:11.5pt}
.theme-studio .s-name{margin-top:2.6mm;font-family:"Jost","Futura","Century Gothic",Arial,sans-serif;font-weight:500;font-size:8.4pt;line-height:1.1;letter-spacing:.42em;text-transform:uppercase;padding-inline-start:.42em}
.theme-studio.std-din-a .s-name{margin-top:1.5mm;font-size:7.6pt}
.theme-studio .s-tag{margin-top:1.4mm;font-style:italic;font-size:9pt;line-height:1.1;color:${SOFT}}
.theme-studio.std-din-a .s-tag{margin-top:.9mm;font-size:8pt}
.theme-studio .addr-return{font-family:"Jost",Arial,sans-serif;font-size:5.8pt;letter-spacing:.08em;color:${SOFT};text-decoration-color:${BRONZE}}
.theme-studio .addr-notice{font-family:"Jost",Arial,sans-serif;font-size:7pt;letter-spacing:.14em;text-transform:uppercase;color:${BRONZE}}
.theme-studio .info dt{font-family:"Jost",Arial,sans-serif;font-size:5.8pt;letter-spacing:.2em;text-transform:uppercase;color:${BRONZE}}
.theme-studio .info dd{font-size:9pt}
.theme-studio .datebox .refs{font-style:italic;color:${SOFT}}
.theme-studio .flow .f-subject{font-family:"Jost",Arial,sans-serif;font-weight:500;font-size:.82em;letter-spacing:.2em;text-transform:uppercase;color:${BRONZE}}
.theme-studio .flow ul.para li::before{content:"◇";font-size:.7em;top:.28em;color:${BRONZE}}
.theme-studio .f-sign .sig-close{font-style:italic}
.theme-studio .f-sign .sig-name{font-weight:600}
.theme-studio .f-sign .sig-title,.theme-studio .f-sign .sig-company{font-style:italic;color:${SOFT}}
.theme-studio .f-enc .lbl,.theme-studio .f-cc .lbl{font-family:"Jost",Arial,sans-serif;font-size:.7em;letter-spacing:.2em;text-transform:uppercase;color:${BRONZE}}
.theme-studio .s-foot{position:absolute;left:0;right:0;bottom:9mm;text-align:center;font-family:"Jost","Futura",Arial,sans-serif;font-size:6.2pt;line-height:1.75;letter-spacing:.16em;text-transform:uppercase;color:${SOFT}}
.theme-studio .s-foot .sep{margin:0 1em;color:${BRONZE};font-size:.8em}
.theme-studio .s-foot .s-legal{letter-spacing:.06em;text-transform:none}
.theme-studio .pno{font-family:"Jost",Arial,sans-serif;font-size:6.2pt;letter-spacing:.2em;text-transform:uppercase;color:${BRONZE}}
.theme-studio .ch{font-style:italic;font-size:8.6pt;color:${SOFT};border-bottom:.2mm solid ${BRONZE}}
.theme-studio .ch .ch-from{font-family:"Jost",Arial,sans-serif;font-style:normal;font-weight:500;font-size:6.8pt;letter-spacing:.32em;text-transform:uppercase;color:${INK}}
`,
};
