// Generates the vachak-voice app icons (Kesari palette: speech bubble with व and sound waves).
// Run from the repo root: node src/icons.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const tiro = fs.readFileSync(path.resolve('vendor/fonts/tiro-devanagari-hindi-devanagari-400-normal.woff2')).toString('base64');
const fontCss = `@font-face{font-family:"Tiro Devanagari Hindi";src:url(data:font/woff2;base64,${tiro}) format("woff2")}`;
const art = ({ round, scale, waves }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
<defs><radialGradient id="g" cx="28%" cy="18%" r="95%"><stop offset="0" stop-color="#E8742F"/><stop offset=".5" stop-color="#B23A1E"/><stop offset="1" stop-color="#6E1A12"/></radialGradient></defs>
<rect width="512" height="512" rx="${round ? 115 : 0}" fill="url(#g)"/>
<g transform="translate(256 256) scale(${scale}) translate(-256 -256) translate(${waves > 1 ? 0 : 22} 0)">
<path d="M150 118 h168 a62 62 0 0 1 62 62 v118 a62 62 0 0 1 -62 62 h-92 l-62 52 v-52 h-14 a62 62 0 0 1 -62 -62 v-118 a62 62 0 0 1 62 -62z" fill="#FFF6EA"/>
<text x="234" y="320" text-anchor="middle" font-family="Tiro Devanagari Hindi" font-size="210" fill="#8A2416">व</text>
${waves > 0 ? '' : '<!--'}<path d="M404 200 q26 39 0 78" stroke="#FFC45E" stroke-width="${waves > 1 ? 18 : 24}" fill="none" stroke-linecap="round"/>${waves > 0 ? '' : '-->'}
${waves > 1 ? '<path d="M438 170 q46 69 0 138" stroke="#FFC45E" stroke-width="18" fill="none" stroke-linecap="round" opacity=".85"/>' : ''}
</g></svg>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const jobs = [['icon-512.png', 512, { round: true, scale: 1, waves: 2 }], ['icon-192.png', 192, { round: true, scale: 1, waves: 2 }],
    ['maskable-512.png', 512, { round: false, scale: 0.8, waves: 2 }], ['apple-touch-icon.png', 180, { round: false, scale: 0.92, waves: 2 }],
    ['favicon.png', 48, { round: true, scale: 1.15, waves: 0 }]];
  for (const [f, size, o] of jobs) {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<!doctype html><meta charset="utf-8"><style>${fontCss}html,body{margin:0;background:transparent}div{width:${size}px;height:${size}px}</style><div>${art(o)}</div>`);
    await p.evaluate(async () => { await document.fonts.load('200px "Tiro Devanagari Hindi"', 'व'); await document.fonts.ready; }); await p.waitForTimeout(500);
    await p.screenshot({ path: 'icons/' + f, omitBackground: true });
  }
  await b.close();
})();
