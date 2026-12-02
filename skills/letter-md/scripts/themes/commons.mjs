// Commons: a warm nonprofit letterhead. A green emblem with a marigold arc and
// italic initials, Fraunces for the name, Nunito Sans for the text,
// and a green band with a marigold stripe at the foot.

import { address, contacts, details, joined, spans } from './parts.mjs';

const GREEN = '#1e5845';
const DEEP = '#143d30';
const GOLD = '#eea62b';
const INK = '#1c2421';
const SOFT = '#4f675e';

export default {
  id: 'commons',
  label: 'Commons',
  mood: 'Warm nonprofit: a round emblem, soft Fraunces name, very readable text, a green band at the foot.',
  fonts: ['Fraunces:ital,opsz,wght@0,9..144,500..700;1,9..144,500', 'Nunito+Sans:ital,opsz,wght@0,6..12,400;0,6..12,700;1,6..12,400'],
  letterhead(s, { esc, initials }) {
    const a = address(s);
    const c = contacts(s);
    return `<div class="m-head">
<div class="m-id"><span class="m-badge" aria-hidden="true">${esc(initials)}</span><div><p class="m-name" dir="auto">${esc(s.name)}</p>${s.tagline ? `<p class="m-tag" dir="auto">${esc(s.tagline)}</p>` : ''}</div></div>
<p class="m-contact">${spans([...a, ...c])}</p>
</div>`;
  },
  footer(s) {
    const d = details(s);
    return `<div class="m-foot">${d.length ? `<p dir="auto">${joined(d, '•')}</p>` : ''}</div><div class="m-band" aria-hidden="true"></div>`;
  },
  css: `
.theme-commons{--fs:9.7pt;--lhr:1.55;color:${INK};font-family:"Nunito Sans","Segoe UI",Verdana,"Noto Sans Arabic","Noto Sans JP",sans-serif}
.theme-commons .m-head{position:absolute;left:var(--ml);right:var(--mr);top:10mm;display:flex;justify-content:space-between;align-items:center;gap:8mm}
.theme-commons.std-din-a .m-head{top:5mm}
.theme-commons .m-id{display:flex;align-items:center;gap:4mm;min-width:0}
.theme-commons .m-badge{flex:none;position:relative;display:grid;place-items:center;width:17mm;height:17mm;border-radius:50%;background:${GREEN};color:#fff;
  font-family:"Fraunces",Georgia,serif;font-style:italic;font-weight:500;font-size:15pt;line-height:1;letter-spacing:.02em}
.theme-commons .m-badge::after{content:"";position:absolute;inset:-1.6mm;border-radius:50%;border:1.1mm solid transparent;border-top-color:${GOLD};border-right-color:${GOLD};transform:rotate(-20deg)}
.theme-commons.std-din-a .m-badge{width:13mm;height:13mm;font-size:12pt}
.theme-commons .m-name{font-family:"Fraunces",Georgia,serif;font-weight:650;font-size:19pt;line-height:1.02;letter-spacing:-.01em;color:${GREEN};font-variation-settings:"opsz" 72}
.theme-commons.std-din-a .m-name{font-size:16pt}
.theme-commons .m-tag{margin-top:1.4mm;font-size:8.2pt;line-height:1.3;color:${SOFT}}
.theme-commons .m-contact{display:flex;flex-direction:column;align-items:flex-end;text-align:end;font-size:7.3pt;line-height:1.45;color:${SOFT};white-space:nowrap}
.theme-commons .addr-return{color:${SOFT}}
.theme-commons .addr-notice{color:${GREEN}}
.theme-commons .info dt{color:${GREEN};font-weight:700;font-size:6.6pt;letter-spacing:.04em}
.theme-commons .flow .f-subject{font-family:"Fraunces",Georgia,serif;font-weight:600;font-size:1.22em;line-height:1.3;color:${GREEN};font-variation-settings:"opsz" 36}
.theme-commons .flow ul.para li::before{content:"";top:.55em;width:1.5mm;height:1.5mm;border-radius:50%;background:${GOLD}}
.theme-commons .f-sign .sig-name{font-weight:700;color:${DEEP}}
.theme-commons .f-sign .sig-title,.theme-commons .f-sign .sig-company{color:${SOFT}}
.theme-commons .f-enc .lbl,.theme-commons .f-cc .lbl{font-weight:700;color:${GREEN}}
.theme-commons .m-foot{position:absolute;left:0;right:0;bottom:11mm;text-align:center;font-size:6.8pt;line-height:1.5;color:${SOFT}}
.theme-commons .m-foot .sep{margin:0 .8em;color:${GOLD}}
.theme-commons .m-band{position:absolute;left:calc(-1 * var(--ml));right:calc(-1 * var(--mr));bottom:0;height:6mm;background:${GREEN};border-top:1.3mm solid ${GOLD}}
.theme-commons .pno{color:${GREEN};font-weight:700;font-size:7pt}
.theme-commons .ch{font-size:7.6pt;color:${SOFT};border-bottom:.35mm solid ${GOLD}}
.theme-commons .ch .ch-from{font-family:"Fraunces",Georgia,serif;font-weight:650;font-size:10pt;color:${GREEN}}
`,
};
