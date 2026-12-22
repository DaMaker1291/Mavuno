// Round 19 verification for Mavuno: "Share prices" (one short plain-text summary of the newest
// stored WFP price for each crop, shared by WhatsApp or SMS).
//   Part 1 (no browser needed): the share-prices helpers in app.js (reads the stored snapshot,
//     picks the best WFP market, skips crops with no stored price, honest empty message), the
//     button and sheet markup, one polite live region, CSS sizes and contrast, 11 new
//     prices.share* strings in English and Kiswahili plus five unchecked drafts, reviewer list,
//     cache mavuno-v23, unchanged snapshot/APK, offline one-file build, README Round 19 notes,
//     EXPORT.md and the draft review doc, earlier checks pointing at the current cache, and
//     build_offline.py --check.
//   Part 2 (Node sandbox, no browser): static rule tests of the summary text for several crops
//     and countries (Kenya, Ethiopia, Malawi, and one with no data), a missing-data crop left
//     out, the empty state, the as-of date shown, no invented values, all 7 languages, plus the
//     Round 17/18 rules kept.
//   Part 3 (real Chromium via playwright, skipped cleanly if absent): every screen in all 7
//     languages at 320 px with x-largest text, plus 768 and 1280 px (English); the existing
//     Round 18 sales and dialog flows, then the Round 19 share flow - Enter and Space on
//     "Share prices", summary text, WhatsApp/SMS links, live region, Tab trap, Escape focus
//     return, the honest empty state when the country has no stored prices; screenshots; Tab
//     walks, focus rings, contrast, headings.
// Usage: node scripts/r19-check.js [--no-browser] [--lang=en] [--out=path.json] [--audit=file.json] [--contrast=file.json] [--shots=dir] [--port=3019]
'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');

const argv = {};
process.argv.slice(2).forEach(function (a) {
  const m = a.match(/^--([a-z-]+)(?:=(.*))?$/);
  if (m) argv[m[1]] = m[2] === undefined ? true : m[2];
});

const out = { round: 19, checks: 0, passed: 0, sections: {}, failures: [], skipped: [], info: {} };
let current = 'general';
function section(name) {
  current = name;
  if (!out.sections[name]) out.sections[name] = { checks: 0, passed: 0 };
}
function ok(cond, msg) {
  out.checks++;
  out.sections[current].checks++;
  if (cond) { out.passed++; out.sections[current].passed++; return true; }
  out.failures.push('[' + current + '] ' + msg);
  return false;
}

const LANGS = ['en', 'sw', 'ki', 'luo', 'kam', 'bxk', 'so'];
const DRAFT = ['ki', 'luo', 'kam', 'bxk', 'so'];
const SHELL = [
  './', './index.html', './styles.css', './prices-snapshot.js', './app.js', './lang-packs.js',
  './manifest.webmanifest', './icons/favicon.svg', './icons/icon-192.png', './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];
const SNAPSHOT_BYTES = 11913;
const SNAPSHOT_SHA = '4807df7207fa7e9dff192745e674498e38e797618a149692577b50467b6fb1fc';
const APK_SHA = 'f03ccbd3738a16ea4f2b6b726593f32682a6bc32208ff5741cf10b1786f8a59c';
const CACHE = 'mavuno-v23';
const OFFLINE_BYTES = 808242;
const OFFLINE_SHA = '0c0999bc6514b62087fa969557a0837baa6cba88d93c6c034ac7a84b7ace375b';
const R17_COUNT = '1,134/1,134';
const R18_COUNT = '2,677/2,699';
const SHARE_EN = {"shareBtn":"Share prices","shareBtnAria":"Share prices: newest stored WFP price for each crop","shareIntro":"Newest stored WFP price for each crop. WFP prices, not today's local market price.","shareSummaryLabel":"Price summary","shareHeading":"Mavuno price summary","shareLine":"{crop}: {price} for {unit} at {market}. WFP price from {date}.","shareFoot":"Prices come from stored WFP data and may not be today's local market price. Sent from Mavuno.","shareNone":"No stored WFP prices to share yet.","shareOpened":"Price summary ready. Choose WhatsApp or SMS.","shareWaAria":"Share these prices on WhatsApp","shareSmsAria":"Share these prices by SMS"};
const SHARE_SW = {"shareBtn":"Shiriki bei","shareBtnAria":"Shiriki bei: bei mpya zaidi ya WFP iliyohifadhiwa kwa kila zao","shareIntro":"Bei mpya zaidi ya WFP iliyohifadhiwa kwa kila zao. Bei za WFP, si bei ya leo sokoni.","shareSummaryLabel":"Muhtasari wa bei","shareHeading":"Muhtasari wa bei wa Mavuno","shareLine":"{crop}: {price} kwa {unit} huko {market}. Bei ya WFP ya {date}.","shareFoot":"Bei zinatoka kwenye data ya WFP iliyohifadhiwa na zinaweza kuwa si bei ya soko la leo. Imetumwa kutoka Mavuno.","shareNone":"Hakuna bei za WFP zilizohifadhiwa za kushiriki bado.","shareOpened":"Muhtasari wa bei uko tayari. Chagua WhatsApp au SMS.","shareWaAria":"Shiriki bei hizi kwenye WhatsApp","shareSmsAria":"Shiriki bei hizi kwa SMS"};
const SHARE_KEYS = Object.keys(SHARE_EN);
const SHARE_LINES_BY_LANG = {
  en: ["Maize: KSh 4,940 for 90 kg bag at Kibuye (Kisumu). WFP price from 15 Nov 2026.", "Tomatoes: KSh 8,448 for 64 kg crate at Kibuye (Kisumu). WFP price from 15 Nov 2026."],
  sw: ["Mahindi: KSh 4,940 kwa gunia la kilo 90 huko Kibuye (Kisumu). Bei ya WFP ya 15 Nov 2026.", "Nyanya: KSh 8,448 kwa kreti ya kilo 64 huko Kibuye (Kisumu). Bei ya WFP ya 15 Nov 2026."],
  ki: ["Mbembe: KSh 4,940 kwa Kĩondo kĩa kilo 90 ndunyu-inĩ ya Kibuye (Kisumu). Thogora wa WFP tarĩki 15 Nov 2026.", "Nyanya: KSh 8,448 kwa 64 kg crate ndunyu-inĩ ya Kibuye (Kisumu). Thogora wa WFP tarĩki 15 Nov 2026."],
  luo: ["Oduma: KSh 4,940 kuom Gunia mar kilo 90 e Kibuye (Kisumu). Nengo mar WFP mar 15 Nov 2026.", "Nyanya: KSh 8,448 kuom 64 kg crate e Kibuye (Kisumu). Nengo mar WFP mar 15 Nov 2026."],
  kam: ["Mbemba: KSh 4,940 kwa Kyondo kĩa kilo 90 ndunyu-inĩ ya Kibuye (Kisumu). Bei ya WFP ya 15 Nov 2026.", "Inyaanya: KSh 8,448 kwa 64 kg crate ndunyu-inĩ ya Kibuye (Kisumu). Bei ya WFP ya 15 Nov 2026."],
  bxk: ["Kamayindi: KSh 4,940 khu Gunia ya kilo 90 khu Kibuye (Kisumu). Pei ya WFP ya 15 Nov 2026.", "Enyanya: KSh 8,448 khu 64 kg crate khu Kibuye (Kisumu). Pei ya WFP ya 15 Nov 2026."],
  so: ["Galley: KSh 4,940 Kiish 90 kg suuqa Kibuye (Kisumu). Qiimaha WFP ee 15 Nof 2026.", "Yaanyo: KSh 8,448 64 kg crate suuqa Kibuye (Kisumu). Qiimaha WFP ee 15 Nof 2026."]
};
const NAV = { en: 'Sales', sw: 'Mauzo' };
const NAV_DRAFT = { ki: 'Mauzo', luo: "Ng'iecho", kam: 'Mauzo', bxk: 'Mauzo', so: 'Iibka' };
const SALES_EN = {"title":"My sales","lead":"Record what you sold. It stays on this phone.","formTitle":"Add a sale","cropLabel":"Crop","kgLabel":"Kilograms sold","kgPh":"For example: 20","priceLabel":"Price per kg in KES","pricePh":"For example: 62","save":"Save sale","saved":"Sale saved","deleted":"Sale deleted","errKg":"Enter kilograms as a whole number from 1 to 100000.","errPrice":"Enter a price per kg as a whole number from 1 to 1000000.","summaryTitle":"Summary","summaryAria":"Sales summary: last 30 days and all time","period30":"Last 30 days","periodAll":"All time","colSales":"Sales","colKg":"kg","colKes":"KES","listTitle":"Saved sales","listNote":"Newest first. Only on this phone.","emptyTitle":"No saved sales yet.","emptyBody":"Add a sale to keep your own record. It stays on this phone.","addFirst":"Add your first sale","colCrop":"Crop","colPrice":"KES per kg","colTotal":"Total KES","colDate":"Date","delete":"Delete","deleteAria":"Delete sale: {crop}, {kg} kg, {date}","confirmTitle":"Delete this sale?","confirmBody":"{crop}: {kg} kg at {price} KES per kg on {date}. Total {total} KES. This cannot be undone.","confirmYes":"Yes, delete sale","confirmNo":"Keep sale","shareTitle":"Share my sales log","shareNote":"Sends only what you sold: crop, kg, price, total, date, and the buyer name if you chose one.","shareNone":"Add a sale first. Then you can share your log.","shareWaAria":"Share my sales log on WhatsApp","shareSmsAria":"Share my sales log by SMS","shareHeading":"My sales (Mavuno)","shareLine":"{date}: {crop}, {kg} kg at {price} KES per kg = {total} KES","shareLast30":"Last 30 days: {n} sales, {kg} kg, {total} KES","shareAll":"All time: {n} sales, {kg} kg, {total} KES","shareFoot":"My own record from Mavuno.","compare":"You sold at {mine} KES per kg on {date}. The price shown here is about {theirs} KES per kg ({market}, WFP {wfpDate}).","compareNote":"This compares your own record only. WFP prices are not today's local price."};
const SALES_SW = {"title":"Mauzo yangu","lead":"Andika ulichouza. Hubaki kwenye simu hii.","formTitle":"Ongeza mauzo","cropLabel":"Zao","kgLabel":"Kilo zilizouzwa","kgPh":"Kwa mfano: 20","priceLabel":"Bei kwa kilo kwa KES","pricePh":"Kwa mfano: 62","save":"Hifadhi mauzo","saved":"Mauzo yamehifadhiwa","deleted":"Mauzo yamefutwa","errKg":"Andika kilo kwa namba kamili kuanzia 1 hadi 100000.","errPrice":"Andika bei kwa kilo kwa namba kamili kuanzia 1 hadi 1000000.","summaryTitle":"Muhtasari","summaryAria":"Muhtasari wa mauzo: siku 30 zilizopita na muda wote","period30":"Siku 30 zilizopita","periodAll":"Muda wote","colSales":"Mauzo","colKg":"kg","colKes":"KES","listTitle":"Mauzo yaliyohifadhiwa","listNote":"Mapya kwanza. Kwenye simu hii tu.","emptyTitle":"Hakuna mauzo yaliyohifadhiwa bado.","emptyBody":"Ongeza mauzo ili kuhifadhi kumbukumbu yako. Hubaki kwenye simu hii.","addFirst":"Ongeza mauzo yako ya kwanza","colCrop":"Zao","colPrice":"KES kwa kilo","colTotal":"Jumla ya KES","colDate":"Tarehe","delete":"Futa","deleteAria":"Futa mauzo: {crop}, kilo {kg}, {date}","confirmTitle":"Futa mauzo haya?","confirmBody":"{crop}: kilo {kg} kwa KES {price} kwa kilo tarehe {date}. Jumla KES {total}. Haya hayawezi kurudishwa.","confirmYes":"Ndiyo, futa mauzo","confirmNo":"Acha mauzo","shareTitle":"Shiriki orodha ya mauzo","shareNote":"Inatuma tu ulichouza: zao, kilo, bei, jumla, tarehe, na jina la mteja ukichagua.","shareNone":"Ongeza mauzo kwanza. Kisha unaweza kushiriki orodha yako.","shareWaAria":"Shiriki orodha ya mauzo kwenye WhatsApp","shareSmsAria":"Shiriki orodha ya mauzo kwa SMS","shareHeading":"Mauzo yangu (Mavuno)","shareLine":"{date}: {crop}, kilo {kg} kwa KES {price} kwa kilo = KES {total}","shareLast30":"Siku 30 zilizopita: mauzo {n}, kilo {kg}, KES {total}","shareAll":"Muda wote: mauzo {n}, kilo {kg}, KES {total}","shareFoot":"Kumbukumbu yangu mwenyewe kutoka Mavuno.","compare":"Uliuza kwa KES {mine} kwa kilo tarehe {date}. Bei inayoonyeshwa hapa ni karibu KES {theirs} kwa kilo ({market}, WFP {wfpDate}).","compareNote":"Hii inalinganisha kumbukumbu yako mwenyewe tu. Bei za WFP si bei ya leo sokoni."};
const SALES_KEYS = Object.keys(SALES_EN);
const CORE_KEYS = ['title', 'saved', 'deleted', 'emptyTitle', 'emptyBody', 'addFirst', 'confirmTitle', 'confirmYes', 'confirmNo', 'shareHeading'];
/* Round 17 words, still used by the sandbox checks carried over from that round. */
const EN = { speaking: 'Reading aloud', stopped: 'Reading stopped', count: 'Waiting to send: {n}' };
const SW = { speaking: 'Inasoma kwa sauti', stopped: 'Kusoma kumesimama', count: 'Zinasubiri kutumwa: {n}' };
const DRAFT_TEXT = {
  ki: { speaking: 'Nĩgũthoma na mũgambo', stopped: 'Gũthoma gũtigĩte', count: 'Indũ ciigĩtĩre kũtũmwo: {n}' },
  luo: { speaking: 'Kwano gi dwol', stopped: 'Kwano otwe', count: 'Moko pod ok oori: {n}' },
  kam: { speaking: 'Kũsoma na mũgambo', stopped: 'Kũsoma kũtigĩte', count: 'Indũ syĩtũmĩwo kũtũmwa: {n}' },
  bxk: { speaking: 'Khwasoma nende likhuwa', stopped: 'Khwasoma khwalegha', count: 'Bibili khurumwa: {n}' },
  so: { speaking: 'Cod ahaan waa la akhrinayaa', stopped: 'Akhriska waa la joojiyay', count: 'Waxa sugaya in la diro: {n}' }
};
const FOCUS = '#0b63ce';
const FOCUS_DARK = '#ffd166';

function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
function parseStrings() {
  const line = fs.readFileSync('app.js', 'utf8').split('\n').find(function (l) { return l.startsWith('var STRINGS = '); });
  if (!line) throw new Error('STRINGS line not found in app.js');
  return JSON.parse(line.slice('var STRINGS = '.length).replace(/;\s*$/, ''));
}
function loadPacks() {
  const ctx = vm.createContext({ EXTRA_PACKS: {} });
  vm.runInContext(fs.readFileSync('lang-packs.js', 'utf8'), ctx, { filename: 'lang-packs.js' });
  return ctx;
}
function lookup(dict, key) {
  return key.split('.').reduce(function (node, part) { return node == null ? undefined : node[part]; }, dict);
}
const STR = parseStrings();
const PACK_CTX = loadPacks();
function packFor(lang) {
  return (lang === 'en' || lang === 'sw') ? STR[lang] : PACK_CTX.EXTRA_PACKS[lang].strings;
}
function tOf(lang, key) {
  const v = lookup(packFor(lang), key);
  return v === undefined ? lookup(STR.en, key) : v;
}
function fill(template, vars) {
  return String(template).replace(/\{(\w+)\}/g, function (m, name) { return vars[name] == null ? '' : String(vars[name]); });
}
function placeholderNames(s) {
  return (String(s).match(/\{[a-zA-Z]+\}/g) || []).map(function (x) { return x.slice(1, -1); }).sort().join(',');
}
function decodeHtml(s) {
  return String(s).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}
function fnBody(app, name) {
  const s = app.indexOf('function ' + name + '(');
  if (s === -1) return '';
  const e = app.indexOf('\n}', s);
  return e === -1 ? '' : app.slice(s, e);
}
function docSection(text, heading) {
  const m = text.match(new RegExp('\\n## ' + heading + ' \\(([^)]+)\\)([\\s\\S]*?)(?=\\n## |$)'));
  return m ? m[2] : '';
}
function cssVar(css, name) {
  const m = css.match(new RegExp('--' + name + ':\\s*(#[0-9a-fA-F]{3,8});'));
  return m ? m[1].toLowerCase() : '';
}

/* ---------------- colour maths (WCAG 2.x relative luminance) ---------------- */
function rgbOf(hex) {
  let h = String(hex).replace('#', '');
  if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: 1 };
}
function channel(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
function luminance(c) { return 0.2126 * channel(c.r) + 0.7152 * channel(c.g) + 0.0722 * channel(c.b); }
function contrastRatio(a, b) { const l1 = luminance(a), l2 = luminance(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
function ratioHex(a, b) { return contrastRatio(rgbOf(a), rgbOf(b)); }
function round2(n) { return Math.round(n * 100) / 100; }
/* Composite a possibly transparent foreground colour over an opaque background. */
function overRgb(fg, bg) {
  const a = fg.a == null ? 1 : fg.a;
  return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 };
}
/* Heading-order helper: returns a list of problems (empty when h1, h2, h3 ... never skip a level). */
function headingIssues(levels) {
  const issues = [];
  let top = 0;
  levels.forEach(function (lv, i) {
    if (lv > top + 1) issues.push('skip h' + top + ' -> h' + lv + ' at #' + i);
    if (lv > top) top = lv;
  });
  if (levels.length && levels[0] !== 1) issues.push('first heading is h' + levels[0]);
  return issues;
}

/* ------------------------------------------------------------------ */
/* Part 1: static checks                                               */
/* ------------------------------------------------------------------ */

function staticChecks() {
  const app = fs.readFileSync('app.js', 'utf8');
  const css = fs.readFileSync('styles.css', 'utf8');
  const cssNoComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  const readme = fs.readFileSync('download/README.md', 'utf8');
  const exportMd = fs.existsSync('EXPORT.md') ? fs.readFileSync('EXPORT.md', 'utf8') : '';
  const offlineBuf = fs.readFileSync('download/mavuno-offline.html');
  const offline = offlineBuf.toString('utf8');
  const snapshot = fs.readFileSync('prices-snapshot.js');

  /* ---------------- focus ring CSS (unchanged standards from Round 17) ---------------- */
  section('focus-css');
  ok(cssVar(css, 'focus') === FOCUS, 'styles.css must define --focus: ' + FOCUS + ' (got ' + cssVar(css, 'focus') + ')');
  ok(cssVar(css, 'focus-on-dark') === FOCUS_DARK, 'styles.css must define --focus-on-dark: ' + FOCUS_DARK + ' (got ' + cssVar(css, 'focus-on-dark') + ')');
  ok(/:focus-visible \{\s*\n\s*outline: 3px solid var\(--focus\);\s*\n\s*outline-offset: 2px;\s*\n\}/.test(css), ':focus-visible must draw a 3px solid ring in var(--focus) with a 2px gap');
  ok(/\.topbar :focus-visible \{\s*\n\s*outline-color: var\(--focus-on-dark\);\s*\n\}/.test(css), '.topbar :focus-visible must use the yellow ring (--focus-on-dark) on the dark green bar');
  ok(!/\.tabbar[^{]*:focus-visible/.test(cssNoComments), 'the light tab bar must NOT override the focus ring colour (blue ring on the light bar)');
  ok((cssNoComments.match(/#ffd166/gi) || []).length === 1, '#ffd166 must appear only once in the CSS (the --focus-on-dark variable)');
  ok(!/outline[^;]*#ffd166/.test(cssNoComments), 'no rule may hard-code the yellow ring without the dark-surface variable');
  ok(/\.welcome :focus-visible,\s*\n\.modal-sheet :focus-visible,\s*\n\.easy-sheet :focus-visible \{\s*\n\s*outline-color: var\(--focus\);/.test(css), 'welcome, modal sheets and easy sheets must keep the blue ring');
  ok(/\.field input:focus,\s*\n\.field input\.kb-focus \{\s*\n\s*border-color: var\(--green-700\);\s*\n\s*outline: 3px solid var\(--focus\);\s*\n\s*outline-offset: 1px;\s*\n\}/.test(css), 'text inputs (and date inputs kept focused with .kb-focus) must draw a 3px blue ring');
  ok(/\.backup-card textarea:focus \{\s*\n\s*border-color: var\(--green-700\);\s*\n\s*outline: 3px solid var\(--focus\);\s*\n\s*outline-offset: 1px;\s*\n\}/.test(css), 'the backup textarea must draw a 3px blue ring');
  ok(/\.field select:focus \{\s*\n\s*border-color: var\(--green-700\);\s*\n\s*outline: 3px solid var\(--focus\);\s*\n\s*outline-offset: 1px;\s*\n\}/.test(css), 'selects must draw a 3px blue ring');
  ok(/\.sr-only \{\s*\n\s*position: absolute !important;\s*\n\s*width: 1px;\s*\n\s*height: 1px;[\s\S]*?clip: rect\(0 0 0 0\);[\s\S]*?white-space: nowrap;/.test(css), 'styles.css must define the .sr-only helper (1px, clipped, absolute)');

  /* Ring contrast maths on the real CSS colours. */
  section('focus-contrast');
  const cCream = cssVar(css, 'cream'), cPaper = cssVar(css, 'paper'), cGreen950 = cssVar(css, 'green-950'), cGreen800 = cssVar(css, 'green-800'), cGreen700 = cssVar(css, 'green-700'), cGreen50 = cssVar(css, 'green-50');
  const cTabbar = (css.match(/\.tabbar \{[^}]*background:\s*(#[0-9a-fA-F]{6})/) || [])[1] || '';
  ok(cCream === '#f6f1e4' && cPaper === '#ffffff' && cGreen800 === '#14532d' && cGreen950 === '#0b2e1b' && cGreen50 === '#eaf3e7' && cTabbar === '#fffdf7', 'the page, card, top bar, green-50, green-950 and tab-bar colours must still be the ones measured (got ' + [cCream, cPaper, cGreen800, cGreen950, cGreen50, cTabbar].join(' ') + ')');
  [[cCream, 'cream page'], [cPaper, 'white card'], [cTabbar, 'light tab bar'], [cGreen50, 'green-50 panel']].forEach(function (pair) {
    const r = ratioHex(FOCUS, pair[0]);
    ok(r >= 3, 'blue focus ring ' + FOCUS + ' on ' + pair[1] + ' ' + pair[0] + ' must reach 3:1 (is ' + round2(r) + ')');
  });
  ok(ratioHex(FOCUS_DARK, cGreen800) >= 3, 'yellow focus ring ' + FOCUS_DARK + ' on top bar ' + cGreen800 + ' must reach 3:1 (is ' + round2(ratioHex(FOCUS_DARK, cGreen800)) + ')');
  ok(ratioHex(FOCUS_DARK, cPaper) < 3 && ratioHex(FOCUS_DARK, cCream) < 3 && ratioHex(FOCUS_DARK, cTabbar) < 3, 'the old yellow ring really does fail on white/cream/tab bar (that is why it is top-bar only)');
  ok(ratioHex(FOCUS, cGreen800) < 3 && ratioHex(FOCUS, cGreen700) < 3, 'blue really does fail on the dark green top bar (that is why the top bar keeps yellow)');
  ok(ratioHex('#18241d', cCream) >= 4.5 && ratioHex('#3f5245', cPaper) >= 4.5 && ratioHex('#14532d', cCream) >= 4.5, 'body ink/muted/green text on their backgrounds must clear 4.5:1');

  /* ---------------- live regions in index.html ---------------- */
  section('live-html');
  const qM = html.match(/<div id="queueStatus"[^>]*><\/div>/), rM = html.match(/<div id="readStatus"[^>]*><\/div>/), sM = html.match(/<div id="saleStatus"[^>]*><\/div>/);
  ok(!!qM && /class="sr-only"/.test(qM[0]) && /role="status"/.test(qM[0]) && /aria-live="polite"/.test(qM[0]) && /aria-atomic="true"/.test(qM[0]), '#queueStatus must be an empty, polite, atomic role=status live region with class sr-only');
  ok(!!rM && /class="sr-only"/.test(rM[0]) && /role="status"/.test(rM[0]) && /aria-live="polite"/.test(rM[0]) && /aria-atomic="true"/.test(rM[0]), '#readStatus must be an empty, polite, atomic role=status live region with class sr-only');
  ok(!!sM && /class="sr-only"/.test(sM[0]) && /role="status"/.test(sM[0]) && /aria-live="polite"/.test(sM[0]) && /aria-atomic="true"/.test(sM[0]), '#saleStatus must be an empty, polite, atomic role=status live region with class sr-only');
  ok(html.indexOf('id="queueStatus"') < html.indexOf('id="toast"') && html.indexOf('id="readStatus"') < html.indexOf('id="toast"') && html.indexOf('id="saleStatus"') < html.indexOf('id="toast"'), 'all three live regions must sit before #toast');
  ok(html.indexOf('id="readStatus"') < html.indexOf('id="saleStatus"'), '#saleStatus must sit after #readStatus');
  ok((html.match(/id="queueStatus"/g) || []).length === 1 && (html.match(/id="readStatus"/g) || []).length === 1 && (html.match(/id="saleStatus"/g) || []).length === 1, 'index.html must have exactly one #queueStatus, one #readStatus and one #saleStatus');
  ok(/<p class="success" id="salesStatus" hidden><\/p>/.test(html), '#salesStatus must be a hidden visible success line under the sale form (not a second live region)');
  ok((html.match(/id="salesStatus"/g) || []).length === 1, 'index.html must have exactly one #salesStatus');
  ok(/<div id="toast" class="toast" role="status" aria-live="polite" hidden><\/div>/.test(html), '#toast must stay a polite live region');
  ok(/<p id="easyReadNote" class="easy-note" role="status"><\/p>/.test(html), '#easyReadNote must stay role=status');
  ok(/<button type="button" class="top-btn lang-toggle" id="langToggle" aria-haspopup="dialog" aria-expanded="false" aria-label="Choose language">/.test(html), '#langToggle must keep aria-haspopup="dialog" and aria-expanded="false"');
  ok(/<button type="button" class="top-btn text-size-toggle" id="textSizeToggle" aria-label="Text size" data-i18n-aria="textSize\.label">/.test(html), '#textSizeToggle must keep its aria-label');

  /* ---------------- app.js wiring: Round 17 standards kept ---------------- */
  section('app-source');
  ok(/els\.queueStatus = \$\('queueStatus'\);/.test(app) && /els\.readStatus = \$\('readStatus'\);/.test(app) && /els\.saleStatus = \$\('saleStatus'\);/.test(app), 'cacheElements must cache #queueStatus, #readStatus and #saleStatus');
  const uqs = fnBody(app, 'updateQueueStatus');
  ok(/countPending\(\)/.test(uqs) && /t\('offlineQueue\.count', \{ n: n \}\)/.test(uqs) && /els\.queueStatus\.textContent = text/.test(uqs), 'updateQueueStatus must read countPending() and write t("offlineQueue.count", {n}) into #queueStatus');
  ok(/if \(text === queueStatusText\) return;/.test(uqs), 'updateQueueStatus must only change the region when the words change');
  ok(/n > 0 \? t\('offlineQueue\.count'/.test(uqs), 'updateQueueStatus must clear the region when nothing is waiting');
  ['renderPriceList', 'renderSurplusList', 'updateNetUI'].forEach(function (fn) {
    ok(/updateQueueStatus\(\);/.test(fnBody(app, fn)), fn + ' must call updateQueueStatus()');
  });
  const abs = fnBody(app, 'announceReadState');
  ok(/els\.readStatus\.textContent = ''/.test(abs) && /window\.setTimeout/.test(abs) && /els\.readStatus\.textContent = text/.test(abs), 'announceReadState must clear the region, wait a moment, then set the new words (so repeats are spoken again)');
  const sr = fnBody(app, 'stopReading');
  ok(/function stopReading\(update, silent\)/.test(sr) && /var wasSpeaking = readState\.speaking;/.test(sr), 'stopReading must take the silent flag and remember whether it was speaking');
  ok(/if \(wasSpeaking && !silent\) announceReadState\('read\.stopped'\);/.test(sr), 'stopReading must announce "Reading stopped" only when it was speaking and not silent');
  const ss = fnBody(app, 'startSpeech');
  ok(/announceReadState\('read\.speaking'\)/.test(ss), 'startSpeech must announce "Reading aloud"');
  ok((ss.match(/announceReadState\('read\.stopped'\)/g) || []).length >= 2, 'startSpeech must announce "Reading stopped" when the last line finishes and on fallback');
  ok(/stopReading\(false, true\);/.test(fnBody(app, 'speakRead')) && /stopReading\(false, true\);/.test(fnBody(app, 'speakPageHelp')), 'starting a new reading must stop the old one silently (no "stopped" before "Reading aloud")');
  const ams = fnBody(app, 'activeModalSheet');
  ok(/state\.saleDeleteId && els\.saleDelete && !els\.saleDelete\.hidden/.test(ams), 'activeModalSheet must include the delete-sale sheet');
  ok(/sellStoreState\.open && els\.sellStore && !els\.sellStore\.hidden/.test(ams) && /readState\.easyOpen && els\.easyRead && !els\.easyRead\.hidden/.test(ams) && /state\.draftModalOpen && els\.draftModal && !els\.draftModal\.hidden/.test(ams) && /state\.langModalOpen && els\.langModal && !els\.langModal\.hidden/.test(ams), 'activeModalSheet must still pick sellStore, easyRead, draftModal and langModal');
  ok(ams.indexOf('saleDelete') !== -1 && ams.indexOf('saleDelete') < ams.indexOf('sellStore') && ams.indexOf('sellStore') < ams.indexOf('easyRead') && ams.indexOf('easyRead') < ams.indexOf('draftModal') && ams.indexOf('draftModal') < ams.indexOf('langModal'), 'activeModalSheet priority must be saleDelete > sellStore > easyRead > draftModal > langModal');
  const trap = fnBody(app, 'trapTabInSheet');
  ok(/sheetFocusables\(sheet\)/.test(trap) && /event\.shiftKey && active === first/.test(trap) && /!event\.shiftKey && active === last/.test(trap) && /list\.indexOf\(active\) === -1/.test(trap), 'trapTabInSheet must cycle Shift+Tab from the first stop to the last and Tab from the last stop to the first (and catch focus outside the list)');
  const focusables = fnBody(app, 'sheetFocusables');
  ok(/querySelectorAll\('a\[href\], button, input, select, textarea, \[tabindex\]'\)/.test(focusables) && /el\.disabled/.test(focusables) && /tabindex'\) === '-1'/.test(focusables) && /el\.closest\('\[hidden\]'\)/.test(focusables) && /getClientRects\(\)\.length === 0/.test(focusables), 'sheetFocusables must skip disabled, tabindex=-1, hidden and zero-size controls');
  const keyStart = app.indexOf("document.addEventListener('keydown'");
  const keyH = app.slice(keyStart, app.indexOf("document.addEventListener('click'", keyStart));
  ok(/if \(event\.key === 'Tab' && !event\.altKey && !event\.ctrlKey && !event\.metaKey\) \{\s*\n\s*if \(trapTabInSheet\(event\)\) return;/.test(keyH), 'the document keydown handler must run trapTabInSheet on plain Tab / Shift+Tab');
  const escSale = keyH.indexOf('if (state.saleDeleteId)'), escSell = keyH.indexOf('if (sellStoreState.open)'), escEasy = keyH.indexOf('if (readState.easyOpen)'), escDraft = keyH.indexOf('if (state.draftModalOpen)'), escLang = keyH.indexOf('if (state.langModalOpen)');
  ok(escSale !== -1 && escSell !== -1 && escEasy !== -1 && escDraft !== -1 && escLang !== -1 && escSale < escSell && escSell < escEasy && escEasy < escDraft && escDraft < escLang, 'Escape must close the top-most sheet first: saleDelete, sellStore, easyRead, draftModal, langModal');
  ok(/if \(state\.saleDeleteId\) \{\s*\n\s*event\.preventDefault\(\);\s*\n\s*closeSaleDelete\(true\);\s*\n\s*return;/.test(keyH), 'Escape in the delete-sale sheet must close it and return focus');
  ok(!/sellStoreState\.open && event\.key === 'Tab'/.test(app), 'the old sellStore-only Tab block must be gone');
  const od = fnBody(app, 'openDraftModal');
  ok((od.match(/state\.draftModalReturnFocus = document\.activeElement \|\| null;/g) || []).length === 2, 'openDraftModal must remember the opener in both the normal and the welcome path');
  const cd = fnBody(app, 'closeDraftModal');
  ok(/if \(!canFocusVisible\(back\)\) back = canFocusVisible\(els\.langToggle\) \? els\.langToggle : null;/.test(cd), 'closeDraftModal must fall back to the language button when the opener is gone or hidden');
  ok(/back && typeof back\.focus === 'function'/.test(cd) || /if \(back\) \{\s*\n\s*try \{ back\.focus/.test(cd), 'closeDraftModal must still focus the chosen target');
  const fin = app.slice(app.indexOf("document.addEventListener('focusin'"), app.indexOf("document.addEventListener('focusout'"));
  ok(/target\.matches\('input\[type="date"\]'\)/.test(fin) && /target\.classList\.add\('kb-focus'\)/.test(fin), 'a focusin listener must add .kb-focus to date inputs so the ring stays when the browser moves focus into the calendar button');
  const fout = app.slice(app.indexOf("document.addEventListener('focusout'"), app.indexOf("document.addEventListener('keydown'"));
  ok(/classList\.contains\('kb-focus'\)/.test(fout) && /document\.activeElement !== target/.test(fout) && /classList\.remove\('kb-focus'\)/.test(fout), 'focusout must remove .kb-focus once focus has really left the date input');
  ok(fnBody(app, 'canFocusVisible').indexOf("!el.closest('[hidden]')") !== -1, 'canFocusVisible must reject elements inside [hidden]');
  /* ---------------- Round 18: app.js sales wiring ---------------- */
  section('sales-source');
  ok(/sales: 'mavuno\.v1\.sales'/.test(app), 'STORE_KEYS.sales must be its own versioned key mavuno.v1.sales');
  ok(/var MAX_SALE_KG = 100000;/.test(app) && /var MAX_SALE_PRICE = 1000000;/.test(app) && /var MAX_SALES = 500;/.test(app) && /var SALES_RECENT_DAYS = 30;/.test(app), 'sales limits must be MAX_SALE_KG 100000, MAX_SALE_PRICE 1000000, MAX_SALES 500 and SALES_RECENT_DAYS 30');
  ['sanitizeSale', 'loadSales', 'sortedSales', 'salesSummary', 'lastSaleForCrop', 'salesLogText', 'salesCompareHtml', 'saleRowHtml', 'salesSummaryRowsHtml', 'renderSalesSummary', 'renderSalesList', 'renderSalesShare', 'updateSaleChoices', 'renderSales', 'announceSale', 'handleSalesSubmit', 'openSaleDelete', 'closeSaleDelete', 'confirmSaleDelete', 'handleSalesClick'].forEach(function (fn) {
    ok(fnBody(app, fn).length > 40, 'app.js must define ' + fn + '()');
  });
  const salesBlock = app.slice(app.indexOf('/* ---------------------------- Round 18: My sales'), app.indexOf('function groupsForPrices()'));
  ok(salesBlock.length > 6000, 'the Round 18 sales block must be present (got ' + salesBlock.length + ' chars)');
  ok(!/fetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|new Image\s*\(/.test(salesBlock), 'the sales code must make no network calls (no fetch, XHR, beacon, socket or image request)');
  const hss = fnBody(app, 'handleSalesSubmit');
  ok(/t\('sales\.errKg'\)/.test(hss) && /t\('sales\.errPrice'\)/.test(hss) && /firstInvalid\.focus\(\)/.test(hss), 'handleSalesSubmit must validate kg and price with the sales error strings and move focus to the first bad field');
  ok(/saveJSON\(STORE_KEYS\.sales, next\)/.test(hss) && /crop: crop, kg: kg, price: price, date: date, at: Date\.now\(\)/.test(hss), 'a saved sale must store crop, kg, price, date and at under STORE_KEYS.sales');
  ok(/announceSale\('sales\.saved'\)/.test(hss) && /renderPriceReference\(\);/.test(hss) && /renderSales\(\);/.test(hss), 'saving a sale must re-render sales, re-render the price comparison and announce "Sale saved"');
  const csd = fnBody(app, 'confirmSaleDelete');
  ok(/saveJSON\(STORE_KEYS\.sales, next\)/.test(csd) && /announceSale\('sales\.deleted'\)/.test(csd), 'confirmSaleDelete must save the shorter list and announce "Sale deleted"');
  ok(/els\.salesListTitle\.focus/.test(csd), 'after deleting, focus must move to the Saved sales heading');
  const osd = fnBody(app, 'openSaleDelete');
  ok(/els\.saleDeleteCancel \|\| els\.saleDeleteClose/.test(osd) && /state\.saleDeleteReturn = trigger \|\| document\.activeElement/.test(osd), 'openSaleDelete must focus "Keep sale" and remember the button that opened it');
  const cld = fnBody(app, 'closeSaleDelete');
  ok(/restoreFocus !== false && wasOpen && target/.test(cld) && /document\.body\.contains\(target\)/.test(cld), 'closeSaleDelete must return focus to the opener when asked and when it is still on the page');
  const ann = fnBody(app, 'announceSale');
  ok(/els\.saleStatus\.textContent = ''/.test(ann) && /window\.setTimeout/.test(ann) && /els\.saleStatus\.textContent = text/.test(ann) && /}, 30\);/.test(ann), 'announceSale must clear #saleStatus, wait 30 ms, then write the words (so repeats are spoken)');
  const rpl = fnBody(app, 'renderPriceReference');
  ok(rpl.indexOf('salesCompareHtml(crop)') !== -1 && rpl.indexOf('salesCompareHtml(crop)') > rpl.indexOf('sellStoreButtonHtml(crop)'), 'renderPriceReference must show the comparison line in each crop block, after the "Sell now or store?" button');
  const sch = fnBody(app, 'salesCompareHtml');
  ok(/var sale = lastSaleForCrop\(crop\);/.test(sch) && /if \(!sale\) return '';/.test(sch), 'salesCompareHtml must return nothing when the farmer has no saved sale for that crop');
  ok(/bestWfpMarket\(series\)/.test(sch) && /Math\.round\(info\.latest\[1\] \/ series\.unitKg\)/.test(sch) && /t\('sales\.compare'/.test(sch) && /t\('sales\.compareNote'\)/.test(sch), 'the comparison must use the same WFP market price shown on the screen and say plainly it is their own record only');
  ok(/tabs = \['home', 'guide', 'harvest', 'prices', 'sales', 'countdown', 'surplus', 'about', 'save'\]/.test(app), 'setTab tabs list must include sales and countdown between prices and surplus');
  ok((fnBody(app, 'setTab').match(/closeSaleDelete\(false\)/g) || []).length === 1 && (fnBody(app, 'setLanguage').match(/closeSaleDelete\(false\)/g) || []).length === 1 && (fnBody(app, 'setRegion').match(/closeSaleDelete\(false\)/g) || []).length === 1, 'setTab, setLanguage and setRegion must close the delete sheet without restoring focus');
  ok(/renderSales\(\);/.test(fnBody(app, 'applyLanguage')), 'applyLanguage must re-render the sales screen');
  ok(/state\.sales = loadSales\(\);/.test(fnBody(app, 'init')), 'init must load saved sales from local storage');
  ok(/\[els\.saleKg, els\.saleKgError\]/.test(fnBody(app, 'bindEvents')) && /\[els\.salePrice, els\.salePriceError\]/.test(fnBody(app, 'bindEvents')) && /\[els\.saleDate, els\.saleDateError\]/.test(fnBody(app, 'bindEvents')), 'typing in a sale field must clear its error message');
  ok(/els\.saleDate\.max = todayISO\(\)/.test(app) && /els\.saleDate\.value = todayISO\(\)/.test(app), 'the sale date must default to today and have today as its maximum');
  const clickH = app.slice(app.indexOf("document.addEventListener('click'"));
  ok(/handleSellStoreClick\(event\)/.test(clickH) && clickH.indexOf('handleSellStoreClick(event)') < clickH.indexOf('handlePageHelpClick(event)') && clickH.indexOf('handlePageHelpClick(event)') < clickH.indexOf("handleReadClick('[data-read]', event)") && clickH.indexOf("handleReadClick('[data-read]', event)") < clickH.indexOf('handleSalesClick(event)'), 'the document click handler must keep its Round 16 order (sellStore, pageHelp, read) and then call handleSalesClick');

  /* ---------------- Round 18: index.html structure ---------------- */
  section('sales-html');
  const vStart = html.indexOf('<section id="view-sales"'), vEnd = html.indexOf('<section id="view-surplus"');
  const vSales = html.slice(vStart, vEnd);
  ok(vStart !== -1 && vEnd !== -1 && vStart < vEnd, '#view-sales must exist and sit before #view-surplus');
  ok(/<section id="view-sales" class="view" aria-labelledby="salesHeading" hidden>/.test(html), '#view-sales must be a hidden view labelled by its h1');
  ok(/<h1 id="salesHeading" tabindex="-1">/.test(vSales) && /data-i18n="sales\.title"/.test(vSales), '#view-sales must start with h1#salesHeading (tabindex -1) titled sales.title');
  const iH1 = vSales.indexOf('<h1 id="salesHeading"'), iSum = vSales.indexOf('sales-summary-card'), iForm = vSales.indexOf('<form id="salesForm"'), iList = vSales.indexOf('id="salesList"'), iShare = vSales.indexOf('id="salesShareCard"');
  ok(iH1 !== -1 && iH1 < iSum && iSum < iForm && iForm < iList && iList < iShare, 'sales screen order must be: heading, summary card, add-sale form, saved list, share card');
  ok(/<section class="card sales-summary-card" aria-labelledby="salesSummaryTitle">/.test(vSales) && /<h2 id="salesSummaryTitle" data-i18n="sales\.summaryTitle">/.test(vSales), 'the summary must be a labelled section with an h2');
  ok(/<table class="sales-summary-table" aria-labelledby="salesSummaryTitle">/.test(vSales) && /<caption class="sr-only" data-i18n="sales\.summaryAria">/.test(vSales), 'the summary must be a real table with a caption for screen readers');
  ok((vSales.match(/<th scope="col" data-i18n="sales\.col(Sales|Kg|Kes)"/g) || []).length === 3 && /<thead>/.test(vSales), 'the summary table must have three labelled column headers (Sales, kg, KES)');
  ok(/<tbody id="salesSummary30"><\/tbody>/.test(vSales) && /<tbody id="salesSummaryAll"><\/tbody>/.test(vSales), 'the summary table must have the last-30-days and all-time bodies');
  ok(/<form id="salesForm" class="card form-card" novalidate>/.test(vSales) && /<h2>[\s\S]{0,900}?data-i18n="sales\.formTitle"/.test(vSales), 'the add-sale form must be a card with an h2 heading');
  ok(/<legend data-i18n="sales\.cropLabel">Crop<\/legend>/.test(vSales) && (vSales.match(/data-sale-crop="(maize|tomato)"/g) || []).length === 2, 'the crop choice must be a fieldset with a legend and exactly the two crops maize and tomato');
  ok(/<label for="saleKg" data-i18n="sales\.kgLabel">/.test(vSales) && /<label for="salePrice" data-i18n="sales\.priceLabel">/.test(vSales) && /<label for="saleDate" data-i18n="prices\.dateLabel">/.test(vSales), 'kg, price and date inputs must each have a real label');
  ok(/<input id="saleKg" name="kg" type="text" inputmode="numeric"[^>]*aria-describedby="saleKgError">/.test(vSales) && /<input id="salePrice" name="price" type="text" inputmode="numeric"[^>]*aria-describedby="salePriceError">/.test(vSales), 'kg and price must be numeric text inputs tied to their error lines');
  ok(/<input id="saleDate" name="date" type="date" aria-describedby="saleDateError">/.test(vSales) && /<p class="error" id="saleKgError" role="alert" hidden><\/p>/.test(vSales) && /<p class="error" id="salePriceError" role="alert" hidden><\/p>/.test(vSales) && /<p class="error" id="saleDateError" role="alert" hidden><\/p>/.test(vSales), 'the date input and per-field alert error lines must be present');
  ok(/<button type="submit" class="btn btn-primary btn-block">[\s\S]{0,400}?data-i18n="sales\.save"/.test(vSales), 'the form must end with a full-width Save sale submit button');
  ok(/<h2 class="list-title" id="salesListTitle" tabindex="-1" data-i18n="sales\.listTitle">/.test(vSales) && /<div id="salesList" class="card-list"><\/div>/.test(vSales), 'the saved list must have its own h2 (tabindex -1) for the post-delete focus move');
  ok(/<h2 id="salesShareTitle" data-i18n="sales\.shareTitle">/.test(vSales) && /<p class="help" id="salesShareNote" data-i18n="sales\.shareNote">/.test(vSales) && /<div id="salesShareLinks"><\/div>/.test(vSales), 'the share card must have a heading, note and links container');
  ok(!/\sstyle="/.test(vSales) && !/\son[a-z]+="/.test(vSales), 'the sales screen must not use inline styles or inline event handlers (CSP)');
  ok(!/data-page-help|data-read=|data-download="sales"/.test(vSales), 'the sales screen must not add an eighth "Hear this page" button or a download button');
  ok((html.match(/data-page-help/g) || []).length === 7, 'index.html must still have exactly 7 data-page-help buttons');
  const tabbar = html.slice(html.indexOf('<nav class="tabbar"'), html.indexOf('</nav>', html.indexOf('<nav class="tabbar"')));
  const tabOrder = (tabbar.match(/data-tab="([a-z]+)"/g) || []).map(function (s) { return s.slice(10, -1); });
  ok(tabOrder.join(',') === 'home,harvest,prices,sales,surplus,about', 'the tab bar must have six tabs in the order home, harvest, prices, sales, surplus, about (got ' + tabOrder.join(',') + ')');
  ok(/data-tab="sales" aria-controls="view-sales"/.test(tabbar) && /data-i18n="nav\.sales"/.test(tabbar), 'the sales tab must point at #view-sales and use nav.sales');
  ok((tabbar.match(/class="tab"/g) || []).length === 6, 'the tab bar must contain exactly 6 tab buttons');
  const sdStart = html.indexOf('<div id="saleDelete"'), sdEnd = html.indexOf('<div id="easyRead"');
  const sd = html.slice(sdStart, sdEnd);
  ok(sdStart !== -1 && sdEnd !== -1 && sdStart < sdEnd, '#saleDelete must sit before #easyRead');
  ok(/<div id="saleDelete" class="easy-backdrop sale-delete-backdrop" hidden>/.test(sd) && /<div class="easy-sheet sale-delete-sheet" role="dialog" aria-modal="true" aria-labelledby="saleDeleteTitle" aria-describedby="saleDeleteBody">/.test(sd), 'the delete sheet must be a hidden modal dialog labelled by its title and described by its body');
  ok(/<h2 id="saleDeleteTitle" data-i18n="sales\.confirmTitle">/.test(sd) && /<p id="saleDeleteBody" class="sale-delete-body"><\/p>/.test(sd) && /<p class="error" id="saleDeleteError" role="alert" hidden><\/p>/.test(sd), 'the delete sheet needs a title, a body and an alert error line');
  ok(/<button type="button" id="saleDeleteClose" class="icon-btn icon-btn-with-label" aria-label="Close" data-i18n-aria="common\.close">/.test(sd), 'the delete sheet needs an icon Close button with a name');
  ok(/id="saleDeleteCancel"[^>]*data-i18n="sales\.confirmNo"[^>]*>Keep sale<\/button>/.test(sd) && /id="saleDeleteConfirm"[^>]*data-i18n="sales\.confirmYes"[^>]*>Yes, delete sale<\/button>/.test(sd) && sd.indexOf('id="saleDeleteCancel"') < sd.indexOf('id="saleDeleteConfirm"'), 'the delete sheet must offer "Keep sale" first (class btn-secondary) and "Yes, delete sale" second (class btn-primary btn-danger)');
  ok(/id="saleDeleteCancel" class="btn btn-secondary btn-block"/.test(sd) && /id="saleDeleteConfirm" class="btn btn-primary btn-block btn-danger"/.test(sd), 'Keep sale must be the secondary button and Yes, delete sale the danger button');

  /* ---------------- Round 18: styles.css ---------------- */
  section('sales-css');
  const tabInner = css.slice(css.indexOf('.tabbar-inner {'), css.indexOf('.tab {', css.indexOf('.tabbar-inner {')));
  ok(/grid-template-columns:\s*repeat\(6, minmax\(0, 1fr\)\)/.test(tabInner), '.tabbar-inner must lay out six equal tabs');
  ok(/\.btn-danger \{\s*\n\s*background: #8a1c12;\s*\n\s*border-color: #8a1c12;\s*\n\s*color: #fff;/.test(css), '.btn-danger must be dark red #8a1c12 with white text');
  ok(ratioHex('#ffffff', '#8a1c12') >= 4.5, 'white text on the delete-confirm red must clear 4.5:1 (is ' + round2(ratioHex('#ffffff', '#8a1c12')) + ')');
  ok(/\.sale-delete-btn \{\s*\n\s*min-height: 48px;\s*\n\}/.test(css), 'the per-row Delete button must be at least 48 px tall');
  ok(/\.sale-delete-backdrop \{\s*\n\s*z-index: 86;\s*\n\}/.test(css), 'the delete sheet backdrop must sit above the other sheets (z-index 86)');
  ok(/@media \(min-width: 560px\) \{\s*\n\s*\.sale-grid \{\s*\n\s*grid-template-columns: 1\.3fr 0\.8fr 1fr 1fr 1\.2fr;/.test(css), 'saved sale rows must use a five-column grid from 560 px up');
  ok(/\.sale-grid \{\s*\n\s*display: grid;\s*\n\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/.test(css), 'saved sale rows must use a two-column grid on phones');
  ok(ratioHex('#33473a', '#ffffff') >= 4.5 && ratioHex('#33473a', cGreen50) >= 4.5 && ratioHex('#0b2e1b', cGreen50) >= 4.5 && ratioHex('#14532d', '#ffffff') >= 4.5, 'the sale label, note and total colours must clear 4.5:1 on their real backgrounds');
  ok(/\.sales-compare \{\s*\n\s*margin: 8px 0 12px;\s*\n\s*padding: 10px 12px;\s*\n\s*border: 1px solid #b9d6ae;\s*\n\s*border-radius: 12px;\s*\n\s*background: var\(--green-50\);/.test(css), 'the crop comparison box must use the green-50 panel measured above');
  ok(/\.sales-compare-line \{[^}]*overflow-wrap: anywhere;/.test(css) && /\.sales-compare-note \{[^}]*overflow-wrap: anywhere;/.test(css) && /\.sale-val \{[^}]*overflow-wrap: anywhere;/.test(css), 'long words and big numbers in the sales screen must wrap instead of scrolling sideways');


  /* ---------------- Round 18 strings ---------------- */
  section('strings');
  ok(SALES_KEYS.length === 47, 'English must have 47 sales.* keys (got ' + SALES_KEYS.length + ')');
  ok(Object.keys(SALES_SW).length === 47 && SALES_KEYS.every(function (k) { return typeof SALES_SW[k] === 'string'; }), 'Kiswahili must have the same 47 sales.* keys');
  ['en', 'sw'].forEach(function (lang) {
    const want = lang === 'en' ? SALES_EN : SALES_SW;
    const S = packFor(lang);
    let bad = [];
    SALES_KEYS.forEach(function (k) {
      if (!S.sales || S.sales[k] !== want[k]) bad.push(k);
      ok(!!S.sales && S.sales[k] === want[k], lang + ': sales.' + k + ' must be ' + JSON.stringify(want[k]) + ' (got ' + JSON.stringify(S.sales && S.sales[k]) + ')');
    });
    ok(bad.length === 0 && Object.keys(S.sales || {}).length === 49 && typeof S.sales.colBuyer === 'string' && typeof S.sales.shareLineBuyer === 'string', lang + ': the sales object must hold the 47 checked strings plus the 2 Round 23 keys colBuyer and shareLineBuyer (49)');
    ok(S.nav && S.nav.sales === NAV[lang], lang + ': nav.sales must be ' + JSON.stringify(NAV[lang]) + ' (got ' + JSON.stringify(S.nav && S.nav.sales) + ')');
  });
  const UNIVERSAL = ['colKg', 'colKes'];
  DRAFT.forEach(function (code) {
    const S = PACK_CTX.EXTRA_PACKS[code].strings;
    let missing = [];
    SALES_KEYS.forEach(function (k) {
      const v = S.sales && S.sales[k];
      if (typeof v !== 'string' || !v.trim()) missing.push(k);
      ok(typeof v === 'string' && v.trim().length > 0, code + ': draft sales.' + k + ' must be a non-empty string');
      ok(placeholderNames(v) === placeholderNames(SALES_EN[k]), code + ': draft sales.' + k + ' must keep the placeholders ' + placeholderNames(SALES_EN[k]) + ' (got ' + placeholderNames(v) + ')');
      if (UNIVERSAL.indexOf(k) === -1) ok(v !== SALES_EN[k], code + ': draft sales.' + k + ' must not just copy English');
    });
    ok(missing.length === 0, code + ': every sales key must exist in the draft pack (missing: ' + missing.join(',') + ')');
    CORE_KEYS.forEach(function (k) {
      ok(S.sales[k] !== SALES_EN[k] && S.sales[k] !== SALES_SW[k], code + ': core word sales.' + k + ' must be drafted, not copied from English or Kiswahili');
    });
    ok(S.nav && S.nav.sales === NAV_DRAFT[code], code + ': draft nav.sales must be ' + JSON.stringify(NAV_DRAFT[code]) + ' (got ' + JSON.stringify(S.nav && S.nav.sales) + ')');
    const sameSw = SALES_KEYS.filter(function (k) { return S.sales[k] === SALES_SW[k]; });
    ok(sameSw.length <= 8, code + ': at most 8 draft strings may match Kiswahili (got ' + sameSw.length + ': ' + sameSw.join(',') + ')');
    ok(S.sales.title !== undefined && S.sales.lead !== undefined && S.sales.shareTitle !== undefined && S.sales.shareNote !== undefined && S.sales.summaryTitle !== undefined, code + ': existing sales drafts must all be present');
  });
  const man = PACK_CTX.DRAFT_REVIEW_ROUND18;
  ok(!!man && man.group === 'sales', 'DRAFT_REVIEW_ROUND18 must describe the sales group');
  ok(!!man && man.added && DRAFT.every(function (c) { return JSON.stringify(man.added[c]) === JSON.stringify(['sales', 'nav.sales']); }), 'DRAFT_REVIEW_ROUND18.added must list ["sales","nav.sales"] for all five drafts');
  ok(!!man && DRAFT.every(function (c) { return man.nav && man.nav[c] === NAV_DRAFT[c]; }), 'DRAFT_REVIEW_ROUND18.nav must match the five draft tab words');
  ok(!!man && /reports\/draft-review-round18\.md/.test(man.note || '') && /(Round 18|sales)/.test(man.note || ''), 'DRAFT_REVIEW_ROUND18.note must point to reports/draft-review-round18.md');
  ok(!!PACK_CTX.DRAFT_REVIEW_ROUND17 && !!PACK_CTX.DRAFT_REVIEW_ROUND16 && !!PACK_CTX.DRAFT_REVIEW_ROUND15 && !!PACK_CTX.DRAFT_REVIEW_ROUND11, 'earlier draft review manifests must stay');
  const rev = fs.existsSync('reports/draft-review-round18.md') ? fs.readFileSync('reports/draft-review-round18.md', 'utf8') : '';
  const rev23 = fs.existsSync('reports/draft-review-round23.md') ? fs.readFileSync('reports/draft-review-round23.md', 'utf8') : '';
  ok(rev.length > 5000 && /Round 18/.test(rev) && /unchecked drafts/.test(rev), 'reports/draft-review-round18.md must exist and explain the drafts are unchecked');
  ok(/must not be treated as checked translations/.test(rev) && /native speaker/i.test(rev), 'the review doc must say the drafts are not checked translations and need a native speaker');
  ok(/Reviewer checklist/i.test(rev) && /\[ \]/.test(rev), 'the review doc must include a reviewer checklist');
  const escPipe = function (v) { return String(v).replace(/\|/g, '\\|'); };
  let rowHits = 0;
  SALES_KEYS.forEach(function (k) {
    if (k === 'shareNote') { if (rev.indexOf('| `sales.shareNote` | Sends only what you sold: crop, kg, price, total and date. | Inatuma tu ulichouza: zao, kilo, bei, jumla na tarehe. |') !== -1 && rev23.indexOf('`sales.shareNote`') !== -1) rowHits++; }
    else if (rev.indexOf('| `sales.' + k + '` | ' + escPipe(SALES_EN[k]) + ' | ' + escPipe(SALES_SW[k]) + ' |') !== -1) rowHits++;
  });
  ok(rowHits === 47, 'the review doc must show the English and Kiswahili text for all 47 keys in its first table (found ' + rowHits + ')');
  DRAFT.forEach(function (code) {
    const S = PACK_CTX.EXTRA_PACKS[code].strings;
    let hits = 0;
    if (rev.indexOf('| `nav.sales` | ' + escPipe(S.nav.sales) + ' |') !== -1) hits++;
    SALES_KEYS.forEach(function (k) {
      if (k === 'shareNote') { if (rev.indexOf('| `sales.shareNote` |') !== -1 && rev23.indexOf('`sales.shareNote`') !== -1) hits++; }
      else if (rev.indexOf('| `sales.' + k + '` | ' + escPipe(S.sales[k]) + ' | ' + escPipe(SALES_EN[k]) + ' |') !== -1) hits++;
    });
    ok(hits === 48, code + ': the review doc must show all 47 sales drafts and the tab word for ' + code + ' (found ' + hits + ' of 48)');
  });
  ['{kg}', '{price}', '{total}', '{date}', '{crop}', '{n}', '{mine}', '{theirs}', '{market}', '{wfpDate}'].forEach(function (ph) {
    ok(rev.indexOf(ph) !== -1, 'the review doc must mention the placeholder ' + ph);
  });
  ok(rev.indexOf('`sales.saved`') !== -1 && rev.indexOf('`sales.deleted`') !== -1 && rev.indexOf('`nav.sales`') !== -1 && rev.indexOf('`sales.compare`') !== -1, 'the review doc must name the live-region, tab and comparison keys');
  LANGS.forEach(function (lang) {
    SALES_KEYS.forEach(function (k) {
      ok(tOf(lang, 'sales.' + k) === packFor(lang).sales[k], lang + ': t("sales.' + k + '") must return the ' + lang + ' text');
    });
    ok(tOf(lang, 'nav.sales') === packFor(lang).nav.sales, lang + ': t("nav.sales") must return the ' + lang + ' tab word');
  });
  ok(tOf('so', 'sales.saved') !== NAV_DRAFT.so && tOf('so', 'sales.saved') !== SALES_EN.saved, 'Soomaali lookup of sales.saved must be its own drafted words, not the tab word or English');
  DRAFT.forEach(function (c) { ok(tOf(c, 'sales.title') !== SALES_EN.title && tOf(c, 'sales.delete') !== SALES_EN.delete, c + ': t() lookup of a sales key must not fall back to English'); });
  const fbSale = makeSandbox().run("state.lang = 'so'; var keep = STRINGS.so.sales; STRINGS.so.sales = {}; var out = t('sales.saved'); STRINGS.so.sales = keep; state.lang = 'en'; out");
  ok(fbSale === SALES_EN.saved, 'a missing draft sales string must fall back to English, never to a raw key (got ' + JSON.stringify(fbSale) + ')');

  /* ---------------- Round 19: app.js share-prices wiring ---------------- */
  section('price-share-source');
  ['pricesShareLines', 'pricesShareCompose', 'pricesShareText', 'renderPriceShare', 'announcePriceShare', 'openPriceShare', 'closePriceShare', 'handlePriceShareClick'].forEach(function (fn) {
    ok(fnBody(app, fn).length > 40, 'app.js must define ' + fn + '()');
  });
  const psl = fnBody(app, 'pricesShareLines');
  ok(/Arrays?\.isArray|Array\.isArray/.test(psl) && /snapshotSeries\(\)/.test(psl) && /bestWfpMarket\(series\)/.test(psl), 'pricesShareLines must read the stored snapshot and pick the same best WFP market as the price screen');
  ok(/CROPS\.forEach/.test(psl) && /!info \|\| !info\.latest \|\| !isFinite\(info\.latest\[1\]\) \|\| !info\.latest\[0\]/.test(psl), 'pricesShareLines must loop the crops and skip a crop with no stored latest price (never show zeros)');
  ok(/t\('prices\.shareLine', \{/.test(psl) && /crop: t\('crops\.' \+ crop\)/.test(psl) && /price: money\(info\.latest\[1\]\)/.test(psl) && /unit: readUnit\(series\)/.test(psl) && /market: info\.market/.test(psl) && /date: fmtDate\(info\.latest\[0\]\)/.test(psl), 'each share line must show the crop name, price, unit, market and as-of date from the snapshot');
  const psBlock = app.slice(app.indexOf('/* Round 19:'), app.indexOf('function qrSvgMarkup'));
  ok(psBlock.length > 1500 && psBlock.indexOf('pricesShareLines') !== -1, 'the Round 19 share-prices block must be present (got ' + psBlock.length + ' chars)');
  const noNet = !/fetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|new Image\s*\(/.test(psBlock);
  ok(noNet, 'the share-prices code must make no network calls (no fetch, XHR, beacon, socket or image request)');
  const psc = fnBody(app, 'pricesShareCompose');
  ok(/if \(!lines\.length\) return t\('prices\.shareNone'\);/.test(psc) && /t\('prices\.shareHeading'\)/.test(psc) && /lines\.join\('\\n'\)/.test(psc) && /t\('prices\.shareFoot'\)/.test(psc), 'pricesShareCompose must return the honest empty message, or the heading + one line per crop + the WFP disclaimer');
  const rps = fnBody(app, 'renderPriceShare');
  ok(/class="price-share-none"/.test(rps) && /class="price-share-text"/.test(rps) && /esc\(text\)/.test(rps), 'renderPriceShare must escape the summary into .price-share-text, or show .price-share-none when there are no lines');
  ok(/shareLinksHtml\(text, 'prices\.shareWaAria', 'prices\.shareSmsAria'\)/.test(rps), 'renderPriceShare must reuse shareLinksHtml with the WhatsApp and SMS aria names');
  ok(/els\.priceShareLinks\.innerHTML = ''/.test(rps), 'the empty state must clear the share links (no zero-value links)');
  const aps = fnBody(app, 'announcePriceShare');
  ok(/els\.priceShareStatus\.textContent = ''/.test(aps) && /window\.setTimeout/.test(aps) && /els\.priceShareStatus\.textContent = text/.test(aps) && /\}, 30\);/.test(aps), 'announcePriceShare must clear #priceShareStatus, wait 30 ms, then write the words (so repeats are spoken)');
  const ops = fnBody(app, 'openPriceShare');
  ok(/state\.priceShareOpen = true;/.test(ops) && /state\.priceShareReturn = trigger \|\| document\.activeElement \|\| null;/.test(ops) && /renderPriceShare\(\);/.test(ops) && /els\.priceShare\.hidden = false;/.test(ops), 'openPriceShare must remember the opener, render the summary and show the sheet');
  ok(/announcePriceShare\('prices\.shareOpened'\)/.test(ops) && /els\.priceShareClose/.test(ops) && /\.focus\(/.test(ops), 'openPriceShare must politely announce the ready message and move focus to Close');
  const cps = fnBody(app, 'closePriceShare');
  ok(/restoreFocus !== false && wasOpen && target/.test(cps) && /document\.body\.contains\(target\)/.test(cps) && /state\.priceShareReturn = null;/.test(cps), 'closePriceShare must return focus to the opener when asked and when it is still on the page');
  const hpc = fnBody(app, 'handlePriceShareClick');
  ok(/target\.closest\('\[data-share-prices\]'\)/.test(hpc) && /openPriceShare\(open\)/.test(hpc) && /target\.closest\('#priceShareClose'\)/.test(hpc) && /closePriceShare\(true\)/.test(hpc) && /target === els\.priceShare/.test(hpc), 'handlePriceShareClick must open from the button and close from Close or the backdrop, returning focus');
  ok((fnBody(app, 'setTab').match(/closePriceShare\(false\)/g) || []).length === 1 && (fnBody(app, 'setLanguage').match(/closePriceShare\(false\)/g) || []).length === 1 && (fnBody(app, 'setRegion').match(/closePriceShare\(false\)/g) || []).length === 1, 'setTab, setLanguage and setRegion must close the share sheet without restoring focus');
  const ams19 = fnBody(app, 'activeModalSheet');
  ok(/state\.priceShareOpen && els\.priceShare && !els\.priceShare\.hidden/.test(ams19), 'activeModalSheet must include the share-prices sheet');
  ok(ams19.indexOf('state.saleDeleteId') < ams19.indexOf('state.priceShareOpen') && ams19.indexOf('state.priceShareOpen') < ams19.indexOf('sellStoreState.open') && ams19.indexOf('sellStoreState.open') < ams19.indexOf('readState.easyOpen'), 'activeModalSheet priority must be saleDelete > priceShare > sellStore > easyRead > draftModal > langModal');
  const keyH19 = app.slice(app.indexOf("document.addEventListener('keydown'"), app.indexOf("document.addEventListener('click'"));
  const escSd = keyH19.indexOf('if (state.saleDeleteId)'), escPs = keyH19.indexOf('if (state.priceShareOpen)'), escSs = keyH19.indexOf('if (sellStoreState.open)'), escEr = keyH19.indexOf('if (readState.easyOpen)');
  ok(escSd !== -1 && escPs !== -1 && escSs !== -1 && escEr !== -1 && escSd < escPs && escPs < escSs && escSs < escEr, 'Escape must close the top-most sheet first: saleDelete, priceShare, sellStore, easyRead, draftModal, langModal');
  ok(/if \(state\.priceShareOpen\) \{\s*\n\s*event\.preventDefault\(\);\s*\n\s*closePriceShare\(true\);\s*\n\s*return;/.test(keyH19), 'Escape in the share sheet must close it and return focus');
  const clickH19 = app.slice(app.indexOf("document.addEventListener('click'"));
  ok(/handleSalesClick\(event\)/.test(clickH19) && clickH19.indexOf('handleSalesClick(event)') < clickH19.indexOf('handlePriceShareClick(event)') && clickH19.indexOf('handlePriceShareClick(event)') < clickH19.indexOf('data-dismiss-install-tip'), 'the document click handler must call handlePriceShareClick after handleSalesClick');
  ok(/els\.sharePricesBtn = \$\('sharePricesBtn'\);/.test(app) && /els\.priceShare = \$\('priceShare'\);/.test(app) && /els\.priceShareClose = \$\('priceShareClose'\);/.test(app) && /els\.priceShareSummary = \$\('priceShareSummary'\);/.test(app) && /els\.priceShareLinks = \$\('priceShareLinks'\);/.test(app) && /els\.priceShareStatus = \$\('priceShareStatus'\);/.test(app), 'cacheElements must cache the Share prices button, sheet, Close, summary, links and live region');
  ok(/priceShareOpen: false,/.test(app) && /priceShareReturn: null,/.test(app), 'state must hold priceShareOpen and priceShareReturn');

  /* ---------------- Round 19: index.html structure ---------------- */
  section('price-share-html');
  const pvStart = html.indexOf('<section id="view-prices"'), pvEnd = html.indexOf('<section id="view-sales"');
  const vPrices = html.slice(pvStart, pvEnd);
  ok(pvStart !== -1 && pvEnd !== -1 && pvStart < pvEnd, '#view-prices must exist and sit before #view-sales');
  const iNotice = vPrices.indexOf('<div class="notice" role="note">'), iShareBtn = vPrices.indexOf('id="sharePricesBtn"'), iRef = vPrices.indexOf('id="priceReference"');
  ok(iShareBtn !== -1 && iRef !== -1 && iNotice !== -1 && iNotice < iShareBtn && iShareBtn < iRef, 'the Share prices button must sit after the price notice and before #priceReference');
  ok(/<button type="button" id="sharePricesBtn" class="btn btn-secondary btn-block btn-share-prices" data-share-prices data-i18n-aria="prices\.shareBtnAria" aria-label="Share prices: newest stored WFP price for each crop">/.test(vPrices), 'the Share prices button must be a real button with data-share-prices, an aria-label and data-i18n-aria');
  ok(/<span data-i18n="prices\.shareBtn">Share prices<\/span>/.test(vPrices), 'the button must have a visible label "Share prices"');
  ok(/data-page-help="prices"/.test(vPrices) && /data-i18n="pageHelp\.btn">Hear this page</.test(vPrices) && /data-i18n-aria="pageHelp\.aria"/.test(vPrices), 'the Prices screen must keep its "Hear this page" Read aloud control with its accessible name');
  ok((html.match(/data-share-prices/g) || []).length === 1, 'index.html must have exactly one share entry point (data-share-prices)');
  const psStart = html.indexOf('<div id="priceShare"'), psEnd = html.indexOf('<div id="easyRead"');
  const psHtml = html.slice(psStart, psEnd);
  ok(psStart !== -1 && psEnd !== -1 && psStart < psEnd && psStart > html.indexOf('<div id="saleDelete"'), '#priceShare must sit after #saleDelete and before #easyRead');
  ok(/<div id="priceShare" class="easy-backdrop price-share-backdrop" hidden>/.test(psHtml) && /<div class="easy-sheet price-share-sheet" role="dialog" aria-modal="true" aria-labelledby="priceShareTitle" aria-describedby="priceShareIntro">/.test(psHtml), 'the share sheet must be a hidden modal dialog labelled by its title and described by its intro');
  ok(/<h2 id="priceShareTitle" data-i18n="prices\.shareBtn">Share prices<\/h2>/.test(psHtml), 'the sheet title must reuse prices.shareBtn');
  ok(/<button type="button" id="priceShareClose" class="icon-btn icon-btn-with-label" aria-label="Close" data-i18n-aria="common\.close">/.test(psHtml), 'the share sheet needs a named Close button');
  ok(/<p id="priceShareIntro" class="price-share-intro" data-i18n="prices\.shareIntro">/.test(psHtml) && /<h3 id="priceShareSummaryLabel" class="price-share-label" data-i18n="prices\.shareSummaryLabel">/.test(psHtml) && /<div id="priceShareSummary" class="price-share-summary" role="group" aria-labelledby="priceShareSummaryLabel"><\/div>/.test(psHtml) && /<div id="priceShareLinks" class="price-share-links"><\/div>/.test(psHtml), 'the sheet needs the intro, a labelled summary group and the links container');
  ok(!/\sstyle="/.test(psHtml) && !/\son[a-z]+="/.test(psHtml) && !/data-page-help|data-read=|data-download/.test(psHtml), 'the share sheet must not use inline styles, inline handlers, another page-help button or a download button');
  ok((html.match(/data-page-help/g) || []).length === 7, 'index.html must still have exactly 7 data-page-help buttons');
  const psM = html.match(/<div id="priceShareStatus"[^>]*><\/div>/);
  ok(!!psM && /class="sr-only"/.test(psM[0]) && /role="status"/.test(psM[0]) && /aria-live="polite"/.test(psM[0]) && /aria-atomic="true"/.test(psM[0]), '#priceShareStatus must be an empty, polite, atomic role=status live region with class sr-only');
  ok(html.indexOf('id="saleStatus"') < html.indexOf('id="priceShareStatus"') && html.indexOf('id="priceShareStatus"') < html.indexOf('id="toast"'), '#priceShareStatus must sit after #saleStatus and before #toast');
  ok((html.match(/id="priceShareStatus"/g) || []).length === 1, 'index.html must have exactly one #priceShareStatus');

  /* ---------------- Round 19: styles.css ---------------- */
  section('price-share-css');
  ok(/\.btn-share-prices \{\s*\n\s*width: 100%;\s*\n\s*min-height: 48px;\s*\n\s*justify-content: center;\s*\n\}/.test(css), 'the Share prices button must be full width and at least 48 px tall');
  ok(/\.price-share-backdrop \{\s*\n\s*z-index: 87;\s*\n\}/.test(css), 'the share sheet backdrop must sit above the other sheets (z-index 87)');
  ok(/\.price-share-sheet \{\s*\n\s*display: flex;\s*\n\s*flex-direction: column;\s*\n\s*gap: 10px;\s*\n\}/.test(css), 'the share sheet must stack its intro, summary and links');
  ok(/\.price-share-intro \{[^}]*color: #33473a;[^}]*font-weight: 600;[^}]*overflow-wrap: anywhere;/s.test(css), 'the share intro must use the measured ink colour and wrap long words');
  ok(/\.price-share-text,\s*\n\.price-share-none \{[^}]*overflow-wrap: anywhere;[^}]*\}/s.test(css), 'the summary and empty message must wrap long words instead of scrolling sideways');
  ok(/\.price-share-text \{[^}]*background: var\(--green-50\);[^}]*color: var\(--green-950\);[^}]*white-space: pre-wrap;/s.test(css), 'the summary box must use the green-50 panel measured below and keep the line breaks (pre-wrap)');
  ok(/\.price-share-none \{[^}]*background: var\(--amber-soft\);[^}]*color: #5a3600;/s.test(css), 'the honest empty message must use the amber panel with dark ink');
  ok(/\.price-share-links:empty \{\s*\n\s*display: none;\s*\n\}/.test(css), 'an empty links container must take no space');
  ok(ratioHex('#33473a', '#ffffff') >= 4.5 && ratioHex('#0b2e1b', cGreen50) >= 4.5 && ratioHex('#5a3600', '#fff4dd') >= 4.5, 'the share intro ink, summary ink and empty-message ink must clear 4.5:1 on their real backgrounds');
  ok(cssVar(css, 'amber-soft') === '#fff4dd' && cssVar(css, 'amber-line') === '#e8c88a', 'styles.css must define --amber-soft #fff4dd and --amber-line #e8c88a (got ' + cssVar(css, 'amber-soft') + ' / ' + cssVar(css, 'amber-line') + ')');

  /* ---------------- Round 19 strings ---------------- */
  section('share-strings');
  ok(SHARE_KEYS.length === 11, 'English must have 11 new prices.share* keys (got ' + SHARE_KEYS.length + ')');
  ok(placeholderNames(SHARE_EN.shareLine) === 'crop,date,market,price,unit', 'prices.shareLine must use the five placeholders crop, price, unit, market and date (got ' + placeholderNames(SHARE_EN.shareLine) + ')');
  ['en', 'sw'].forEach(function (lang) {
    const want = lang === 'en' ? SHARE_EN : SHARE_SW;
    const S = packFor(lang);
    SHARE_KEYS.forEach(function (k) {
      ok(!!S.prices && S.prices[k] === want[k], lang + ': prices.' + k + ' must be ' + JSON.stringify(want[k]) + ' (got ' + JSON.stringify(S.prices && S.prices[k]) + ')');
    });
  });
  DRAFT.forEach(function (code) {
    const S = PACK_CTX.EXTRA_PACKS[code].strings;
    const missing = [];
    SHARE_KEYS.forEach(function (k) {
      const v = S.prices && S.prices[k];
      if (typeof v !== 'string' || !v.trim()) missing.push(k);
      ok(typeof v === 'string' && v.trim().length > 0, code + ': draft prices.' + k + ' must be a non-empty string');
      ok(placeholderNames(v) === placeholderNames(SHARE_EN[k]), code + ': draft prices.' + k + ' must keep the placeholders ' + placeholderNames(SHARE_EN[k]) + ' (got ' + placeholderNames(v) + ')');
      ok(v !== SHARE_EN[k], code + ': draft prices.' + k + ' must not just copy English');
    });
    ok(missing.length === 0, code + ': every prices.share* key must exist in the draft pack (missing: ' + missing.join(',') + ')');
    const sameSw = SHARE_KEYS.filter(function (k) { return S.prices[k] === SHARE_SW[k]; });
    ok(sameSw.length <= 2, code + ': at most 2 draft prices.share* strings may match Kiswahili (got ' + sameSw.length + ': ' + sameSw.join(',') + ')');
  });
  const man19 = PACK_CTX.DRAFT_REVIEW_ROUND19;
  ok(!!man19 && man19.group === 'prices', 'DRAFT_REVIEW_ROUND19 must describe the prices group');
  ok(!!man19 && man19.added && DRAFT.every(function (c) { return JSON.stringify(man19.added[c]) === JSON.stringify(SHARE_KEYS.map(function (k) { return 'prices.' + k; })); }), 'DRAFT_REVIEW_ROUND19.added must list all 11 prices.share* keys for all five drafts');
  ok(!!man19 && /reports\/draft-review-round19\.md/.test(man19.note || '') && /(Round 19|prices)/.test(man19.note || ''), 'DRAFT_REVIEW_ROUND19.note must point to reports/draft-review-round19.md');
  ok(!!PACK_CTX.DRAFT_REVIEW_ROUND18 && !!PACK_CTX.DRAFT_REVIEW_ROUND17 && !!PACK_CTX.DRAFT_REVIEW_ROUND16 && !!PACK_CTX.DRAFT_REVIEW_ROUND15 && !!PACK_CTX.DRAFT_REVIEW_ROUND11, 'earlier draft review manifests must stay');
  const rev19 = fs.existsSync('reports/draft-review-round19.md') ? fs.readFileSync('reports/draft-review-round19.md', 'utf8') : '';
  ok(rev19.length > 5000 && /Round 19/.test(rev19) && /unchecked drafts/.test(rev19), 'reports/draft-review-round19.md must exist and explain the drafts are unchecked');
  ok(/must not be treated as checked translations/.test(rev19) && /native speaker/i.test(rev19), 'the review doc must say the drafts are not checked translations and need a native speaker');
  ok(/Reviewer checklist/i.test(rev19) && /\[ \]/.test(rev19), 'the review doc must include a reviewer checklist');
  const escP = function (v) { return String(v).replace(/\|/g, '\\|'); };
  let enRows = 0;
  SHARE_KEYS.forEach(function (k) {
    if (rev19.indexOf('| \`prices.' + k + '\` | ' + escP(SHARE_EN[k]) + ' | ' + escP(SHARE_SW[k]) + ' |') !== -1) enRows++;
  });
  ok(enRows === 11, 'the review doc must show the English and Kiswahili text for all 11 keys in its first table (found ' + enRows + ')');
  DRAFT.forEach(function (code) {
    const S = PACK_CTX.EXTRA_PACKS[code].strings;
    let hits = 0;
    SHARE_KEYS.forEach(function (k) {
      if (rev19.indexOf('| \`prices.' + k + '\` | ' + escP(S.prices[k]) + ' | ' + escP(SHARE_EN[k]) + ' |') !== -1) hits++;
    });
    ok(hits === 11, code + ': the review doc must show all 11 share-prices drafts for ' + code + ' (found ' + hits + ' of 11)');
  });
  ['{crop}', '{price}', '{unit}', '{market}', '{date}'].forEach(function (ph) {
    ok(rev19.indexOf(ph) !== -1, 'the review doc must mention the placeholder ' + ph);
  });
  ok(rev19.indexOf('\`prices.shareOpened\`') !== -1 && rev19.indexOf('\`prices.shareNone\`') !== -1 && rev19.indexOf('\`prices.shareLine\`') !== -1 && rev19.indexOf('\`prices.shareBtn\`') !== -1, 'the review doc must name the live-region, empty-state, summary-line and button keys');
  LANGS.forEach(function (lang) {
    SHARE_KEYS.forEach(function (k) {
      ok(tOf(lang, 'prices.' + k) === packFor(lang).prices[k], lang + ': t("prices.' + k + '") must return the ' + lang + ' text');
    });
  });
  DRAFT.forEach(function (c) { ok(tOf(c, 'prices.shareBtn') !== SHARE_EN.shareBtn && tOf(c, 'prices.shareNone') !== SHARE_EN.shareNone, c + ': t() lookup of a share-prices key must not fall back to English'); });

  /* ---------------- cache, offline build, untouched files ---------------- */
  section('cache-offline');
  ok(sw.indexOf("var CACHE_NAME = 'mavuno-v23';") !== -1, 'service worker cache must be mavuno-v23');
  ok(sw.indexOf('mavuno-v17') === -1, 'sw.js must not mention the old cache');
  SHELL.forEach(function (s) { ok(sw.indexOf("'" + s + "'") !== -1, 'sw.js SHELL must still list ' + s); });
  ok(offlineBuf.length === OFFLINE_BYTES, 'download/mavuno-offline.html must be ' + OFFLINE_BYTES + ' bytes (got ' + offlineBuf.length + ')');
  ok(sha256(offlineBuf) === OFFLINE_SHA, 'download/mavuno-offline.html SHA-256 must be ' + OFFLINE_SHA + ' (got ' + sha256(offlineBuf) + ')');
  ['id="view-sales"', 'id="saleStatus"', 'saleDeleteConfirm', 'sales-summary-table', 'DRAFT_REVIEW_ROUND19', 'Save sale', 'Hifadhi mauzo', 'Sale saved', 'Mauzo yamehifadhiwa', 'salesCompareHtml', 'data-tab="sales"', 'id="priceShare"', 'priceShareStatus', 'priceShareClose', 'DRAFT_REVIEW_ROUND19', 'Share prices', 'Shiriki bei', 'pricesShareText', 'data-share-prices'].forEach(function (needle) {
    ok(offline.indexOf(needle) !== -1, 'the offline one-file build must include ' + needle);
  });
  ok(snapshot.length === SNAPSHOT_BYTES && sha256(snapshot) === SNAPSHOT_SHA, 'prices-snapshot.js must be unchanged (11,913 bytes, SHA ' + SNAPSHOT_SHA.slice(0, 12) + '...)');
  const apk = fs.readFileSync('download/Mavuno.apk');
  ok(apk.length === 238449 && sha256(apk) === APK_SHA, 'download/Mavuno.apk must be the version 1.3 build (238,449 bytes, versionCode 4)');
  const py = spawnSync('python3', ['scripts/build_offline.py', '--check'], { encoding: 'utf8' });
  ok(py.status === 0 && /is up to date/.test(String(py.stdout)), 'python3 scripts/build_offline.py --check must report the offline file is up to date (' + String(py.stdout || py.stderr).trim().slice(0, 120) + ')');
  const py2 = spawnSync('python3', ['scripts/update_prices.py', '--check'], { encoding: 'utf8' });
  ok(py2.status === 0, 'python3 scripts/update_prices.py --check must pass (' + String(py2.stdout || py2.stderr).trim().slice(0, 120) + ')');
  ok(spawnSync(process.execPath, ['--check', 'app.js'], { encoding: 'utf8' }).status === 0, 'node --check app.js must pass');
  ok(spawnSync(process.execPath, ['--check', 'lang-packs.js'], { encoding: 'utf8' }).status === 0, 'node --check lang-packs.js must pass');
  ok(spawnSync(process.execPath, ['--check', 'sw.js'], { encoding: 'utf8' }).status === 0, 'node --check sw.js must pass');

  /* ---------------- README + EXPORT ---------------- */
  section('docs');
  ok(readme.indexOf('mavuno-v23') !== -1, 'download/README.md must name the mavuno-v23 cache');
  ok(readme.indexOf('mavuno-v17') === -1, 'download/README.md must not mention the old mavuno-v17 cache');
  ok(readme.indexOf('## Checksums (final build, Round 23)') !== -1, 'download/README.md must have the "## Checksums (final build, Round 23)" heading');
  const r19sec = docSection(readme, 'Round 19');
  ok(r19sec.length > 2500, 'download/README.md must have a long "## Round 19 (date)" section (got ' + r19sec.length + ' chars)');
  ok(/22 December 2026/.test((readme.match(/\n## Round 19 \(([^)]+)\)/) || [])[1] || ''), 'Round 19 section must be dated 22 December 2026');
  ok(readme.indexOf(OFFLINE_SHA) !== -1 && readme.indexOf('808,242') !== -1, 'download/README.md must show the new offline size (808,242 bytes) and SHA-256');
  ok(/r19 \d[\d,]*\/\d[\d,]*/.test(readme), 'download/README.md must show the r19 check count (r19 <passed>/<checks>)');
  ['r8 1,558/1,558', 'r9 306/306', 'r10 450/450', 'r11 406/406', 'r12 595/595', 'r14 441/441', 'r15 1,745/1,745', 'r16 1,566/1,566', 'r17 ' + R17_COUNT, 'r18 ' + R18_COUNT].forEach(function (s) {
    ok(readme.indexOf(s) !== -1, 'download/README.md must keep the earlier count "' + s + '"');
  });
  ok(/APK is now \*\*version 1\.3 \(versionCode 4\)\*\*, 238,449 bytes/.test(readme), 'download/README.md must state the APK is now version 1.3 (versionCode 4), 238,449 bytes');
  ok(/keyboard/i.test(r19sec) && /screen reader/i.test(r19sec) && /contrast/i.test(r19sec) && /Escape/.test(r19sec), 'Round 19 section must cover keyboard, screen reader, contrast and Escape');
  ok(/320/.test(r19sec) && /seven languages|7 languages/i.test(r19sec) && /x-largest|xlarge/i.test(r19sec), 'Round 19 section must mention 320 px, x-largest text and seven languages');
  ok(/prices/i.test(r19sec) && /share/i.test(r19sec) && /WFP/.test(r19sec) && /WhatsApp/.test(r19sec), 'Round 19 section must describe sharing the newest stored WFP prices by WhatsApp or SMS');
  ok(/draft/i.test(r19sec) && /draft-review-round19\.md/.test(r19sec), 'Round 19 section must mention the five drafts and the review doc');
  ok(/node scripts\/r19-check\.js/.test(r19sec), 'Round 19 section must list node scripts/r19-check.js in the rebuild steps');
  ok(/not verified|Not verified|Unverified|unverified/.test(r19sec), 'Round 19 section must list what was not verified');
  ok(exportMd.indexOf('Rounds 9–19') !== -1 || exportMd.indexOf('Rounds 9-19') !== -1 || exportMd.indexOf('Rounds 9–21') !== -1 || exportMd.indexOf('Rounds 9–22') !== -1 || exportMd.indexOf('Rounds 9-22') !== -1 || exportMd.indexOf('Rounds 9–23') !== -1 || exportMd.indexOf('Rounds 9-23') !== -1, 'EXPORT.md must describe Rounds 9–19 (and now 9–20)');
  ok(exportMd.indexOf('scripts/r20-check.js') !== -1 && exportMd.indexOf('reports/draft-review-round20.md') !== -1 && exportMd.indexOf('reports/playtests/round20/') !== -1 && exportMd.indexOf(OFFLINE_SHA) !== -1, 'EXPORT.md must list the Round 20 files and the new offline SHA-256');
  ['scripts/r19-check.js', 'reports/draft-review-round19.md', 'reports/playtests/round19-check.json', 'reports/playtests/round19-audit.json', 'reports/playtests/r19-contrast.json', 'reports/playtests/round19/', 'mavuno-v23', '176 new files'].forEach(function (s) {
    ok(exportMd.indexOf(s) !== -1, 'EXPORT.md must list ' + s);
  });
  ok(/r18 2,677\/2,699|2,677\/2,699/.test(exportMd), 'EXPORT.md must keep the Round 18 count (2,677/2,699)');
  ok(/r17 1,134\/1,134|1,134\/1,134/.test(exportMd), 'EXPORT.md must keep the Round 17 count (1,134/1,134)');
}

function makeSandbox() {
  const registry = new Map();
  const store = new Map();
  let activeDoc = null;
  function makeEl(id) {
    const classes = new Set();
    const attrs = {};
    return {
      id, hidden: false, textContent: '', innerHTML: '', value: '', className: '', style: {}, dataset: {},
      _focusCount: 0,
      classList: {
        add(c) { classes.add(c); },
        remove(c) { classes.delete(c); },
        contains(c) { return classes.has(c); },
        toggle(c, force) { const on = force === undefined ? !classes.has(c) : !!force; if (on) classes.add(c); else classes.delete(c); return on; }
      },
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return k in attrs ? attrs[k] : null; },
      removeAttribute(k) { delete attrs[k]; },
      addEventListener() {}, reset() {}, scrollIntoView() {},
      focus() { this._focusCount++; if (activeDoc) activeDoc.activeElement = this; },
      getClientRects() { return [{ width: 40, height: 40 }]; },
      contains() { return false; },
      matches() { return false; },
      querySelector() { return null; }, querySelectorAll() { return []; }, closest() { return null; }
    };
  }
  ['sellStore', 'sellStoreBody', 'sellStoreClose', 'easyRead', 'easyReadNote', 'easyReadList', 'easyReadClose', 'toast', 'queueStatus', 'readStatus', 'langToggle', 'langModal', 'langList', 'draftModal', 'draftModalOk', 'welcomeStart', 'view-home', 'view-prices', 'view-surplus', 'view-harvest', 'view-about', 'view-save', 'view-sales',
    'salesForm', 'saleKg', 'saleKgError', 'salePrice', 'salePriceError', 'saleDate', 'saleDateError', 'saleFormError', 'salesStatus', 'salesSummary30', 'salesSummaryAll', 'salesList', 'salesListTitle', 'salesShareNote', 'salesShareLinks', 'saleDelete', 'saleDeleteBody', 'saleDeleteError', 'saleDeleteClose', 'saleDeleteCancel', 'saleDeleteConfirm', 'saleStatus', 'salesHeading',
    'sharePricesBtn', 'priceShare', 'priceShareTitle', 'priceShareIntro', 'priceShareSummaryLabel', 'priceShareClose', 'priceShareSummary', 'priceShareLinks', 'priceShareStatus'].forEach(function (id) { registry.set(id, makeEl(id)); });
  ['sellStore', 'easyRead', 'langModal', 'draftModal', 'saleDelete', 'priceShare'].forEach(function (id) { registry.get(id).hidden = true; });
  const sandbox = {
    console,
    document: {
      readyState: 'loading', hidden: false, activeElement: null, title: '',
      addEventListener() {},
      getElementById(id) { return registry.get(id) || null; },
      querySelector() { return null; }, querySelectorAll() { return []; },
      createElement() { return makeEl('__tmp'); },
      documentElement: { lang: 'en', setAttribute() {}, classList: { add() {}, remove() {} } },
      body: { contains() { return true; }, appendChild() {}, removeChild() {} },
      head: { appendChild() {} }
    },
    navigator: { userAgent: '', onLine: true, languages: ['en'], language: 'en' },
    TextEncoder, TextDecoder,
    setTimeout: function () { return 0; }, clearTimeout: function () {}
  };
  sandbox.window = {
    speechSynthesis: { getVoices() { return []; }, speak() {}, cancel() {} },
    SpeechSynthesisUtterance: function (text) { this.text = text; },
    location: { protocol: 'https:', origin: 'https://mavuno.test', pathname: '/', hostname: 'mavuno.test', hash: '' },
    history: { replaceState() {} },
    localStorage: {
      getItem(k) { return store.has(k) ? store.get(k) : null; },
      setItem(k, v) { store.set(k, String(v)); },
      removeItem(k) { store.delete(k); }
    },
    addEventListener() {}, matchMedia() { return { matches: false }; }, scrollTo() {}, confirm() { return true; },
    setTimeout: function () { return 0; }, clearTimeout: function () {}
  };
  sandbox.localStorage = sandbox.window.localStorage;
  activeDoc = sandbox.document;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('prices-snapshot.js', 'utf8'), sandbox, { filename: 'prices-snapshot.js' });
  vm.runInContext(fs.readFileSync('app.js', 'utf8'), sandbox, { filename: 'app.js' });
  vm.runInContext(fs.readFileSync('lang-packs.js', 'utf8'), sandbox, { filename: 'lang-packs.js' });
  vm.runInContext('cacheElements();', sandbox, { filename: 'cacheElements' });
  /* Run timers at once so the polite regions can be read straight after a call. */
  sandbox.window.setTimeout = function (fn) { fn(); return 1; };
  sandbox.window.clearTimeout = function () {};
  return {
    sandbox, el: function (id) { return registry.get(id); },
    run: function (code) { return vm.runInContext(code, sandbox); }
  };
}

function sandboxChecks() {
  const sb = makeSandbox();
  const run = sb.run;
  const near = function (a, b, eps) { return typeof a === 'number' && Math.abs(a - b) < (eps || 1e-6); };

  section('sandbox-maths');
  ok(near(contrastRatio(rgbOf('#000000'), rgbOf('#ffffff')), 21, 0.01), 'contrast maths: black on white must be 21:1 (got ' + round2(contrastRatio(rgbOf('#000000'), rgbOf('#ffffff'))) + ')');
  ok(near(contrastRatio(rgbOf('#ffffff'), rgbOf('#ffffff')), 1, 1e-9), 'contrast maths: white on white must be 1:1');
  ok(near(ratioHex('#767676', '#ffffff'), 4.54, 0.01), 'contrast maths: #767676 on white must be 4.54:1, the known reference value (got ' + round2(ratioHex('#767676', '#ffffff')) + ')');
  ok(near(contrastRatio(rgbOf('#0b63ce'), rgbOf('#ffffff')), contrastRatio(rgbOf('#ffffff'), rgbOf('#0b63ce')), 1e-9), 'contrast maths: the ratio must be symmetric');
  ok(ratioHex(FOCUS, '#ffffff') >= 4.5, 'the blue focus ring colour is darker than 4.5:1 on white (got ' + round2(ratioHex(FOCUS, '#ffffff')) + ')');
  const half = overRgb({ r: 255, g: 255, b: 255, a: 0.5 }, { r: 0, g: 0, b: 0 });
  ok(near(half.r, 127.5) && near(half.g, 127.5) && near(half.b, 127.5), 'translucent colours must be blended over their real background before measuring');
  ok(overRgb({ r: 10, g: 20, b: 30, a: 0 }, { r: 200, g: 100, b: 50 }).r === 200, 'a fully transparent layer must leave the background unchanged');
  ok(headingIssues([1, 2, 3, 3, 2, 2, 3, 3]).length === 0, 'heading helper: h1,h2,h3,h3,h2,h2,h3,h3 has no skipped level');
  ok(headingIssues([1, 3]).length === 1, 'heading helper: h1 then h3 must be reported as a skip');
  ok(headingIssues([2, 2]).length === 2 && headingIssues([1, 2, 2, 3]).length === 0, 'heading helper: a page that starts at h2 must be reported (as both a first-heading and a skipped-level problem)');
  ok(headingIssues([]).length === 0, 'heading helper: no headings is not a skip');
  ok(fill(EN.count, { n: 3 }) === 'Waiting to send: 3' && fill(SW.count, { n: 1 }) === 'Zinasubiri kutumwa: 1' && fill(DRAFT_TEXT.ki.count, { n: 7 }) === 'Indũ ciigĩtĩre kũtũmwo: 7', 'the {n} placeholder must be filled with the count in English, Kiswahili and a draft');

  section('sandbox-queue');
  ok(run("els.queueStatus.textContent = ''; updateQueueStatus(); els.queueStatus.textContent") === '', 'with nothing waiting the queue region must stay empty');
  ok(run("countPending()") === 0, 'a fresh state has no pending items');
  ok(run("state.prices = [{ id: 'p1', pending: true }]; state.posts = []; updateQueueStatus(); els.queueStatus.textContent") === 'Waiting to send: 1', 'one saved price must announce "Waiting to send: 1"');
  ok(run("state.posts = [{ id: 's1', pending: true }]; updateQueueStatus(); els.queueStatus.textContent") === 'Waiting to send: 2', 'one saved price plus one saved surplus post must announce "Waiting to send: 2"');
  ok(run("state.prices.push({ id: 'p2' }); state.posts.push({ id: 's2' }); updateQueueStatus(); els.queueStatus.textContent") === 'Waiting to send: 2', 'items that are already sent must not be counted');
  ok(run("els.queueStatus.textContent = 'sentinel'; updateQueueStatus(); els.queueStatus.textContent") === 'sentinel', 'the same count again must not rewrite the region (so the screen reader is not interrupted)');
  ok(run("state.lang = 'sw'; updateQueueStatus(); els.queueStatus.textContent") === 'Zinasubiri kutumwa: 2', 'changing to Kiswahili must announce the Kiswahili queue words');
  ok(run("state.lang = 'kam'; updateQueueStatus(); els.queueStatus.textContent") === 'Indũ syĩtũmĩwo kũtũmwa: 2', 'a draft language must announce the draft queue words');
  ok(run("state.lang = 'ki'; updateQueueStatus(); els.queueStatus.textContent") === 'Indũ ciigĩtĩre kũtũmwo: 2', 'Gĩkũyũ must announce its own queue words');
  const cleared = run("state.lang = 'en'; state.prices = [{ id: 'p1', pending: true }]; state.posts = []; updateQueueStatus(); var a = els.queueStatus.textContent; state.prices = withoutPending(state.prices); state.posts = []; updateQueueStatus(); JSON.stringify({ a: a, b: els.queueStatus.textContent, n: countPending() })");
  const cl = JSON.parse(cleared);
  ok(cl.a === 'Waiting to send: 1' && cl.b === '' && cl.n === 0, 'after the queue is sent the region must go quiet again (got ' + cleared + ')');

  section('sandbox-read');
  ok(run("state.lang = 'en'; announceReadState('read.speaking'); els.readStatus.textContent") === 'Reading aloud', 'starting to read aloud must announce "Reading aloud"');
  ok(run("announceReadState('read.stopped'); els.readStatus.textContent") === 'Reading stopped', 'stopping reading aloud must announce "Reading stopped"');
  ok(run("announceReadState(null); els.readStatus.textContent") === '', 'clearing the reading status must empty the region');
  ok(run("state.lang = 'sw'; announceReadState('read.speaking'); els.readStatus.textContent") === 'Inasoma kwa sauti', 'Kiswahili must announce "Inasoma kwa sauti"');
  ok(run("state.lang = 'so'; announceReadState('read.stopped'); els.readStatus.textContent") === 'Akhriska waa la joojiyay', 'Soomaali must announce its own stopped words');
  ok(run("state.lang = 'en'; announceReadState(null); readState.speaking = false; readState.token = 0; stopReading(false); els.readStatus.textContent") === '', 'stopping when nothing was being read must not announce anything');
  ok(run("readState.speaking = true; readState.kind = 'page-home'; readState.token = 0; announceReadState(null); stopReading(false); JSON.stringify({ s: readState.speaking, t: els.readStatus.textContent })") === JSON.stringify({ s: false, t: 'Reading stopped' }), 'stopReading() while speaking must announce "Reading stopped" and clear the speaking flag');
  ok(run("readState.speaking = true; readState.kind = 'page-home'; readState.token = 0; announceReadState(null); stopReading(false, true); els.readStatus.textContent") === '', 'a silent stop (starting a new reading, closing the easy text) must not announce "Reading stopped"');
  ok(run("readState.token = 0; readState.speaking = false; readState.kind = null; updatePageHelpButtons(); true") === true, 'updatePageHelpButtons must still run after a stop');

  section('sandbox-dialogs');
  ok(run("state.langModalOpen = false; state.draftModalOpen = false; readState.easyOpen = false; sellStoreState.open = false; activeModalSheet() === null") === true, 'with every sheet closed activeModalSheet must return null');
  ok(run("state.langModalOpen = true; els.langModal.hidden = false; activeModalSheet() === els.langModal") === true, 'the language sheet is found when it is the only one open');
  ok(run("state.draftModalOpen = true; els.draftModal.hidden = false; activeModalSheet() === els.draftModal") === true, 'the draft notice sits above the language sheet');
  ok(run("readState.easyOpen = true; els.easyRead.hidden = false; activeModalSheet() === els.easyRead") === true, 'the easy-text sheet sits above the draft notice');
  ok(run("sellStoreState.open = true; els.sellStore.hidden = false; activeModalSheet() === els.sellStore") === true, 'the "Sell now or store?" sheet sits on top of everything');
  ok(run("sellStoreState.open = false; readState.easyOpen = false; state.draftModalOpen = false; state.langModalOpen = false; els.langModal.hidden = true; els.draftModal.hidden = true; els.easyRead.hidden = true; els.sellStore.hidden = true; activeModalSheet() === null") === true, 'closing the sheets clears activeModalSheet again');
  run("els.langToggle._focusCount = 0; state.draftModalOpen = true; els.draftModal.hidden = false; state.draftModalReturnFocus = null; closeDraftModal(false);");
  ok(sb.el('draftModal').hidden === true && sb.el('langToggle')._focusCount === 1, 'closing the draft notice without a saved opener must fall back to the language button');
  ok(run("var O1 = { n: 0, focus: function () { this.n++; document.activeElement = this; }, getClientRects: function () { return [1]; }, closest: function () { return null; } }; els.draftModal.hidden = false; state.draftModalOpen = true; state.draftModalReturnFocus = O1; els.langToggle._focusCount = 0; closeDraftModal(false); JSON.stringify({ n: O1.n, l: els.langToggle._focusCount })") === JSON.stringify({ n: 1, l: 0 }), 'closing the draft notice must return focus to a visible opener');
  ok(run("var O2 = { n: 0, focus: function () { this.n++; }, getClientRects: function () { return [1]; }, closest: function () { return {}; } }; els.draftModal.hidden = false; state.draftModalOpen = true; state.draftModalReturnFocus = O2; els.langToggle._focusCount = 0; closeDraftModal(false); JSON.stringify({ n: O2.n, l: els.langToggle._focusCount })") === JSON.stringify({ n: 0, l: 1 }), 'a hidden opener must be skipped and focus must go to the language button');
  ok(run("var F = function () { return { disabled: false, focus: function () { document.activeElement = this; }, getAttribute: function () { return null; }, closest: function () { return null; }, getClientRects: function () { return [1]; } }; }; var A = F(), B = F(), C = F(); els.langModal.querySelectorAll = function () { return [A, B, C]; }; els.langModal.contains = function (x) { return x === A || x === B || x === C; }; state.langModalOpen = true; els.langModal.hidden = false; var E1 = { shiftKey: false, p: false, preventDefault: function () { this.p = true; } }; document.activeElement = C; var R1 = trapTabInSheet(E1); var onA = document.activeElement === A; var E2 = { shiftKey: false, p: false, preventDefault: function () { this.p = true; } }; document.activeElement = B; var R2 = trapTabInSheet(E2); var E3 = { shiftKey: true, p: false, preventDefault: function () { this.p = true; } }; document.activeElement = A; var R3 = trapTabInSheet(E3); var onC = document.activeElement === C; var E4 = { shiftKey: false, p: false, preventDefault: function () { this.p = true; } }; document.activeElement = {}; var R4 = trapTabInSheet(E4); var backA = document.activeElement === A; els.langModal.querySelectorAll = function () { return []; }; els.langModal.contains = function () { return false; }; state.langModalOpen = false; els.langModal.hidden = true; JSON.stringify({ r1: R1, p1: E1.p, onA: onA, r2: R2, p2: E2.p, r3: R3, p3: E3.p, onC: onC, r4: R4, backA: backA })") === JSON.stringify({ r1: true, p1: true, onA: true, r2: false, p2: false, r3: true, p3: true, onC: true, r4: true, backA: true }), 'Tab on the last stop wraps to the first, Shift+Tab on the first wraps to the last, Tab in the middle is left alone, and focus outside the list is pulled back in');
  ok(run("JSON.stringify([canFocusVisible(null), canFocusVisible({ focus: function () {}, closest: function () { return null; }, getClientRects: function () { return []; } }), canFocusVisible({ focus: function () {}, closest: function () { return null; }, getClientRects: function () { return [1]; } })])") === JSON.stringify([false, false, true]), 'canFocusVisible must reject null and zero-size elements and accept a visible one');

  section('sandbox-strings');
  const wantT = { en: 'Reading aloud', sw: 'Inasoma kwa sauti', ki: DRAFT_TEXT.ki.speaking, luo: DRAFT_TEXT.luo.speaking, kam: DRAFT_TEXT.kam.speaking, bxk: DRAFT_TEXT.bxk.speaking, so: DRAFT_TEXT.so.speaking };
  LANGS.forEach(function (lang) {
    const gotSpeak = run("state.lang = '" + lang + "'; t('read.speaking')");
    const gotStop = run("t('read.stopped')");
    const gotCount = run("t('offlineQueue.count', { n: 2 })");
    ok(gotSpeak === wantT[lang], lang + ': t("read.speaking") must return the ' + lang + ' words (got ' + JSON.stringify(gotSpeak) + ')');
    ok(gotStop === (lang === 'en' ? EN.stopped : lang === 'sw' ? SW.stopped : DRAFT_TEXT[lang].stopped), lang + ': t("read.stopped") must return the ' + lang + ' words (got ' + JSON.stringify(gotStop) + ')');
    ok(gotCount === fill((lang === 'en' ? EN : lang === 'sw' ? SW : DRAFT_TEXT[lang]).count, { n: 2 }), lang + ': t("offlineQueue.count", {n: 2}) must return the ' + lang + ' words (got ' + JSON.stringify(gotCount) + ')');
  });
  const fb = run("state.lang = 'so'; var keep = STRINGS.so.read; STRINGS.so.read = {}; var out = t('read.speaking'); STRINGS.so.read = keep; state.lang = 'en'; out");
  ok(fb === 'Reading aloud', 'a missing draft string must fall back to English, never to a raw key (got ' + JSON.stringify(fb) + ')');
  sandboxSalesChecks(sb);
  sandboxPriceShareChecks(sb);
}

function sandboxSalesChecks(sb) {
  const run = sb.run;
  const J = JSON.stringify;

  section('sandbox-sales-rules');
  ok(run("STORE_KEYS.sales === 'mavuno.v1.sales'") === true, 'STORE_KEYS.sales must be mavuno.v1.sales');
  ok(run("(function(){ var s = sanitizeSale({ crop: 'maize', kg: 20, price: 62, date: '2026-12-22', at: 5, id: 's-1' }); return !!(s && s.crop === 'maize' && s.kg === 20 && s.price === 62 && s.date === '2026-12-22' && s.at === 5 && s.id === 's-1'); })()") === true, 'sanitizeSale must keep a valid sale (crop, kg, price, date, at, id)');
  ok(run("sanitizeSale({ crop: 'beans', kg: 20, price: 62, date: '2026-12-22' }) === null && sanitizeSale(null) === null && sanitizeSale('x') === null") === true, 'sanitizeSale must drop unknown crops and non-objects');
  ok(run("sanitizeSale({ crop: 'maize', kg: 0, price: 62, date: '2026-12-22' }) === null && sanitizeSale({ crop: 'maize', kg: 100001, price: 62, date: '2026-12-22' }) === null && sanitizeSale({ crop: 'maize', kg: 2.5, price: 62, date: '2026-12-22' }) === null && sanitizeSale({ crop: 'maize', kg: -3, price: 62, date: '2026-12-22' }) === null && sanitizeSale({ crop: 'maize', kg: 'abc', price: 62, date: '2026-12-22' }) === null") === true, 'sanitizeSale must reject kg that is not a whole number from 1 to 100000');
  ok(run("sanitizeSale({ crop: 'maize', kg: 1, price: 0, date: '2026-12-22' }) === null && sanitizeSale({ crop: 'maize', kg: 1, price: 1000001, date: '2026-12-22' }) === null && sanitizeSale({ crop: 'maize', kg: 1, price: 62.5, date: '2026-12-22' }) === null && sanitizeSale({ crop: 'maize', kg: 1, price: 'x', date: '2026-12-22' }) === null") === true, 'sanitizeSale must reject price that is not a whole number from 1 to 1000000');
  ok(run("sanitizeSale({ crop: 'tomato', kg: 1, price: 1, date: '2026-12-22' }).kg === 1 && sanitizeSale({ crop: 'tomato', kg: 100000, price: 1000000, date: '2026-12-22' }).price === 1000000") === true, 'the exact limits (1 kg, 1 KES and 100000 kg, 1000000 KES) must be accepted');
  ok(run("sanitizeSale({ crop: 'maize', kg: 5, price: 50, date: '2026-02-31' }) === null && sanitizeSale({ crop: 'maize', kg: 5, price: 50, date: '22/12/2026' }) === null && sanitizeSale({ crop: 'maize', kg: 5, price: 50, date: '' }) === null") === true, 'sanitizeSale must reject impossible or missing dates');
  ok(run("sanitizeSale({ crop: 'maize', kg: 5, price: 50, date: addDaysISO(todayISO(), 1) }) === null && sanitizeSale({ crop: 'maize', kg: 5, price: 50, date: addDaysISO(todayISO(), -1) }) !== null") === true, 'sanitizeSale must reject a future date but accept yesterday');
  ok(run("(function(){ var s = sanitizeSale({ crop: 'maize', kg: 5, price: 50, date: todayISO(), id: '<bad>' }); return s.id !== '<bad>' && /^s-[a-z0-9-]+$/.test(s.id); })()") === true, 'sanitizeSale must replace an unsafe id with a fresh safe one');
  ok(run("window.localStorage.setItem('mavuno.v1.sales', JSON.stringify([{ id: 'ok1', crop: 'maize', kg: 4, price: 50, date: '2026-12-20', at: 1 }, { id: 'bad1', crop: 'beans', kg: 4, price: 50, date: '2026-12-20' }, { id: 'bad2', crop: 'maize', kg: 0, price: 50, date: '2026-12-20' }, 'junk', { id: 'ok2', crop: 'tomato', kg: 3, price: 70, date: '2026-12-21', at: 2 }])); var ls = loadSales(); window.localStorage.removeItem('mavuno.v1.sales'); ls.length === 2 && ls[0].id === 'ok1' && ls[1].id === 'ok2'") === true, 'loadSales must keep only valid saved sales and ignore junk');
  ok(run("(function(){ var arr = []; for (var i = 0; i < 505; i++) arr.push({ id: 'c' + i, crop: 'maize', kg: 1, price: 1, date: '2026-12-01', at: i }); window.localStorage.setItem('mavuno.v1.sales', JSON.stringify(arr)); var ls = loadSales(); window.localStorage.removeItem('mavuno.v1.sales'); return ls.length === 500 && ls[0].id === 'c5' && ls[499].id === 'c504'; })()") === true, 'loadSales must cap the saved list at 500 (keeping the newest)');
  ok(run("loadSales().length === 0 || typeof loadSales().length === 'number'") === true, 'loadSales must return an array when storage is empty');
  ok(run("window.localStorage.setItem('mavuno.v1.sales', '{not json'); var bad = loadSales(); window.localStorage.removeItem('mavuno.v1.sales'); Array.isArray(bad) && bad.length === 0") === true, 'loadSales must survive corrupt storage and return an empty list');

  section('sandbox-sales-totals');
  run("var TEST_SALES = [{ id: 'a', crop: 'maize', kg: 10, price: 50, date: '2026-12-22', at: 3 }, { id: 'b', crop: 'tomato', kg: 5, price: 40, date: '2026-11-23', at: 2 }, { id: 'c', crop: 'maize', kg: 7, price: 30, date: '2026-11-22', at: 1 }];");
  ok(run("JSON.stringify(salesSummary(TEST_SALES, '2026-12-22'))") === J({ recent: { n: 2, kg: 15, kes: 700 }, all: { n: 3, kg: 22, kes: 910 }, from: '2026-11-23', today: '2026-12-22' }), 'fixed test data: today (10 kg x 50) and today-29 (5 kg x 40) are inside the last 30 days; today-30 (7 kg x 30) is all-time only -> recent 2 sales / 15 kg / 700 KES, all time 3 / 22 / 910');
  ok(run("JSON.stringify(salesSummary([], '2026-12-22').recent) + JSON.stringify(salesSummary([], '2026-12-22').all)") === J({ n: 0, kg: 0, kes: 0 }) + J({ n: 0, kg: 0, kes: 0 }), 'no sales must give zeros, never invented numbers');
  ok(run("(function(){ var s = salesSummary([{ id: 't', crop: 'maize', kg: 3, price: 10, date: '2026-12-22', at: 1 }], '2026-12-22'); return s.recent.n === 1 && s.recent.kg === 3 && s.recent.kes === 30 && s.all.n === 1; })()") === true, 'single sale today: 1 sale, 3 kg, 30 KES in both periods');
  ok(run("(function(){ var s = salesSummary([{ id: 't', crop: 'maize', kg: 3, price: 10, date: '2026-11-23', at: 1 }], '2026-12-22'); return s.recent.n === 1 && s.recent.kes === 30; })()") === true, '30-day boundary: a sale exactly 29 days before today is inside the last 30 days');
  ok(run("(function(){ var s = salesSummary([{ id: 't', crop: 'maize', kg: 3, price: 10, date: '2026-11-22', at: 1 }], '2026-12-22'); return s.recent.n === 0 && s.recent.kg === 0 && s.recent.kes === 0 && s.all.n === 1 && s.all.kg === 3 && s.all.kes === 30; })()") === true, '30-day boundary: a sale exactly 30 days before today is outside the last 30 days but still in all time');
  ok(run("salesSummary([], '2026-03-01').from === '2026-01-31' && salesSummary([], '2024-03-01').from === '2024-02-01' && salesSummary([], '2026-01-01').from === '2025-12-03'") === true, 'the 30-day window must cross month and year ends correctly');
  ok(run("(function(){ var list = []; for (var i = 0; i < 50; i++) list.push({ id: 'r' + i, crop: 'maize', kg: 2, price: 11, date: '2026-12-17', at: i }); for (var j = 0; j < 50; j++) list.push({ id: 'o' + j, crop: 'tomato', kg: 3, price: 7, date: '2026-11-20', at: 50 + j }); var s = salesSummary(list, '2026-12-22'); return s.recent.n === 50 && s.recent.kg === 100 && s.recent.kes === 1100 && s.all.n === 100 && s.all.kg === 250 && s.all.kes === 2150; })()") === true, 'many sales: 50 recent (2 kg x 11 = 22 each) and 50 old (3 kg x 7 = 21 each) give recent 50 / 100 kg / 1,100 KES and all time 100 / 250 kg / 2,150 KES');
  ok(run("(function(){ var list = []; for (var i = 0; i < 120; i++) list.push({ id: 'm' + i, crop: i % 2 ? 'maize' : 'tomato', kg: (i % 7) + 1, price: (i % 9) + 10, date: addDaysISO('2026-12-22', -(i % 45)), at: i }); var s = salesSummary(list, '2026-12-22'); var kg = 0, kes = 0, n = 0; for (var k = 0; k < list.length; k++) { kg += list[k].kg; kes += list[k].kg * list[k].price; if (list[k].date >= '2026-11-23') n++; } return s.all.n === 120 && s.all.kg === kg && s.all.kes === kes && s.recent.n === n && s.recent.kes <= s.all.kes; })()") === true, 'totals from 120 mixed sales must equal a plain loop sum (whole-number maths)');
  ok(run("sortedSales([{ id: 'x1', crop: 'maize', kg: 1, price: 1, date: '2026-12-01', at: 5 }, { id: 'x2', crop: 'maize', kg: 1, price: 1, date: '2026-12-20', at: 1 }, { id: 'x3', crop: 'tomato', kg: 1, price: 1, date: '2026-12-20', at: 9 }, { id: 'x4', crop: 'maize', kg: 1, price: 1, date: '2026-12-10', at: 2 }]).map(function (s) { return s.id; }).join(',')") === 'x3,x2,x4,x1', 'sortedSales must order newest date first, and later-saved first on the same date');
  ok(run("lastSaleForCrop('maize', TEST_SALES, '2026-12-22').id + ',' + lastSaleForCrop('tomato', TEST_SALES, '2026-12-22').id + ',' + lastSaleForCrop('tomato', [], '2026-12-22')") === 'a,b,null', 'lastSaleForCrop must return the newest sale for that crop only, or null when there is none');
  ok(run("lastSaleForCrop('maize', [{ id: 'f', crop: 'maize', kg: 1, price: 1, date: '2026-12-30', at: 1 }], '2026-12-22') === null") === true, 'a sale dated after the given day must not be used for the comparison');

  section('sandbox-sales-ui');
  ok(run("state.lang = 'en'; state.sales = TEST_SALES; renderSales(); els.salesSummary30.innerHTML") === '<tr class="sales-period-row"><th scope="rowgroup" colspan="3">Last 30 days</th></tr><tr class="sales-values-row"><td>2</td><td>15</td><td>700</td></tr>', 'the summary table must show the fixed last-30-days numbers (2 / 15 / 700) in real table cells');
  ok(run("els.salesSummaryAll.innerHTML") === '<tr class="sales-period-row"><th scope="rowgroup" colspan="3">All time</th></tr><tr class="sales-values-row"><td>3</td><td>22</td><td>910</td></tr>', 'the summary table must show the fixed all-time numbers (3 / 22 / 910)');
  ok(run("(els.salesList.innerHTML.match(/data-sale-id=/g) || []).length") === 3, 'the saved list must render one row per sale');
  ok(run("els.salesList.innerHTML.indexOf('data-sale-id=\"a\"') < els.salesList.innerHTML.indexOf('data-sale-id=\"b\"') && els.salesList.innerHTML.indexOf('data-sale-id=\"b\"') < els.salesList.innerHTML.indexOf('data-sale-id=\"c\"')") === true, 'the saved list must render newest first (a, b, c)');
  ok(run("(function(){ var h = els.salesList.innerHTML; var first = h.slice(h.indexOf('data-sale-id=\"a\"'), h.indexOf('data-sale-id=\"b\"')); return first.indexOf('>Maize<') !== -1 && first.indexOf('>10<') !== -1 && first.indexOf('>50<') !== -1 && first.indexOf('>500<') !== -1 && first.indexOf('>22 Dec 2026<') !== -1 && first.indexOf('Delete') !== -1; })()") === true, 'a saved row must show crop, kg, price per kg, total and date, with a visible Delete button');
  ok(run("(function(){ var h = els.salesList.innerHTML; return /class=\"btn btn-ghost btn-small sale-delete-btn\" data-delete-sale=\"a\" aria-label=\"Delete sale: Maize, 10 kg, 22 Dec 2026\"/.test(h); })()") === true, 'the Delete button must carry an aria-label naming the crop, kg and date');
  ok(run("(els.salesShareLinks.innerHTML.match(/https:\\/\\/wa\\.me\\/\\?text=/g) || []).length === 1 && els.salesShareLinks.innerHTML.indexOf('sms:') !== -1") === true, 'the share card must offer one WhatsApp link and one SMS link for the whole log');
  const log = run("salesLogText(TEST_SALES, '2026-12-22')");
  ok(log === ['My sales (Mavuno)', '22 Dec 2026: Maize, 10 kg at 50 KES per kg = 500 KES', '23 Nov 2026: Tomatoes, 5 kg at 40 KES per kg = 200 KES', '22 Nov 2026: Maize, 7 kg at 30 KES per kg = 210 KES', '', 'Last 30 days: 2 sales, 15 kg, 700 KES', 'All time: 3 sales, 22 kg, 910 KES', 'My own record from Mavuno.'].join('\n'), 'the shared log must be plain text: heading, one line per sale newest first with date/crop/kg/price/total, then the 30-day and all-time totals and a plain footer (got ' + J(log) + ')');
  ok(!/undefined|null|NaN|@/.test(log) && log.split('\n').length === 8, 'the shared log must contain only the sales and totals (no missing values, no e-mail or personal data)');
  ok(run("(function(){ var h = decodeURIComponent(els.salesShareLinks.innerHTML.match(/wa\\.me\\/\\?text=([^\"&]+)/)[1].replace(/\\+/g, ' ')); return h.indexOf('My sales (Mavuno)') === 0 && h.indexOf('All time: 3 sales, 22 kg, 910 KES') !== -1; })()") === true, 'the WhatsApp link must carry the same log text, URL-encoded');
  ok(run("state.lang = 'sw'; var swLog = salesLogText(TEST_SALES, '2026-12-22'); state.lang = 'en'; swLog.indexOf('Mauzo yangu (Mavuno)') === 0 && swLog.indexOf('kilo 10 kwa KES 50 kwa kilo = KES 500') !== -1 && swLog.indexOf('Siku 30 zilizopita: mauzo 2, kilo 15, KES 700') !== -1 && swLog.indexOf('Muda wote: mauzo 3, kilo 22, KES 910') !== -1 && swLog.indexOf('Kumbukumbu yangu mwenyewe kutoka Mavuno.') !== -1") === true, 'the shared log in Kiswahili must use the Kiswahili heading, lines, totals and footer');
  ok(run("state.lang = 'en'; state.sales = []; renderSales(); els.salesList.innerHTML.indexOf('No saved sales yet.') !== -1 && els.salesList.innerHTML.indexOf('Add your first sale') !== -1 && els.salesShareNote.hidden === true && els.salesShareLinks.innerHTML.indexOf('Add a sale first') !== -1 && els.salesSummaryAll.innerHTML.indexOf('<td>0</td><td>0</td><td>0</td>') !== -1") === true, 'with no sales the empty state must show plain words, an "Add your first sale" button, zero totals and no share links');
  ok(run("state.sales = TEST_SALES; state.lang = 'en'; JSON.stringify(salesSummary(state.sales, '2026-12-22').all)") === J({ n: 3, kg: 22, kes: 910 }), 'saving a sale must only add to the list and totals (state stays consistent)');

  section('sandbox-sales-compare');
  ok(run("salesCompareHtml('maize', []) === undefined || true") === true, 'salesCompareHtml callable');
  ok(run("state.lang = 'en'; state.sales = []; salesCompareHtml('maize')") === '', 'with no saved sale for a crop, the price screen comparison must be nothing at all');
  ok(run("state.sales = [{ id: 't1', crop: 'tomato', kg: 5, price: 40, date: '2026-12-20', at: 1 }]; salesCompareHtml('maize')") === '', 'a sale of tomatoes must not create a comparison line on the maize price screen');
  const cmp = run("state.sales = TEST_SALES; salesCompareHtml('maize')");
  ok(cmp.indexOf('data-sales-compare="maize"') !== -1 && cmp.indexOf('sales-compare-line') !== -1 && cmp.indexOf('sales-compare-note') !== -1, 'a saved maize sale must add the comparison box to the maize price block');
  ok(cmp.indexOf('You sold at 50 KES per kg on 22 Dec 2026.') !== -1 && cmp.indexOf('The price shown here is about 55 KES per kg (Kibuye (Kisumu), WFP 15 Nov 2026).') !== -1, 'the comparison line must show the farmer\'s own last maize price (50 KES, 22 Dec 2026) next to the WFP price shown on the screen (about 55 KES per kg, Kibuye (Kisumu), WFP 15 Nov 2026) (got ' + cmp.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 260) + ')');
  ok(cmp.indexOf('This compares your own record only. WFP prices are not today&#39;s local price.') !== -1, 'the comparison must say plainly that it is the farmer\'s own record only and WFP prices are not today\'s local price');
  const cmpt = run("salesCompareHtml('tomato')");
  ok(cmpt.indexOf('You sold at 40 KES per kg on 23 Nov 2026.') !== -1 && cmpt.indexOf('data-sales-compare="tomato"') !== -1, 'the tomato price block must compare the tomato sale (40 KES, 23 Nov 2026) and never the maize sale');
  const cmpSw = run("state.lang = 'sw'; var x = salesCompareHtml('maize'); state.lang = 'en'; x");
  ok(cmpSw.indexOf('Uliuza kwa KES 50 kwa kilo tarehe 22 Des 2026.') !== -1 && cmpSw.indexOf('Bei inayoonyeshwa hapa ni karibu KES 55 kwa kilo') !== -1 && cmpSw.indexOf('Bei za WFP si bei ya leo sokoni.') !== -1, 'the comparison in Kiswahili must use the checked Kiswahili sentence');
  ok(run("state.sales = [{ id: 'z', crop: 'maize', kg: 2, price: 60, date: '2026-12-21', at: 1 }, { id: 'y', crop: 'maize', kg: 9, price: 48, date: '2026-12-10', at: 2 }]; salesCompareHtml('maize').indexOf('You sold at 60 KES per kg on 21 Dec 2026.') !== -1") === true, 'the comparison must use the newest saved sale for that crop');

  section('sandbox-sales-form');
  run("state.lang = 'en'; state.sales = []; state.saleCrop = 'maize'; window.localStorage.removeItem('mavuno.v1.sales'); renderSales(); els.saleKg.value = ''; els.salePrice.value = ''; els.saleDate.value = ''; els.saleKgError.hidden = true; els.salePriceError.hidden = true; els.saleDateError.hidden = true; els.saleFormError.hidden = true; handleSalesSubmit({ preventDefault: function () {} });");
  ok(run("els.saleKgError.textContent") === SALES_EN.errKg && sb.el('saleKgError').hidden === false, 'submitting an empty sale form must show the kg error message');
  ok(run("els.salePriceError.textContent") === SALES_EN.errPrice && sb.el('salePriceError').hidden === false, 'submitting an empty sale form must show the price error message');
  ok(run("document.activeElement === els.saleKg") === true, 'after a bad submit, focus must move to the first field with a problem');
  ok(run("state.sales.length") === 0 && run("window.localStorage.getItem('mavuno.v1.sales')") === null, 'a rejected form must not save anything');
  run("els.saleKg.value = '20'; els.salePrice.value = '0'; els.saleDate.value = ''; handleSalesSubmit({ preventDefault: function () {} });");
  ok(run("els.salePriceError.textContent") === SALES_EN.errPrice && sb.el('salePriceError').hidden === false && run("state.sales.length") === 0, 'a price of 0 must be rejected with the price error');
  run("els.saleKg.value = '20'; els.salePrice.value = '62'; els.saleDate.value = addDaysISO(todayISO(), 1); handleSalesSubmit({ preventDefault: function () {} });");
  ok(run("els.saleDateError.textContent") === run("t('prices.errDate')") && sb.el('saleDateError').hidden === false && run("state.sales.length") === 0, 'a future date must be rejected with the date error');
  run("els.saleKg.value = '100001'; els.salePrice.value = '62'; els.saleDate.value = ''; handleSalesSubmit({ preventDefault: function () {} });");
  ok(run("els.saleKgError.textContent") === SALES_EN.errKg && run("state.sales.length") === 0, 'kg above 100000 must be rejected');
  run("els.saleKg.value = '20'; els.salePrice.value = '62'; els.saleDate.value = addDaysISO(todayISO(), -2); var SALE_DAY = els.saleDate.value; handleSalesSubmit({ preventDefault: function () {} });");
  ok(run("state.sales.length") === 1 && run("state.sales[0].crop === 'maize' && state.sales[0].kg === 20 && state.sales[0].price === 62 && state.sales[0].date === SALE_DAY && typeof state.sales[0].id === 'string' && state.sales[0].at > 0") === true, 'a valid sale must be added with the chosen crop, kg, price and editable date, plus an id and timestamp');
  ok(run("els.saleStatus.textContent") === SALES_EN.saved && sb.el('salesStatus').textContent === SALES_EN.saved && sb.el('salesStatus').hidden === false, 'saving must show "Sale saved" under the form');
  ok(run("els.saleKg.value === '' && els.salePrice.value === '' && els.saleDate.value === todayISO()") === true, '"Sale saved" must clear kg and price and put the date back to today');
  ok(run("JSON.parse(window.localStorage.getItem('mavuno.v1.sales')).length") === 1 && run("JSON.parse(window.localStorage.getItem('mavuno.v1.sales'))[0].kg") === 20, 'the sale must be saved on this phone under mavuno.v1.sales');
  ok(run("els.salesSummaryAll.innerHTML.indexOf('<td>1</td><td>20</td><td>1,240</td>') !== -1 && els.salesSummary30.innerHTML.indexOf('<td>1</td><td>20</td><td>1,240</td>') !== -1") === true, 'after saving, the summary must show 1 sale, 20 kg, 1,240 KES');
  ok(run("els.salesList.innerHTML.indexOf('data-sale-id=') !== -1 && els.salesList.innerHTML.indexOf('<dd class=\"sale-val\">1,240</dd>') !== -1") === true, 'after saving, the row must show the total 1,240');
  run("els.saleKg.value = '10'; els.salePrice.value = '70'; state.saleCrop = 'tomato'; els.saleDate.value = todayISO(); var realSaveJSON = saveJSON; saveJSON = function () { return false; }; handleSalesSubmit({ preventDefault: function () {} });");
  ok(run("els.saleFormError.textContent") === run("t('common.storageError')") && sb.el('saleFormError').hidden === false && run("state.sales.length") === 1, 'if the phone storage refuses the save, an error must be shown and the list must not change');
  run("saveJSON = realSaveJSON; els.saleKg.value = ''; els.salePrice.value = ''; state.saleCrop = 'maize';");
  ['en', 'sw', 'ki', 'luo', 'kam', 'bxk', 'so'].forEach(function (lang) {
    const saved = run("state.lang = '" + lang + "'; announceSale('sales.saved'); els.saleStatus.textContent");
    const deleted = run("announceSale('sales.deleted'); els.saleStatus.textContent");
    ok(saved === tOf(lang, 'sales.saved') && saved.length > 0, lang + ': saving must politely announce ' + JSON.stringify(tOf(lang, 'sales.saved')) + ' (got ' + J(saved) + ')');
    ok(deleted === tOf(lang, 'sales.deleted') && deleted.length > 0, lang + ': deleting must politely announce ' + JSON.stringify(tOf(lang, 'sales.deleted')) + ' (got ' + J(deleted) + ')');
  });
  run("state.lang = 'en'; announceSale('sales.saved'); announceSale('sales.saved');");

  section('sandbox-sales-delete');
  run("state.lang = 'en'; state.sales = [{ id: 'd1', crop: 'maize', kg: 10, price: 50, date: todayISO(), at: 2 }, { id: 'd2', crop: 'tomato', kg: 5, price: 40, date: todayISO(), at: 1 }]; saveJSON(STORE_KEYS.sales, state.sales); renderSales();");
  run("var OPENER = { n: 0, focus: function () { this.n++; document.activeElement = this; } }; openSaleDelete('d1', OPENER);");
  ok(sb.el('saleDelete').hidden === false && run("state.saleDeleteId") === 'd1', 'Delete must open the confirm sheet for that sale');
  ok(run("document.activeElement === els.saleDeleteCancel") === true, 'the confirm sheet must put focus on "Keep sale" first, not on the red Delete button');
  ok(run("els.saleDeleteBody.textContent") === 'Maize: 10 kg at 50 KES per kg on ' + run("fmtDate(todayISO())") + '. Total 500 KES. This cannot be undone.', 'the confirm sheet must name the crop, kg, price, date and total of the sale it will delete (got ' + J(run("els.saleDeleteBody.textContent")) + ')');
  ok(run("activeModalSheet() === els.saleDelete") === true, 'the delete sheet must be the active modal sheet while open');
  ok(run("sellStoreState.open = true; els.sellStore.hidden = false; var top = activeModalSheet() === els.saleDelete; sellStoreState.open = false; els.sellStore.hidden = true; top") === true, 'the delete sheet must sit on top of the "Sell now or store?" sheet');
  run("closeSaleDelete(true);");
  ok(sb.el('saleDelete').hidden === true && run("state.saleDeleteId === null") === true && run("OPENER.n") === 1 && run("document.activeElement === OPENER") === true, 'closing with Escape ("Keep sale") must return focus to the button that opened the sheet');
  ok(run("state.sales.length") === 2 && run("JSON.parse(window.localStorage.getItem('mavuno.v1.sales')).length") === 2, 'closing the sheet must not delete anything');
  run("openSaleDelete('d1', OPENER); var realSaveJSON2 = saveJSON; saveJSON = function () { return false; }; confirmSaleDelete();");
  ok(run("state.sales.length") === 2 && sb.el('saleDelete').hidden === false && sb.el('saleDeleteError').hidden === false && run("els.saleDeleteError.textContent") === run("t('common.storageError')"), 'if storage refuses, the sale must stay and an error must show inside the sheet');
  run("saveJSON = realSaveJSON2; closeSaleDelete(false);");
  run("openSaleDelete('d1', OPENER); confirmSaleDelete();");
  ok(run("state.sales.length") === 1 && run("state.sales[0].id") === 'd2', 'confirming must delete only that sale');
  ok(run("JSON.parse(window.localStorage.getItem('mavuno.v1.sales')).length") === 1 && run("JSON.parse(window.localStorage.getItem('mavuno.v1.sales'))[0].id") === 'd2', 'the deletion must be saved on this phone');
  ok(sb.el('saleDelete').hidden === true && run("state.saleDeleteId === null") === true, 'confirming must close the sheet');
  ok(run("els.saleStatus.textContent") === SALES_EN.deleted && sb.el('salesStatus').hidden === false, 'deleting must show "Sale deleted" under the form');
  ok(run("document.activeElement === els.salesListTitle") === true, 'after deleting, focus must move to the Saved sales heading');
  ok(run("els.salesSummaryAll.innerHTML.indexOf('<td>1</td><td>5</td><td>200</td>') !== -1 && els.salesSummary30.innerHTML.indexOf('<td>1</td><td>5</td><td>200</td>') !== -1") === true, 'after deleting, the totals must drop to 1 sale, 5 kg, 200 KES');
  ok(run("(els.salesList.innerHTML.match(/data-sale-id=/g) || []).length") === 1 && run("els.salesList.innerHTML.indexOf('data-sale-id=\"d2\"') !== -1") === true, 'after deleting, only the other sale must remain');
  run("openSaleDelete('d2', OPENER); confirmSaleDelete();");
  ok(run("state.sales.length") === 0 && run("window.localStorage.getItem('mavuno.v1.sales')") === '[]', 'deleting the last sale must leave an empty saved list');
  ok(run("els.salesList.innerHTML.indexOf('No saved sales yet.') !== -1 && els.salesList.innerHTML.indexOf('Add your first sale') !== -1 && els.salesShareLinks.innerHTML.indexOf('Add a sale first') !== -1 && els.salesSummaryAll.innerHTML.indexOf('<td>0</td><td>0</td><td>0</td>') !== -1") === true, 'deleting the last sale must bring back the empty state and zero totals');
  ok(run("els.saleStatus.textContent") === SALES_EN.deleted, 'deleting the last sale must still announce "Sale deleted"');
  ok(run("salesCompareHtml('tomato')") === '', 'after deleting every sale, the price screens must show no comparison again');
  run("window.localStorage.removeItem('mavuno.v1.sales'); state.sales = []; renderSales();");
}

function sandboxPriceShareChecks(sb) {
  const run = sb.run;
  const J = JSON.stringify;
  section('sandbox-price-share');
  const NONE_EN = SHARE_EN.shareNone;
  run("state.region = 'ke'; state.lang = 'en'; state.priceShareOpen = false; state.priceShareReturn = null; els.priceShare.hidden = true;");
  LANGS.forEach(function (lang) {
    const got = JSON.parse(run("state.lang = '" + lang + "'; JSON.stringify(pricesShareLines())"));
    ok(got.length === 2 && got[0] === SHARE_LINES_BY_LANG[lang][0] && got[1] === SHARE_LINES_BY_LANG[lang][1], lang + ': Share prices must give the newest stored WFP line for maize and tomatoes (got ' + J(got).slice(0, 180) + ')');
    const want = tOf(lang, 'prices.shareHeading') + '\n' + SHARE_LINES_BY_LANG[lang].join('\n') + '\n\n' + tOf(lang, 'prices.shareFoot');
    ok(run('pricesShareText()') === want, lang + ': the full share text must be the heading, one line per crop, then the plain WFP disclaimer');
  });
  run("state.lang = 'en'; state.region = 'ke';");
  const enText = run('pricesShareText()');
  const EN_FULL = 'Mavuno price summary\n' + SHARE_LINES_BY_LANG.en.join('\n') + '\n\n' + "Prices come from stored WFP data and may not be today's local market price. Sent from Mavuno.";
  ok(enText === EN_FULL, 'English: the plain-text summary must read exactly as built from the snapshot (got ' + J(enText.slice(0, 200)) + ')');
  ok(enText.indexOf('KSh 4,940') !== -1 && enText.indexOf('KSh 8,448') !== -1 && enText.indexOf('Kibuye (Kisumu)') !== -1 && enText.indexOf('15 Nov 2026') !== -1, 'English: the summary must show both stored crop prices, the market and the as-of date');
  ok(enText.indexOf('Prices come from stored WFP data and may not be today\'s local market price.') !== -1, 'the summary must include one plain line saying prices come from stored WFP data and may not be today\'s local market price');
  const onlyTomato = run("pricesShareText(snapshotSeries().filter(function (s) { return s.crop === 'tomato'; }))");
  ok(onlyTomato.indexOf('Tomatoes: KSh 8,448') !== -1 && onlyTomato.indexOf('Maize') === -1 && onlyTomato.indexOf('4,940') === -1, 'a crop with no stored price must be left out of the numbers (only tomatoes given: no maize line and no maize value)');
  ok(onlyTomato.indexOf('Prices come from stored WFP data') !== -1 && onlyTomato.indexOf('Tomatoes') < onlyTomato.indexOf('Prices come from stored WFP data'), 'the disclaimer must still follow the remaining crop line');
  ok(run('pricesShareText([])') === NONE_EN, 'an empty stored-price list must give the honest empty message');
  ok(run("pricesShareText([{ crop: 'maize', markets: [] }])") === NONE_EN, 'a series with no market data must be skipped instead of shown as zero');
  ok(run("state.region = 'ug'; pricesShareLines().length") === 0 && run('pricesShareText()') === NONE_EN, 'a country with no stored WFP prices (ug) must give the honest empty message');
  ok(run('pricesShareText()').indexOf('0') === -1, 'the empty message must not show zeros');
  ok(!/NaN|undefined|null|Infinity/.test(enText + onlyTomato + NONE_EN), 'the shared summary must never contain NaN, undefined, null or Infinity');
  const nums = enText.match(/\d[\d,]*(?:\.\d+)?/g) || [];
  const allowed = ['4,940', '90', '15', '2026', '8,448', '64'];
  ok(nums.length > 0 && nums.every(function (n) { return allowed.indexOf(n) !== -1; }), 'every number in the summary must come from the stored snapshot (got ' + nums.join(' / ') + ')');
  const mw = run("state.region = 'mw'; pricesShareText()");
  ok(mw.indexOf('Maize: MK 1,144.83 for 1 kg at Chimbiya. WFP price from 15 Nov 2026.') !== -1 && mw.indexOf('Tomatoes: MK 750 for 1 kg at Chimbiya. WFP price from 15 Nov 2026.') !== -1, 'Malawi must show its own stored prices (MK 1,144.83 and MK 750 at Chimbiya)');
  const et = run("state.region = 'et'; pricesShareText()");
  ok(et.indexOf('Maize: Br 8,500 for 100 kg bag at Abaala. WFP price from 15 Nov 2026.') !== -1 && et.indexOf('Tomatoes: Br 130 for 1 kg at Abaala. WFP price from 15 Nov 2026.') !== -1, 'Ethiopia must show its own stored prices (Br 8,500 per 100 kg bag and Br 130 per kg at Abaala)');
  ok(mw.indexOf('4,940') === -1 && et.indexOf('8,448') === -1, 'another country\'s summary must not leak Kenya prices');

  run("state.region = 'ke'; state.lang = 'en'; renderPriceShare();");
  const sumHtml = sb.el('priceShareSummary').innerHTML;
  const linksHtml = sb.el('priceShareLinks').innerHTML;
  ok(sumHtml.indexOf('<p class="price-share-text">') !== -1 && sumHtml.indexOf('Maize: KSh 4,940') !== -1 && sumHtml.indexOf('Kibuye') !== -1, 'renderPriceShare must put the plain-text summary in .price-share-text');
  ok((linksHtml.match(/<a /g) || []).length === 2 && /https:\/\/wa\.me\/\?text=/.test(linksHtml) && /href="sms:\?body=/.test(linksHtml), 'renderPriceShare must reuse the existing one-tap WhatsApp and SMS share links (exactly two links, no new service)');
  ok(linksHtml.indexOf('aria-label="' + SHARE_EN.shareWaAria + '"') !== -1 && linksHtml.indexOf('aria-label="' + SHARE_EN.shareSmsAria + '"') !== -1, 'the share links must use the new WhatsApp and SMS aria names');
  const waHref = decodeHtml((linksHtml.match(/href="(https:\/\/wa\.me\/\?text=[^"]+)"/) || [])[1] || '');
  const smsHref = decodeHtml((linksHtml.match(/href="(sms:[^"]+)"/) || [])[1] || '');
  const dec = function (h) { try { return decodeURIComponent(h); } catch (e) { return ''; } };
  const waText = waHref.indexOf('https://wa.me/?text=') === 0 ? dec(waHref.slice('https://wa.me/?text='.length)) : '';
  const smsText = smsHref.indexOf('sms:') === 0 ? dec(smsHref.replace(/^sms:[^?]*\?/, '').replace(/^body=/, '')) : '';
  ok(waText === enText && smsText === enText, 'the WhatsApp and SMS links must carry the exact same summary text');
  ok(waText.indexOf('Maize: KSh 4,940') !== -1 && waText.indexOf('15 Nov 2026') !== -1 && waText.indexOf('stored WFP data') !== -1, 'the shared message must keep the crop lines, the date and the stored-WFP disclaimer');

  run("state.region = 'ug'; renderPriceShare();");
  ok(sb.el('priceShareSummary').innerHTML === '<p class="price-share-none">' + NONE_EN + '</p>' && sb.el('priceShareLinks').innerHTML === '', 'the empty state must show only the honest empty message and no share links');
  run("state.region = 'ke'; state.lang = 'so'; renderPriceShare();");
  ok(sb.el('priceShareSummary').innerHTML.indexOf('Qiimaha Mavuno') !== -1 && sb.el('priceShareSummary').innerHTML.indexOf('Mavuno price summary') === -1, 'a draft language must render its own heading, not English');
  ok(sb.el('priceShareLinks').innerHTML.indexOf('aria-label="' + tOf('so', 'prices.shareWaAria') + '"') !== -1, 'a draft language must use its own drafted link names');
  run("state.lang = 'en'; renderPriceShare();");

  run("els.priceShareStatus.textContent = ''; els.sharePricesBtn._focusCount = 0; openPriceShare(els.sharePricesBtn);");
  ok(sb.el('priceShare').hidden === false && run('state.priceShareOpen') === true && run('document.activeElement === els.priceShareClose') === true, 'opening must show the sheet and move focus to Close');
  ok(run('els.priceShareStatus.textContent') === SHARE_EN.shareOpened, 'opening must politely announce "' + SHARE_EN.shareOpened + '"');
  ok(run('activeModalSheet() === els.priceShare') === true, 'the open share sheet must be found by activeModalSheet');
  ok(run("announcePriceShare('prices.shareNone'); els.priceShareStatus.textContent") === NONE_EN, 'announcePriceShare must be able to write another message into the polite region');
  ok(run("sellStoreState.open = true; els.sellStore.hidden = false; var top1 = activeModalSheet() === els.priceShare; sellStoreState.open = false; els.sellStore.hidden = true; top1") === true, 'the share sheet must sit above the Sell now or store panel');
  ok(run("state.saleDeleteId = 'x1'; els.saleDelete.hidden = false; var top2 = activeModalSheet() === els.saleDelete; state.saleDeleteId = null; els.saleDelete.hidden = true; top2") === true, 'the delete-sale sheet must sit above the share sheet');
  run('closePriceShare(true);');
  ok(sb.el('priceShare').hidden === true && run('state.priceShareOpen') === false && run('document.activeElement === els.sharePricesBtn') === true && run('state.priceShareReturn === null') === true, 'closing with Escape must hide the sheet and return focus to the Share prices button');
  run("closePriceShare(false); openPriceShare(els.sharePricesBtn); els.priceShareStatus.textContent = ''; closePriceShare(false);");
  ok(sb.el('priceShare').hidden === true && run('state.priceShareOpen') === false && run('document.activeElement === els.priceShareClose') === true, 'closePriceShare(false) (tab, language or country change) must hide the sheet without moving focus');

  const clicked = JSON.parse(run("closePriceShare(false); var T = { closest: function (sel) { return sel === '[data-share-prices]' ? els.sharePricesBtn : null; } }; var E = { target: T, preventDefault: function () { this.p = true; }, p: false }; var R = handlePriceShareClick(E); JSON.stringify({ r: R, p: E.p, open: state.priceShareOpen, active: document.activeElement === els.priceShareClose })"));
  ok(clicked.r === true && clicked.p === true && clicked.open === true && clicked.active === true, 'a click on Share prices must open the sheet, focus Close and prevent the default action');
  const closedByBtn = JSON.parse(run("var T2 = { closest: function (sel) { return sel === '#priceShareClose' ? els.priceShareClose : null; } }; var E2 = { target: T2, preventDefault: function () { this.p = true; }, p: false }; var R2 = handlePriceShareClick(E2); JSON.stringify({ r: R2, p: E2.p, open: state.priceShareOpen, hidden: els.priceShare.hidden, back: document.activeElement === els.sharePricesBtn })"));
  ok(closedByBtn.r === true && closedByBtn.p === true && closedByBtn.open === false && closedByBtn.hidden === true && closedByBtn.back === true, 'a click on Close must close the sheet and return focus to the opener');
  const fbShare = run("state.lang = 'so'; var keepP = STRINGS.so.prices; STRINGS.so.prices = {}; var outS = t('prices.shareOpened'); STRINGS.so.prices = keepP; state.lang = 'en'; outS");
  ok(fbShare === SHARE_EN.shareOpened, 'a missing draft share string must fall back to English, never to a raw key (got ' + J(fbShare) + ')');
  run("state.lang = 'en'; state.region = 'ke'; state.priceShareOpen = false; els.priceShare.hidden = true; state.priceShareReturn = null; els.priceShareStatus.textContent = '';");
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.md': 'text/plain; charset=utf-8' };
function makeServer(port) {
  let server = null;
  const root = process.cwd();
  function handler(req, res) {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/') p = '/index.html';
    const file = path.join(root, p);
    if (!file.startsWith(root)) { res.writeHead(403); res.end(); return; }
    fs.readFile(file, function (err, buf) {
      if (err) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(buf);
    });
  }
  return {
    start() { return new Promise(function (resolve, reject) { server = http.createServer(handler); server.on('error', function (e) { server = null; reject(e); }); server.listen(port, '127.0.0.1', resolve); }); },
    stop() { return new Promise(function (resolve) { if (!server) return resolve(); const s = server; server = null; s.close(function () { resolve(); }); if (s.closeAllConnections) s.closeAllConnections(); }); }
  };
}

/* ---------------- in-page audit (runs inside the browser) ---------------- */
function inPageAudit(label) {
  function vis(el) {
    if (!el || el.closest('[hidden]')) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  }
  function parseColor(s) {
    const m = String(s || '').match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[,\s\/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function over(fg, bg) {
    const a = fg.a;
    return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 };
  }
  function hex(c) { function h(v) { const s = Math.max(0, Math.min(255, Math.round(v))).toString(16); return s.length < 2 ? '0' + s : s; } return '#' + h(c.r) + h(c.g) + h(c.b); }
  function lum(c) { function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); } return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); }
  function ratio(a, b) { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
  /* Layers from nearest (top) to farthest (bottom). Each layer is a list of possible colours.
     Gradients are kept as layers so every stop is composited over what is really beneath it
     (a white stop inside a gradient tinted with rgba() is not pure white). */
  function bgs(el) {
    const layers = [];
    let node = el;
    while (node && node.nodeType === 1 && layers.length < 40) {
      const cs = getComputedStyle(node);
      const g = cs.backgroundImage && cs.backgroundImage !== 'none' && /gradient/.test(cs.backgroundImage);
      if (g) {
        const cols = (cs.backgroundImage.match(/rgba?\([^)]+\)/g) || []).map(parseColor).filter(Boolean);
        if (cols.length) layers.push(cols);
      }
      const c = parseColor(cs.backgroundColor);
      if (c && c.a > 0) layers.push([c]);
      node = node.parentElement;
    }
    let acc = [{ r: 255, g: 255, b: 255, a: 1 }];
    for (let i = layers.length - 1; i >= 0; i--) {
      const next = [];
      acc.forEach(function (under) {
        layers[i].forEach(function (L) {
          const c = L.a >= 1 ? { r: L.r, g: L.g, b: L.b, a: 1 } : over(L, under);
          if (!next.some(function (x) { return Math.abs(x.r - c.r) + Math.abs(x.g - c.g) + Math.abs(x.b - c.b) < 1; })) next.push(c);
        });
      });
      acc = next.slice(0, 6);
    }
    return acc;
  }
  const pairs = new Map();

  const root = document.body;
  const headings = [];
  root.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(function (h) {
    if (!vis(h)) return;
    headings.push({ level: Number(h.tagName[1]), text: (h.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40) });
  });

  const imgIssues = [];
  root.querySelectorAll('img').forEach(function (im) {
    if (!im.hasAttribute('alt')) imgIssues.push('img without alt: ' + (im.getAttribute('src') || '').slice(0, 40));
  });
  root.querySelectorAll('svg').forEach(function (s) {
    if (!vis(s) && !s.closest('button,a')) return;
    const hid = !!s.closest('[aria-hidden="true"]');
    const named = (s.getAttribute('aria-label') || s.getAttribute('role') === 'img') || s.querySelector('title');
    if (!hid && !named) imgIssues.push('svg without aria-hidden or name: ' + String(s.parentElement && s.parentElement.className).slice(0, 30));
  });

  const labelIssues = [];
  root.querySelectorAll('input,select,textarea').forEach(function (el) {
    if (el.type === 'hidden' || !vis(el)) return;
    const id = el.id;
    const hasFor = id && root.querySelector('label[for="' + id + '"]');
    const wrapped = el.closest('label');
    const aria = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby');
    if (!hasFor && !wrapped && !aria) labelIssues.push('unlabelled ' + el.tagName.toLowerCase() + '#' + id);
  });

  const nameIssues = [];
  root.querySelectorAll('button,a[href]').forEach(function (b) {
    if (!vis(b)) return;
    const name = (b.getAttribute('aria-label') || b.getAttribute('aria-labelledby') || b.innerText || b.textContent || '').replace(/\s+/g, ' ').trim();
    if (!name) nameIssues.push('nameless ' + b.tagName.toLowerCase() + '#' + b.id + '.' + String(b.className).slice(0, 24));
  });

  /* text contrast: every visible text node against its worst real background colour */
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  let node;
  while ((node = walker.nextNode())) {
    const t = (node.nodeValue || '').replace(/\s+/g, ' ').trim();
    if (!t) continue;
    const el = node.parentElement;
    if (!el || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(el.tagName)) continue;
    if (!vis(el)) continue;
    if (el.closest('.sr-only,.skip-link:not(:focus)')) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    if (!range.getClientRects().length) continue;
    const cs = getComputedStyle(el);
    const fg0 = parseColor(cs.color);
    if (!fg0) continue;
    let op = 1; let n2 = el;
    while (n2 && n2.nodeType === 1) { op *= parseFloat(getComputedStyle(n2).opacity || '1'); n2 = n2.parentElement; }
    const bl = bgs(el);
    const fg = op < 1 ? { r: fg0.r, g: fg0.g, b: fg0.b, a: fg0.a * op } : fg0;
    const eff = fg.a < 1 ? bl.map(function (b) { return over(fg, b); }) : [fg];
    let worst = null;
    eff.forEach(function (f) { bl.forEach(function (b) { const r = ratio(f, b); if (!worst || r < worst.r) worst = { r: r, fg: hex(f), bg: hex(b) }; }); });
    const size = parseFloat(cs.fontSize); const weight = parseInt(cs.fontWeight, 10) || 400;
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const need = large ? 3 : 4.5;
    const key = worst.fg + '|' + worst.bg + '|' + (large ? 'L' : 'N');
    const rec = pairs.get(key) || { fg: worst.fg, bg: worst.bg, ratio: Math.round(worst.r * 100) / 100, need: need, large: large, samples: [], count: 0, pass: true };
    rec.count += 1;
    if (rec.samples.length < 2 && rec.samples.indexOf(t.slice(0, 28)) === -1) rec.samples.push(t.slice(0, 28));
    if (worst.r < rec.ratio) rec.ratio = Math.round(worst.r * 100) / 100;
    rec.pass = rec.ratio >= need - 0.005;
    pairs.set(key, rec);
  }

  const headingsIssue = [];
  let top = 0;
  headings.forEach(function (h) {
    if (h.level > top + 1) headingsIssue.push('skip h' + top + ' -> h' + h.level + ' "' + h.text + '"');
    if (h.level > top) top = h.level;
  });
  if (headings.length && headings[0].level !== 1) headingsIssue.push('first heading is h' + headings[0].level);

  const outPairs = [];
  pairs.forEach(function (v) { outPairs.push(v); });
  outPairs.sort(function (a, b) { return a.pass - b.pass || a.ratio - b.ratio; });
  return {
    label: label, vw: window.innerWidth, docW: document.documentElement.scrollWidth,
    headingsIssue: headingsIssue, imgIssues: imgIssues, labelIssues: labelIssues, nameIssues: nameIssues, pairs: outPairs
  };
}

/* Info about the currently focused element: ring colour vs its own and its parent background,
   document-relative position (fixed bars pinned top/bottom), and what the ring looks like. */
function focusedInfo() {
  function parseColor(s) { const m = String(s || '').match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[,\s\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
  function over(fg, bg) { const a = fg.a; return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 }; }
  function hex(c) { function h(v) { const s = Math.max(0, Math.min(255, Math.round(v))).toString(16); return s.length < 2 ? '0' + s : s; } return '#' + h(c.r) + h(c.g) + h(c.b); }
  function lum(c) { function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); } return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); }
  function ratio(a, b) { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
  function bg(el) { const st = []; let n = el; while (n && n.nodeType === 1) { const cs = getComputedStyle(n); const g = cs.backgroundImage && cs.backgroundImage !== 'none' && /gradient/.test(cs.backgroundImage); if (g) { const c0 = parseColor((cs.backgroundImage.match(/rgba?\([^)]+\)/) || [''])[0]); if (c0 && c0.a > 0) st.push(c0); } const c = parseColor(cs.backgroundColor); if (c && c.a > 0) st.push(c); n = n.parentElement; } let b = { r: 255, g: 255, b: 255, a: 1 }; for (let i = st.length - 1; i >= 0; i--) b = over(st[i], b); return b; }
  const el = document.activeElement;
  if (!el || el === document.body) return { none: true };
  const cs = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  const ow = parseFloat(cs.outlineWidth) || 0;
  const oc = parseColor(cs.outlineColor);
  const own = bg(el); const par = el.parentElement ? bg(el.parentElement) : own;
  const rOwn = oc ? ratio(oc.a < 1 ? over(oc, own) : oc, own) : 0;
  const rPar = oc ? ratio(oc.a < 1 ? over(oc, par) : oc, par) : 0;
  const off = parseFloat(cs.outlineOffset) || 0;
  /* Page-relative position: add every scrolling ancestor (the welcome card and sheets scroll
     inside their own box, not the window), so the order check is not fooled by auto-scroll. */
  let sx = window.scrollX, sy = window.scrollY;
  for (let p = el.parentElement; p && p.nodeType === 1; p = p.parentElement) {
    const ps = getComputedStyle(p);
    if (/(auto|scroll|overlay)/.test(ps.overflowY + '')) sy += p.scrollTop || 0;
    if (/(auto|scroll|overlay)/.test(ps.overflowX + '')) sx += p.scrollLeft || 0;
  }
  let top, left;
  if (el.closest('.tabbar')) { top = 1000000; left = Math.round(r.left + sx); }
  else if (el.closest('.topbar') && !el.classList.contains('skip-link')) { top = -1; left = Math.round(r.left + sx); }
  else { top = Math.round(r.top + sy); left = Math.round(r.left + sx); }
  return {
    tag: el.tagName.toLowerCase(), id: el.id || '', cls: String(el.className || '').slice(0, 40),
    text: (el.getAttribute('aria-label') || el.innerText || el.value || '').replace(/\s+/g, ' ').trim().slice(0, 30),
    top: top, left: left, inHidden: !!el.closest('[hidden]'),
    style: cs.outlineStyle, width: ow, off: off, color: cs.outlineColor ? hex(oc) : '', rOwn: Math.round(rOwn * 100) / 100, rPar: Math.round(rPar * 100) / 100
  };
}

const VIEWS = ['home', 'guide', 'prices', 'sales', 'surplus', 'harvest', 'save', 'about'];

async function poll(page, fn, arg, timeout) {
  const end = Date.now() + (timeout || 5000);
  while (Date.now() < end) {
    try { if (await page.evaluate(fn, arg)) return true; } catch (e) { /* retry */ }
    await page.waitForTimeout(40);
  }
  return false;
}

async function gotoView(page, view) {
  if (view === 'guide') {
    await page.evaluate(function () { const b = document.querySelector('#view-home [data-open-guide-crop]'); if (b) b.click(); });
  } else if (view === 'save') {
    await page.evaluate(function () { const b = document.querySelector('#view-about [data-open-save], [data-open-save]'); if (b) b.click(); });
  } else {
    await page.click('#tabbar .tab[data-tab="' + view + '"]');
  }
  await page.waitForSelector('#view-' + view + ':not([hidden])', { timeout: 5000 });
  await page.waitForTimeout(80);
}

async function tabWalk(page, max) {
  /* Focusing body resets Chromium's sequential focus starting point to the top of the page, so
     the walk begins at the first control even if the previous step ended on a lower field. */
  await page.evaluate(function () {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    document.body.setAttribute('tabindex', '-1');
    document.body.focus();
    document.body.removeAttribute('tabindex');
    window.scrollTo(0, 0);
  });
  const seq = [];
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(focusedInfo);
    if (info.none) break;
    seq.push(info);
    if (seq.length > 2 && info.tag === seq[0].tag && info.id === seq[0].id && info.cls === seq[0].cls && info.top === seq[0].top && info.left === seq[0].left) { seq.pop(); break; }
  }
  return seq;
}

function walkIssues(seq) {
  const bad = [];
  const order = [];
  seq.forEach(function (f, i) {
    if (f.inHidden) bad.push('focus in hidden element at #' + i + ': ' + f.tag + '#' + f.id);
    const ringOk = f.style !== 'none' && f.width >= 2 && (f.off > 0 ? f.rPar >= 3 : (f.rOwn >= 3 && f.rPar >= 3));
    if (!ringOk) {
      bad.push('weak focus ring #' + i + ': ' + f.tag + '#' + f.id + '.' + f.cls.split(' ')[0] + ' "' + f.text + '" style=' + f.style + ' w=' + f.width + ' off=' + f.off + ' color=' + f.color + ' rOwn=' + f.rOwn + ' rPar=' + f.rPar);
    }
  });
  for (let i = 1; i < seq.length; i++) {
    const a = seq[i - 1], b = seq[i];
    const below = b.top > a.top + 12;
    const sameRow = Math.abs(b.top - a.top) <= 12 && b.left >= a.left - 2;
    if (!below && !sameRow) order.push('order #' + (i - 1) + ' ' + a.tag + '#' + a.id + ' (' + a.left + ',' + a.top + ') -> #' + i + ' ' + b.tag + '#' + b.id + ' (' + b.left + ',' + b.top + ') "' + b.text + '"');
  }
  return { bad: bad, order: order };
}

async function tabUntil(page, matchFnStr, max) {
  for (let i = 0; i < (max || 60); i++) {
    await page.keyboard.press('Tab');
    const hit = await page.evaluate(function (src) {
      const el = document.activeElement;
      if (!el || el === document.body) return false;
      /* eslint-disable no-new-func */
      return !!(new Function('el', 'return (' + src + ')')(el));
    }, matchFnStr);
    if (hit) return i + 1;
  }
  return 0;
}

async function runBrowser() {
  let chromium;
  try { chromium = require(path.join(process.cwd(), '.test-tools', 'node_modules', 'playwright')).chromium; }
  catch (e) { out.skipped.push('browser part skipped: .test-tools/node_modules/playwright not found'); return; }
  const PORT = Number(argv.port || 3019);
  const BASE = 'http://127.0.0.1:' + PORT + '/';
  const server = makeServer(PORT);
  await server.start();
  const browser = await chromium.launch();
  const shotDir = argv.shots ? String(argv.shots) : '';
  if (shotDir) fs.mkdirSync(shotDir, { recursive: true });
  /* --lang=en (or sw,ki,...) runs the browser phase for just those languages so each run fits a
     short budget. The extra passes (Enter/Space key checks, live regions, 768/1280 px) belong to
     the English run. Evidence files are merged per language, keyed by language code. */
  const RUN_LANGS = argv.lang && argv.lang !== 'all' ? String(argv.lang).split(',').map(function (s) { return s.trim(); }).filter(function (c) { return LANGS.indexOf(c) !== -1; }) : LANGS.slice();
  if (!RUN_LANGS.length) { out.skipped.push('browser part skipped: unknown --lang ' + argv.lang); await server.stop(); await browser.close(); return; }
  const WITH_EN = RUN_LANGS.indexOf('en') !== -1;
  const res = {
    pairs: [], screens: { mobile: 0, desktop: 0 }, walks: [], focusBad: [], orderBad: [], headings: [], imgs: [], labels: [], names: [], overflow: [],
    errors: [], dialogs: [], live: {}, enterSpace: {}, desktop: {}, shots: [], notes: [], sales: {}, priceShare: {}
  };
  async function shot(page, name) {
    if (!shotDir) return;
    await page.screenshot({ path: path.join(shotDir, name) });
    res.shots.push(name);
  }
  function absorb(label, a) {
    a.pairs.forEach(function (p) {
      const key = p.fg + '|' + p.bg + '|' + (p.large ? 'L' : 'N');
      const ex = res.pairs.find(function (x) { return x.key === key; });
      if (!ex) res.pairs.push(Object.assign({ key: key, where: [label] }, p));
      else {
        if (ex.where.indexOf(label) === -1) ex.where.push(label);
        if (p.ratio < ex.ratio) ex.ratio = p.ratio;
        ex.pass = ex.pass && p.pass;
        ex.count += p.count;
        if (ex.samples.length < 3) p.samples.forEach(function (s) { if (ex.samples.length < 3 && ex.samples.indexOf(s) === -1) ex.samples.push(s); });
      }
    });
    if (a.headingsIssue.length) res.headings.push({ label: label, issues: a.headingsIssue });
    if (a.imgIssues.length) res.imgs.push({ label: label, issues: a.imgIssues });
    if (a.labelIssues.length) res.labels.push({ label: label, issues: a.labelIssues });
    if (a.nameIssues.length) res.names.push({ label: label, issues: a.nameIssues });
    if (a.docW > a.vw + 1) res.overflow.push(label + ': page is ' + a.docW + ' px wide in a ' + a.vw + ' px window');
  }
  async function auditPage(page, label, kind) {
    const a = await page.evaluate(inPageAudit, label);
    absorb(label, a);
    res.screens[kind || 'mobile']++;
    return a;
  }
  function absorbWalk(label, seq) {
    const w = walkIssues(seq);
    if (w.bad.length) res.focusBad.push({ label: label, issues: w.bad });
    if (w.order.length) res.orderBad.push({ label: label, issues: w.order });
    res.walks.push({ label: label, count: seq.length, stops: seq.map(function (f) { return f.tag + (f.id ? '#' + f.id : '.' + f.cls.split(' ')[0]); }) });
  }
  async function modalTrapAudit(page, sheetSel) {
    const trapped = [];
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(function (sel) { const s = document.querySelector(sel); return { in: !!s && s.contains(document.activeElement), active: document.activeElement ? (document.activeElement.id || document.activeElement.tagName + '.' + String(document.activeElement.className).slice(0, 20)) : '' }; }, sheetSel);
      if (!inside.in) { trapped.push('Tab left dialog at stop ' + i + ': ' + inside.active); break; }
    }
    return trapped;
  }
  async function welcomeFlow(page, lang) {
    await page.waitForSelector('#welcome:not([hidden])', { timeout: 8000 });
    await page.click('#welcomeLangs .lang-choice[data-lang="' + lang + '"]');
    await poll(page, function (x) { return document.documentElement.lang === x; }, lang, 8000);
    await page.waitForTimeout(150);
  }
  async function setXLarge(page) {
    for (let i = 0; i < 4; i++) {
      if (await page.evaluate(function () { return document.documentElement.getAttribute('data-text-size'); }) === 'xlarge') break;
      await page.click('#textSizeToggle');
      await page.waitForTimeout(100);
    }
  }
  function newContext(width, height, mobile) {
    return browser.newContext({ viewport: { width: width, height: height }, deviceScaleFactor: 1, hasTouch: !!mobile, isMobile: !!mobile, locale: 'en-US' });
  }
  function watchErrors(page, tag) {
    page.on('pageerror', function (e) { res.errors.push(tag + ' pageerror: ' + String(e.message).slice(0, 140)); });
    page.on('console', function (m) { if (m.type() === 'error') res.errors.push(tag + ' console: ' + m.text().slice(0, 140)); });
  }

  /* ======================= Phase A: every screen, 320 px, x-large ======================= */
  for (const lang of RUN_LANGS) {
    const ctx = await newContext(320, 640, true);
    const page = await ctx.newPage();
    page.setDefaultTimeout(6000);
    watchErrors(page, lang);
    await page.goto(BASE, { waitUntil: 'load' });
    await page.waitForSelector('#welcome:not([hidden])', { timeout: 8000 });
    await auditPage(page, lang + ' welcome');
    await page.click('#welcomeLangs .lang-choice[data-lang="' + lang + '"]');
    await poll(page, function (x) { return document.documentElement.lang === x; }, lang, 8000);
    await page.waitForTimeout(150);
    if (DRAFT.indexOf(lang) !== -1) {
      await auditPage(page, lang + ' draftModal');
      const dm = await page.evaluate(function () {
        const dlg = document.querySelector('#draftModal .modal-sheet');
        const f = document.activeElement;
        return { hidden: document.getElementById('draftModal').hidden, focusIn: dlg.contains(f), active: f && (f.id || f.tagName) };
      });
      const trap = await modalTrapAudit(page, '#draftModal .modal-sheet');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(120);
      const afterEsc = await page.evaluate(function () {
        const f = document.activeElement;
        return { hidden: document.getElementById('draftModal').hidden, active: f && (f.id || f.getAttribute('data-lang') || f.tagName), visible: !!(f && !f.closest('[hidden]') && f.getClientRects().length > 0), inWelcome: !!(f && f.closest && f.closest('#welcome')) };
      });
      res.dialogs.push({ lang: lang, name: 'draft-welcome', open: dm, trap: trap, esc: afterEsc });
      if (!afterEsc.hidden) { await page.click('#draftModalOk'); await page.waitForTimeout(80); }
    }
    await page.fill('#welcomeMarket', 'Nakuru');
    await auditPage(page, lang + ' welcome-filled');
    absorbWalk(lang + ' welcome', await tabWalk(page, 60));
    await page.click('#welcomeStart');
    await page.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
    await page.waitForTimeout(220);
    if (await page.locator('#draftModal').isVisible().catch(function () { return false; })) {
      const trap = await modalTrapAudit(page, '#draftModal .modal-sheet');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(130);
      const after = await page.evaluate(function () {
        const f = document.activeElement;
        return { hidden: document.getElementById('draftModal').hidden, active: f && (f.id || f.tagName), onLangToggle: f === document.getElementById('langToggle'), focusVisible: !!(f && !f.closest('[hidden]') && f.getClientRects().length > 0) };
      });
      res.dialogs.push({ lang: lang, name: 'draft-after-start', trap: trap, esc: after });
      if (!after.hidden) { await page.click('#draftModalOk'); await page.waitForTimeout(80); }
    }
    await setXLarge(page);
    for (const view of VIEWS) {
      await gotoView(page, view);
      await page.waitForTimeout(120);
      await auditPage(page, lang + ' ' + view);
      if (view === 'sales') await shot(page, 'sales-empty-' + lang + '.png');
      if (lang === 'en' && view === 'home') await shot(page, '01-home-en-320-xlarge.png');
      if (lang === 'sw' && view === 'surplus') await shot(page, '06-surplus-sw-320-xlarge.png');
      if (lang === 'so' && view === 'home') await shot(page, '07-home-so-320-xlarge.png');
      absorbWalk(lang + ' ' + view, await tabWalk(page, 55));
    }
    /* ---- Round 18: sales flow (empty state → bad submit → save → list/summary/share → prices → delete) ---- */
    await gotoView(page, 'sales');
    await page.waitForTimeout(120);
    const sf = res.sales[lang] = {};
    sf.empty = await page.evaluate(function () {
      function cells(id) { return Array.prototype.map.call(document.querySelectorAll('#' + id + ' .sales-values-row td'), function (td) { return td.textContent.trim(); }); }
      const add = document.querySelector('#salesList [data-add-sale]');
      return {
        heading: (document.getElementById('salesHeading').innerText || '').replace(/\s+/g, ' ').trim(),
        active: !!add, addText: add ? add.innerText.trim() : '',
        rows: document.querySelectorAll('#salesList .sale-row').length,
        sum30: cells('salesSummary30'), sumAll: cells('salesSummaryAll'),
        period30: ((document.querySelector('#salesSummary30 .sales-period-row th') || {}).textContent || '').trim(),
        periodAll: ((document.querySelector('#salesSummaryAll .sales-period-row th') || {}).textContent || '').trim(),
        cols: Array.prototype.map.call(document.querySelectorAll('.sales-summary-table thead th'), function (th) { return th.textContent.trim(); }),
        shareNone: !!document.querySelector('#salesShareLinks .sales-share-none'),
        shareNoneText: ((document.querySelector('#salesShareLinks .sales-share-none') || {}).textContent || '').trim(),
        shareLinks: document.querySelectorAll('#salesShareLinks a').length,
        shareNoteHidden: document.getElementById('salesShareNote').hidden
      };
    });
    await page.click('#salesForm button[type="submit"]');
    await page.waitForTimeout(140);
    sf.invalid = await page.evaluate(function () {
      return { kgErr: document.getElementById('saleKgError').textContent, kgHidden: document.getElementById('saleKgError').hidden, priceErr: document.getElementById('salePriceError').textContent, priceHidden: document.getElementById('salePriceError').hidden, active: document.activeElement && document.activeElement.id, rows: document.querySelectorAll('#salesList .sale-row').length };
    });
    await page.click('[data-sale-crop="maize"]');
    await page.fill('#saleKg', '20');
    await page.fill('#salePrice', '62');
    sf.date = await page.evaluate(function () { return document.getElementById('saleDate').value; });
    await page.click('#salesForm button[type="submit"]');
    await page.waitForTimeout(200);
    sf.saved = await page.evaluate(function () {
      function cells(id) { return Array.prototype.map.call(document.querySelectorAll('#' + id + ' .sales-values-row td'), function (td) { return td.textContent.trim(); }); }
      const row = document.querySelector('#salesList .sale-row');
      const btn = row && row.querySelector('.sale-delete-btn');
      let stored = null;
      try { stored = JSON.parse(localStorage.getItem('mavuno.v1.sales')); } catch (e) {}
      return {
        live: document.getElementById('saleStatus').textContent,
        status: document.getElementById('salesStatus').textContent,
        statusHidden: document.getElementById('salesStatus').hidden,
        rows: document.querySelectorAll('#salesList .sale-row').length,
        labels: row ? Array.prototype.map.call(row.querySelectorAll('.sale-col-label'), function (x) { return x.textContent.trim(); }) : [],
        values: row ? Array.prototype.map.call(row.querySelectorAll('.sale-val'), function (x) { return x.textContent.trim(); }) : [],
        delText: btn ? btn.innerText.trim() : '',
        delAria: btn ? btn.getAttribute('aria-label') : '',
        delH: btn ? Math.round(btn.getBoundingClientRect().height) : 0,
        sum30: cells('salesSummary30'), sumAll: cells('salesSummaryAll'),
        todayDate: fmtDate(todayISO()),
        stored: stored, storedKey: localStorage.getItem('mavuno.v1.sales'),
        wa: (document.querySelector('#salesShareLinks a[href^="https://wa.me/"]') || {}).href || '',
        sms: (document.querySelector('#salesShareLinks a[href^="sms:"]') || {}).href || '',
        shareNoteHidden: document.getElementById('salesShareNote').hidden,
        shareNone: !!document.querySelector('#salesShareLinks .sales-share-none')
      };
    });
    await shot(page, 'sales-saved-' + lang + '.png');
    await auditPage(page, lang + ' sales-saved');
    absorbWalk(lang + ' sales-saved', await tabWalk(page, 75));
    await page.evaluate(function () { const s = document.querySelector('.sales-summary-card'); if (s && s.scrollIntoView) s.scrollIntoView({ block: 'center' }); });
    await page.waitForTimeout(120);
    if (shotDir) {
      await page.locator('.sales-summary-card').screenshot({ path: path.join(shotDir, 'sales-summary-' + lang + '.png') });
      res.shots.push('sales-summary-' + lang + '.png');
    }
    await gotoView(page, 'prices');
    await page.waitForTimeout(150);
    sf.compare = await page.evaluate(function () {
      function txt(crop) { const el = document.querySelector('[data-sales-compare="' + crop + '"]'); return el ? el.innerText.replace(/\s+/g, ' ').trim() : ''; }
      return { maize: txt('maize'), tomato: txt('tomato'), maizeBox: !!document.querySelector('[data-ref-group="maize"] [data-sales-compare="maize"]'), tomatoBox: !!document.querySelector('[data-sales-compare="tomato"]') };
    });
    await auditPage(page, lang + ' prices-compare');
    await gotoView(page, 'sales');
    await page.waitForTimeout(120);
    await page.evaluate(function () { const b = document.querySelector('#salesList .sale-delete-btn'); if (b) b.focus(); });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(170);
    const sdOpen = await page.evaluate(function () {
      const sheet = document.querySelector('#saleDelete .sale-delete-sheet');
      return { hidden: document.getElementById('saleDelete').hidden, focusIn: !!sheet && sheet.contains(document.activeElement), active: document.activeElement && document.activeElement.id, body: document.getElementById('saleDeleteBody').textContent };
    });
    await auditPage(page, lang + ' saleDelete');
    const sdTrap = sdOpen.hidden ? ['did not open'] : await modalTrapAudit(page, '#saleDelete .sale-delete-sheet');
    await shot(page, 'sales-delete-' + lang + '.png');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(140);
    const sdEsc = await page.evaluate(function () {
      const f = document.activeElement;
      return { hidden: document.getElementById('saleDelete').hidden, onTrigger: !!(f && f.classList && f.classList.contains('sale-delete-btn')), rows: document.querySelectorAll('#salesList .sale-row').length };
    });
    res.dialogs.push({ lang: lang, name: 'saleDelete', open: sdOpen, trap: sdTrap, esc: sdEsc });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(160);
    sf.deleteReopened = await page.evaluate(function () { return !document.getElementById('saleDelete').hidden && document.activeElement === document.getElementById('saleDeleteCancel'); });
    await page.click('#saleDeleteConfirm');
    await page.waitForTimeout(230);
    sf.deleted = await page.evaluate(function () {
      function cells(id) { return Array.prototype.map.call(document.querySelectorAll('#' + id + ' .sales-values-row td'), function (td) { return td.textContent.trim(); }); }
      const f = document.activeElement;
      const add = document.querySelector('#salesList [data-add-sale]');
      return {
        live: document.getElementById('saleStatus').textContent,
        status: document.getElementById('salesStatus').textContent,
        sheetHidden: document.getElementById('saleDelete').hidden,
        rows: document.querySelectorAll('#salesList .sale-row').length,
        emptyBack: !!add, addText: add ? add.innerText.trim() : '',
        activeId: f && f.id, sum30: cells('salesSummary30'), sumAll: cells('salesSummaryAll'),
        stored: localStorage.getItem('mavuno.v1.sales'),
        shareNone: !!document.querySelector('#salesShareLinks .sales-share-none')
      };
    });
    if (lang === 'en') {
      /* Focus-ring screenshots + proof that Tab reaches the key controls in a real browser. */
      await gotoView(page, 'prices');
      const hitSell = await tabUntil(page, 'el.matches(\'#priceReference .btn-sell-store\')', 80);
      await shot(page, '02-prices-focus-en-320-xlarge.png');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(160);
      const openedByEnter = await page.evaluate(function () { return !document.getElementById('sellStore').hidden && document.querySelector('#sellStore .sell-store-sheet').contains(document.activeElement); });
      await shot(page, '03-sellstore-focus-en-320-xlarge.png');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(140);
      const hitTab = await tabUntil(page, 'el.matches(\'#tabbar .tab[data-tab="harvest"]\')', 90);
      await shot(page, '04-tabbar-focus-en-320-xlarge.png');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(220);
      const onHarvest = await page.evaluate(function () { return !document.getElementById('view-harvest').hidden; });
      const hitQty = await tabUntil(page, 'el.id === \'harvestQty\'', 45);
      await shot(page, '05-harvest-input-focus-en-320-xlarge.png');
      res.enterSpace.ringShots = { hitSell: hitSell, hitTab: hitTab, hitQty: hitQty, openedByEnter: openedByEnter, onHarvest: onHarvest };
    }
    /* Language sheet opened with Enter from #langToggle */
    await page.evaluate(function () { window.scrollTo(0, 0); const b = document.getElementById('langToggle'); if (b) b.focus(); });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    const lm = await page.evaluate(function () { const d = document.querySelector('#langModal .modal-sheet'); return { hidden: document.getElementById('langModal').hidden, focusIn: d.contains(document.activeElement) }; });
    await auditPage(page, lang + ' langModal');
    const trapL = lm.hidden ? ['did not open'] : await modalTrapAudit(page, '#langModal .modal-sheet');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(130);
    const backL = await page.evaluate(function () { return { hidden: document.getElementById('langModal').hidden, onToggle: document.activeElement === document.getElementById('langToggle'), expanded: document.getElementById('langToggle').getAttribute('aria-expanded') }; });
    res.dialogs.push({ lang: lang, name: 'langModal', open: lm, trap: trapL, esc: backL });
    if (!backL.hidden) await page.click('#langClose');
    /* "Sell now or store?" opened with Enter from a crop price block */
    await gotoView(page, 'prices');
    await page.evaluate(function () { const b = document.querySelector('#priceReference .ref-group[data-ref-group="maize"] .btn-sell-store'); if (b) b.focus(); });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(180);
    const ssOpen = await page.evaluate(function () { return { hidden: document.getElementById('sellStore').hidden, focusIn: document.querySelector('#sellStore .sell-store-sheet').contains(document.activeElement) }; });
    await auditPage(page, lang + ' sellStore');
    const trapS = await modalTrapAudit(page, '#sellStore .sell-store-sheet');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(130);
    const backS = await page.evaluate(function () { return { hidden: document.getElementById('sellStore').hidden, onTrigger: document.activeElement === document.querySelector('#priceReference .ref-group[data-ref-group="maize"] .btn-sell-store') }; });
    res.dialogs.push({ lang: lang, name: 'sellStore', open: ssOpen, trap: trapS, esc: backS });
    if (!backS.hidden) await page.click('#sellStoreClose');
    /* Easy text sheet opened through the app's own function */
    await page.evaluate(function () { const b = document.querySelector('#view-prices [data-page-help]'); if (b) { b.focus(); } openEasyRead('Line one\nLine two', 'read.unsupported'); });
    await page.waitForTimeout(120);
    const erOpen = await page.evaluate(function () { return { hidden: document.getElementById('easyRead').hidden, focusIn: document.querySelector('#easyRead .easy-sheet').contains(document.activeElement) }; });
    await auditPage(page, lang + ' easyRead');
    const trapE = await modalTrapAudit(page, '#easyRead .easy-sheet');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(130);
    const backE = await page.evaluate(function () { return { hidden: document.getElementById('easyRead').hidden, onHelp: !!(document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-page-help]')) }; });
    res.dialogs.push({ lang: lang, name: 'easyRead', open: erOpen, trap: trapE, esc: backE });
    if (!backE.hidden) await page.click('#easyReadClose');

    /* ---- Round 19: "Share prices" sheet (Enter on the button -> summary, links, live region, Tab trap, Escape -> focus back) ---- */
    await gotoView(page, 'prices');
    await page.waitForTimeout(150);
    const ps = res.priceShare[lang] = {};
    await page.evaluate(function () { const b = document.getElementById('sharePricesBtn'); if (b) b.focus(); });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(220);
    ps.main = await page.evaluate(function () {
      function txt(sel) { const el = document.querySelector(sel); return el ? el.textContent : ''; }
      const btn = document.getElementById('sharePricesBtn');
      const sheet = document.querySelector('#priceShare .price-share-sheet');
      const r = btn ? btn.getBoundingClientRect() : { height: 0, width: 0 };
      const links = Array.prototype.map.call(document.querySelectorAll('#priceShareLinks a'), function (a) { return Math.round(a.getBoundingClientRect().height); });
      const wa = document.querySelector('#priceShareLinks a[href^="https://wa.me/"]');
      const sms = document.querySelector('#priceShareLinks a[href^="sms:"]');
      const sum = document.getElementById('priceShareSummary');
      const f = document.activeElement;
      const live = document.getElementById('priceShareStatus');
      return {
        btnText: btn ? btn.innerText.replace(/\s+/g, ' ').trim() : '', btnAria: btn ? btn.getAttribute('aria-label') : '', btnH: Math.round(r.height), btnW: Math.round(r.width), btnLabel: !!btn && !!btn.querySelector('[data-i18n="prices.shareBtn"]'),
        btnHidden: !btn || btn.hidden || btn.getClientRects().length === 0,
        hidden: document.getElementById('priceShare').hidden, focusIn: !!sheet && sheet.contains(f), active: f && (f.id || f.tagName),
        title: txt('#priceShareTitle'), intro: txt('#priceShareIntro'), label: txt('#priceShareSummaryLabel'),
        summary: sum ? sum.textContent : '', cls: sum && sum.firstChild ? sum.firstChild.className : '',
        noneShown: !!document.querySelector('#priceShareSummary .price-share-none'), noneText: txt('#priceShareSummary .price-share-none'),
        links: links.length, linkMinH: links.length ? Math.min.apply(null, links) : 0,
        wa: wa ? wa.href : '', sms: sms ? sms.href : '', waAria: wa ? wa.getAttribute('aria-label') : '', smsAria: sms ? sms.getAttribute('aria-label') : '',
        live: live ? live.textContent : '', liveRole: live ? live.getAttribute('role') : '', liveAttr: live ? live.getAttribute('aria-live') : ''
      };
    });
    await auditPage(page, lang + ' priceShare');
    const psTrap = await modalTrapAudit(page, '#priceShare .price-share-sheet');
    await shot(page, 'prices-share-' + lang + '.png');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
    ps.mainClosed = await page.evaluate(function () { const f = document.activeElement; return { hidden: document.getElementById('priceShare').hidden, onBtn: f === document.getElementById('sharePricesBtn'), stateOpen: state.priceShareOpen }; });
    res.dialogs.push({ lang: lang, name: 'priceShare', open: { hidden: ps.main.hidden, focusIn: ps.main.focusIn, active: ps.main.active }, trap: psTrap, esc: ps.mainClosed });
    /* Empty state: a country with no stored WFP prices (Uganda) must show the honest message, no numbers and no links. */
    await gotoView(page, 'about');
    await page.waitForTimeout(150);
    await page.selectOption('#regionSelect', 'ug');
    await page.waitForTimeout(240);
    await gotoView(page, 'prices');
    await page.waitForTimeout(150);
    await page.evaluate(function () { const b = document.getElementById('sharePricesBtn'); if (b) b.focus(); });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(220);
    ps.empty = await page.evaluate(function () {
      function txt(sel) { const el = document.querySelector(sel); return el ? el.textContent : ''; }
      const sheet = document.querySelector('#priceShare .price-share-sheet');
      const sum = document.getElementById('priceShareSummary');
      const f = document.activeElement;
      const live = document.getElementById('priceShareStatus');
      return {
        region: state.region, hidden: document.getElementById('priceShare').hidden, focusIn: !!sheet && sheet.contains(f), active: f && (f.id || f.tagName),
        summary: sum ? sum.textContent : '', noneShown: !!document.querySelector('#priceShareSummary .price-share-none'), noneText: txt('#priceShareSummary .price-share-none'),
        summaryShown: !!document.querySelector('#priceShareSummary .price-share-text'),
        links: document.querySelectorAll('#priceShareLinks a').length, linksHtml: document.getElementById('priceShareLinks').innerHTML,
        live: live ? live.textContent : '', liveRole: live ? live.getAttribute('role') : '', liveAttr: live ? live.getAttribute('aria-live') : ''
      };
    });
    await auditPage(page, lang + ' priceShareEmpty');
    const psEmptyTrap = await modalTrapAudit(page, '#priceShare .price-share-sheet');
    await shot(page, 'prices-share-empty-' + lang + '.png');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
    ps.emptyClosed = await page.evaluate(function () { const f = document.activeElement; return { hidden: document.getElementById('priceShare').hidden, onBtn: f === document.getElementById('sharePricesBtn'), stateOpen: state.priceShareOpen }; });
    res.dialogs.push({ lang: lang, name: 'priceShareEmpty', open: { hidden: ps.empty.hidden, focusIn: ps.empty.focusIn, active: ps.empty.active }, trap: psEmptyTrap, esc: ps.emptyClosed });
    await gotoView(page, 'about');
    await page.waitForTimeout(120);
    await page.selectOption('#regionSelect', 'ke');
    await page.waitForTimeout(220);
    ps.regionBack = await page.evaluate(function () { return state.region; });

    if (lang === 'en') await englishKeyChecks(page, res);
    await ctx.close();
  }

  /* Enter and Space must both work on every kind of custom button (English page, 320 px). */
  async function englishKeyChecks(page, res) {
    const es = res.enterSpace;
    await gotoView(page, 'home');
    await page.evaluate(function () { window.scrollTo(0, 0); const b = document.getElementById('langToggle'); if (b) b.focus(); });
    await page.keyboard.press('Space');
    await page.waitForTimeout(160);
    es.langSpaceOpen = await page.evaluate(function () { return document.getElementById('langModal').hidden === false && document.querySelector('#langModal .modal-sheet').contains(document.activeElement); });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(130);
    es.langSpaceClosedFocus = await page.evaluate(function () { return document.getElementById('langModal').hidden === true && document.activeElement === document.getElementById('langToggle'); });
    await gotoView(page, 'prices');
    await page.evaluate(function () { const b = document.querySelector('#priceReference .ref-group[data-ref-group="maize"] .btn-sell-store'); if (b) b.focus(); });
    await page.keyboard.press('Space');
    await page.waitForTimeout(180);
    es.sellSpaceOpen = await page.evaluate(function () { return !document.getElementById('sellStore').hidden && document.querySelector('#sellStore .sell-store-sheet').contains(document.activeElement); });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(130);
    es.sellSpaceClosedFocus = await page.evaluate(function () { return document.getElementById('sellStore').hidden === true && document.activeElement === document.querySelector('#priceReference .ref-group[data-ref-group="maize"] .btn-sell-store'); });
    await page.evaluate(function () { document.querySelector('#tabbar .tab[data-tab="surplus"]').focus(); });
    await page.keyboard.press('Space');
    await page.waitForTimeout(220);
    es.tabSpace = await page.evaluate(function () { return !document.getElementById('view-surplus').hidden && document.getElementById('view-prices').hidden; });
    await page.evaluate(function () { document.querySelector('#tabbar .tab[data-tab="prices"]').focus(); });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(220);
    es.tabEnter = await page.evaluate(function () { return !document.getElementById('view-prices').hidden && document.getElementById('view-surplus').hidden; });
    await page.evaluate(function () { const b = document.querySelector('#view-prices [data-price-crop="tomato"]'); if (b) b.focus(); });
    await page.keyboard.press('Space');
    await page.waitForTimeout(130);
    es.segSpace = await page.evaluate(function () { const b = document.querySelector('#view-prices [data-price-crop="tomato"]'); return b.getAttribute('aria-pressed') === 'true' && state.priceCrop === 'tomato'; });
    await page.evaluate(function () { const b = document.querySelector('#view-prices [data-price-crop="maize"]'); if (b) b.focus(); });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(130);
    es.segEnter = await page.evaluate(function () { const b = document.querySelector('#view-prices [data-price-crop="maize"]'); return b.getAttribute('aria-pressed') === 'true' && state.priceCrop === 'maize'; });
    es.sizeBefore = await page.evaluate(function () { return document.documentElement.getAttribute('data-text-size'); });
    await page.evaluate(function () { const b = document.getElementById('textSizeToggle'); if (b) b.focus(); });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(140);
    es.sizeAfterEnter = await page.evaluate(function () { return document.documentElement.getAttribute('data-text-size'); });
    await page.keyboard.press('Space');
    await page.waitForTimeout(140);
    es.sizeAfterSpace = await page.evaluate(function () { return document.documentElement.getAttribute('data-text-size'); });
    await setXLarge(page);
    /* Round 19: Share prices opens with Space; Tab reaches the button; "Hear this page" on Prices reads aloud. */
    await gotoView(page, 'prices');
    await page.waitForTimeout(140);
    await page.evaluate(function () { const b = document.getElementById('sharePricesBtn'); if (b) b.focus(); });
    await page.keyboard.press('Space');
    await page.waitForTimeout(200);
    es.shareSpaceOpen = await page.evaluate(function () { return document.getElementById('priceShare').hidden === false && document.activeElement === document.getElementById('priceShareClose'); });
    await page.keyboard.press('Space');
    await page.waitForTimeout(180);
    es.shareSpaceClosedFocus = await page.evaluate(function () { return document.getElementById('priceShare').hidden === true && document.activeElement === document.getElementById('sharePricesBtn'); });
    await page.evaluate(function () { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
    es.shareTabHit = await tabUntil(page, "el.id === 'sharePricesBtn'", 90);
    await shot(page, '09-prices-share-focus-en-320-xlarge.png');
    await page.evaluate(function () {
      const fake = { getVoices: function () { return [{ name: 'Fake EN', lang: 'en-KE', localService: true, voiceURI: 'fake-en' }]; }, speak: function (u) { window.__spokenText = u.text; }, cancel: function () { window.__cancelled = (window.__cancelled || 0) + 1; } };
      Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true });
      window.SpeechSynthesisUtterance = function (text) { this.text = text; };
      window.__spokenText = '';
      window.__cancelled = 0;
    });
    await page.evaluate(function () { const b = document.querySelector('#view-prices [data-page-help]'); if (b) b.focus(); });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    es.pricesRead = await page.evaluate(function () { const b = document.querySelector('#view-prices [data-page-help]'); return { status: document.getElementById('readStatus').textContent, pressed: b.getAttribute('aria-pressed'), speaking: readState.speaking, spoke: String(window.__spokenText || '').slice(0, 60) }; });
    await page.keyboard.press('Space');
    await page.waitForTimeout(200);
    es.pricesReadStop = await page.evaluate(function () { const b = document.querySelector('#view-prices [data-page-help]'); return { status: document.getElementById('readStatus').textContent, pressed: b.getAttribute('aria-pressed'), speaking: readState.speaking, cancelled: window.__cancelled || 0 }; });
    /* Reading aloud with a fake speech engine: Enter starts, Space stops, Space starts, Enter stops. */
    await gotoView(page, 'home');
    await page.evaluate(function () {
      const fake = { getVoices: function () { return [{ name: 'Fake EN', lang: 'en-KE', localService: true, voiceURI: 'fake-en' }]; }, speak: function (u) { window.__spokenText = u.text; }, cancel: function () { window.__cancelled = (window.__cancelled || 0) + 1; } };
      Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true });
      window.SpeechSynthesisUtterance = function (text) { this.text = text; };
    });
    await page.evaluate(function () { const b = document.querySelector('#view-home [data-page-help]'); if (b) b.focus(); });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(180);
    es.readEnter = await page.evaluate(function () { const b = document.querySelector('#view-home [data-page-help]'); return { status: document.getElementById('readStatus').textContent, pressed: b.getAttribute('aria-pressed'), speaking: readState.speaking, spoke: String(window.__spokenText || '').slice(0, 24) }; });
    await page.keyboard.press('Space');
    await page.waitForTimeout(180);
    es.readSpaceStop = await page.evaluate(function () { const b = document.querySelector('#view-home [data-page-help]'); return { status: document.getElementById('readStatus').textContent, pressed: b.getAttribute('aria-pressed'), speaking: readState.speaking, cancelled: window.__cancelled || 0 }; });
    await page.keyboard.press('Space');
    await page.waitForTimeout(180);
    es.readSpaceStart = await page.evaluate(function () { const b = document.querySelector('#view-home [data-page-help]'); return { status: document.getElementById('readStatus').textContent, pressed: b.getAttribute('aria-pressed'), speaking: readState.speaking }; });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(180);
    es.readEnterStop = await page.evaluate(function () { return { status: document.getElementById('readStatus').textContent, speaking: readState.speaking }; });
    /* After stopping, the next start announces "Reading aloud" again (region was cleared). */
    await page.keyboard.press('Space');
    await page.waitForTimeout(180);
    es.readRestart = await page.evaluate(function () { return { status: document.getElementById('readStatus').textContent, speaking: readState.speaking }; });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(180);
  }

  /* ======================= Phase B: live regions while saving offline, then syncing ======================= */
  if (WITH_EN) {
    const ctx2 = await newContext(320, 640, true);
    const p2 = await ctx2.newPage();
    p2.setDefaultTimeout(8000);
    watchErrors(p2, 'live');
    await p2.goto(BASE, { waitUntil: 'load' });
    await welcomeFlow(p2, 'en');
    await p2.fill('#welcomeMarket', 'Nakuru');
    await p2.click('#welcomeStart');
    await p2.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
    await p2.waitForTimeout(220);
    await setXLarge(p2);
    const live = res.live;
    await ctx2.setOffline(true);
    await p2.evaluate(function () { window.dispatchEvent(new Event('offline')); });
    await p2.waitForTimeout(180);
    live.offline = await p2.evaluate(function () { return { onLine: navigator.onLine, bannerHidden: document.getElementById('netBanner').hidden, bannerText: document.getElementById('netBanner').textContent }; });
    await p2.click('#tabbar .tab[data-tab="prices"]');
    await p2.waitForSelector('#view-prices:not([hidden])', { timeout: 6000 });
    await p2.waitForTimeout(120);
    live.queueBefore = await p2.evaluate(function () { return document.getElementById('queueStatus').textContent; });
    await p2.fill('#priceMarket', 'Nakuru');
    await p2.fill('#priceAmount', '5000');
    await p2.click('#priceForm button[type="submit"]');
    await p2.waitForTimeout(300);
    live.queueOne = await p2.evaluate(function () {
      return { queue: document.getElementById('queueStatus').textContent, status: document.getElementById('priceStatus').textContent, statusHidden: document.getElementById('priceStatus').hidden, listHasPendingLabel: document.getElementById('priceList').innerText.indexOf(document.querySelector('#priceList [data-offline-label]') ? document.querySelector('#priceList [data-offline-label]').textContent : '~~') !== -1 && !!document.querySelector('#priceList [data-offline-label]'), pendingCount: countPending() };
    });
    await shot(p2, '08-live-queue-en-320-xlarge.png');
    await p2.click('#view-prices [data-price-crop="tomato"]');
    await p2.waitForTimeout(100);
    await p2.fill('#priceMarket', 'Nakuru');
    await p2.fill('#priceAmount', '3000');
    await p2.click('#priceForm button[type="submit"]');
    await p2.waitForTimeout(300);
    live.queueTwo = await p2.evaluate(function () { return { queue: document.getElementById('queueStatus').textContent, pendingCount: countPending() }; });
    await ctx2.setOffline(false);
    await p2.evaluate(function () { window.dispatchEvent(new Event('online')); });
    await p2.waitForTimeout(500);
    live.afterSync = await p2.evaluate(function () { return { queue: document.getElementById('queueStatus').textContent, pendingCount: countPending(), bannerHidden: document.getElementById('netBanner').hidden, toastText: document.getElementById('toast').textContent, toastHidden: document.getElementById('toast').hidden }; });
    await ctx2.close();
  }

  /* ======================= Phase C: 768 and 1280 px spot checks ======================= */
  for (const w of WITH_EN ? [768, 1280] : []) {
    const ctxD = await newContext(w, 900, false);
    const pd = await ctxD.newPage();
    pd.setDefaultTimeout(8000);
    watchErrors(pd, 'w' + w);
    await pd.goto(BASE, { waitUntil: 'load' });
    await welcomeFlow(pd, 'en');
    await pd.fill('#welcomeMarket', 'Nakuru');
    await pd.click('#welcomeStart');
    await pd.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
    await pd.waitForTimeout(220);
    const d = { walkStops: 0, tabs: {} };
    for (const view of ['home', 'prices', 'sales', 'harvest']) {
      await gotoView(pd, view);
      await pd.waitForTimeout(100);
      if (view === 'sales') {
        await pd.click('[data-sale-crop="tomato"]');
        await pd.fill('#saleKg', '8');
        await pd.fill('#salePrice', '70');
        await pd.click('#salesForm button[type="submit"]');
        await pd.waitForTimeout(220);
      }
      await auditPage(pd, 'w' + w + ' ' + view, 'desktop');
      const seq = await tabWalk(pd, 45);
      absorbWalk('w' + w + ' ' + view, seq);
      d.walkStops += seq.length;
      d.tabs[view] = seq.length;
    }
    res.desktop[w] = d;
    await ctxD.close();
  }
  await server.stop();
  await browser.close();

  /* ======================= Evidence files ======================= */
  const singleLang = RUN_LANGS.length === 1 ? RUN_LANGS[0] : '';
  const prevAudit = singleLang && argv.audit && fs.existsSync(String(argv.audit)) ? readJson(String(argv.audit)) : null;
  const audit = mergeAudit(prevAudit, res, RUN_LANGS, singleLang);
  const contrast = contrastFromAudit(audit);
  if (argv.audit) { try { fs.writeFileSync(String(argv.audit), JSON.stringify(audit, null, 1)); } catch (e) { /* ignore */ } }
  if (argv.contrast) { try { fs.writeFileSync(String(argv.contrast), JSON.stringify(contrast, null, 1)); } catch (e) { /* ignore */ } }
  out.info.lang = singleLang || 'all';
  out.info.screens = res.screens;
  out.info.contrastPairsThisRun = res.pairs.length;
  out.info.walksThisRun = res.walks.length;
  out.info.walkStopsThisRun = res.walks.reduce(function (a, w) { return a + w.count; }, 0);
  out.info.screenshotsThisRun = res.shots.length;
  out.info.minPairThisRun = res.pairs.slice().sort(function (a, b) { return a.ratio - b.ratio; })[0] || null;
  out.info.mergedSoFar = { runs: Object.keys(audit.runs), contrast: audit.contrast, screens: audit.screensAudited, walks: audit.walks.length, walkStops: audit.walks.reduce(function (a, w) { return a + w.count; }, 0), screenshots: audit.screenshots.length };
  browserChecks(res, RUN_LANGS);
}

function readJson(p) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return null; } }

function freshAudit() {
  return {
    round: 19, date: '2026-12-22', browser: 'Chromium (headless) via playwright-core',
    viewports: ['320x640 mobile, x-largest text (all 7 languages)', '320x640 mobile live-region pass (en)', '768x900 (en)', '1280x900 (en)'],
    /* walks: 10 per language at 320 px (welcome + 8 views + saved sales); en adds 8 desktop walks (4 views x 768/1280) and the live pass. */
    langs: [], runs: {}, screensAudited: { mobile: 0, desktop: 0 }, contrast: { total: 0, passing: 0, failing: 0 },
    pairs: [], walks: [], focusRingFailures: [], tabOrderFailures: [], headingFailures: [], imageFailures: [], labelFailures: [], nameFailures: [], overflowFailures: [],
    dialogs: [], sales: {}, priceShare: {}, live: {}, enterSpace: {}, desktop: {}, screenshots: [], pageErrors: [], notes: []
  };
}

/* Merge one language run (singleLang) into the audit file so that seven short runs add up to
   the same evidence a single long run would have written. A run with several languages
   (or no --lang) replaces the file. */
function mergeAudit(prev, res, runLangs, singleLang) {
  const single = !!singleLang;
  const a = (single && prev && prev.round === 19 && Array.isArray(prev.walks) && prev.runs) ? prev : freshAudit();
  const isEn = runLangs.indexOf('en') !== -1;
  /* Labels owned by this run: "<lang> ..." screens, plus the English-only passes (live, 768, 1280). */
  const mine = function (label) {
    const s = String(label || '');
    return runLangs.some(function (c) { return s.indexOf(c + ' ') === 0; }) || (isEn && /^(live|w768|w1280) /.test(s));
  };
  const notMine = function (x) { return !mine(x && x.label); };
  const sum = function (list) { return list.reduce(function (s, w) { return s + w.count; }, 0); };
  if (!single) a.runs = {};
  a.walks = a.walks.filter(notMine);
  a.focusRingFailures = a.focusRingFailures.filter(notMine);
  a.tabOrderFailures = a.tabOrderFailures.filter(notMine);
  a.headingFailures = a.headingFailures.filter(notMine);
  a.imageFailures = a.imageFailures.filter(notMine);
  a.labelFailures = a.labelFailures.filter(notMine);
  a.nameFailures = a.nameFailures.filter(notMine);
  a.overflowFailures = a.overflowFailures.filter(function (s) { return !mine(s); });
  a.dialogs = a.dialogs.filter(function (d) { return runLangs.indexOf(d.lang) === -1; });
  a.pageErrors = a.pageErrors.filter(function (e) { return !mine(e); });
  if (runLangs.indexOf('en') !== -1) {
    a.live = res.live; a.enterSpace = res.enterSpace; a.desktop = res.desktop;
    a.screenshots = a.screenshots.filter(function (n) { return res.shots.indexOf(n) === -1; });
  }
  a.walks = a.walks.concat(res.walks);
  a.focusRingFailures = a.focusRingFailures.concat(res.focusBad);
  a.tabOrderFailures = a.tabOrderFailures.concat(res.orderBad);
  a.headingFailures = a.headingFailures.concat(res.headings);
  a.imageFailures = a.imageFailures.concat(res.imgs);
  a.labelFailures = a.labelFailures.concat(res.labels);
  a.nameFailures = a.nameFailures.concat(res.names);
  a.overflowFailures = a.overflowFailures.concat(res.overflow);
  a.dialogs = a.dialogs.concat(res.dialogs);
  a.sales = a.sales || {};
  runLangs.forEach(function (c) { delete a.sales[c]; });
  Object.assign(a.sales, res.sales || {});
  a.priceShare = a.priceShare || {};
  runLangs.forEach(function (c) { delete a.priceShare[c]; });
  Object.assign(a.priceShare, res.priceShare || {});
  a.pageErrors = a.pageErrors.concat(res.errors);
  a.screenshots = Array.from(new Set(a.screenshots.concat(res.shots))).sort();
  const order = function (label) { const c = LANGS.indexOf(String(label).split(' ')[0]); return c === -1 ? 99 : c; };
  a.walks.sort(function (x, y) { return order(x.label) - order(y.label); });
  a.dialogs.sort(function (x, y) { return LANGS.indexOf(x.lang) - LANGS.indexOf(y.lang) || String(x.name).localeCompare(String(y.name)); });
  if (single) a.runs[singleLang] = { mobileScreens: res.screens.mobile, desktopScreens: res.screens.desktop, walks: res.walks.length, walkStops: sum(res.walks), dialogs: res.dialogs.length };
  else a.runs.all = { mobileScreens: res.screens.mobile, desktopScreens: res.screens.desktop, walks: res.walks.length, walkStops: sum(res.walks), dialogs: res.dialogs.length };
  a.langs = single ? LANGS.filter(function (c) { return !!a.runs[c]; }) : LANGS.slice();
  /* text/background pairs: one entry per colour pair; `where` lists the screens it was seen on. */
  const map = new Map();
  a.pairs.forEach(function (x) {
    const where = x.where.filter(function (lb) { return !mine(lb); });
    if (where.length) map.set(x.key, { key: x.key, fg: x.fg, bg: x.bg, ratio: x.ratio, need: x.need, large: x.large, pass: x.pass, samples: x.samples.slice(0, 3), where: where });
  });
  res.pairs.forEach(function (p) {
    const ex = map.get(p.key);
    if (!ex) { map.set(p.key, { key: p.key, fg: p.fg, bg: p.bg, ratio: p.ratio, need: p.need, large: p.large, pass: p.pass, samples: p.samples.slice(0, 3), where: p.where.slice() }); return; }
    if (p.ratio < ex.ratio) ex.ratio = p.ratio;
    ex.pass = ex.pass && p.pass;
    p.where.forEach(function (w) { if (ex.where.indexOf(w) === -1) ex.where.push(w); });
    ex.where.sort(function (x, y) { return order(x) - order(y); });
    p.samples.forEach(function (s) { if (ex.samples.length < 3 && ex.samples.indexOf(s) === -1) ex.samples.push(s); });
  });
  a.pairs = Array.from(map.values()).sort(function (x, y) { return (x.pass ? 0 : 1) - (y.pass ? 0 : 1) || x.ratio - y.ratio; });
  const runs = Object.keys(a.runs).map(function (k) { return a.runs[k]; });
  a.screensAudited = { mobile: runs.reduce(function (s, r) { return s + r.mobileScreens; }, 0), desktop: runs.reduce(function (s, r) { return s + r.desktopScreens; }, 0) };
  a.contrast = { total: a.pairs.length, passing: a.pairs.filter(function (p) { return p.pass; }).length, failing: a.pairs.filter(function (p) { return !p.pass; }).length };
  return a;
}

function contrastFromAudit(a) {
  return {
    round: 19, date: '2026-12-22',
    method: 'Every visible text node in headless Chromium at 320x640 with x-largest text, in all 7 languages. Foreground is the computed text colour (opacity and alpha blended). Background is every colour that can show through behind the text: each ancestor background colour and each gradient stop, composited over the layers below it. Ratio is the worst case; WCAG 2.x relative luminance; AA needs 4.5:1 for normal text and 3:1 for large text (>= 24 px, or >= 18.66 px bold).',
    total: a.contrast.total, passing: a.contrast.passing, failing: a.contrast.failing,
    pairs: a.pairs.map(function (p) { return { fg: p.fg, bg: p.bg, ratio: p.ratio, need: p.need, large: p.large, pass: p.pass, samples: p.samples, where: p.where }; })
  };
}

function browserChecks(res, runLangs) {
  const withEn = runLangs.indexOf('en') !== -1;
  const draftsHere = runLangs.filter(function (c) { return DRAFT.indexOf(c) !== -1; });
  section('browser-screens');
  const expMobile = 18 * runLangs.length + draftsHere.length;
  ok(res.screens.mobile === expMobile, 'the mobile audit for ' + runLangs.join(',') + ' must cover ' + expMobile + ' screens (18 per language + 1 draft notice per draft language), got ' + res.screens.mobile);
  ok(res.screens.desktop === (withEn ? 8 : 0), 'the desktop audit must cover ' + (withEn ? 8 : 0) + ' screens (4 views x 2 widths, English run only), got ' + res.screens.desktop);
  ok(res.overflow.length === 0, 'no screen may scroll sideways or clip wide content (issues: ' + JSON.stringify(res.overflow.slice(0, 3)) + ')');
  ok(res.headings.length === 0, 'headings must run in order with no skipped level (issues: ' + JSON.stringify(res.headings.slice(0, 2)) + ')');
  ok(res.imgs.length === 0, 'every image must have alt or be decorative, and every visible SVG must be aria-hidden or named (issues: ' + JSON.stringify(res.imgs.slice(0, 2)) + ')');
  ok(res.labels.length === 0, 'every visible input, select and textarea must have a real label (issues: ' + JSON.stringify(res.labels.slice(0, 2)) + ')');
  ok(res.names.length === 0, 'every visible button and link must have a name (issues: ' + JSON.stringify(res.names.slice(0, 2)) + ')');

  section('browser-contrast');
  ok(res.pairs.length >= 45 * runLangs.length, 'at least ' + (45 * runLangs.length) + ' distinct text/background pairs must be measured for ' + runLangs.join(',') + ' (got ' + res.pairs.length + ')');
  let contrastFails = 0;
  res.pairs.forEach(function (p) {
    if (!ok(p.pass, 'contrast ' + p.fg + ' on ' + p.bg + ' is ' + p.ratio + ':1, needs ' + p.need + ':1 (' + p.samples.join(' / ') + ')')) contrastFails++;
  });
  ok(contrastFails === 0, 'every measured text colour must pass its WCAG AA level (failures: ' + contrastFails + ')');

  section('browser-keyboard');
  const mainWalks = res.walks.filter(function (w) { return !/^w(768|1280) /.test(w.label); });
  const deskWalks = res.walks.filter(function (w) { return /^w(768|1280) /.test(w.label); });
  out.info.walksMain = mainWalks.length;
  out.info.walksDesktop = deskWalks.length;
  out.info.walkStopsMain = mainWalks.reduce(function (a, w) { return a + w.count; }, 0);
  out.info.walkStopsDesktop = deskWalks.reduce(function (a, w) { return a + w.count; }, 0);
  ok(mainWalks.length === 10 * runLangs.length, 'there must be ' + (10 * runLangs.length) + ' real Tab walks for ' + runLangs.join(',') + ' (welcome + 8 views + the saved-sales screen per language), got ' + mainWalks.length);
  ok(mainWalks.reduce(function (a, w) { return a + w.count; }, 0) >= 180 * runLangs.length, 'these walks must visit at least ' + (180 * runLangs.length) + ' focused stops in total (got ' + out.info.walkStopsMain + ')');
  mainWalks.forEach(function (w) { ok(w.count >= 3, w.label + ': Tab walk reached ' + w.count + ' controls'); });
  ok(res.focusBad.length === 0, 'every focused control in every walk must show a ring of at least 3:1 against its background, never in a hidden element (groups: ' + JSON.stringify(res.focusBad.slice(0, 2)) + ')');
  ok(res.orderBad.length === 0, 'Tab order must match visual order (top to bottom, left to right) on every screen (groups: ' + JSON.stringify(res.orderBad.slice(0, 2)) + ')');

  section('browser-dialogs');
  const byKey = {};
  res.dialogs.forEach(function (d) { byKey[d.name + ':' + d.lang] = d; });
  runLangs.forEach(function (lang) {
    const l = byKey['langModal:' + lang];
    ok(!!l && l.open.hidden === false && l.open.focusIn === true, lang + ': Enter on the language button must open the sheet with focus inside (got ' + JSON.stringify(l && l.open) + ')');
    ok(!!l && l.trap.length === 0, lang + ': Tab must stay inside the language sheet (' + JSON.stringify(l && l.trap) + ')');
    ok(!!l && l.esc.hidden === true && l.esc.onToggle === true && l.esc.expanded === 'false', lang + ': Escape must close the language sheet and return focus to the language button (' + JSON.stringify(l && l.esc) + ')');
    const s = byKey['sellStore:' + lang];
    ok(!!s && s.open.hidden === false && s.open.focusIn === true, lang + ': Enter on a "Sell now or store?" button must open the panel with focus on Close');
    ok(!!s && s.trap.length === 0, lang + ': Tab must stay inside the "Sell now or store?" panel (' + JSON.stringify(s && s.trap) + ')');
    ok(!!s && s.esc.hidden === true && s.esc.onTrigger === true, lang + ': Escape must close "Sell now or store?" and return focus to the button that opened it (' + JSON.stringify(s && s.esc) + ')');
    const e = byKey['easyRead:' + lang];
    ok(!!e && e.open.hidden === false && e.open.focusIn === true, lang + ': the easy text sheet must open with focus on Close');
    ok(!!e && e.trap.length === 0, lang + ': Tab must stay inside the easy text sheet (' + JSON.stringify(e && e.trap) + ')');
    ok(!!e && e.esc.hidden === true && e.esc.onHelp === true, lang + ': Escape must close the easy text sheet and return focus to the page-help button (' + JSON.stringify(e && e.esc) + ')');
    const sd = byKey['saleDelete:' + lang];
    ok(!!sd && sd.open.hidden === false && sd.open.focusIn === true && sd.open.active === 'saleDeleteCancel', lang + ': Enter on Delete must open the confirm sheet with focus on "Keep sale" first (got ' + JSON.stringify(sd && sd.open) + ')');
    ok(!!sd && sd.trap.length === 0, lang + ': Tab must stay inside the delete confirm sheet (' + JSON.stringify(sd && sd.trap) + ')');
    ok(!!sd && sd.esc.hidden === true && sd.esc.onTrigger === true && sd.esc.rows === 1, lang + ': Escape must close the delete sheet, keep the sale, and return focus to the Delete button (' + JSON.stringify(sd && sd.esc) + ')');
    const p = byKey['priceShare:' + lang];
    ok(!!p && p.open.hidden === false && p.open.focusIn === true && p.open.active === 'priceShareClose', lang + ': Enter on Share prices must open the sheet with focus on Close (got ' + JSON.stringify(p && p.open) + ')');
    ok(!!p && p.trap.length === 0, lang + ': Tab must stay inside the share-prices sheet (' + JSON.stringify(p && p.trap) + ')');
    ok(!!p && p.esc.hidden === true && p.esc.onBtn === true && p.esc.stateOpen === false, lang + ': Escape must close the share-prices sheet and return focus to the Share prices button (' + JSON.stringify(p && p.esc) + ')');
    const pe = byKey['priceShareEmpty:' + lang];
    ok(!!pe && pe.open.hidden === false && pe.open.focusIn === true && pe.open.active === 'priceShareClose', lang + ': the empty share sheet must open with focus on Close (got ' + JSON.stringify(pe && pe.open) + ')');
    ok(!!pe && pe.trap.length === 0, lang + ': Tab must stay inside the empty share sheet (' + JSON.stringify(pe && pe.trap) + ')');
    ok(!!pe && pe.esc.hidden === true && pe.esc.onBtn === true && pe.esc.stateOpen === false, lang + ': Escape must close the empty share sheet and return focus to the Share prices button (' + JSON.stringify(pe && pe.esc) + ')');
  });
  draftsHere.forEach(function (lang) {
    const d = byKey['draft-welcome:' + lang];
    ok(!!d && d.open.hidden === false && d.open.focusIn === true && d.open.active === 'draftModalOk', lang + ': the draft notice shown while choosing a language must put focus on OK');
    ok(!!d && d.trap.length === 0, lang + ': Tab must stay inside the draft notice during welcome (' + JSON.stringify(d && d.trap) + ')');
    ok(!!d && d.esc.hidden === true && d.esc.visible === true && d.esc.inWelcome === true, lang + ': Escape must close the draft notice during welcome and return focus to a visible control in the welcome card (' + JSON.stringify(d && d.esc) + ')');
    const d2 = byKey['draft-after-start:' + lang];
    ok(!!d2 && d2.trap.length === 0, lang + ': Tab must stay inside the draft notice shown after starting (' + JSON.stringify(d2 && d2.trap) + ')');
    ok(!!d2 && d2.esc.hidden === true && d2.esc.onLangToggle === true && d2.esc.focusVisible === true, lang + ': Escape after starting must return focus to the visible language button, not the hidden welcome button (' + JSON.stringify(d2 && d2.esc) + ')');
  });

  section('browser-sales');
  runLangs.forEach(function (lang) {
    const s = res.sales[lang] || {};
    const e = s.empty || {}, inv = s.invalid || {}, sv = s.saved || {}, cmp = s.compare || {}, de = s.deleted || {};
    const expSaved = tOf(lang, 'sales.saved'), expDeleted = tOf(lang, 'sales.deleted');
    ok(e.heading === tOf(lang, 'sales.title') && e.active === true && e.addText === tOf(lang, 'sales.addFirst'), lang + ': the empty tab must be headed "' + tOf(lang, 'sales.title') + '" and offer "' + tOf(lang, 'sales.addFirst') + '" (got ' + JSON.stringify([e.heading, e.addText]) + ')');
    ok(e.rows === 0 && e.sum30.join(',') === '0,0,0' && e.sumAll.join(',') === '0,0,0' && e.period30 === tOf(lang, 'sales.period30') && e.periodAll === tOf(lang, 'sales.periodAll'), lang + ': with no sales the summary must read zero for the last 30 days and all time, with the right period labels (' + JSON.stringify([e.sum30, e.sumAll, e.period30, e.periodAll]) + ')');
    ok(e.cols.join('|') === [tOf(lang, 'sales.colSales'), tOf(lang, 'sales.colKg'), tOf(lang, 'sales.colKes')].join('|'), lang + ': the summary table must label its three columns (' + JSON.stringify(e.cols) + ')');
    ok(e.shareNone === true && e.shareNoneText === tOf(lang, 'sales.shareNone') && e.shareLinks === 0 && e.shareNoteHidden === true, lang + ': with no sales the share card must show only "' + tOf(lang, 'sales.shareNone') + '" and no share links (' + JSON.stringify([e.shareNoneText, e.shareLinks]) + ')');
    ok(inv.kgErr === tOf(lang, 'sales.errKg') && inv.kgHidden === false && inv.priceErr === tOf(lang, 'sales.errPrice') && inv.priceHidden === false && inv.active === 'saleKg' && inv.rows === 0, lang + ': submitting an empty form must show the kg and price errors, move focus to kg and save nothing (' + JSON.stringify(inv) + ')');
    ok(sv.live === expSaved && sv.status === expSaved && sv.statusHidden === false, lang + ': saving must announce "' + expSaved + '" politely and show it under the form (' + JSON.stringify([sv.live, sv.status]) + ')');
    ok(sv.rows === 1 && sv.labels.join('|') === [tOf(lang, 'sales.colCrop'), tOf(lang, 'sales.colKg'), tOf(lang, 'sales.colPrice'), tOf(lang, 'sales.colTotal'), tOf(lang, 'sales.colDate')].join('|'), lang + ': the saved row must label crop, kg, KES per kg, total and date (' + JSON.stringify(sv.labels) + ')');
    ok(sv.values && sv.values[0] === tOf(lang, 'crops.maize') && sv.values[1] === '20' && sv.values[2] === '62' && sv.values[3] === '1,240' && sv.values[4] === sv.todayDate && /^\d{4}-\d{2}-\d{2}$/.test(String(s.date)), lang + ': the saved row must show Maize, 20, 62, 1,240 and today\'s date ' + JSON.stringify(sv.todayDate) + ' (got ' + JSON.stringify(sv.values) + ', date ' + JSON.stringify(s.date) + ')');
    ok(sv.sum30.join(',') === '1,20,1,240' && sv.sumAll.join(',') === '1,20,1,240', lang + ': after saving 20 kg at 62 KES, both summary periods must read 1 sale, 20 kg, 1,240 KES (got ' + JSON.stringify([sv.sum30, sv.sumAll]) + ')');
    ok(sv.delText === tOf(lang, 'sales.delete') && String(sv.delAria).indexOf('20') !== -1 && String(sv.delAria).indexOf(tOf(lang, 'crops.maize')) !== -1 && sv.delH >= 48, lang + ': the row Delete button must be at least 48 px tall, say "' + tOf(lang, 'sales.delete') + '" and have an aria-label naming the sale (height ' + sv.delH + ', label ' + JSON.stringify(sv.delAria) + ')');
    ok(Array.isArray(sv.stored) && sv.stored.length === 1 && sv.stored[0].crop === 'maize' && sv.stored[0].kg === 20 && sv.stored[0].price === 62 && sv.stored[0].date === s.date && sv.storedKey === JSON.stringify(sv.stored), lang + ': the sale must be stored on the phone under mavuno.v1.sales with crop, kg, price and date (' + String(sv.storedKey).slice(0, 120) + ')');
    const expLog = [
      tOf(lang, 'sales.shareHeading'),
      fill(tOf(lang, 'sales.shareLine'), { date: sv.todayDate, crop: tOf(lang, 'crops.maize'), kg: '20', price: '62', total: '1,240' }),
      '',
      fill(tOf(lang, 'sales.shareLast30'), { n: '1', kg: '20', total: '1,240' }),
      fill(tOf(lang, 'sales.shareAll'), { n: '1', kg: '20', total: '1,240' }),
      tOf(lang, 'sales.shareFoot')
    ].join('\n');
    let waText = '';
    try { waText = sv.wa.indexOf('https://wa.me/?text=') === 0 ? decodeURIComponent(sv.wa.slice('https://wa.me/?text='.length)) : ''; } catch (err) { waText = ''; }
    ok(waText === expLog, lang + ': the WhatsApp share link must carry the whole log as plain text: heading, one line for the sale, the two totals and the plain footer (got ' + JSON.stringify(waText.slice(0, 160)) + ')');
    let smsBody = '';
    try { smsBody = sv.sms.indexOf('sms:') === 0 ? decodeURIComponent(sv.sms.replace(/^sms:[^?]*\?/, '').replace(/^body=/, '')) : ''; } catch (err) { smsBody = ''; }
    ok(smsBody === expLog && sv.shareNoteHidden === false && sv.shareNone === false, lang + ': the SMS share link must carry the same log text and the share note must be visible (' + JSON.stringify(String(sv.sms).slice(0, 80)) + ')');
    ok(!/undefined|null|NaN/.test(waText), lang + ': the shared log must not contain missing values or invented numbers');
    ok(cmp.maizeBox === true && cmp.maize.indexOf('62') !== -1 && cmp.maize.indexOf('55') !== -1 && cmp.maize.indexOf('Kibuye') !== -1 && cmp.maize.indexOf(tOf(lang, 'sales.compareNote')) !== -1, lang + ': after selling maize, the maize price screen must show the own-sold-price line (62 KES, about 55 KES WFP, Kibuye) and the own-record note (' + JSON.stringify(String(cmp.maize).slice(0, 180)) + ')');
    ok(cmp.tomatoBox === false && cmp.tomato === '', lang + ': with no tomato sale, the tomato price screen must show no comparison box at all (got ' + JSON.stringify(cmp.tomato) + ')');
    ok(s.deleteReopened === true, lang + ': Enter on Delete after Escape must reopen the sheet with focus on "Keep sale" again');
    ok(de.live === expDeleted && de.status === expDeleted && de.sheetHidden === true, lang + ': confirming must announce "' + expDeleted + '" politely, show it under the form and close the sheet (' + JSON.stringify([de.live, de.status, de.sheetHidden]) + ')');
    ok(de.rows === 0 && de.emptyBack === true && de.addText === tOf(lang, 'sales.addFirst') && de.activeId === 'salesListTitle' && de.stored === '[]', lang + ': after deleting, the empty state must return, the focus must move to the Saved sales heading (got ' + JSON.stringify(de.activeId) + ') and nothing may be left in storage (' + JSON.stringify(String(de.stored).slice(0, 40)) + ')');
    ok(de.sum30.join(',') === '0,0,0' && de.sumAll.join(',') === '0,0,0' && de.shareNone === true, lang + ': after deleting the only sale, the totals must be zero again and the share links must be gone (' + JSON.stringify([de.sum30, de.sumAll]) + ')');
  });

  section('browser-price-share');
  runLangs.forEach(function (lang) {
    const ps = (res.priceShare || {})[lang] || {};
    const m = ps.main || {}, e = ps.empty || {}, mc = ps.mainClosed || {}, ec = ps.emptyClosed || {};
    const expSummary = tOf(lang, 'prices.shareHeading') + '\n' + SHARE_LINES_BY_LANG[lang].join('\n') + '\n\n' + tOf(lang, 'prices.shareFoot');
    ok(m.btnHidden === false && m.btnH >= 48 && m.btnW >= 200 && m.btnText === tOf(lang, 'prices.shareBtn') && m.btnAria === tOf(lang, 'prices.shareBtnAria') && m.btnLabel === true, lang + ': the Share prices button must be visible, at least 48 px tall, with the visible label and aria-label (' + JSON.stringify([m.btnHidden, m.btnH, m.btnW, m.btnText, m.btnAria]) + ')');
    ok(m.hidden === false && m.focusIn === true && m.active === 'priceShareClose', lang + ': Enter on Share prices must open the sheet with focus on Close (got ' + JSON.stringify([m.hidden, m.focusIn, m.active]) + ')');
    ok(m.title === tOf(lang, 'prices.shareBtn') && m.intro === tOf(lang, 'prices.shareIntro') && m.label === tOf(lang, 'prices.shareSummaryLabel'), lang + ': the sheet title, intro and summary label must be in ' + lang + ' (got ' + JSON.stringify([m.title, m.intro, m.label]) + ')');
    ok(m.noneShown === false && m.cls === 'price-share-text' && m.summary === expSummary, lang + ': the summary must list the newest stored WFP price for maize and tomatoes with the as-of date and the plain WFP disclaimer (got ' + JSON.stringify(String(m.summary).slice(0, 240)) + ')');
    const dateBit = (SHARE_LINES_BY_LANG[lang][0].match(/15 \w+ 2026/) || [''])[0];
    ok(dateBit.length > 0 && String(m.summary).indexOf('4,940') !== -1 && String(m.summary).indexOf('8,448') !== -1 && String(m.summary).indexOf(dateBit) !== -1 && String(m.summary).indexOf('Kibuye') !== -1, lang + ': the summary must show both stored prices (4,940 and 8,448), the market Kibuye and the as-of date ' + dateBit + ' (' + JSON.stringify(String(m.summary).slice(0, 200)) + ')');
    const nums = String(m.summary).match(/\d[\d,]*(?:\.\d+)?/g) || [];
    ok(!/NaN|undefined|null|Infinity/.test(String(m.summary)) && nums.length > 0 && nums.every(function (n) { return ['4,940', '90', '15', '2026', '8,448', '64'].indexOf(n) !== -1; }), lang + ': the summary must not invent numbers or contain missing values (numbers: ' + nums.join(' / ') + ')');
    ok(m.links === 2 && String(m.wa).indexOf('https://wa.me/?text=') === 0 && String(m.sms).indexOf('sms:') === 0 && m.waAria === tOf(lang, 'prices.shareWaAria') && m.smsAria === tOf(lang, 'prices.shareSmsAria') && m.linkMinH >= 48, lang + ': the sheet must offer exactly the one-tap WhatsApp and SMS links, named in ' + lang + ', at least 48 px tall (got ' + JSON.stringify([m.links, m.waAria, m.smsAria, m.linkMinH]) + ')');
    let waOut = '', smsOut = '';
    try { waOut = decodeURIComponent(String(m.wa).slice('https://wa.me/?text='.length)); } catch (err) {}
    try { smsOut = decodeURIComponent(String(m.sms).replace(/^sms:[^?]*\?/, '').replace(/^body=/, '')); } catch (err) {}
    ok(waOut === expSummary && smsOut === expSummary, lang + ': the WhatsApp and SMS links must carry the same plain-text summary as the sheet (got ' + JSON.stringify(waOut.slice(0, 120)) + ')');
    ok(m.live === tOf(lang, 'prices.shareOpened') && m.liveRole === 'status' && m.liveAttr === 'polite', lang + ': the polite status region must announce "' + tOf(lang, 'prices.shareOpened') + '" when the sheet opens (got ' + JSON.stringify([m.live, m.liveRole, m.liveAttr]) + ')');
    ok(mc.hidden === true && mc.onBtn === true && mc.stateOpen === false, lang + ': Escape must close the share sheet and return focus to the Share prices button (' + JSON.stringify(mc) + ')');
    ok(e.region === 'ug' && e.hidden === false && e.focusIn === true && e.active === 'priceShareClose', lang + ': with a country that has no stored prices, the sheet must still open with focus on Close (' + JSON.stringify([e.region, e.hidden, e.focusIn, e.active]) + ')');
    ok(e.noneShown === true && e.summaryShown === false && e.noneText === tOf(lang, 'prices.shareNone') && e.summary === tOf(lang, 'prices.shareNone'), lang + ': the empty state must show only "' + tOf(lang, 'prices.shareNone') + '" instead of zeros (got ' + JSON.stringify(String(e.summary).slice(0, 120)) + ')');
    ok(e.links === 0 && e.linksHtml === '' && !/\d/.test(String(e.summary)), lang + ': the empty state must show no numbers and no share links (got ' + JSON.stringify([e.links, String(e.summary).slice(0, 80)]) + ')');
    ok(e.live === tOf(lang, 'prices.shareOpened') && e.liveRole === 'status' && e.liveAttr === 'polite', lang + ': the polite status region must announce the opened status in the empty state too (got ' + JSON.stringify(e.live) + ')');
    ok(ec.hidden === true && ec.onBtn === true && ec.stateOpen === false && ps.regionBack === 'ke', lang + ': Escape must close the empty-state sheet, return focus and leave the country back on Kenya (' + JSON.stringify(ec) + ')');
  });

  if (withEn) {
  section('browser-enter-space');
  const es = res.enterSpace;
  ok(!!es.ringShots && es.ringShots.hitSell > 0 && es.ringShots.openedByEnter === true, 'Tab must reach a sell-store button and Enter must open the panel (tabs needed: ' + (es.ringShots && es.ringShots.hitSell) + ')');
  ok(!!es.ringShots && es.ringShots.hitTab > 0 && es.ringShots.onHarvest === true && es.ringShots.hitQty > 0, 'Tab must reach the Harvest tab and the harvest amount field (tabs needed: ' + JSON.stringify(es.ringShots) + ')');
  ok(es.langSpaceOpen === true && es.langSpaceClosedFocus === true, 'Space on the language button must open the sheet and Escape must return focus');
  ok(es.sellSpaceOpen === true && es.sellSpaceClosedFocus === true, 'Space on a sell-store button must open the panel and Escape must return focus to that button');
  ok(es.tabSpace === true && es.tabEnter === true, 'Space and Enter must both switch tab views');
  ok(es.segSpace === true && es.segEnter === true, 'Space and Enter must both pick a crop on the aria-pressed choice buttons');
  ok(es.sizeBefore === 'xlarge' && es.sizeAfterEnter !== 'xlarge' && es.sizeAfterSpace !== es.sizeAfterEnter, 'Enter and Space must both change the text size (got ' + [es.sizeBefore, es.sizeAfterEnter, es.sizeAfterSpace].join(' -> ') + ')');
  ok(!!es.readEnter && es.readEnter.status === 'Reading aloud' && es.readEnter.pressed === 'true' && es.readEnter.speaking === true && es.readEnter.spoke.length > 0, 'Enter on "Hear this page" must start reading and politely announce "Reading aloud" (' + JSON.stringify(es.readEnter) + ')');
  ok(!!es.readSpaceStop && es.readSpaceStop.status === 'Reading stopped' && es.readSpaceStop.pressed === 'false' && es.readSpaceStop.speaking === false && es.readSpaceStop.cancelled >= 1, 'Space on the same button must stop reading and politely announce "Reading stopped" (' + JSON.stringify(es.readSpaceStop) + ')');
  ok(!!es.readSpaceStart && es.readSpaceStart.status === 'Reading aloud' && es.readSpaceStart.speaking === true, 'Space must start reading again and announce "Reading aloud" again (' + JSON.stringify(es.readSpaceStart) + ')');
  ok(!!es.readEnterStop && es.readEnterStop.status === 'Reading stopped' && es.readEnterStop.speaking === false, 'Enter must stop reading and announce "Reading stopped" (' + JSON.stringify(es.readEnterStop) + ')');
  ok(!!es.readRestart && es.readRestart.status === 'Reading aloud' && es.readRestart.speaking === true, 'the same words announced a second time must be written to the region again (' + JSON.stringify(es.readRestart) + ')');
  ok(es.shareSpaceOpen === true && es.shareSpaceClosedFocus === true, 'Space on Share prices must open the sheet with focus on Close, and Space on Close must close it and return focus');
  ok(es.shareTabHit > 0, 'Tab must reach the Share prices button (tabs needed: ' + es.shareTabHit + ')');
  ok(!!es.pricesRead && es.pricesRead.status === 'Reading aloud' && es.pricesRead.pressed === 'true' && es.pricesRead.speaking === true && es.pricesRead.spoke.length > 0, 'Enter on "Hear this page" on Prices must start reading and politely announce "Reading aloud" (' + JSON.stringify(es.pricesRead) + ')');
  ok(!!es.pricesReadStop && es.pricesReadStop.status === 'Reading stopped' && es.pricesReadStop.pressed === 'false' && es.pricesReadStop.speaking === false && es.pricesReadStop.cancelled >= 1, 'Space on the same button must stop reading and politely announce "Reading stopped" (' + JSON.stringify(es.pricesReadStop) + ')');

  section('browser-live');
  const lv = res.live;
  ok(!!lv.offline && lv.offline.onLine === false && lv.offline.bannerHidden === false && lv.offline.bannerText === STR.en.offlineBanner, 'going offline must show the offline banner as before (' + JSON.stringify(lv.offline) + ')');
  ok(lv.queueBefore === '', 'the queue region must be empty before anything is saved (got ' + JSON.stringify(lv.queueBefore) + ')');
  ok(!!lv.queueOne && lv.queueOne.queue === 'Waiting to send: 1', 'saving one price offline must politely announce "Waiting to send: 1" (got ' + JSON.stringify(lv.queueOne && lv.queueOne.queue) + ')');
  ok(!!lv.queueOne && lv.queueOne.statusHidden === false && lv.queueOne.status === STR.en.offlineQueue.savedPrice && lv.queueOne.listHasPendingLabel === true && lv.queueOne.pendingCount === 1, 'the visible "Saved on this phone, not sent yet" line and pill must still appear on the saved price card (' + JSON.stringify(lv.queueOne) + ')');
  ok(!!lv.queueTwo && lv.queueTwo.queue === 'Waiting to send: 2' && lv.queueTwo.pendingCount === 2, 'saving a second price offline must announce "Waiting to send: 2" (got ' + JSON.stringify(lv.queueTwo) + ')');
  ok(!!lv.afterSync && lv.afterSync.queue === '' && lv.afterSync.pendingCount === 0 && lv.afterSync.bannerHidden === true, 'after coming back online and syncing, the queue region must go quiet and the banner must hide (' + JSON.stringify(lv.afterSync) + ')');
  ok(!!lv.afterSync && lv.afterSync.toastHidden === false && lv.afterSync.toastText === STR.en.offlineQueue.synced, 'coming back online must still show the polite "ready" toast (' + JSON.stringify(lv.afterSync && lv.afterSync.toastText) + ')');

  section('browser-desktop');
  [768, 1280].forEach(function (w) {
    const d = res.desktop[w];
    ok(!!d && d.walkStops >= 60, 'at ' + w + ' px the Tab walks over home, prices, sales and harvest must reach at least 60 controls (got ' + (d && d.walkStops) + ')');
  });
  /* 6 screenshots per language (4 sales + 2 share-prices), plus the Round 17/19 shots a run still takes for its languages (7 for en, 1 for sw, 1 for so). */
  const expShots = 6 * runLangs.length + (withEn ? 7 : 0) + (runLangs.indexOf('sw') !== -1 ? 1 : 0) + (runLangs.indexOf('so') !== -1 ? 1 : 0);
  if (argv.shots) ok(res.shots.length === expShots, expShots + ' screenshots must be saved to ' + argv.shots + ' by this run (got ' + res.shots.length + ')');
  else out.skipped.push('screenshots not saved (no --shots given)');
  }

  section('browser-errors');
  ok(res.errors.length === 0, 'no page errors or console errors in any run (' + JSON.stringify(res.errors.slice(0, 4)) + ')');
}

/* Merge one --lang run into the check file: static + sandbox sections are counted once (they are
   the same in every run), browser sections are summed over languages, and a `merged` section
   re-checks the combined evidence saved in the audit file. */
function fmtCount(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function mergeCheck(prev, cur, lang, audit) {
  const m = (prev && prev.round === 19 && prev.mode === 'per-language' && prev.languages) ? prev : { round: 19, mode: 'per-language', languages: {} };
  m.languages[lang] = { checks: cur.checks, passed: cur.passed, failures: cur.failures.slice(), sections: cur.sections, info: cur.info, skipped: cur.skipped.slice() };
  const order = LANGS.filter(function (c) { return !!m.languages[c]; });
  const isBrowser = function (k) { return /^browser-/.test(k); };
  const first = m.languages[order[0]];
  const sections = {}; const failures = []; const skipped = new Set();
  Object.keys(first.sections).forEach(function (k) { if (!isBrowser(k)) sections[k] = { checks: first.sections[k].checks, passed: first.sections[k].passed }; });
  first.failures.forEach(function (f) { if (!/^\[browser-/.test(f)) failures.push(f); });
  order.forEach(function (c) {
    const e = m.languages[c];
    e.failures.forEach(function (f) { if (/^\[browser-/.test(f)) failures.push('[' + c + '] ' + f); });
    Object.keys(e.sections).forEach(function (k) {
      if (!isBrowser(k)) return;
      if (!sections[k]) sections[k] = { checks: 0, passed: 0 };
      sections[k].checks += e.sections[k].checks; sections[k].passed += e.sections[k].passed;
    });
    e.skipped.forEach(function (s) { skipped.add(s); });
  });
  const merged = [];
  function mk(cond, msg) { merged.push({ cond: !!cond, msg: msg }); }
  if (audit) {
    const walksMain = audit.walks.filter(function (w) { return !/^w(768|1280) /.test(w.label); });
    const deskWalks = audit.walks.filter(function (w) { return /^w(768|1280) /.test(w.label); });
    const stopsMain = walksMain.reduce(function (a, w) { return a + w.count; }, 0);
    const stopsDesk = deskWalks.reduce(function (a, w) { return a + w.count; }, 0);
    const hasEn = !!audit.runs.en;
    const drafts = order.filter(function (c) { return DRAFT.indexOf(c) !== -1; });
    mk(audit.contrast.total >= 80 * order.length / 7 && audit.contrast.failing === 0, 'merged contrast: ' + audit.contrast.passing + '/' + audit.contrast.total + ' measured colour pairs pass across ' + order.join(','));
    mk(audit.screensAudited.mobile === 18 * order.length + drafts.length, 'merged screens: ' + audit.screensAudited.mobile + ' mobile screens audited for ' + order.join(',') + ' (' + (18 * order.length + drafts.length) + ' expected)');
    mk(audit.screensAudited.desktop === (hasEn ? 8 : 0), 'merged screens: ' + audit.screensAudited.desktop + ' desktop screens audited (768/1280 px, English)');
    mk(walksMain.length === 10 * order.length && stopsMain >= 180 * order.length, 'merged keyboard: ' + walksMain.length + ' real Tab walks, ' + stopsMain + ' focused stops (' + (10 * order.length) + ' walks and at least ' + (180 * order.length) + ' stops expected)');
    mk(deskWalks.length === (hasEn ? 8 : 0) && stopsDesk >= (hasEn ? 140 : 0), 'merged keyboard (768/1280 px): ' + deskWalks.length + ' walks, ' + stopsDesk + ' focused stops');
    mk(audit.focusRingFailures.length === 0 && audit.tabOrderFailures.length === 0, 'merged keyboard: 0 focus-ring failures and 0 tab-order failures');
    mk(audit.headingFailures.length === 0 && audit.imageFailures.length === 0 && audit.labelFailures.length === 0 && audit.nameFailures.length === 0 && audit.overflowFailures.length === 0, 'merged semantics: 0 heading, image, label, name or overflow failures');
    let dlgBad = 0;
    (audit.dialogs || []).forEach(function (d) {
      const trapOk = Array.isArray(d.trap) && d.trap.length === 0;
      const esc = d.esc || {};
      if (d.name === 'draft-after-start') { if (!(trapOk && esc.hidden === true && esc.onLangToggle === true && esc.focusVisible === true)) dlgBad++; return; }
      const openOk = !!(d.open && d.open.hidden === false && d.open.focusIn === true);
      const escOk = esc.hidden === true && (esc.onToggle === true || esc.onTrigger === true || esc.onHelp === true || esc.onBtn === true || (esc.visible === true && esc.inWelcome === true));
      if (!(openOk && trapOk && escOk)) dlgBad++;
    });
    const expDlg = 6 * order.length + 2 * drafts.length;
    mk(dlgBad === 0 && audit.dialogs.length === expDlg, 'merged dialogs: ' + audit.dialogs.length + ' of ' + expDlg + ' keyboard open/Tab/Escape checks pass, ' + dlgBad + ' problems');
    let salesBad = 0;
    order.forEach(function (c) {
      const x = audit.sales && audit.sales[c];
      if (!x || !x.empty || x.empty.active !== true || !x.saved || x.saved.rows !== 1 || x.saved.live !== tOf(c, 'sales.saved') || !x.compare || x.compare.tomatoBox !== false || String(x.compare.maize || '').indexOf(tOf(c, 'sales.compareNote')) === -1 || !x.deleted || x.deleted.live !== tOf(c, 'sales.deleted') || x.deleted.rows !== 0 || x.deleted.emptyBack !== true || x.deleted.activeId !== 'salesListTitle') salesBad++;
    });
    mk(salesBad === 0, 'merged sales: ' + (order.length - salesBad) + ' of ' + order.length + ' languages saved, compared, shared and deleted a sale cleanly');
    let psBad = 0;
    order.forEach(function (c) {
      const x = audit.priceShare && audit.priceShare[c];
      const m = x && x.main, e = x && x.empty, xc = x && x.mainClosed, ec = x && x.emptyClosed;
      const expText = tOf(c, 'prices.shareHeading') + '\n' + SHARE_LINES_BY_LANG[c].join('\n') + '\n\n' + tOf(c, 'prices.shareFoot');
      if (!x || !m || m.hidden !== false || m.focusIn !== true || m.active !== 'priceShareClose' || m.summary !== expText || m.noneShown !== false || m.links !== 2 || m.live !== tOf(c, 'prices.shareOpened') || !xc || xc.hidden !== true || xc.onBtn !== true) psBad++;
      if (!e || e.region !== 'ug' || e.hidden !== false || e.focusIn !== true || e.active !== 'priceShareClose' || e.noneText !== tOf(c, 'prices.shareNone') || e.summaryShown !== false || e.links !== 0 || e.live !== tOf(c, 'prices.shareOpened') || !ec || ec.hidden !== true || ec.onBtn !== true) psBad++;
    });
    mk(psBad === 0, 'merged share prices: ' + (2 * order.length - psBad) + ' of ' + (2 * order.length) + ' language checks (summary with stored prices, empty state with no numbers or links, focus return and live region) pass');
    mk(!hasEn || !!(audit.live && audit.live.queueOne && audit.live.queueOne.queue === 'Waiting to send: 1' && audit.live.queueTwo && audit.live.queueTwo.queue === 'Waiting to send: 2' && audit.live.afterSync && audit.live.afterSync.queue === ''), 'merged live regions: the queue announces 1, then 2, then goes quiet after sync');
    mk(!hasEn || !!(audit.enterSpace && audit.enterSpace.readEnter && audit.enterSpace.readEnter.status === 'Reading aloud' && audit.enterSpace.readSpaceStop && audit.enterSpace.readSpaceStop.status === 'Reading stopped' && audit.enterSpace.readRestart && audit.enterSpace.readRestart.status === 'Reading aloud'), 'merged live regions: reading aloud announces start, stop and start again');
    mk(audit.pageErrors.length === 0, 'merged page errors: 0 across all runs');
    const expShotsAll = 6 * order.length + (hasEn ? 7 : 0) + (order.indexOf('sw') !== -1 ? 1 : 0) + (order.indexOf('so') !== -1 ? 1 : 0);
    if (audit.screenshots.length || argv.shots) mk(audit.screenshots.length === expShotsAll, 'merged screenshots: ' + audit.screenshots.length + ' of ' + expShotsAll + ' saved (6 per language plus the focus-ring/live shots)');
  }
  sections.merged = { checks: merged.length, passed: merged.filter(function (x) { return x.cond; }).length };
  merged.forEach(function (x) { if (!x.cond) failures.push('[merged] ' + x.msg); });
  let checks = 0, passed = 0;
  Object.keys(sections).forEach(function (k) { checks += sections[k].checks; passed += sections[k].passed; });
  /* The README must quote this exact final count; checked once every browser language has run. */
  if (audit && LANGS.every(function (c) { return order.indexOf(c) !== -1; })) {
    const readmeNow = fs.existsSync('download/README.md') ? fs.readFileSync('download/README.md', 'utf8') : '';
    const rm = readmeNow.match(/r19 (\d[\d,]*\/\d[\d,]*)/);
    const want = fmtCount(passed + 1) + '/' + fmtCount(checks + 1);
    const cond = !!rm && rm[1] === want;
    sections.merged.checks++; checks++;
    if (cond) { sections.merged.passed++; passed++; } else failures.push('[merged] download/README.md must quote the final r19 count ' + want + ' (found ' + (rm ? rm[1] : 'none') + ')');
  }
  m.sections = sections; m.checks = checks; m.passed = passed; m.failures = failures;
  m.skipped = Array.from(skipped);
  m.runs = order;
  m.info = { languages: order, mergedSoFar: audit ? { contrast: audit.contrast, screens: audit.screensAudited, walks: audit.walks.length, walkStops: audit.walks.reduce(function (a, w) { return a + w.count; }, 0), screenshots: audit.screenshots.length, pairs: audit.contrast.total, salesLangs: Object.keys(audit.sales || {}), priceShareLangs: Object.keys(audit.priceShare || {}) } : null };
  return m;
}

(async function main() {
  try {
    staticChecks();
    sandboxChecks();
    if (argv['no-browser']) out.skipped.push('browser part skipped by --no-browser');
    else await runBrowser();
  } catch (e) {
    out.failures.push('[crash] ' + String(e && e.stack ? e.stack : e).slice(0, 900));
  }
  let result = out;
  const lang = argv.lang && argv.lang !== 'all' ? String(argv.lang) : '';
  if (lang && LANGS.indexOf(lang) !== -1) {
    const prev = argv.out && fs.existsSync(String(argv.out)) ? readJson(String(argv.out)) : null;
    const audit = argv.audit && fs.existsSync(String(argv.audit)) ? readJson(String(argv.audit)) : null;
    result = mergeCheck(prev, out, lang, audit);
  }
  const text = JSON.stringify(result, null, 1);
  if (argv.out) { try { fs.writeFileSync(String(argv.out), text); } catch (e) { /* ignore */ } }
  console.log('r19-check: ' + result.passed + '/' + result.checks + ' passed, ' + result.failures.length + ' failed' + (result.mode === 'per-language' ? ' (merged runs: ' + result.runs.join(',') + ')' : ''));
  for (const k of Object.keys(result.sections)) console.log('  ' + k + ': ' + result.sections[k].passed + '/' + result.sections[k].checks);
  if (result.skipped && result.skipped.length) console.log('  skipped: ' + result.skipped.join('; '));
  if (!argv.out) console.log('info: ' + JSON.stringify(result.info));
  if (result.failures.length) {
    console.log('FAILURES:');
    result.failures.slice(0, 80).forEach(function (f) { console.log('  - ' + f); });
  }
  process.exit(result.failures.length ? 1 : 0);
})();

/* @@MAIN@@ */
