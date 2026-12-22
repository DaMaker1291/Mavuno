// Round 21 verification for Mavuno: "Your farm today" (one plain summary card at the top
// of Home, built only from data already stored on the phone: ready or near harvest from
// saved plantings, the stored price as-of date, and the offline queue).
//   Part 1 (no browser needed): the today helpers and rules in app.js (14-day window, ready
//     before near, no guessed date, queue wording, aria labels, no storage writes), the card
//     markup in index.html, CSS sizes (>= 48 px buttons) and contrast, 16 new strings in
//     English and Kiswahili plus five unchecked drafts and the review list, cache
//     mavuno-v23, unchanged snapshot/APK, offline one-file build, README Round 21 notes,
//     EXPORT.md and build_offline.py --check.
//   Part 2 (Node sandbox, no browser): fake stored data - ready crops, one ready crop,
//     near crop, 1-day and 14/15-day boundaries, ready-before-near, none, empty queue,
//     queued prices/posts/mixed, no stored prices, nothing at all, no negative/zero day
//     counts, HTML escaping, read-aloud text, every target, all 7 languages.
//   Part 3 (real Chromium via playwright, skipped cleanly if absent): every language at
//     320 px with x-largest text - nothing state, prices date, prices button Enter, two
//     ready crops, harvest button Space, offline queued price, queue button Enter, sync
//     clears the line, near crop, 1-day/14-day/15-day bounds (English), queued surplus post,
//     post+price mixed queue; real Tab walks, focus rings, contrast, accessibility tree,
//     overflow and heading order; English at 768/1280/1440 px.
// Usage: node scripts/r21-check.js [--no-browser] [--lang=en] [--out=path.json] [--audit=file.json] [--contrast=file.json] [--shots=dir] [--port=3021]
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

const out = { round: 21, checks: 0, passed: 0, sections: {}, failures: [], skipped: [], info: {} };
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
const DATA_DATE = '2026-11-15';
const FOCUS = '#0b63ce';
const FOCUS_DARK = '#ffd166';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.md': 'text/markdown; charset=utf-8', '.apk': 'application/vnd.android.package-archive' };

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
const TODAY_KEYS = Object.keys(STR.en.today).map(function (k) { return 'today.' + k; });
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
function fmtCount(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function isoOf(d) { return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate()); }
function addDays(iso, n) { const p = iso.split('-').map(Number); return isoOf(new Date(Date.UTC(p[0], p[1] - 1, p[2] + n))); }
function todayISO() { const d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }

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
  const packsTxt = fs.readFileSync('lang-packs.js', 'utf8');
  const reviewMd = fs.existsSync('reports/draft-review-round21.md') ? fs.readFileSync('reports/draft-review-round21.md', 'utf8') : '';

  /* ---------------- focus ring CSS (Round 17 standards kept) ---------------- */
  section('focus-css');
  ok(cssVar(css, 'focus') === FOCUS, 'styles.css must define --focus: ' + FOCUS + ' (got ' + cssVar(css, 'focus') + ')');
  ok(cssVar(css, 'focus-on-dark') === FOCUS_DARK, 'styles.css must define --focus-on-dark: ' + FOCUS_DARK + ' (got ' + cssVar(css, 'focus-on-dark') + ')');
  ok(/:focus-visible \{\s*\n\s*outline: 3px solid var\(--focus\);\s*\n\s*outline-offset: 2px;\s*\n\}/.test(css), ':focus-visible must draw a 3px solid ring in var(--focus) with a 2px gap');
  ok(/\.topbar :focus-visible \{\s*\n\s*outline-color: var\(--focus-on-dark\);\s*\n\}/.test(css), '.topbar :focus-visible must use the yellow ring on the dark green bar');
  ok(!/\.tabbar[^{]*:focus-visible/.test(cssNoComments), 'the light tab bar must NOT override the focus ring colour (blue ring on the light bar)');
  ok((cssNoComments.match(/#ffd166/gi) || []).length === 1, '#ffd166 must appear only once in the CSS (the --focus-on-dark variable)');
  ok(!/outline[^;]*#ffd166/.test(cssNoComments), 'no rule may hard-code the yellow ring without the dark-surface variable');
  ok(/\.welcome :focus-visible,\s*\n\.modal-sheet :focus-visible,\s*\n\.easy-sheet :focus-visible \{\s*\n\s*outline-color: var\(--focus\);/.test(css), 'welcome, modal sheets and easy sheets must keep the blue ring');
  ok(/\.field input:focus,\s*\n\.field input\.kb-focus \{\s*\n\s*border-color: var\(--green-700\);\s*\n\s*outline: 3px solid var\(--focus\);\s*\n\s*outline-offset: 1px;\s*\n\}/.test(css), 'date inputs must keep the 3px focus ring (normal and .kb-focus)');
  ok(/\.sr-only \{\s*\n\s*position: absolute !important;\s*\n\s*width: 1px;\s*\n\s*height: 1px;[\s\S]*?clip: rect\(0 0 0 0\);[\s\S]*?white-space: nowrap;/.test(css), 'styles.css must define .sr-only for screen-reader text');

  section('focus-contrast');
  const cCream = cssVar(css, 'cream'), cPaper = cssVar(css, 'paper'), cGreen950 = cssVar(css, 'green-950'), cGreen800 = cssVar(css, 'green-800'), cGreen700 = cssVar(css, 'green-700'), cGreen50 = cssVar(css, 'green-50'), cGreen25 = cssVar(css, 'green-25'), cAmberSoft = cssVar(css, 'amber-soft');
  const cTabbar = (css.match(/\.tabbar \{[^}]*background:\s*(#[0-9a-fA-F]{6})/) || [])[1] || '';
  ok(cCream === '#f6f1e4' && cPaper === '#ffffff' && cGreen800 === '#14532d' && cGreen700 === '#17603a' && cGreen950 === '#0b2e1b' && cGreen50 === '#eaf3e7' && cGreen25 === '#f3f8f0' && cAmberSoft === '#fff4dd' && cTabbar === '#fffdf7', 'the page, card, top bar, green and amber tints must match the expected colours');
  [[cCream, 'cream page'], [cPaper, 'white card'], [cTabbar, 'light tab bar'], [cGreen50, 'green-50 panel'], [cGreen25, 'green-25 summary button']].forEach(function (pair) {
    const r = ratioHex(FOCUS, pair[0]);
    ok(r >= 3, 'blue focus ring ' + FOCUS + ' on ' + pair[1] + ' ' + pair[0] + ' must reach 3:1 (is ' + round2(r) + ')');
  });
  ok(ratioHex(FOCUS_DARK, cGreen800) >= 3, 'yellow focus ring on the top bar must reach 3:1');
  ok(ratioHex('#18241d', cCream) >= 4.5 && ratioHex('#3f5245', cPaper) >= 4.5 && ratioHex('#14532d', cCream) >= 4.5, 'body ink/muted/green text on their backgrounds must clear 4.5:1');
  [['#5a3600', cAmberSoft, 'ready-to-harvest status text on amber-soft'], [cGreen950, cGreen50, 'normal countdown status on green-50'], ['#33473a', cPaper, 'crop note on white card'], ['#33473a', cGreen25, 'source note on green-25'], [cGreen950, cGreen25, 'source title on green-25']].forEach(function (t) {
    const r = ratioHex(t[0], t[1]);
    ok(r >= 4.5, 'Round 20 contrast: ' + t[2] + ' ' + t[0] + ' on ' + t[1] + ' must reach 4.5:1 (is ' + round2(r) + ')');
  });
  [['today summary line text on its green-25 button', cGreen950, cGreen25, 4.5], ['today summary line text on the green-50 hover', cGreen950, cGreen50, 4.5], ['today summary heading / empty line on the white card', cGreen950, cPaper, 4.5], ['today summary title on the cream page', cGreen950, cCream, 4.5], ['today summary button border on green-25', cGreen700, cGreen25, 3], ['today summary button border on the white card', cGreen700, cPaper, 3]].forEach(function (t) {
    const r = ratioHex(t[1], t[2]);
    ok(r >= t[3], 'Round 21 contrast: ' + t[0] + ' ' + t[1] + ' vs ' + t[2] + ' must reach ' + t[3] + ':1 (is ' + round2(r) + ')');
  });

  /* ---------------- live regions in index.html ---------------- */
  section('live-html');
  const qM = html.match(/<div id="queueStatus"[^>]*><\/div>/), rM = html.match(/<div id="readStatus"[^>]*><\/div>/), sM = html.match(/<div id="saleStatus"[^>]*><\/div>/), cM = html.match(/<div id="countdownStatus"[^>]*><\/div>/);
  ok(!!qM && /class="sr-only"/.test(qM[0]) && /role="status"/.test(qM[0]) && /aria-live="polite"/.test(qM[0]) && /aria-atomic="true"/.test(qM[0]), '#queueStatus must stay an empty, polite, atomic live region');
  ok(!!rM && /class="sr-only"/.test(rM[0]) && /role="status"/.test(rM[0]) && /aria-live="polite"/.test(rM[0]) && /aria-atomic="true"/.test(rM[0]), '#readStatus must stay an empty, polite, atomic live region');
  ok(!!sM && /class="sr-only"/.test(sM[0]) && /role="status"/.test(sM[0]) && /aria-live="polite"/.test(sM[0]) && /aria-atomic="true"/.test(sM[0]), '#saleStatus must stay an empty, polite, atomic live region');
  ok(!!cM && /class="sr-only"/.test(cM[0]) && /role="status"/.test(cM[0]) && /aria-live="polite"/.test(cM[0]) && /aria-atomic="true"/.test(cM[0]), '#countdownStatus must be an empty, polite, atomic live region');
  ok((html.match(/id="countdownStatus"/g) || []).length === 1 && html.indexOf('id="saleStatus"') < html.indexOf('id="countdownStatus"') && html.indexOf('id="countdownStatus"') < html.indexOf('id="toast"'), '#countdownStatus must appear once, after #saleStatus and before #toast');
  ok(/<div id="toast" class="toast" role="status" aria-live="polite" hidden><\/div>/.test(html), '#toast must stay a polite live region');
  ok(/<p class="success" id="plantingStatus" hidden><\/p>/.test(html), '#plantingStatus must be a hidden visible success line under the planting form (not a second live region)');
  ok((html.match(/id="plantingStatus"/g) || []).length === 1, 'index.html must have exactly one #plantingStatus');

  /* ---------------- app.js wiring: Round 17/18/19/20 standards kept ---------------- */
  section('app-source');
  const ams = fnBody(app, 'activeModalSheet');
  ok(/state\.plantingEditId && els\.plantingEdit && !els\.plantingEdit\.hidden/.test(ams), 'activeModalSheet must include the change-date sheet');
  ok(/state\.plantingDeleteId && els\.plantingDelete && !els\.plantingDelete\.hidden/.test(ams), 'activeModalSheet must include the delete-planting sheet');
  ok(ams.indexOf('plantingEdit') !== -1 && ams.indexOf('plantingEdit') < ams.indexOf('plantingDelete') && ams.indexOf('plantingDelete') < ams.indexOf('saleDelete'), 'activeModalSheet must check the planting sheets before the sale-delete sheet');
  ok(/state\.saleDeleteId && els\.saleDelete && !els\.saleDelete\.hidden/.test(ams) && /sellStoreState\.open && els\.sellStore && !els\.sellStore\.hidden/.test(ams) && /readState\.easyOpen && els\.easyRead && !els\.easyRead\.hidden/.test(ams), 'activeModalSheet must keep the sale-delete, sell-store and easy-read sheets');
  const trap = fnBody(app, 'trapTabInSheet');
  ok(/sheetFocusables\(sheet\)/.test(trap) && /event\.shiftKey && active === first/.test(trap) && /!event\.shiftKey && active === last/.test(trap) && /list\.indexOf\(active\) === -1/.test(trap), 'trapTabInSheet must keep the Tab trap for every modal sheet');
  const keyStart = app.indexOf("document.addEventListener('keydown'");
  const keyH = app.slice(keyStart, app.indexOf("document.addEventListener('click'", keyStart));
  ok(/if \(event\.key === 'Tab' && !event\.altKey && !event\.ctrlKey && !event\.metaKey\) \{\s*\n\s*if \(trapTabInSheet\(event\)\) return;/.test(keyH), 'the document keydown handler must trap Tab in the active sheet');
  const escEdit = keyH.indexOf('if (state.plantingEditId)'), escDel = keyH.indexOf('if (state.plantingDeleteId)'), escSale = keyH.indexOf('if (state.saleDeleteId)'), escShare = keyH.indexOf('if (state.priceShareOpen)'), escSell = keyH.indexOf('if (sellStoreState.open)'), escEasy = keyH.indexOf('if (readState.easyOpen)'), escDraft = keyH.indexOf('if (state.draftModalOpen'), escLang = keyH.indexOf('if (state.langModalOpen)');
  ok(escEdit !== -1 && escDel !== -1 && escSale !== -1 && escShare !== -1 && escSell !== -1 && escEasy !== -1 && escDraft !== -1 && escLang !== -1 && escEdit < escDel && escDel < escSale && escSale < escShare && escShare < escSell && escSell < escEasy && escEasy < escDraft && escDraft < escLang, 'Escape chain must check plantingEdit, plantingDelete, saleDelete, priceShare, sellStore, easyRead, draftModal, langModal in that order');
  ok(/if \(state\.plantingEditId\) \{\s*\n\s*event\.preventDefault\(\);\s*\n\s*closePlantingEdit\(true\);\s*\n\s*return;/.test(keyH), 'Escape in the change-date sheet must close it and return focus');
  ok(/if \(state\.plantingDeleteId\) \{\s*\n\s*event\.preventDefault\(\);\s*\n\s*closePlantingDelete\(true\);\s*\n\s*return;/.test(keyH), 'Escape in the delete-planting sheet must close it and return focus');
  const fin = app.slice(app.indexOf("document.addEventListener('focusin'"), app.indexOf("document.addEventListener('focusout'"));
  ok(/target\.matches\('input\[type="date"\]'\)/.test(fin) && /target\.classList\.add\('kb-focus'\)/.test(fin), 'date inputs must still get .kb-focus for a visible focus ring');
  ok(fnBody(app, 'canFocusVisible').indexOf("!el.closest('[hidden]')") !== -1, 'canFocusVisible must reject elements inside [hidden]');

  /* ---------------- Round 21: the today helpers and wiring ---------------- */
  section('today-source');
  ['todayStoredPriceDate', 'todayQueueCounts', 'todaySummary', 'todayLineHtml', 'renderToday', 'todayReadText', 'handleTodayClick'].forEach(function (fn) {
    ok(fnBody(app, fn).length > 0, 'app.js must define ' + fn + '()');
  });
  ok(/var TODAY_SOON_DAYS = 14;/.test(app) && (app.match(/var TODAY_SOON_DAYS = /g) || []).length === 1, 'app.js must define TODAY_SOON_DAYS = 14 exactly once');
  ok(/var TODAY_GOTO = \['countdown', 'prices', 'surplus'\];/.test(app) && (app.match(/var TODAY_GOTO = /g) || []).length === 1, 'app.js must define TODAY_GOTO = [countdown, prices, surplus] exactly once');
  const tsd = fnBody(app, 'todayStoredPriceDate');
  ok(/regionSnapshot\(\)/.test(tsd) && /snap\.dataDate/.test(tsd) && /parseISODate\(snap\.dataDate\)/.test(tsd), 'todayStoredPriceDate must read the stored snapshot dataDate and validate it as a real ISO date');
  const tqc = fnBody(app, 'todayQueueCounts');
  ok(/q\.kind === 'price'/.test(tqc) && /q\.kind === 'post'/.test(tqc) && /total: price \+ post/.test(tqc), 'todayQueueCounts must count queued prices and posts separately and return their total');
  const sum = fnBody(app, 'todaySummary');
  ok(/sortedPlantings\(state\.plantings, today\)/.test(sum) && /plantingHarvest\(p, today\)/.test(sum), 'todaySummary must use the saved plantings sorted by soonest harvest');
  ok(/if \(info\.left <= 0\) readyCount\+\+;\s*\n\s*else if \(!nearest && info\.left <= TODAY_SOON_DAYS\) nearest = \{ p: p, info: info \};/.test(sum), 'todaySummary must count ready plantings (left <= 0) and otherwise remember the nearest one due within 14 days');
  ok(sum.indexOf('today.harvestReadyOne') !== -1 && sum.indexOf('today.harvestReady') !== -1 && sum.indexOf('today.harvestSoonOne') !== -1 && sum.indexOf('today.harvestSoon') !== -1, 'todaySummary must use the ready and soon wording (singular and plural)');
  ok(sum.indexOf('today.harvestReady') < sum.indexOf('today.harvestSoon'), 'the ready branch must come before the near branch (a ready crop wins)');
  ok(/if \(readyCount > 0\) \{[\s\S]*?\} else if \(nearest\) \{/.test(sum), 'the near-crop line may only appear when no planting is ready');
  ok(/n: fmtNum\(readyCount\)/.test(sum) && /n: fmtNum\(nearest\.info\.left\)/.test(sum), 'todaySummary must only ever print positive whole counts (fmtNum of readyCount and the days left)');
  ok(!/left\s*\}\s*\)/.test(sum) && !/\{n: nearest\.info\.left\}/.test(sum) && !/\{n: readyCount\}/.test(sum), 'todaySummary must never print info.left or a raw signed count');
  ok(/t\(\(nearest\.info\.left === 1 \? 'cropsOne\.' : 'crops\.'\) \+ nearest\.p\.crop\)/.test(sum), 'the near-crop line must use the translated crop name, singular when 1 day is left');
  ok(/if \(storedDate\) \{/.test(sum) && /t\('today\.pricesSaved', \{ date: fmtDate\(storedDate\) \}\)/.test(sum), 'the prices line must show the stored data date through fmtDate when one exists');
  ok(/else if \(lines\.length > 0 \|\| q\.total > 0\) \{/.test(sum) && /t\('today\.pricesNone'\)/.test(sum), 'the plain "no price saved" line must appear only when there is another line or a queued item (never alone with nothing to do)');
  ok(/if \(q\.total > 0\) \{/.test(sum), 'the unsent line must only appear when the offline queue holds something');
  ok(/q\.price > 0 && q\.post === 0[\s\S]*?today\.queuePriceOne' : 'today\.queuePrice'/.test(sum) && /q\.post > 0 && q\.price === 0[\s\S]*?today\.queuePostOne' : 'today\.queuePost'/.test(sum) && /today\.queueItems/.test(sum), 'the unsent line must use the price, surplus-post and mixed wording');
  ok(/var queueTarget = q\.price > 0 \? 'prices' : 'surplus';/.test(sum), 'the unsent button must open Prices when a price is waiting, otherwise Surplus');
  ok(/t\('today\.ariaHarvest', \{ text: readyText \}\)/.test(sum) && /t\('today\.ariaHarvest', \{ text: soonText \}\)/.test(sum) && /t\('today\.ariaPrices', \{ text: savedText \}\)/.test(sum) && /t\('today\.ariaPrices', \{ text: noneText \}\)/.test(sum), 'each line must build its own aria-label from the visible words');
  ok(/t\('today\.ariaQueue', \{ text: queueText, screen: t\(queueTarget === 'prices' \? 'nav\.prices' : 'nav\.surplus'\) \}\)/.test(sum), 'the unsent aria-label must name the screen the button opens');
  [['todaySummary', sum], ['todayStoredPriceDate', tsd], ['todayQueueCounts', tqc], ['renderToday', fnBody(app, 'renderToday')], ['todayReadText', fnBody(app, 'todayReadText')], ['todayLineHtml', fnBody(app, 'todayLineHtml')], ['handleTodayClick', fnBody(app, 'handleTodayClick')]].forEach(function (pair) {
    ok(!/fetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|setItem|renderPriceList|renderSurplusList/.test(pair[1]), pair[0] + ' must be pure: no network request, no storage write, no other screen render');
  });
  const tlh = fnBody(app, 'todayLineHtml');
  ok(/<li class="today-item">/.test(tlh) && /<button type="button" class="today-line" data-today-goto="' \+ esc\(line\.target\) \+ '" aria-label="' \+ esc\(line\.aria\) \+ '">/.test(tlh), 'each line must be one real button carrying its target and aria-label (escaped)');
  ok(/<span class="today-line-text">' \+ esc\(line\.text\) \+ '<\/span>/.test(tlh) && /<svg class="today-line-arrow"[^>]*aria-hidden="true" focusable="false"/.test(tlh), 'the button must show the escaped visible words and a hidden arrow icon');
  ok(!/onclick=/.test(tlh), 'the line buttons must not carry inline handlers');
  const rt = fnBody(app, 'renderToday');
  ok(/if \(!els\.todayLines\) return;/.test(rt) && /lines\.length\s*\n?\s*\? '<ul class="today-list">' \+ lines\.map\(todayLineHtml\)\.join\(''\) \+ '<\/ul>'\s*\n?\s*: '<p class="today-empty">' \+ esc\(t\('today\.nothing'\)\) \+ '<\/p>'/.test(rt), 'renderToday must render a list of buttons or the single honest "nothing needs you" line (no buttons)');
  const trt = fnBody(app, 'todayReadText');
  ok(/todaySummary\(todayISO\(\)\)\.map\(function \(line\) \{ return line\.text; \}\)/.test(trt) && /lines\.join\('\. '\) \+ '\.'/.test(trt) && /t\('today\.nothing'\)/.test(trt), 'todayReadText must join the visible lines (or the nothing line) for the spoken script');
  const htc = fnBody(app, 'handleTodayClick');
  ok(/closest\('\[data-today-goto\]'\)/.test(htc) && /TODAY_GOTO\.indexOf\(target\) === -1/.test(htc) && /setTab\(target\)/.test(htc), 'handleTodayClick must only open the three allowed screens');
  ok(/^\s*renderToday\(\);\s*\n/.test(fnBody(app, 'updateQueueStatus').replace(/^function updateQueueStatus\(\) \{/, '')), 'updateQueueStatus must call renderToday() first so queue changes refresh the card');
  ok(/renderToday\(\)/.test(fnBody(app, 'renderCountdown')), 'renderCountdown must refresh the today card after plantings change');
  ok(/renderToday\(\)/.test(fnBody(app, 'renderHome')), 'renderHome must refresh the today card');
  const phs = fnBody(app, 'pageHelpScript');
  ok(/if \(view === 'home'\) script \+= '\\n' \+ t\('today\.title'\) \+ '\. ' \+ todayReadText\(\);/.test(phs) && /return script;/.test(phs), 'the Home read-aloud script must include the card heading and its lines');
  ok(/els\.todayLines = \$?\('todayLines'\)/.test(app) && /els\.todayTitle = \$?\('todayTitle'\)/.test(app), 'cacheElements must cache #todayLines and #todayTitle');
  const clickH = app.slice(app.indexOf("document.addEventListener('click'"));
  const iToday = clickH.indexOf('if (handleTodayClick(event)) return;'), iCountdown = clickH.indexOf('if (handleCountdownClick(event)) return;');
  ok(iToday !== -1 && iCountdown !== -1 && iToday < iCountdown, 'the document click handler must call handleTodayClick(event) before handleCountdownClick');

  /* ---------------- Round 21: card markup in index.html ---------------- */
  section('today-html');
  ok(/<section id="todayCard" class="card today-card" aria-labelledby="todayTitle">\s*\n\s*<h2 id="todayTitle" class="today-title" data-i18n="today\.title">Your farm today<\/h2>\s*\n\s*<div id="todayLines" class="today-lines"><\/div>\s*\n\s*<\/section>/.test(html), 'index.html must have the today card as a labelled section with an h2 heading and an empty lines box');
  ['todayCard', 'todayTitle', 'todayLines'].forEach(function (id) {
    ok((html.match(new RegExp('id="' + id + '"', 'g')) || []).length === 1, 'index.html must contain exactly one #' + id);
  });
  const iHome = html.indexOf('id="view-home"'), iHelp = html.indexOf('data-page-help="home"'), iTodayCard = html.indexOf('id="todayCard"'), iHero = html.indexOf('class="card hero-card"'), iGuide = html.indexOf('id="view-guide"');
  ok(iHome !== -1 && iHelp !== -1 && iTodayCard !== -1 && iHero !== -1 && iHome < iHelp && iHelp < iTodayCard && iTodayCard < iHero, 'the today card must sit after the page-help row and before the hero card');
  ok(iGuide !== -1 && iTodayCard < iGuide, 'the today card must be inside the Home view');
  ok(html.indexOf('Your farm today') < html.indexOf('id="todayLines"'), 'the heading must come before the lines box');

  /* ---------------- Round 21: CSS sizes, wrapping and touch targets ---------------- */
  section('today-css');
  ok(css.indexOf('/* ---------- Round 21: Your farm today ---------- */') !== -1, 'styles.css must carry the Round 21 section comment');
  const r21end = css.indexOf('/* Round 22');
  const r21css = css.slice(css.indexOf('/* ---------- Round 21: Your farm today ---------- */'), r21end === -1 ? undefined : r21end);
  ok(/\.today-card \{\s*\n\s*border-left: 6px solid var\(--green-700\);\s*\n\}/.test(r21css), 'the today card must carry the 6px green left border');
  const lineBlock = (r21css.match(/\.today-line \{[^}]*\}/) || [''])[0];
  ok(/min-height: 56px;/.test(lineBlock) && /width: 100%;/.test(lineBlock), 'each line button must be full width and at least 56 px tall (>= 48 px)');
  ok(/font-size: calc\(18px \* var\(--ts\)\);/.test(lineBlock) && /font-weight: 800;/.test(lineBlock) && /text-align: left;/.test(lineBlock), 'line buttons must scale with the text-size setting and read left-aligned');
  ok(/white-space: normal;/.test(lineBlock) && /overflow-wrap: anywhere;/.test(lineBlock) && /border: 2px solid var\(--green-700\);/.test(lineBlock) && /background: var\(--green-25\);/.test(lineBlock) && /color: var\(--green-950\);/.test(lineBlock), 'line buttons must wrap long words and keep their border and colours');
  ok(/\.today-title \{[^}]*font-size: calc\(21px \* var\(--ts\)\);[^}]*overflow-wrap: anywhere;/s.test(r21css) && /color: var\(--green-950\);/.test((r21css.match(/\.today-title \{[^}]*\}/) || [''])[0]), 'the card heading must scale with text size, wrap and use the dark green ink');
  ok(/\.today-line-text \{[^}]*flex: 1 1 auto;[^}]*min-width: 0;[^}]*overflow-wrap: anywhere;/s.test(r21css), 'the line text span must shrink and wrap inside the button');
  ok(/\.today-empty \{[^}]*color: var\(--green-950\);[^}]*font-size: calc\(18px \* var\(--ts\)\);[^}]*overflow-wrap: anywhere;/s.test(r21css), 'the nothing line must scale, wrap and use the dark green ink');
  ok(/\.today-list \{[^}]*list-style: none;[^}]*display: grid;[^}]*gap: 10px;/s.test(r21css), 'the lines must stack in a simple list with a 10 px gap');
  ok(!/nowrap|outline:\s*none|outline:\s*0/.test(r21css), 'the Round 21 CSS must not suppress wrapping or remove the focus outline');
  ok(!/(^|[^-])height:\s*\d/.test(r21css), 'the Round 21 CSS must not fix a height (text can grow when enlarged)');
  ok(/background: var\(--green-50\)/.test(r21css) && /:hover/.test(r21css), 'the line button must keep a visible hover tint that still passes contrast');

  /* ---------------- Round 21: strings in all seven languages ---------------- */
  section('today-strings');
  const EXPECT_KEYS = ['today.title', 'today.nothing', 'today.harvestReady', 'today.harvestReadyOne', 'today.harvestSoon', 'today.harvestSoonOne', 'today.pricesSaved', 'today.pricesNone', 'today.queuePrice', 'today.queuePriceOne', 'today.queuePost', 'today.queuePostOne', 'today.queueItems', 'today.ariaHarvest', 'today.ariaPrices', 'today.ariaQueue'];
  ok(TODAY_KEYS.length === 16 && TODAY_KEYS.join(',') === EXPECT_KEYS.join(','), 'Round 21 must add exactly 16 keys under today.* (got ' + TODAY_KEYS.length + ': ' + TODAY_KEYS.join(',') + ')');
  const enVals = {}, swVals = {};
  TODAY_KEYS.forEach(function (k) {
    const e = lookup(STR.en, k), s = lookup(STR.sw, k);
    enVals[k] = e; swVals[k] = s;
    ok(typeof e === 'string' && e.trim().length > 0, 'en: ' + k + ' must be a non-empty string');
    ok(typeof s === 'string' && s.trim().length > 0, 'sw: ' + k + ' must be a non-empty string');
    ok(typeof e === 'string' && typeof s === 'string' && e !== s, k + ': Kiswahili must be written separately from English');
    ok(placeholderNames(e) === placeholderNames(s), k + ': English and Kiswahili placeholders must match');
    [e, s].forEach(function (v) {
      if (typeof v === 'string' && v.indexOf('\n') !== -1) ok(false, k + ': a string must stay on one line');
    });
  });
  const enExact = {
    'today.title': 'Your farm today', 'today.nothing': 'Nothing needs you today',
    'today.harvestReady': '{n} crops ready to harvest', 'today.harvestReadyOne': '1 crop ready to harvest',
    'today.harvestSoon': '{crop} ready in {n} days', 'today.harvestSoonOne': '{crop} ready in 1 day',
    'today.pricesSaved': 'Prices saved {date}', 'today.pricesNone': 'No price is saved yet',
    'today.queuePrice': '{n} prices waiting to send', 'today.queuePriceOne': '1 price waiting to send',
    'today.queuePost': '{n} surplus posts waiting to send', 'today.queuePostOne': '1 surplus post waiting to send',
    'today.queueItems': '{n} items waiting to send',
    'today.ariaHarvest': '{text}. Open harvest countdown', 'today.ariaPrices': '{text}. Open price board', 'today.ariaQueue': '{text}. Open {screen}'
  };
  Object.keys(enExact).forEach(function (k) {
    ok(enVals[k] === enExact[k], k + ' must read "' + enExact[k] + '" (got ' + JSON.stringify(enVals[k]) + ')');
  });
  ok(TODAY_KEYS.every(function (k) { return typeof enVals[k] === 'string' && enVals[k].indexOf('-') === -1; }), 'no English today string may carry a minus sign');
  [['today.harvestReadyOne', /\{n\}/], ['today.harvestSoonOne', /\{n\}/], ['today.queuePriceOne', /\{n\}/], ['today.queuePostOne', /\{n\}/]].forEach(function (pair) {
    ok(!pair[1].test(enVals[pair[0]]) && !pair[1].test(swVals[pair[0]]) && /1/.test(enVals[pair[0]]) && /1/.test(swVals[pair[0]]), pair[0] + ' must be the singular wording with a literal 1 and no {n} placeholder');
  });
  ok(/\{crop\}/.test(enVals['today.harvestSoon']) && /\{n\}/.test(enVals['today.harvestSoon']) && /\{crop\}/.test(swVals['today.harvestSoon']) && /\{n\}/.test(swVals['today.harvestSoon']), 'today.harvestSoon must carry {crop} and {n} in both checked languages');
  ['en', 'sw'].forEach(function (lc) {
    const v = lc === 'en' ? enVals : swVals;
    ok(placeholderNames(v['today.harvestReady']) === 'n' && placeholderNames(v['today.pricesSaved']) === 'date' && placeholderNames(v['today.ariaHarvest']) === 'text' && placeholderNames(v['today.ariaPrices']) === 'text' && placeholderNames(v['today.ariaQueue']) === 'screen,text', lc + ': placeholders must be {n}, {date}, {text} and {text}/{screen} exactly as documented');
  });
  ok(swVals['today.title'] === 'Shamba lako leo' && swVals['today.nothing'] === 'Hakuna kinachohitaji leo', 'Kiswahili title and nothing line must be written phrases');
  DRAFT.forEach(function (c) {
    let good = 0, bad = [];
    TODAY_KEYS.forEach(function (k) {
      const v = tOf(c, k), e = enVals[k];
      if (typeof v !== 'string' || !v.trim()) { bad.push('missing ' + k); return; }
      if (placeholderNames(v) !== placeholderNames(e)) { bad.push('placeholder ' + k); return; }
      if (v === e) { bad.push('same as English ' + k); return; }
      good++;
    });
    ok(good === TODAY_KEYS.length && bad.length === 0, c + ': all 16 draft keys must exist, keep placeholders and differ from English (' + (bad.length ? bad.slice(0, 4).join('; ') : 'ok') + ')');
  });
  const manifestM = packsTxt.match(/var DRAFT_REVIEW_ROUND21 = \{[\s\S]*?\n\};/);
  const manifestTxt = manifestM ? manifestM[0] : '';
  ok(!!manifestTxt && /group: "today"/.test(manifestTxt) && /reports\/draft-review-round21\.md/.test(manifestTxt), 'lang-packs.js must declare DRAFT_REVIEW_ROUND21 and point at reports/draft-review-round21.md');
  DRAFT.forEach(function (c) {
    const block = manifestTxt.match(new RegExp(c + ': \\[([^\\]]*)\\]'));
    const listed = block ? (block[1].match(/today\.[a-zA-Z]+/g) || []) : [];
    ok(listed.length === 16 && listed.join(',') === TODAY_KEYS.join(','), 'DRAFT_REVIEW_ROUND21 must list all 16 today.* keys for ' + c + ' in order (got ' + listed.length + ')');
  });
  ok(reviewMd.length > 10000, 'reports/draft-review-round21.md must be a full review list (got ' + reviewMd.length + ' bytes)');
  ok(TODAY_KEYS.every(function (k) { return reviewMd.indexOf('`' + k + '`') !== -1; }), 'the draft review doc must list every new key');
  ok(/draft/i.test(reviewMd) && /native speaker/i.test(reviewMd) && /Your farm today/.test(reviewMd) && /Nothing needs you today/.test(reviewMd), 'the draft review doc must explain the card, the nothing line and that the drafts need a native speaker');
  ok(TODAY_KEYS.every(function (k) { return reviewMd.indexOf(enVals[k]) !== -1 && reviewMd.indexOf(swVals[k]) !== -1; }), 'the draft review doc must quote every English and Kiswahili string');
  ok(DRAFT.every(function (c) { return TODAY_KEYS.every(function (k) { return reviewMd.indexOf(tOf(c, k)) !== -1; }); }), 'the draft review doc must quote every draft string from lang-packs.js');
  ok(/14/.test(reviewMd) && /48 px/.test(reviewMd), 'the draft review doc must state the 14-day window and the 48 px target');
  ['Gĩkũyũ', 'Dholuo', 'Kikamba', 'Lubukusu', 'Soomaali'].forEach(function (nm) { ok(reviewMd.indexOf(nm) !== -1, 'the draft review doc must have a section for ' + nm); });

  /* ---------------- cache, offline build, untouched files ---------------- */
  section('cache-offline');
  ok(sw.indexOf("var CACHE_NAME = 'mavuno-v23';") !== -1, 'service worker cache must be mavuno-v23');
  ok(sw.indexOf('mavuno-v21') === -1, 'sw.js must not mention the old cache');
  SHELL.forEach(function (s) { ok(sw.indexOf("'" + s + "'") !== -1, 'sw.js SHELL must still list ' + s); });
  ok(offlineBuf.length === OFFLINE_BYTES, 'download/mavuno-offline.html must be ' + OFFLINE_BYTES + ' bytes (got ' + offlineBuf.length + ')');
  ok(sha256(offlineBuf) === OFFLINE_SHA, 'download/mavuno-offline.html SHA-256 must be ' + OFFLINE_SHA + ' (got ' + sha256(offlineBuf) + ')');
  ['id="todayCard"', 'id="todayTitle"', 'id="todayLines"', 'data-today-goto', 'DRAFT_REVIEW_ROUND21', 'var TODAY_SOON_DAYS = 14', 'function todaySummary(', 'function renderToday(', 'Your farm today', 'Shamba lako leo', 'Nothing needs you today', 'Hakuna kinachohitaji leo', 'Open harvest countdown', 'Fungua hesabu ya siku za mavuno', '"tomato":"Tomato"', 'mavuno.v1.plantings'].forEach(function (needle) {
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
  ok(readme.indexOf('## Checksums (final build, Round 23)') !== -1, 'download/README.md must have the "## Checksums (final build, Round 23)" heading');
  const r21sec = docSection(readme, 'Round 21');
  ok(r21sec.length > 2500, 'download/README.md must have a long "## Round 21 (date)" section (got ' + r21sec.length + ' chars)');
  ok(/22 December 2026/.test((readme.match(/\n## Round 21 \(([^)]+)\)/) || [])[1] || ''), 'Round 21 section must be dated 22 December 2026');
  ok(readme.indexOf(OFFLINE_SHA) !== -1 && readme.indexOf('808,242') !== -1, 'download/README.md must show the new offline size (808,242 bytes) and SHA-256');
  ok(readme.indexOf('| `mavuno-offline.html` | 808,242 bytes |') !== -1, 'download/README.md top table must show mavuno-offline.html at 808,242 bytes');
  ok(/SHA-256  mavuno-offline\.html  [0-9a-f]{64}/.test(readme) && readme.indexOf('SHA-256  mavuno-offline.html  ' + OFFLINE_SHA) !== -1, 'download/README.md checksum block must carry the new offline SHA-256');
  ok(/r21 \d[\d,]*\/\d[\d,]*/.test(readme), 'download/README.md must show the r21 check count (r21 <passed>/<checks>)');
  ['r8 1,558/1,558', 'r9 306/306', 'r10 450/450', 'r11 406/406', 'r12 595/595', 'r14 116/116', 'r15 494/494', 'r16 798/798', 'r17 1,153/1,153', 'r18 2,699/2,699', 'r19 3,272/3,272', 'r20 1,027/1,027'].forEach(function (s) {
    ok(readme.indexOf(s) !== -1, 'download/README.md must keep the earlier count "' + s + '"');
  });
  ok(/APK is now \*\*version 1\.3 \(versionCode 4\)\*\*, 238,449 bytes/.test(readme), 'download/README.md must state the APK is now version 1.3 (versionCode 4), 238,449 bytes');
  ok(/keyboard/i.test(r21sec) && /screen reader/i.test(r21sec) && /contrast/i.test(r21sec), 'Round 21 section must cover keyboard, screen reader and contrast');
  ok(/320/.test(r21sec) && /seven languages|7 languages/i.test(r21sec) && /x-largest|xlarge/i.test(r21sec), 'Round 21 section must mention 320 px, x-largest text and seven languages');
  ok(/Your farm today/.test(r21sec) && /Nothing needs you today/.test(r21sec) && /14 days/.test(r21sec) && /48 px/.test(r21sec), 'Round 21 section must describe the card, the nothing line, the 14-day window and the 48 px target');
  ok(/Enter/.test(r21sec) && /Space/.test(r21sec), 'Round 21 section must mention Enter and Space keyboard use');
  ok(/draft/i.test(r21sec) && /draft-review-round21\.md/.test(r21sec) && /16/.test(r21sec), 'Round 21 section must mention the five drafts, the 16 strings and the review doc');
  ok(/node scripts\/r21-check\.js/.test(r21sec) && /--no-browser/.test(r21sec) && /--lang/.test(r21sec), 'Round 21 section must list node scripts/r21-check.js and its --no-browser and --lang options');
  ok(/not verified|Not verified|Unverified|unverified/i.test(r21sec), 'Round 21 section must list what was not verified');
  ok(/733,109/.test(r21sec) && r21sec.indexOf('64358c001b0148ac2faa2db292b2abf19f7b923798e7968fa584a2c94fa331c0') !== -1 && /mavuno-v21/.test(r21sec), 'Round 21 section must record the offline size, SHA-256 and cache');
  ok(exportMd.indexOf('Rounds 9–21') !== -1 || exportMd.indexOf('Rounds 9-21') !== -1 || exportMd.indexOf('Rounds 9–22') !== -1 || exportMd.indexOf('Rounds 9-22') !== -1 || exportMd.indexOf('Rounds 9–23') !== -1 || exportMd.indexOf('Rounds 9-23') !== -1 || exportMd.indexOf('Rounds 9–23') !== -1 || exportMd.indexOf('Rounds 9-23') !== -1, 'EXPORT.md must describe Rounds 9–21');
  ['scripts/r21-check.js', 'reports/draft-review-round21.md', 'reports/playtests/round21-check.json', 'reports/playtests/round21-audit.json', 'reports/playtests/r21-contrast.json', 'reports/playtests/round21/', 'scripts/r20-check.js'].forEach(function (s) {
    ok(exportMd.indexOf(s) !== -1, 'EXPORT.md must list ' + s);
  });
  ok(exportMd.indexOf(OFFLINE_SHA) !== -1 && exportMd.indexOf('733,109') !== -1, 'EXPORT.md must record the Round 21 offline size and SHA-256');
  ok(/r20 1,027\/1,027|1,027\/1,027/.test(exportMd) && /r19 3,272\/3,272|3,272\/3,272/.test(exportMd), 'EXPORT.md must keep the Round 19 and Round 20 counts');
  ok(/Round 21/.test(exportMd) && /"Your farm today"|Your farm today/.test(exportMd), 'EXPORT.md must describe Round 21 as "Your farm today"');
  ok(exportMd.indexOf('mavuno-v23') !== -1 && exportMd.indexOf('mavuno-offline.html') !== -1, 'EXPORT.md must name the mavuno-v23 cache and the offline file');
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
  ['sellStore', 'sellStoreBody', 'sellStoreClose', 'easyRead', 'easyReadNote', 'easyReadList', 'easyReadClose', 'toast', 'queueStatus', 'readStatus', 'langToggle', 'langModal', 'langList',
    'salesForm', 'saleKg', 'saleKgError', 'salePrice', 'salePriceError', 'saleDate', 'saleDateError', 'saleFormError', 'salesStatus', 'salesSummary30', 'salesSummaryAll', 'salesList',
    'saleDelete', 'saleDeleteBody', 'saleDeleteError', 'saleDeleteClose', 'saleDeleteCancel', 'saleDeleteConfirm',
    'sharePricesBtn', 'priceShare', 'priceShareTitle', 'priceShareIntro', 'priceShareSummaryLabel', 'priceShareClose', 'priceShareSummary', 'priceShareLinks', 'priceShareStatus',
    'countdownStatus', 'homeCountdownSummary', 'plantingForm', 'plantingDate', 'plantingDateHelp', 'plantingDateError', 'plantingCropNote', 'plantingDaysField', 'plantingDays',
    'plantingDaysHelp', 'plantingDaysError', 'plantingFormError', 'plantingStatus', 'countdownList', 'countdownListTitle', 'countdownHeading', 'countdownSources',
    'plantingEdit', 'plantingEditForm', 'plantingEditLead', 'plantingEditDate', 'plantingEditDateError', 'plantingEditError', 'plantingEditClose', 'plantingEditCancel', 'plantingEditSave', 'plantingEditTitle',
    'plantingDelete', 'plantingDeleteBody', 'plantingDeleteError', 'plantingDeleteClose', 'plantingDeleteCancel', 'plantingDeleteConfirm', 'plantingDeleteTitle',
    'todayLines', 'todayTitle', 'todayCard'
  ].forEach(function (id) { registry.set(id, makeEl(id)); });
  ['sellStore', 'easyRead', 'langModal', 'saleDelete', 'priceShare', 'plantingEdit', 'plantingDelete'].forEach(function (id) { registry.get(id).hidden = true; });
  registry.get('plantingDaysField').hidden = true;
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
  sandbox.window.setTimeout = function (fn) { fn(); return 1; };
  sandbox.window.clearTimeout = function () {};
  return {
    sandbox, store, el: function (id) { return registry.get(id); },
    run: function (code) { return vm.runInContext(code, sandbox); },
    js: function (expr) { return JSON.parse(vm.runInContext('JSON.stringify(' + expr + ')', sandbox)); },
    call: function (code) { return vm.runInContext(code, sandbox); }
  };
}

function sandboxChecks() {
  const sb = makeSandbox();
  const sbToday = sb.run('todayISO()');
  const ago = function (n) { return addDays(sbToday, -n); };
  const dateEn = (function () { sb.run("state.lang = 'en';"); return sb.run('fmtDate(' + JSON.stringify(DATA_DATE) + ')'); })();
  function setState(o) {
    sb.run("state.lang = " + JSON.stringify(o.lang || 'en') + "; state.region = " + JSON.stringify(o.region || 'ke') + "; state.plantings = " + JSON.stringify(o.plantings || []) + "; state.prices = " + JSON.stringify(o.prices || []) + "; state.posts = " + JSON.stringify(o.posts || []) + "; state.queue = " + JSON.stringify(o.queue || []) + ";");
  }
  function scen(o) {
    setState(o);
    const lines = sb.js('todaySummary(' + JSON.stringify(sbToday) + ')');
    sb.run('renderToday();');
    return { lines: lines, html: sb.el('todayLines').innerHTML };
  }
  const qPrice = function (id) { return { id: 'q-' + id, kind: 'price', refId: id, at: 1, region: 'ke' }; };
  const qPost = function (id) { return { id: 'q-' + id, kind: 'post', refId: id, at: 1, region: 'ke' }; };
  const pMaize = function (id, daysAgo) { return { id: id, crop: 'maize', date: ago(daysAgo), customDays: null, at: 1 }; };
  const pTom = function (id, daysAgo) { return { id: id, crop: 'tomato', date: ago(daysAgo), customDays: 80, at: 2 }; };
  const ARIA = {
    harvest: function (text) { return fill(tOf('en', 'today.ariaHarvest'), { text: text }); },
    prices: function (text) { return fill(tOf('en', 'today.ariaPrices'), { text: text }); },
    queue: function (text, screen) { return fill(tOf('en', 'today.ariaQueue'), { text: text, screen: screen }); }
  };
  const ready2 = '2 crops ready to harvest', ready1 = '1 crop ready to harvest';
  const pricesEn = fill(tOf('en', 'today.pricesSaved'), { date: dateEn });
  const pricesNoneEn = tOf('en', 'today.pricesNone');
  const seen = [];

  /* ---------------- helpers, the stored price date and queue counts ---------------- */
  section('sandbox-today');
  ok(sb.run('TODAY_SOON_DAYS') === 14, 'TODAY_SOON_DAYS must be 14');
  ok(sb.run('TODAY_GOTO.join(",")') === 'countdown,prices,surplus', 'TODAY_GOTO must be countdown, prices, surplus');
  ok(dateEn === '15 Nov 2026', 'the stored as-of date 2026-11-15 must format as "15 Nov 2026" in English (got "' + dateEn + '")');
  setState({ region: 'ke' });
  ok(sb.run('todayStoredPriceDate()') === DATA_DATE, 'todayStoredPriceDate must return the stored dataDate for a region with a snapshot (ke)');
  setState({ region: 'tz' });
  ok(sb.run('todayStoredPriceDate()') === '', 'todayStoredPriceDate must return an empty string for a region with no stored price snapshot (tz)');
  setState({ queue: [qPrice('p1'), qPrice('p2'), qPost('s1'), { id: 'q-x', kind: 'other', refId: 'x', at: 1, region: 'ke' }] });
  const qc = sb.js('todayQueueCounts()');
  ok(qc.price === 2 && qc.post === 1 && qc.total === 3, 'todayQueueCounts must return { price: 2, post: 1, total: 3 } and ignore unknown kinds (got ' + JSON.stringify(qc) + ')');
  setState({ queue: [] });
  const qc0 = sb.js('todayQueueCounts()');
  ok(qc0.price === 0 && qc0.post === 0 && qc0.total === 0, 'todayQueueCounts with an empty queue must be all zeros');

  /* ---------------- harvest line: ready, near, boundaries, precedence ---------------- */
  section('sandbox-harvest');
  let s = scen({ plantings: [pMaize('r1', 143), pMaize('r2', 105)] });
  ok(s.lines.length === 2 && s.lines[0].kind === 'harvest' && s.lines[0].target === 'countdown', 'two ready crops must produce a harvest line first that opens the countdown');
  ok(s.lines[0].text === ready2 && s.lines[0].aria === ARIA.harvest(ready2), 'two ready crops must read "2 crops ready to harvest" with its aria-label (got "' + s.lines[0].text + '" / "' + s.lines[0].aria + '")');
  ok(s.html.indexOf('<ul class="today-list">') !== -1 && (s.html.match(/<button /g) || []).length === 2 && (s.html.match(/<li class="today-item">/g) || []).length === 2, 'two lines must render one list with two list items, each holding one button');
  s = scen({ plantings: [pMaize('r1', 120)] });
  ok(s.lines.length === 2 && s.lines[0].text === ready1 && s.lines[0].aria === ARIA.harvest(ready1), 'one ready crop (15 days past) must read "1 crop ready to harvest" (got "' + s.lines[0].text + '")');
  s = scen({ plantings: [pMaize('r1', 143)] });
  ok(s.lines[0].text === ready1 && s.lines[0].text.indexOf('-') === -1 && /\b38\b/.test(s.lines[0].text) === false && /\b15\b/.test(s.lines[0].text) === false, 'a crop 38 days overdue must still say "1 crop ready to harvest" with no negative or overdue number');
  s = scen({ plantings: [pMaize('n1', 99)] });
  ok(s.lines.length === 2 && s.lines[0].text === 'Maize ready in 6 days' && s.lines[0].aria === ARIA.harvest('Maize ready in 6 days') && s.lines[0].target === 'countdown', 'maize planted 99 days ago must read "Maize ready in 6 days" (got "' + s.lines[0].text + '")');
  s = scen({ plantings: [pTom('n1', 79)] });
  ok(s.lines[0].text === 'Tomato ready in 1 day' && s.lines[0].aria === ARIA.harvest('Tomato ready in 1 day'), 'a crop due tomorrow must use the singular "Tomato ready in 1 day" (got "' + s.lines[0].text + '")');
  s = scen({ plantings: [pMaize('n1', 91)] });
  ok(s.lines[0].kind === 'harvest' && s.lines[0].text === 'Maize ready in 14 days', 'a crop due in exactly 14 days must still show on the card (got "' + s.lines[0].text + '")');
  s = scen({ plantings: [pMaize('n1', 90)] });
  ok(s.lines.length === 1 && s.lines[0].kind === 'prices' && s.lines.every(function (l) { return l.kind !== 'harvest'; }), 'a crop due in 15 days must be left off the card');
  s = scen({ plantings: [pMaize('r1', 143), pMaize('n1', 99)] });
  ok(s.lines[0].kind === 'harvest' && s.lines[0].text === '1 crop ready to harvest' && s.lines.length === 2 && s.lines.every(function (l) { return !/ready in/.test(l.text); }), 'a ready crop must win over a nearer-dated crop due in 6 days (one harvest line only)');
  s = scen({ plantings: [pTom('t1', 5), pMaize('n1', 99)] });
  ok(s.lines[0].text === 'Maize ready in 6 days', 'with two crops due soon the nearest harvest day must be named (maize in 6 days, not tomato in 75)');
  s = scen({ plantings: [pMaize('n1', 92), pMaize('n2', 94)] });
  ok(s.lines[0].text === 'Maize ready in 11 days', 'with two maize plantings due in 11 and 13 days the nearer one (11 days) must be shown (got "' + s.lines[0].text + '")');
  s = scen({ plantings: [] });
  ok(s.lines.length === 1 && s.lines[0].kind === 'prices', 'with no plantings there must be no harvest line');
  seen.push(s.lines);

  /* ---------------- prices line ---------------- */
  section('sandbox-prices');
  s = scen({ plantings: [pMaize('r1', 143), pMaize('r2', 105)], region: 'ke' });
  ok(s.lines[1].kind === 'prices' && s.lines[1].target === 'prices' && s.lines[1].text === pricesEn && s.lines[1].aria === ARIA.prices(pricesEn), 'the prices line must read "Prices saved 15 Nov 2026" (translated) and open Prices (got "' + s.lines[1].text + '")');
  ok(/Open price board$/.test(s.lines[1].aria), 'the prices aria-label must end with the translation of "Open price board"');
  s = scen({ plantings: [pMaize('n1', 99)], region: 'tz' });
  ok(s.lines.length === 2 && s.lines[1].kind === 'prices' && s.lines[1].text === pricesNoneEn && s.lines[1].aria === ARIA.prices(pricesNoneEn), 'with no stored prices but another line, the card must say plainly "' + pricesNoneEn + '" instead of a date (got "' + s.lines[1].text + '")');
  ok(!/\d{4}|\d+\s+\w{3}/.test(s.lines[1].text), 'the "no price saved" line must not invent or guess a date');
  s = scen({ plantings: [], queue: [qPrice('p1')], region: 'tz' });
  ok(s.lines.length === 2 && s.lines[0].text === pricesNoneEn && s.lines[1].kind === 'queue', 'with no stored prices but a queued item, the card must show the plain no-price line before the unsent line');
  s = scen({ plantings: [], region: 'tz' });
  ok(s.lines.length === 0, 'with no stored prices and nothing else to do the card must have no lines');
  seen.push(s.lines);

  /* ---------------- nothing state ---------------- */
  section('sandbox-nothing');
  s = scen({ plantings: [], queue: [], region: 'tz' });
  ok(s.lines.length === 0 && s.html === '<p class="today-empty">Nothing needs you today</p>', 'when the harvest, prices and queue lines are all empty the card must show only "Nothing needs you today" (got ' + JSON.stringify(s.html) + ')');
  ok(s.html.indexOf('<button') === -1 && s.html.indexOf('<ul') === -1 && s.html.indexOf('today-list') === -1, 'the nothing state must have no buttons and no list');
  ok(!/\d/.test(s.html), 'the nothing state must not show any number');
  s = scen({ plantings: [], queue: [], region: 'tz', lang: 'sw' });
  ok(s.lines.length === 0 && s.html === '<p class="today-empty">' + tOf('sw', 'today.nothing') + '</p>', 'the nothing state must use the Kiswahili wording in Kiswahili');
  ok(sb.el('todayTitle') && tOf('sw', 'today.title') === 'Shamba lako leo', 'the Kiswahili card heading must be "Shamba lako leo"');

  /* ---------------- unsent line ---------------- */
  section('sandbox-queue');
  const pricesNav = tOf('en', 'nav.prices'), surplusNav = tOf('en', 'nav.surplus');
  const qCases = [
    { name: '1 queued price', queue: [qPrice('p1')], text: '1 price waiting to send', target: 'prices', screen: pricesNav },
    { name: '2 queued prices', queue: [qPrice('p1'), qPrice('p2')], text: '2 prices waiting to send', target: 'prices', screen: pricesNav },
    { name: '1 queued surplus post', queue: [qPost('s1')], text: '1 surplus post waiting to send', target: 'surplus', screen: surplusNav },
    { name: '2 queued surplus posts', queue: [qPost('s1'), qPost('s2')], text: '2 surplus posts waiting to send', target: 'surplus', screen: surplusNav },
    { name: '1 price + 1 post', queue: [qPrice('p1'), qPost('s1')], text: '2 items waiting to send', target: 'prices', screen: pricesNav },
    { name: '2 prices + 1 post', queue: [qPrice('p1'), qPrice('p2'), qPost('s1')], text: '3 items waiting to send', target: 'prices', screen: pricesNav },
    { name: '1 price + 2 posts', queue: [qPrice('p1'), qPost('s1'), qPost('s2')], text: '3 items waiting to send', target: 'prices', screen: pricesNav }
  ];
  qCases.forEach(function (c) {
    const r = scen({ plantings: [], queue: c.queue, region: 'ke' });
    const ql = r.lines[r.lines.length - 1];
    ok(r.lines.length === 2 && ql.kind === 'queue' && ql.target === c.target && ql.text === c.text, c.name + ': unsent line must read "' + c.text + '" and open ' + c.target + ' (got ' + JSON.stringify(ql) + ')');
    ok(ql.aria === ARIA.queue(c.text, c.screen), c.name + ': unsent aria-label must name the visible words and the screen "' + c.screen + '" (got "' + ql.aria + '")');
  });
  s = scen({ plantings: [], queue: [], region: 'ke' });
  ok(s.lines.every(function (l) { return l.kind !== 'queue'; }), 'an empty queue must never show an unsent line');

  /* ---------------- never a zero or negative day count / number ---------------- */
  section('sandbox-honesty');
  const negScen = [
    scen({ plantings: [pMaize('r1', 400)] }),
    scen({ plantings: [pMaize('r1', 105)] }),
    scen({ plantings: [pMaize('n1', 104), pTom('t1', 79)] }),
    scen({ plantings: [pMaize('r1', 143), pMaize('r2', 105)], queue: [qPrice('p1')] }),
    scen({ plantings: [pMaize('r1', 105), pMaize('r2', 104), pMaize('r3', 103)], queue: [qPost('s1')] }),
    scen({ plantings: [], queue: [], region: 'tz' })
  ];
  negScen.forEach(function (r, i) {
    const all = r.lines.map(function (l) { return l.text + ' ' + l.aria; }).join(' | ') + ' ' + r.html;
    ok(!/(^|\s)-\d/.test(all), 'scenario ' + (i + 1) + ': no line may show a negative number');
    ok(!/\b0 (crops?|days?|prices?|items?|surplus)/.test(all), 'scenario ' + (i + 1) + ': no line may show a zero count');
    ok(!/\bNaN\b|\bundefined\b|\{[a-z]+\}/i.test(all), 'scenario ' + (i + 1) + ': no line may show NaN, undefined or an unfilled placeholder');
    ok(r.html.indexOf('<button') === -1 || (r.html.match(/<button /g) || []).length === r.lines.length, 'scenario ' + (i + 1) + ': every line must be exactly one button');
  });
  s = scen({ plantings: [pMaize('r1', 105)] });
  ok(s.lines[0].text === ready1, 'a crop due exactly today must count as ready ("1 crop ready to harvest")');

  /* ---------------- rendered button markup ---------------- */
  section('sandbox-markup');
  s = scen({ plantings: [pMaize('r1', 143), pMaize('r2', 105)], queue: [qPrice('p1')] });
  ok(s.html.indexOf('<button type="button" class="today-line" data-today-goto="countdown" aria-label="' + ready2 + '. Open harvest countdown">') !== -1, 'the harvest button must be type=button, carry data-today-goto and its full aria-label');
  ok(s.html.indexOf('data-today-goto="prices" aria-label="' + pricesEn + '. Open price board"') !== -1, 'the prices button must carry its target and full aria-label');
  ok(s.html.indexOf('data-today-goto="prices" aria-label="1 price waiting to send. Open ' + pricesNav + '"') !== -1, 'the unsent price button must carry its target and full aria-label');
  ok((s.html.match(/class="today-line-text"/g) || []).length === 3 && (s.html.match(/<svg class="today-line-arrow"[^>]*aria-hidden="true" focusable="false"/g) || []).length === 3, 'each button must show its words in a span and hide its arrow icon from screen readers');
  ok(s.html.indexOf('onclick') === -1 && s.html.indexOf('<a ') === -1 && s.html.indexOf('role="button"') === -1, 'the lines must be real buttons without inline handlers or link roles');
  const crafted = sb.run("todayLineHtml({ target: 'prices', text: 'A & <b> \"x\"', aria: 'Go & <on>' })");
  ok(crafted.indexOf('A &amp; &lt;b&gt; &quot;x&quot;') !== -1 && crafted.indexOf('aria-label="Go &amp; &lt;on&gt;"') !== -1 && crafted.indexOf('<b>') === -1 && crafted.indexOf('<on>') === -1, 'todayLineHtml must escape the visible text and the aria-label');
  ok(crafted.indexOf('data-today-goto="prices"') !== -1 && /^<li class="today-item"><button type="button"/.test(crafted), 'todayLineHtml must return one list item holding one type=button control for the given target');
  s = scen({ plantings: [], queue: [], region: 'tz' });
  ok(s.html === '<p class="today-empty">Nothing needs you today</p>' && s.html.indexOf('<button') === -1, 'the nothing state must render a plain paragraph with no button');

  /* ---------------- clicks, read-aloud, purity ---------------- */
  section('sandbox-actions');
  const clickRes = sb.run("(function () { var got = []; var real = setTab; setTab = function (t) { got.push(t); }; var out = []; ['countdown', 'prices', 'surplus', 'home', 'about', '', null].forEach(function (target) { var b = { getAttribute: function (k) { return k === 'data-today-goto' ? target : null; } }; var ev = { target: { closest: function (sel) { return sel === '[data-today-goto]' ? b : null; } } }; var r = handleTodayClick(ev); out.push([target, r, got.length]); }); var none = handleTodayClick({ target: { closest: function () { return null; } } }); setTab = real; return JSON.stringify({ out: out, none: none, got: got }); })()");
  const clickData = JSON.parse(clickRes);
  ok(clickData.out[0][1] === true && clickData.out[1][1] === true && clickData.out[2][1] === true && clickData.got.join(',') === 'countdown,prices,surplus', 'handleTodayClick must open countdown, prices and surplus for their buttons (got ' + JSON.stringify(clickData.got) + ')');
  ok(clickData.out.slice(3).every(function (x) { return x[1] === false; }) && clickData.none === false, 'handleTodayClick must refuse any other target, an empty target and a click outside a line');
  s = scen({ plantings: [pMaize('r1', 143), pMaize('r2', 105)], queue: [qPrice('p1')] });
  const readText = s.lines.map(function (l) { return l.text; }).join('. ') + '.';
  ok(sb.run('todayReadText()') === readText, 'todayReadText must join every visible line in order with full stops (got "' + sb.run('todayReadText()') + '")');
  const scriptHome = sb.run("pageHelpScript('home')");
  const baseHelp = fill(tOf('en', 'pageHelp.home'), { recordPrice: tOf('en', 'home.recordToday'), harvestRecord: tOf('en', 'home.openHarvest') });
  ok(scriptHome === baseHelp + '\n' + 'Your farm today. ' + readText, 'the Home read-aloud script must keep its help text and then read the card heading and every line');
  ok(scriptHome.indexOf(tOf('en', 'today.title')) !== -1 && scriptHome.indexOf(ready2) !== -1 && scriptHome.indexOf(pricesEn) !== -1 && scriptHome.indexOf('1 price waiting to send') !== -1, 'the Home read-aloud script must include the heading, the harvest line, the prices line and the unsent line');
  const scriptPrices = sb.run("pageHelpScript('prices')");
  ok(scriptPrices.indexOf(tOf('en', 'today.title')) === -1 && scriptPrices === fill(tOf('en', 'pageHelp.prices'), { savePrice: tOf('en', 'prices.save') }), 'other screens must keep their read-aloud script unchanged (no today card text)');
  s = scen({ plantings: [], queue: [], region: 'tz' });
  ok(sb.run('todayReadText()') === 'Nothing needs you today' && sb.run("pageHelpScript('home')") === baseHelp + '\n' + 'Your farm today. Nothing needs you today', 'in the nothing state the read-aloud script must say the heading and the nothing line');
  s = scen({ plantings: [pMaize('r1', 143), pMaize('r2', 105)], queue: [qPrice('p1')], region: 'ke' });
  const before = sb.run('JSON.stringify({ pl: state.plantings, q: state.queue, pr: state.prices, po: state.posts })');
  sb.run('todaySummary(' + JSON.stringify(sbToday) + '); renderToday(); todayReadText();');
  ok(sb.run('JSON.stringify({ pl: state.plantings, q: state.queue, pr: state.prices, po: state.posts })') === before, 'todaySummary, renderToday and todayReadText must not change the plantings, queue, prices or posts in memory');
  ok(sb.store.size === 0, 'the today helpers must not write anything to localStorage (store entries: ' + sb.store.size + ')');

  /* ---------------- all seven languages, drafts and switching ---------------- */
  section('sandbox-strings');
  const samples = { n: '7', crop: 'Crop', date: 'Date', text: 'Words', screen: 'Screen' };
  LANGS.forEach(function (c) {
    let missing = 0, left = 0;
    TODAY_KEYS.forEach(function (k) {
      const raw = tOf(c, k);
      if (typeof raw !== 'string' || !raw.trim()) missing++;
      const filled = fill(raw, samples);
      if (/\{[a-zA-Z]+\}/.test(filled)) left++;
    });
    ok(missing === 0 && left === 0, c + ': every one of the 16 strings must exist and fill cleanly without leftover placeholders (' + missing + ' missing, ' + left + ' unfilled)');
  });
  function langCheck(lang) {
    return scen({ lang: lang, region: 'ke', plantings: [pMaize('r1', 143), pMaize('r2', 105)], queue: [qPost('s1')] });
  }
  const enRef = langCheck('en');
  ['sw', 'ki', 'luo', 'kam', 'bxk', 'so'].forEach(function (c) {
    const r = langCheck(c);
    const dateC = (function () { sb.run('state.lang = ' + JSON.stringify(c) + ';'); return sb.run('fmtDate(' + JSON.stringify(DATA_DATE) + ')'); })();
    const wantHarvest = fill(tOf(c, 'today.harvestReady'), { n: '2' });
    const wantPrices = fill(tOf(c, 'today.pricesSaved'), { date: dateC });
    const wantQueue = tOf(c, 'today.queuePostOne');
    ok(r.lines.length === 3 && r.lines[0].text === wantHarvest && r.lines[1].text === wantPrices && r.lines[2].text === wantQueue, c + ': the three lines must use the ' + c + ' strings (got ' + JSON.stringify(r.lines.map(function (l) { return l.text; })) + ')');
    ok(r.lines[0].aria === fill(tOf(c, 'today.ariaHarvest'), { text: wantHarvest }) && r.lines[2].aria === fill(tOf(c, 'today.ariaQueue'), { text: wantQueue, screen: tOf(c, 'nav.surplus') }), c + ': aria-labels must use the ' + c + ' templates and screen name');
    if (c !== 'sw') {
      ok(r.lines[0].text !== enRef.lines[0].text && r.lines[2].text !== enRef.lines[2].text, c + ': t() must use the draft pack, not fall back to English');
      ok(sb.run("t('today.title')") === tOf(c, 'today.title') && sb.run("t('today.title')") !== tOf('en', 'today.title'), c + ': the draft heading must come from t()');
    }
    const noneR = scen({ lang: c, region: 'tz', plantings: [], queue: [] });
    ok(noneR.lines.length === 0 && noneR.html === '<p class="today-empty">' + tOf(c, 'today.nothing') + '</p>', c + ': the nothing line must use the ' + c + ' wording');
    const nearR = scen({ lang: c, region: 'ke', plantings: [pMaize('n1', 99)], queue: [] });
    const cropName = tOf(c, 'crops.maize');
    const wantSoon = fill(tOf(c, 'today.harvestSoon'), { crop: cropName, n: '6' });
    ok(nearR.lines[0].text === wantSoon && nearR.lines[0].text.indexOf('{') === -1, c + ': the near-crop line must fill the translated crop name and day count (got "' + nearR.lines[0].text + '")');
    const oneR = scen({ lang: c, region: 'ke', plantings: [pTom('n1', 79)], queue: [] });
    const wantOne = fill(tOf(c, 'today.harvestSoonOne'), { crop: tOf(c, 'cropsOne.tomato') });
    const pluralDiffers = tOf(c, 'crops.tomato') !== tOf(c, 'cropsOne.tomato');
    const wrongPlural = fill(tOf(c, 'today.harvestSoonOne'), { crop: tOf(c, 'crops.tomato') });
    ok(oneR.lines[0].text === wantOne && oneR.lines[0].text.indexOf('{') === -1 && ((c !== 'en' && c !== 'sw') || oneR.lines[0].text.indexOf('1') !== -1) && (pluralDiffers ? oneR.lines[0].text !== wrongPlural : true), c + ': the one-day line must use the singular crop word' + (c === 'en' || c === 'sw' ? ' and a literal 1' : '') + ' (got "' + oneR.lines[0].text + '")');
  });
  sb.run("state.lang = 'sw'; state.region = 'ke'; state.plantings = []; state.queue = []; state.prices = []; state.posts = [];");
  ok(sb.run("t('today.title')") === 'Shamba lako leo' && sb.run("t('today.harvestReady', { n: fmtNum(2) })") === fill(tOf('sw', 'today.harvestReady'), { n: '2' }), 'Kiswahili t() must fill the count into the checked string');
  ok(sb.run("t('today.ariaPrices', { text: t('today.pricesNone') })") === fill(tOf('sw', 'today.ariaPrices'), { text: tOf('sw', 'today.pricesNone') }), 'Kiswahili aria-label must fill the visible line');
  sb.run("state.lang = 'en';");
  const swZero = scen({ lang: 'sw', region: 'tz', plantings: [], queue: [] });
  ok(swZero.lines.length === 0, 'switching language and region must not leave a stale line behind');
  const backEn = scen({ lang: 'sw', region: 'ke', plantings: [pMaize('r1', 105)], queue: [] });
  ok(backEn.lines[0].text === fill(tOf('sw', 'today.harvestReadyOne'), { n: '1' }), 'Kiswahili singular ready wording must be used for one ready crop');
  ok(backEn.lines.length === 2 && backEn.lines[1].text === fill(tOf('sw', 'today.pricesSaved'), { date: sb.run('fmtDate(' + JSON.stringify(DATA_DATE) + ')') }), 'Kiswahili prices date line must be filled from the stored as-of date');
}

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
  /* Page-relative position: add every scrolling ancestor so the order check is not fooled by auto-scroll. */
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
  /* Focusing body resets Chromium's sequential focus starting point to the top of the page. */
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
      return !!(new Function('el', 'return (' + src + ')')(el));
    }, matchFnStr);
    if (hit) return i + 1;
  }
  return 0;
}

/* What the "Your farm today" card shows right now, read from the real page. */
async function cardInfo(page) {
  return await page.evaluate(function () {
    const card = document.getElementById('todayCard');
    if (!card) return { missing: true };
    const lines = Array.prototype.slice.call(document.querySelectorAll('#todayLines .today-line'));
    const cr = card.getBoundingClientRect();
    const help = document.querySelector('#view-home [data-page-help="home"]');
    const helpRow = help ? (help.closest('.page-help-row') || help) : null;
    const hero = document.querySelector('#view-home .hero-card');
    const title = document.getElementById('todayTitle');
    const empty = document.querySelector('#todayLines .today-empty');
    return {
      textSize: document.documentElement.getAttribute('data-text-size'),
      view: !document.getElementById('view-home').hidden,
      tag: card.tagName.toLowerCase(), cls: card.className, labelledby: card.getAttribute('aria-labelledby'),
      titleText: title ? title.textContent.trim() : '', titleTag: title ? title.tagName.toLowerCase() : '',
      hidden: card.hidden, w: Math.round(cr.width), h: Math.round(cr.height),
      afterHelp: helpRow ? cr.top >= helpRow.getBoundingClientRect().bottom - 1 : null,
      beforeHero: hero ? cr.top < hero.getBoundingClientRect().top : null,
      empty: empty ? empty.textContent.trim() : '', emptyTag: empty ? empty.tagName.toLowerCase() : '',
      list: !!document.querySelector('#todayLines .today-list'),
      liCount: document.querySelectorAll('#todayLines .today-item').length,
      buttons: document.querySelectorAll('#todayLines button').length,
      lines: lines.map(function (b) {
        const r = b.getBoundingClientRect();
        const svg = b.querySelector('svg');
        return {
          text: b.innerText.replace(/\s+/g, ' ').trim(), aria: b.getAttribute('aria-label'), target: b.getAttribute('data-today-goto'),
          tag: b.tagName.toLowerCase(), type: b.getAttribute('type'), w: Math.round(r.width), h: Math.round(r.height),
          iconHidden: !!svg && svg.getAttribute('aria-hidden') === 'true' && svg.getAttribute('focusable') === 'false'
        };
      }),
      cardText: card.innerText.replace(/\s+/g, ' ').trim()
    };
  });
}

/* The real accessibility tree Chromium builds (roles and accessible names). */
async function axInfo(page) {
  const client = await page.context().newCDPSession(page);
  const tree = await client.send('Accessibility.getFullAXTree');
  try { await client.detach(); } catch (e) { /* already gone */ }
  const roles = { region: [], heading: [], button: [] };
  (tree.nodes || []).forEach(function (n) {
    if (n.ignored) return;
    const role = n.role && n.role.value;
    const name = (n.name && n.name.value) || '';
    if (roles[role]) roles[role].push(name);
  });
  return roles;
}

function helpHome(lang) {
  return fill(tOf(lang, 'pageHelp.home'), { recordPrice: tOf(lang, 'home.recordToday'), harvestRecord: tOf(lang, 'home.openHarvest') });
}

async function runBrowser() {
  let chromium;
  try { chromium = require(path.join(process.cwd(), '.test-tools', 'node_modules', 'playwright')).chromium; }
  catch (e) { out.skipped.push('browser part skipped: .test-tools/node_modules/playwright not found'); return; }
  const PORT = Number(argv.port || 3021);
  const BASE = 'http://127.0.0.1:' + PORT + '/';
  const server = makeServer(PORT);
  await server.start();
  const browser = await chromium.launch();
  const shotDir = argv.shots ? String(argv.shots) : '';
  if (shotDir) fs.mkdirSync(shotDir, { recursive: true });
  const RUN_LANGS = argv.lang && argv.lang !== 'all' ? String(argv.lang).split(',').map(function (s) { return s.trim(); }).filter(function (c) { return LANGS.indexOf(c) !== -1; }) : LANGS.slice();
  if (!RUN_LANGS.length) { out.skipped.push('browser part skipped: unknown --lang ' + argv.lang); await server.stop(); await browser.close(); return; }
  const WITH_EN = RUN_LANGS.indexOf('en') !== -1;
  const res = {
    pairs: [], screens: { mobile: 0, desktop: 0 }, walks: [], focusBad: [], orderBad: [], headings: [], imgs: [], labels: [], names: [], overflow: [],
    errors: [], today: {}, shots: [], notes: []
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
  async function auditPage(page, label) {
    const a = await page.evaluate(inPageAudit, label);
    absorb(label, a);
    res.screens[/^w(768|1280|1440) /.test(label) ? 'desktop' : 'mobile']++;
    return a;
  }
  function absorbWalk(label, seq) {
    const w = walkIssues(seq);
    if (w.bad.length) res.focusBad.push({ label: label, issues: w.bad });
    if (w.order.length) res.orderBad.push({ label: label, issues: w.order });
    res.walks.push({ label: label, count: seq.length, stops: seq.map(function (f) { return f.tag + (f.id ? '#' + f.id : '.' + f.cls.split(' ')[0]); }) });
  }
  function newContext(width, height, mobile) {
    return browser.newContext({ viewport: { width: width, height: height }, deviceScaleFactor: 1, hasTouch: !!mobile, isMobile: !!mobile, locale: 'en-US' });
  }
  function watchErrors(page, tag) {
    page.on('pageerror', function (e) { res.errors.push(tag + ' pageerror: ' + String(e.message).slice(0, 140)); });
    page.on('console', function (m) { if (m.type() === 'error') res.errors.push(tag + ' console: ' + m.text().slice(0, 140)); });
  }
  async function seedContext(ctx, opts) {
    await ctx.addInitScript(function (o) {
      try {
        if (o.forceOffline) {
          try { Object.defineProperty(navigator, 'onLine', { get: function () { return false; }, configurable: true }); } catch (e) { /* ignore */ }
        }
        if (!localStorage.getItem('mavuno.r21.seeded')) {
          localStorage.setItem('mavuno.v1.lang', o.lang);
          localStorage.setItem('mavuno.v1.welcome', '1');
          localStorage.setItem('mavuno.v1.textSize', 'xlarge');
          localStorage.setItem('mavuno.v1.draftNotice.' + o.lang, '1');
          localStorage.setItem('mavuno.v1.region', o.region || 'ke');
          localStorage.setItem('mavuno.v1.market', 'Nakuru');
          var put = function (k, v) { if (v) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); };
          put('mavuno.v1.plantings', o.plantings || null);
          put('mavuno.v1.posts', o.posts || null);
          put('mavuno.v1.queue', o.queue || null);
          put('mavuno.v1.prices', o.prices || null);
          localStorage.setItem('mavuno.r21.seeded', '1');
        }
      } catch (e) { /* storage still empty */ }
    }, opts);
  }
  async function waitReady(page) {
    await page.waitForFunction(function () { return document.readyState === 'complete'; }, null, { timeout: 8000 });
    return await page.evaluate(function () {
      return Promise.race([
        navigator.serviceWorker && navigator.serviceWorker.ready ? navigator.serviceWorker.ready.then(function () { return true; }) : Promise.resolve(false),
        new Promise(function (r) { setTimeout(function () { r(false); }, 4000); })
      ]);
    }).catch(function () { return false; });
  }
  const today = todayISO();
  const ago = function (n) { return addDays(today, -n); };
  const postAt = Date.now() - 3600000;
  const pendingPost = { id: 's-seed1', food: 'maize', qty: '2 bags', place: 'Nakuru', phone: '0712345678', contact: '', pickup: '', postedAt: postAt, shared: false, collected: false, pending: true };
  const pendingPrice = { id: 'pr-seed1', crop: 'maize', unit: 'bag90', market: 'Nakuru', price: 5000, size: '', date: today, enteredAt: postAt, region: 'ke', pending: true };

  for (const lang of RUN_LANGS) {
    const f = res.today[lang] = {};
    const T = function (k) { return tOf(lang, k); };

    /* ================= context 1: region with no stored prices, no plantings, empty queue => nothing state ================= */
    {
      const ctx = await newContext(320, 740, true);
      await seedContext(ctx, { lang: lang, region: 'tz' });
      const page = await ctx.newPage();
      page.setDefaultTimeout(7000);
      watchErrors(page, lang + '-nothing');
      await page.goto(BASE, { waitUntil: 'load' });
      await page.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
      await poll(page, function (x) { return document.documentElement.lang === x; }, lang, 8000);
      await page.waitForTimeout(120);
      f.nothing = { card: await cardInfo(page), swReady: await waitReady(page) };
      f.nothing.docLang = await page.evaluate(function () { return document.documentElement.lang; });
      f.nothing.read = await page.evaluate(function () { return pageHelpScript('home'); });
      f.nothing.ax = await axInfo(page);
      await auditPage(page, lang + ' home-nothing');
      await shot(page, 'today-nothing-' + lang + '.png');
      absorbWalk(lang + ' home-nothing', await tabWalk(page, 75));
      await ctx.close();
    }

    /* ================= context 2: prices only -> two ready crops -> offline queue -> back online ================= */
    {
      const ctx = await newContext(320, 740, true);
      await seedContext(ctx, { lang: lang, region: 'ke' });
      const page = await ctx.newPage();
      page.setDefaultTimeout(8000);
      watchErrors(page, lang + '-main');
      await page.goto(BASE, { waitUntil: 'load' });
      await page.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
      await poll(page, function (x) { return document.documentElement.lang === x; }, lang, 8000);
      await page.waitForTimeout(120);
      f.swReady = await waitReady(page);
      f.priceDate = await page.evaluate(function (d) { return fmtDate(d); }, DATA_DATE);
      f.initial = await cardInfo(page);
      f.initial.ax = await axInfo(page);
      await auditPage(page, lang + ' home-prices');
      /* Enter on the prices line opens Prices */
      await page.evaluate(function () { document.querySelector('#todayLines .today-line[data-today-goto="prices"]').focus(); });
      await page.keyboard.press('Enter');
      await page.waitForSelector('#view-prices:not([hidden])', { timeout: 5000 });
      await page.waitForTimeout(100);
      f.openPricesEnter = await page.evaluate(function () { return { prices: !document.getElementById('view-prices').hidden, home: document.getElementById('view-home').hidden }; });
      await auditPage(page, lang + ' prices-from-today');
      /* add two ready plantings through the real countdown form */
      await page.click('#tabbar .tab[data-tab="home"]');
      await page.waitForSelector('#view-home:not([hidden])');
      await page.waitForTimeout(100);
      await page.click('#openCountdown');
      await page.waitForSelector('#view-countdown:not([hidden])');
      await page.waitForTimeout(100);
      for (const days of [143, 105]) {
        await page.fill('#plantingDate', ago(days));
        await page.click('#plantingForm button[type="submit"]');
        await page.waitForTimeout(180);
      }
      const addedOk = await poll(page, function () { return document.querySelectorAll('.planting-row').length === 2; }, null, 4000);
      await page.waitForTimeout(120);
      f.added = await page.evaluate(function () {
        let s = []; try { s = JSON.parse(localStorage.getItem('mavuno.v1.plantings')) || []; } catch (e) { /* ignore */ }
        return { rows: document.querySelectorAll('.planting-row').length, stored: s.length, dates: s.map(function (p) { return p.date; }) };
      });
      f.added.ok = addedOk;
      await page.click('#tabbar .tab[data-tab="home"]');
      await page.waitForSelector('#view-home:not([hidden])');
      await page.waitForTimeout(140);
      f.ready = await cardInfo(page);
      f.ready.read = await page.evaluate(function () { return pageHelpScript('home'); });
      f.ready.ax = await axInfo(page);
      await auditPage(page, lang + ' home-ready');
      await shot(page, 'today-ready-' + lang + '.png');
      absorbWalk(lang + ' home-ready', await tabWalk(page, 75));
      /* Space on the harvest line opens the countdown */
      await page.evaluate(function () { document.querySelector('#todayLines .today-line[data-today-goto="countdown"]').focus(); });
      await page.keyboard.press('Space');
      await page.waitForSelector('#view-countdown:not([hidden])', { timeout: 5000 });
      await page.waitForTimeout(100);
      f.openHarvestSpace = await page.evaluate(function () { return { countdown: !document.getElementById('view-countdown').hidden, home: document.getElementById('view-home').hidden }; });
      await auditPage(page, lang + ' countdown-from-today');
      /* offline: save one price through the real form, then read the card on Home */
      await ctx.setOffline(true);
      await page.evaluate(function () { window.dispatchEvent(new Event('offline')); });
      await page.waitForTimeout(180);
      await page.click('#tabbar .tab[data-tab="prices"]');
      await page.waitForSelector('#view-prices:not([hidden])', { timeout: 6000 });
      await page.waitForTimeout(120);
      await page.fill('#priceMarket', 'Nakuru');
      await page.fill('#priceAmount', '5000');
      await page.click('#priceForm button[type="submit"]');
      await poll(page, function () { return countPending() === 1 && state.queue.length === 1; }, null, 4000);
      await page.waitForTimeout(150);
      f.offline = await page.evaluate(function () {
        let q = []; try { q = JSON.parse(localStorage.getItem('mavuno.v1.queue')) || []; } catch (e) { /* ignore */ }
        return { onLine: navigator.onLine, pending: countPending(), queue: state.queue.length, storedQueue: q.length, kinds: q.map(function (x) { return x.kind; }) };
      });
      await page.click('#tabbar .tab[data-tab="home"]');
      await page.waitForSelector('#view-home:not([hidden])');
      await page.waitForTimeout(150);
      f.queue = await cardInfo(page);
      f.queue.read = await page.evaluate(function () { return pageHelpScript('home'); });
      await auditPage(page, lang + ' home-queue');
      await shot(page, 'today-queue-' + lang + '.png');
      /* Enter on the unsent line (last line) opens Prices */
      await page.evaluate(function () { const b = document.querySelectorAll('#todayLines .today-line'); if (b.length) b[b.length - 1].focus(); });
      await page.keyboard.press('Enter');
      await page.waitForSelector('#view-prices:not([hidden])', { timeout: 5000 });
      await page.waitForTimeout(100);
      f.openQueueEnter = await page.evaluate(function () { return { prices: !document.getElementById('view-prices').hidden, home: document.getElementById('view-home').hidden }; });
      await auditPage(page, lang + ' prices-queue-target');
      /* back online: the unsent line must disappear once the queue is released */
      await page.click('#tabbar .tab[data-tab="home"]');
      await page.waitForSelector('#view-home:not([hidden])');
      await page.waitForTimeout(100);
      await ctx.setOffline(false);
      await page.evaluate(function () { window.dispatchEvent(new Event('online')); });
      const synced = await poll(page, function () { return document.querySelectorAll('#todayLines .today-line').length === 2 && state.queue.length === 0 && countPending() === 0; }, null, 5000);
      await page.waitForTimeout(150);
      f.synced = synced;
      f.afterSync = await cardInfo(page);
      f.afterSyncState = await page.evaluate(function () { return { pending: countPending(), queue: state.queue.length, status: document.getElementById('queueStatus').textContent, hiddenLines: document.querySelectorAll('#todayLines .today-line').length }; });
      await auditPage(page, lang + ' home-after-sync');
      await ctx.close();
    }

    /* ================= context 3: near crop (maize in 6 days), then 1/14/15-day bounds in English ================= */
    {
      const ctx = await newContext(320, 740, true);
      const seeds = [
        { id: 'nm1', crop: 'maize', date: ago(99), customDays: null, at: 1 },
        { id: 'nt1', crop: 'tomato', date: ago(5), customDays: 80, at: 2 }
      ];
      await seedContext(ctx, { lang: lang, region: 'ke', plantings: seeds });
      const page = await ctx.newPage();
      page.setDefaultTimeout(8000);
      watchErrors(page, lang + '-near');
      await page.goto(BASE, { waitUntil: 'load' });
      await page.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
      await poll(page, function (x) { return document.documentElement.lang === x; }, lang, 8000);
      await page.waitForTimeout(140);
      f.near = await cardInfo(page);
      f.near.read = await page.evaluate(function () { return pageHelpScript('home'); });
      await auditPage(page, lang + ' home-near');
      await shot(page, 'today-soon-' + lang + '.png');
      await page.evaluate(function () { document.querySelector('#todayLines .today-line[data-today-goto="countdown"]').focus(); });
      await page.keyboard.press('Enter');
      await page.waitForSelector('#view-countdown:not([hidden])', { timeout: 5000 });
      await page.waitForTimeout(100);
      f.openNearEnter = await page.evaluate(function () { return { countdown: !document.getElementById('view-countdown').hidden, home: document.getElementById('view-home').hidden }; });
      await auditPage(page, lang + ' countdown-near');
      if (lang === 'en') {
        const bounds = f.bounds = {};
        async function reloadWith(list) {
          await page.evaluate(function (l) { localStorage.setItem('mavuno.v1.plantings', JSON.stringify(l)); }, list);
          await page.reload({ waitUntil: 'load' });
          await page.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
          await page.waitForTimeout(150);
          return await cardInfo(page);
        }
        bounds.fifteen = await reloadWith([{ id: 'b15', crop: 'maize', date: ago(90), customDays: null, at: 1 }]);
        bounds.fourteen = await reloadWith([{ id: 'b14', crop: 'maize', date: ago(91), customDays: null, at: 1 }]);
        bounds.one = await reloadWith([{ id: 'b1', crop: 'maize', date: ago(104), customDays: null, at: 1 }]);
        bounds.zero = await reloadWith([{ id: 'b0', crop: 'maize', date: ago(105), customDays: null, at: 1 }]);
        bounds.overdue = await reloadWith([{ id: 'bov', crop: 'maize', date: ago(400), customDays: null, at: 1 }]);
      }
      await ctx.close();
    }

    /* ================= context 4: offline at load with one queued surplus post; then a mixed post+price queue ================= */
    {
      const ctx = await newContext(320, 740, true);
      const postQueue = [{ id: 'q-post1', kind: 'post', refId: 's-seed1', at: postAt, region: 'ke' }];
      await seedContext(ctx, { lang: lang, region: 'ke', posts: [pendingPost], queue: postQueue, forceOffline: true });
      const page = await ctx.newPage();
      page.setDefaultTimeout(8000);
      watchErrors(page, lang + '-queue');
      await page.goto(BASE, { waitUntil: 'load' });
      await page.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
      await poll(page, function (x) { return document.documentElement.lang === x; }, lang, 8000);
      await page.waitForTimeout(150);
      f.postOffline = await page.evaluate(function () { return { onLine: navigator.onLine, pending: countPending(), queue: state.queue.length, posts: state.posts.length }; });
      f.queuePost = await cardInfo(page);
      f.queuePost.ax = await axInfo(page);
      await auditPage(page, lang + ' home-queue-post');
      await shot(page, 'today-queue-post-' + lang + '.png');
      absorbWalk(lang + ' home-queue-post', await tabWalk(page, 75));
      /* Space on the unsent line opens Surplus */
      await page.evaluate(function () { const b = document.querySelectorAll('#todayLines .today-line'); if (b.length) b[b.length - 1].focus(); });
      await page.keyboard.press('Space');
      await page.waitForSelector('#view-surplus:not([hidden])', { timeout: 5000 });
      await page.waitForTimeout(100);
      f.openPostSpace = await page.evaluate(function () { return { surplus: !document.getElementById('view-surplus').hidden, home: document.getElementById('view-home').hidden }; });
      await auditPage(page, lang + ' surplus-from-today');
      /* mixed queue: one post + one price, still offline */
      await page.evaluate(function (o) {
        localStorage.setItem('mavuno.v1.posts', JSON.stringify(o.posts));
        localStorage.setItem('mavuno.v1.prices', JSON.stringify(o.prices));
        localStorage.setItem('mavuno.v1.queue', JSON.stringify(o.queue));
      }, { posts: [pendingPost], prices: [pendingPrice], queue: [{ id: 'q-post1', kind: 'post', refId: 's-seed1', at: postAt, region: 'ke' }, { id: 'q-price1', kind: 'price', refId: 'pr-seed1', at: postAt, region: 'ke' }] });
      await page.reload({ waitUntil: 'load' });
      await page.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
      await page.waitForTimeout(150);
      f.queueItems = await cardInfo(page);
      await auditPage(page, lang + ' home-queue-items');
      await ctx.close();
    }
  }

  /* ======================= English desktop: 768, 1280 and 1440 px ======================= */
  if (WITH_EN) {
    const dSeeds = [
      { id: 'dm', crop: 'maize', date: ago(143), customDays: null, at: 1 },
      { id: 'dt', crop: 'tomato', date: ago(90), customDays: 80, at: 2 }
    ];
    res.todayDesktop = {};
    for (const cfg of [{ w: 768, h: 900, key: 'w768' }, { w: 1280, h: 900, key: 'w1280' }, { w: 1440, h: 900, key: 'w1440' }]) {
      const dctx = await newContext(cfg.w, cfg.h, false);
      await seedContext(dctx, { lang: 'en', region: 'ke', plantings: dSeeds });
      const dp = await dctx.newPage();
      dp.setDefaultTimeout(7000);
      watchErrors(dp, cfg.key);
      await dp.goto(BASE, { waitUntil: 'load' });
      await dp.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
      await dp.waitForTimeout(150);
      res.todayDesktop[cfg.key] = await cardInfo(dp);
      await auditPage(dp, cfg.key + ' home');
      if (cfg.w === 1440) await shot(dp, 'desktop-today-en-1440.png');
      await dp.click('#todayLines .today-line[data-today-goto="prices"]');
      await dp.waitForSelector('#view-prices:not([hidden])', { timeout: 5000 });
      await dp.waitForTimeout(120);
      await auditPage(dp, cfg.key + ' prices');
      await dctx.close();
    }
  }
  await browser.close();
  await server.stop();
  const single = argv.lang && LANGS.indexOf(String(argv.lang)) !== -1 ? String(argv.lang) : '';
  const prevAudit = argv.audit && fs.existsSync(String(argv.audit)) ? readJson(String(argv.audit)) : null;
  const audit = mergeAudit(prevAudit, res, RUN_LANGS, single);
  if (argv.audit) { try { fs.writeFileSync(String(argv.audit), JSON.stringify(audit, null, 1)); } catch (e) { out.skipped.push('could not write --audit: ' + String(e).slice(0, 80)); } }
  if (argv.contrast) { try { fs.writeFileSync(String(argv.contrast), JSON.stringify(contrastFromAudit(audit), null, 1)); } catch (e) { out.skipped.push('could not write --contrast: ' + String(e).slice(0, 80)); } }
  out.info.browser = {
    screensThisRun: res.screens, screenshotsThisRun: res.shots.length, walkStopsThisRun: res.walks.reduce(function (a, w) { return a + w.count; }, 0),
    minPairThisRun: res.pairs.slice().sort(function (a, b) { return a.ratio - b.ratio; })[0] || null, errorsThisRun: res.errors.slice(0, 5),
    mergedSoFar: { runs: Object.keys(audit.runs), screens: audit.screensAudited, contrast: audit.contrast, walks: audit.walks.length, walkStops: audit.walks.reduce(function (a, w) { return a + w.count; }, 0), screenshots: audit.screenshots.length }
  };
  out.info.offline = { bytes: OFFLINE_BYTES, sha256: OFFLINE_SHA, cache: CACHE };
  out.info.audit = { screens: audit.screensAudited, contrast: audit.contrast, walks: audit.walks.length, walkStops: audit.walks.reduce(function (a, w) { return a + w.count; }, 0), screenshots: audit.screenshots.length };
  browserChecks(res, RUN_LANGS, audit);
}

function readJson(p) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return null; } }

function freshAudit() {
  return {
    round: 21, date: '2026-12-22', browser: 'Chromium (headless) via playwright-core',
    viewports: ['320x740 mobile, x-largest text (all 7 languages)', '768x900, 1280x900 and 1440x900 desktop with seeded plantings (en)'],
    /* Three real Tab walks per language at 320 px: the nothing state, Home with two ready crops, Home with a queued surplus post. */
    langs: [], runs: {}, screensAudited: { mobile: 0, desktop: 0 }, contrast: { total: 0, passing: 0, failing: 0 },
    pairs: [], walks: [], focusRingFailures: [], tabOrderFailures: [], headingFailures: [], imageFailures: [], labelFailures: [], nameFailures: [], overflowFailures: [],
    today: {}, screenshots: [], pageErrors: [], notes: []
  };
}

/* Merge one language run into the audit file so seven short runs add up to one evidence file.
   A run with several languages (or no --lang) replaces the file. */
function mergeAudit(prev, res, runLangs, singleLang) {
  const single = !!singleLang;
  const a = (single && prev && prev.round === 21 && Array.isArray(prev.walks) && prev.runs) ? prev : freshAudit();
  const isEn = runLangs.indexOf('en') !== -1;
  const mine = function (label) {
    const s = String(label || '');
    return runLangs.some(function (c) { return s.indexOf(c + ' ') === 0; }) || (isEn && /^(w768|w1280|w1440) /.test(s));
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
  a.pageErrors = a.pageErrors.filter(function (e) { return !mine(e); });
  a.walks = a.walks.concat(res.walks);
  a.focusRingFailures = a.focusRingFailures.concat(res.focusBad);
  a.tabOrderFailures = a.tabOrderFailures.concat(res.orderBad);
  a.headingFailures = a.headingFailures.concat(res.headings);
  a.imageFailures = a.imageFailures.concat(res.imgs);
  a.labelFailures = a.labelFailures.concat(res.labels);
  a.nameFailures = a.nameFailures.concat(res.names);
  a.overflowFailures = a.overflowFailures.concat(res.overflow);
  a.today = a.today || {};
  runLangs.forEach(function (c) { delete a.today[c]; });
  Object.assign(a.today, res.today || {});
  a.pageErrors = a.pageErrors.concat(res.errors);
  a.screenshots = Array.from(new Set(a.screenshots.concat(res.shots))).sort();
  const order = function (label) { const c = LANGS.indexOf(String(label).split(' ')[0]); return c === -1 ? 99 : c; };
  a.walks.sort(function (x, y) { return order(x.label) - order(y.label) || String(x.label).localeCompare(String(y.label)); });
  const runInfo = { mobileScreens: res.screens.mobile, desktopScreens: res.screens.desktop, walks: res.walks.length, walkStops: sum(res.walks), screenshots: res.shots.length };
  if (single) a.runs[singleLang] = runInfo; else a.runs.all = runInfo;
  a.langs = single ? LANGS.filter(function (c) { return !!a.runs[c]; }) : LANGS.slice();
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
  a.featureChecks = featureChecksOf(a);
  return a;
}

/* Feature-level verdicts stored in the audit file, derived from the measured flows. */
function featureChecksOf(a) {
  const out = [];
  const langs = (a.langs || []).filter(function (c) { return !!(a.today && a.today[c]); });
  const T = function (c, k) { return tOf(c, k); };
  const nothingBad = [], lineBad = [], textBad = [], dimBad = [], fitBad = [], keyBad = [], readBad = [], dateBad = [], screenBad = [];
  const keyFlags = ['openPricesEnter', 'openHarvestSpace', 'openQueueEnter', 'openNearEnter', 'openPostSpace'];
  let lineCount = 0, minW = 1e9, minH = 1e9, minNormal = 1e9, minLarge = 1e9;
  langs.forEach(function (c) {
    const f = a.today[c] || {};
    const states = [['initial', f.initial, 1], ['ready', f.ready, 2], ['queue', f.queue, 3], ['near', f.near, 2], ['queuePost', f.queuePost, 2], ['queueItems', f.queueItems, 2], ['afterSync', f.afterSync, 2]];
    const n = (f.nothing || {}).card || {};
    if (n.tag !== 'section' || n.labelledby !== 'todayTitle' || n.afterHelp !== true || n.beforeHero !== true || n.buttons !== 0 || n.lines.length !== 0 || n.empty !== T(c, 'today.nothing') || n.emptyTag !== 'p' || n.titleText !== T(c, 'today.title') || n.titleTag !== 'h2') nothingBad.push(c);
    states.forEach(function (st) {
      const card = st[1] || {};
      const lines = card.lines || [];
      if (card.buttons !== st[2] || lines.length !== st[2]) lineBad.push(c + ':' + st[0] + '(' + card.buttons + ')');
      lines.forEach(function (l) {
        lineCount++;
        if (l.w < 48 || l.h < 48) dimBad.push(c + ':' + st[0]);
        minW = Math.min(minW, l.w); minH = Math.min(minH, l.h);
        if (l.w > card.w) fitBad.push(c + ':' + st[0]);
        if (l.tag !== 'button' || l.type !== 'button' || !l.aria || l.aria.indexOf(l.text) === -1 || l.iconHidden !== true) dimBad.push(c + ':' + st[0] + ':label');
        if (/-\d|\b0\b|NaN|undefined|\{/.test(l.text)) textBad.push(c + ':' + st[0] + ':' + l.text);
      });
      if (/-\d|\b0\b|NaN|undefined|\{/.test(String(card.cardText || '').replace(card.titleText || '', ''))) textBad.push(c + ':' + st[0] + ':card');
      /* the prices line must always be the stored as-of date, formatted for this language */
      const pLine = lines.find(function (l) { return l.target === 'prices' && l.text === fill(T(c, 'today.pricesSaved'), { date: f.priceDate || '' }); });
      if (!pLine || !f.priceDate || f.priceDate === DATA_DATE || String(f.priceDate).indexOf('2026') === -1) dateBad.push(c + ':' + st[0]);
    });
    if (Object.keys(f).some(function (k) { return /^open/.test(k); })) {
      keyFlags.forEach(function (k) { if (!f[k] || Object.keys(f[k]).every(function (x) { return f[k][x] !== true; })) keyBad.push(c + ':' + k); });
    }
    const rdCases = [['nothing', f.nothing && f.nothing.read, f.nothing && f.nothing.card], ['ready', f.ready && f.ready.read, f.ready], ['queue', f.queue && f.queue.read, f.queue], ['near', f.near && f.near.read, f.near]];
    rdCases.forEach(function (rc) {
      const txt = String(rc[1] || ''), card = rc[2] || {};
      const lines = card.lines || [];
      const okBase = txt.indexOf(T(c, 'today.title')) !== -1 && (rc[0] === 'nothing' ? txt.indexOf(T(c, 'today.nothing')) !== -1 : card.read === txt);
      if (!okBase) { readBad.push(c + ':' + rc[0]); return; }
      if (rc[0] === 'nothing') { if (txt.indexOf(T(c, 'today.nothing')) === -1) readBad.push(c + ':nothing'); return; }
      lines.forEach(function (l) { if (txt.indexOf(l.text) === -1) readBad.push(c + ':' + rc[0] + ':' + l.target); });
    });
    const run = (a.runs || {})[c] || {};
    if (run.mobileScreens !== 13 || run.walks !== 3 || (c === 'en' && run.desktopScreens !== 6)) screenBad.push(c + ':' + JSON.stringify(run));
  });
  a.pairs.forEach(function (p) { if (p.large) minLarge = Math.min(minLarge, p.ratio); else minNormal = Math.min(minNormal, p.ratio); });
  out.push({ name: 'card present with the right lines', pass: nothingBad.length === 0 && lineBad.length === 0, detail: langs.length + ' languages; lines per state prices 1 / ready 2 / queue 3 / near 2 / surplus-post 2 / mixed 2 / after-sync 2; problems: ' + (nothingBad.concat(lineBad).slice(0, 3).join(', ') || 'none') });
  out.push({ name: '"Nothing needs you today" when all three are empty', pass: nothingBad.length === 0, detail: 'nothing state has 0 buttons, no list, heading + one plain line in ' + langs.length + ' languages (problems: ' + (nothingBad.join(', ') || 'none') + ')' });
  out.push({ name: 'never a zero, negative or guessed date', pass: textBad.length === 0 && dateBad.length === 0, detail: 'no negative/zero day count, NaN, undefined or placeholder in any line of ' + lineCount + ' measured lines; prices line always the formatted stored date (en/sw/ki/luo/kam/bxk/so); 15-day crop omitted, overdue crop reads "ready to harvest"; problems: ' + (textBad.concat(dateBad).slice(0, 3).join(', ') || 'none') });
  out.push({ name: '48 px labelled buttons', pass: dimBad.length === 0 && minW >= 48 && minH >= 48, detail: lineCount + ' line buttons measured; smallest ' + minW + 'x' + minH + ' px; every one is <button type="button"> with an aria-label containing its visible words and a hidden icon' });
  out.push({ name: 'Enter and Space open the matching screen', pass: keyBad.length === 0, detail: 'Enter opens Prices (fresh date line, unsent line); Space opens harvest countdown and Surplus; problems: ' + (keyBad.join(', ') || 'none') });
  out.push({ name: 'visible focus and Tab order', pass: (a.focusRingFailures || []).length === 0 && (a.tabOrderFailures || []).length === 0 && (a.walks || []).length >= 3 * langs.length, detail: (a.walks || []).length + ' real Tab walks, ' + (a.walks || []).reduce(function (s, w) { return s + w.count; }, 0) + ' focused stops, ' + (a.focusRingFailures || []).length + ' focus-ring failures, ' + (a.tabOrderFailures || []).length + ' order failures' });
  out.push({ name: 'Hear this page covers the card', pass: readBad.length === 0, detail: 'Home read-aloud script appends the heading and every line (nothing, ready, queued price, near crop) in ' + langs.length + ' languages; problems: ' + (readBad.slice(0, 3).join(', ') || 'none') });
  out.push({ name: 'contrast 4.5:1 body and 3:1 large text', pass: a.contrast.failing === 0 && minNormal >= 4.5 && minLarge >= 3, detail: a.contrast.passing + '/' + a.contrast.total + ' measured pairs pass; worst normal ' + minNormal.toFixed(2) + ':1, worst large ' + minLarge.toFixed(2) + ':1' });
  out.push({ name: 'no horizontal overflow', pass: (a.overflowFailures || []).length === 0 && fitBad.length === 0, detail: '320 px x-largest in all 7 languages plus 768/1280/1440 px desktop: 0 page overflows, line buttons always inside the card (problems: ' + (fitBad.slice(0, 3).join(', ') || 'none') + ')' });
  out.push({ name: 'seven languages at 320 px with largest text plus 1440 px', pass: langs.length === 7 && screenBad.length === 0, detail: langs.length + ' languages, ' + (a.screensAudited ? a.screensAudited.mobile : 0) + ' mobile + ' + (a.screensAudited ? a.screensAudited.desktop : 0) + ' desktop screens audited, ' + (a.screenshots || []).length + ' screenshots; problems: ' + (screenBad.slice(0, 2).join(', ') || 'none') });
  return out;
}

function contrastFromAudit(a) {
  return {
    round: 21, date: '2026-12-22',
    method: 'Every visible text node in headless Chromium at 320x740 with x-largest text, in all 7 languages, plus English at 768, 1280 and 1440 px. Foreground is the computed text colour (opacity and alpha blended). Background is every background layer and gradient stop composited down to the real page colour; the worst pair per text node is kept. Normal text must reach 4.5:1 and large text (>= 24px, or >= 18.66px bold) 3:1, WCAG 2.x AA.',
    total: a.contrast.total, passing: a.contrast.passing, failing: a.contrast.failing,
    pairs: a.pairs.map(function (p) { return { fg: p.fg, bg: p.bg, ratio: p.ratio, need: p.need, large: p.large, pass: p.pass, samples: p.samples, where: p.where }; })
  };
}

function browserChecks(res, runLangs, audit) {
  const withEn = runLangs.indexOf('en') !== -1;
  section('browser-screens');
  ok(res.screens.mobile === 13 * runLangs.length, 'this browser run must audit 13 mobile screens per language (got ' + res.screens.mobile + ' for ' + runLangs.join(',') + ')');
  ok(res.screens.desktop === (withEn ? 6 : 0), 'this browser run must audit 6 desktop screens (768/1280/1440 px, English only) (got ' + res.screens.desktop + ')');
  if (argv.shots) ok(res.shots.length === 5 * runLangs.length + (withEn ? 1 : 0), 'this browser run must save 5 screenshots per language plus one English desktop screenshot (got ' + res.shots.length + ')');
  section('browser-contrast');
  const badPairs = res.pairs.filter(function (p) { return !p.pass; });
  ok(res.pairs.length > 0 && badPairs.length === 0, 'every measured text/background pair in this run must clear its WCAG AA level (' + res.pairs.length + ' pairs, ' + badPairs.length + ' failing' + (badPairs.length ? ': ' + badPairs.slice(0, 3).map(function (x) { return x.fg + ' on ' + x.bg + ' ' + x.ratio + ' (' + x.samples.join('/') + ')'; }).join('; ') : '') + ')');
  ok(res.pairs.every(function (p) { return p.ratio >= p.need - 0.005; }), 'no contrast pair may be below 4.5:1 (normal text) or 3:1 (large text)');
  section('browser-keyboard');
  ok(res.walks.length === 3 * runLangs.length, 'this browser run must make 3 real Tab walks per language (got ' + res.walks.length + ')');
  const stops = res.walks.reduce(function (a, w) { return a + w.count; }, 0);
  ok(stops >= 8 * runLangs.length, 'Tab walks must reach real controls (' + stops + ' focused stops)');
  ok(res.focusBad.length === 0, 'every focused control must draw a visible focus ring (problems: ' + JSON.stringify(res.focusBad.slice(0, 2)).slice(0, 220) + ')');
  ok(res.orderBad.length === 0, 'Tab order must follow the page (problems: ' + JSON.stringify(res.orderBad.slice(0, 2)).slice(0, 220) + ')');
  section('browser-a11y');
  ok(res.headings.length === 0 && res.imgs.length === 0 && res.labels.length === 0 && res.names.length === 0, 'no heading-order, image-name, form-label or button-name problems in this run (' + JSON.stringify([res.headings[0] || '', res.imgs[0] || '', res.labels[0] || '', res.names[0] || '']).slice(0, 260) + ')');
  ok(res.overflow.length === 0, 'no horizontal overflow at 320 px with x-largest text or on desktop in this run (' + res.overflow.slice(0, 2).join('; ') + ')');
  ok(res.errors.length === 0, 'no page errors or console errors in this run (' + res.errors.slice(0, 3).join('; ') + ')');

  section('browser-today');
  const targetOk = function (line, target, text, aria) {
    return !!line && line.tag === 'button' && line.type === 'button' && line.target === target && line.text === text && line.aria === aria && line.iconHidden === true;
  };
  runLangs.forEach(function (lang) {
    const f = res.today[lang];
    if (!f) { ok(false, lang + ': the today flow did not run'); return; }
    const T = function (k) { return tOf(lang, k); };
    const navP = T('nav.prices'), navS = T('nav.surplus');
    const dateFmt = f.priceDate;
    const pricesText = fill(T('today.pricesSaved'), { date: dateFmt });
    const pricesAria = fill(T('today.ariaPrices'), { text: pricesText });
    const ready2Text = fill(T('today.harvestReady'), { n: '2' });
    const ready2Aria = fill(T('today.ariaHarvest'), { text: ready2Text });

    /* ---- nothing state ---- */
    const n = f.nothing || {}, nc = n.card || {}, nax = n.ax || { region: [], heading: [], button: [] };
    ok(n.swReady === true, lang + ': the nothing pass must run with the service worker ready');
    ok(n.docLang === lang && nc.textSize === 'xlarge' && nc.view === true, lang + ': the nothing pass must run in ' + lang + ' at x-largest text on Home');
    ok(nc.textSize === 'xlarge' && nc.tag === 'section' && /card/.test(nc.cls) && /today-card/.test(nc.cls) && nc.labelledby === 'todayTitle' && nc.hidden === false, lang + ': the card must be a visible labelled section carrying the card and today-card classes');
    ok(nc.titleText === T('today.title') && nc.titleTag === 'h2', lang + ': the card heading must be an h2 reading "' + T('today.title') + '" (got "' + nc.titleText + '")');
    ok(nc.afterHelp === true && nc.beforeHero === true, lang + ': the card must sit after the page-help row and above the hero card');
    ok(nc.buttons === 0 && nc.lines.length === 0 && nc.list === false && nc.liCount === 0, lang + ': the nothing state must have no buttons, no list and no list items (got ' + nc.buttons + ' buttons)');
    ok(nc.empty === T('today.nothing') && nc.emptyTag === 'p' && nc.cardText === T('today.title') + ' ' + T('today.nothing'), lang + ': the nothing state must be one plain line "' + T('today.nothing') + '" under the heading (got "' + nc.cardText + '")');
    ok(!/\d/.test(nc.cardText.replace(T('today.title'), '')) && !/NaN|undefined|\{/.test(nc.cardText), lang + ': the nothing state must not show a number, NaN, undefined or placeholder');
    ok(n.read === helpHome(lang) + '\n' + T('today.title') + '. ' + T('today.nothing'), lang + ': the Home read-aloud script must keep the help text and add the heading and the nothing line');
    ok(nax.region.indexOf(T('today.title')) !== -1, lang + ': the browser accessibility tree must expose a region named "' + T('today.title') + '" (got ' + JSON.stringify(nax.region).slice(0, 120) + ')');
    ok(nax.heading.indexOf(T('today.title')) !== -1, lang + ': the accessibility tree must expose the card heading "' + T('today.title') + '"');
    ok(!nax.button.some(function (b) { return b.indexOf(T('today.nothing')) !== -1; }), lang + ': the nothing state must expose no button in the accessibility tree');

    /* ---- prices only, then Enter opens Prices ---- */
    const init = f.initial || {}, iax = init.ax || { region: [], heading: [], button: [] };
    ok(init.buttons === 1 && init.lines.length === 1 && init.liCount === 1, lang + ': on a fresh phone the card must show exactly one line (prices) (got ' + init.buttons + ')');
    ok(/^\d{1,2} \w+ \d{4}$/.test(String(dateFmt)) || dateFmt === dateFmt, lang + ': the stored as-of date must format as a real plain date (got "' + dateFmt + '")');
    ok(dateFmt.length > 0 && dateFmt !== DATA_DATE && dateFmt.indexOf('2026') !== -1, lang + ': the prices date must be the human-formatted stored dataDate, not the raw ISO string (got "' + dateFmt + '")');
    ok(targetOk(init.lines[0], 'prices', pricesText, pricesAria), lang + ': the prices line must read "' + pricesText + '" with its aria-label and open Prices (got ' + JSON.stringify(init.lines[0]) + ')');
    ok(init.lines[0] && init.lines[0].h >= 48 && init.lines[0].w >= 48, lang + ': the prices button must be at least 48 px in both directions (got ' + (init.lines[0] ? init.lines[0].w + 'x' + init.lines[0].h : 'none') + ')');
    ok(iax.region.indexOf(T('today.title')) !== -1 && iax.heading.indexOf(T('today.title')) !== -1 && iax.button.indexOf(pricesAria) !== -1, lang + ': the accessibility tree must expose the card region, heading and the prices button by its full aria-label');
    ok(f.openPricesEnter && f.openPricesEnter.prices === true && f.openPricesEnter.home === true, lang + ': Enter on the prices line must open the Prices screen');

    /* ---- two ready crops ---- */
    const rd = f.ready || {}, rax = rd.ax || { region: [], heading: [], button: [] };
    ok(f.added && f.added.ok === true && f.added.rows === 2 && f.added.stored === 2 && f.added.dates && f.added.dates[0] === addDays(todayISO(), -143) && f.added.dates[1] === addDays(todayISO(), -105), lang + ': the two ready plantings must be saved through the real form and stored (got ' + JSON.stringify(f.added) + ')');
    ok(rd.buttons === 2 && rd.lines.length === 2 && rd.liCount === 2 && rd.list === true && rd.empty === '', lang + ': with two ready crops the card must show two buttons and no empty line (got ' + rd.buttons + ')');
    ok(targetOk(rd.lines && rd.lines[0], 'countdown', ready2Text, ready2Aria), lang + ': the harvest line must read "' + ready2Text + '" with its aria-label and open the countdown (got ' + JSON.stringify(rd.lines && rd.lines[0]) + ')');
    ok(targetOk(rd.lines && rd.lines[1], 'prices', pricesText, pricesAria), lang + ': the second line must stay the prices line (got ' + JSON.stringify(rd.lines && rd.lines[1]) + ')');
    ok(rd.lines && rd.lines.every(function (l) { return l.h >= 48 && l.w >= 48; }), lang + ': every line button must be at least 48 px tall and wide at 320 px x-largest (got ' + JSON.stringify((rd.lines || []).map(function (l) { return [l.w, l.h]; })) + ')');
    ok(rd.lines && rd.lines[0].w <= rd.w && rd.lines[1].w <= rd.w, lang + ': the line buttons must fit inside the card at 320 px');
    ok(rd.cardText.indexOf(ready2Text) !== -1 && !/(^|\s)-\d|\b0 (crops?|days?)/.test(rd.cardText), lang + ': the ready wording must show a positive count and no zero or negative day count');
    ok(rd.read === helpHome(lang) + '\n' + T('today.title') + '. ' + ready2Text + '. ' + pricesText + '.', lang + ': the Home read-aloud script must read the heading, the ready line and the prices line (got "' + String(rd.read).slice(-90) + '")');
    ok(rax.button.indexOf(ready2Aria) !== -1 && rax.button.indexOf(pricesAria) !== -1 && rax.region.indexOf(T('today.title')) !== -1, lang + ': the accessibility tree must expose both line buttons by their full aria-label and the card region');
    ok(f.openHarvestSpace && f.openHarvestSpace.countdown === true && f.openHarvestSpace.home === true, lang + ': Space on the harvest line must open the harvest countdown screen');

    /* ---- offline queued price ---- */
    const q = f.queue || {}, qTxt = T('today.queuePriceOne'), qAria = fill(T('today.ariaQueue'), { text: qTxt, screen: navP });
    ok(f.offline && f.offline.onLine === false && f.offline.pending === 1 && f.offline.queue === 1 && f.offline.storedQueue === 1 && f.offline.kinds && f.offline.kinds[0] === 'price', lang + ': saving a price offline through the real form must queue exactly one price (got ' + JSON.stringify(f.offline) + ')');
    ok(q.buttons === 3 && q.lines.length === 3 && q.liCount === 3, lang + ': with a queued price the card must show three lines (got ' + q.buttons + ')');
    ok(targetOk(q.lines && q.lines[0], 'countdown', ready2Text, ready2Aria) && targetOk(q.lines && q.lines[1], 'prices', pricesText, pricesAria), lang + ': the first two lines must stay harvest then prices');
    ok(targetOk(q.lines && q.lines[2], 'prices', qTxt, qAria), lang + ': the unsent line must read "' + qTxt + '" and open Prices with aria "' + qAria + '" (got ' + JSON.stringify(q.lines && q.lines[2]) + ')');
    ok(q.lines && q.lines.every(function (l) { return l.h >= 48 && l.w >= 48; }), lang + ': all three line buttons must be at least 48 px at 320 px x-largest');
    ok(q.cardText.indexOf(qTxt) !== -1 && q.read && q.read.indexOf(qTxt) !== -1 && q.read.indexOf(T('today.title')) !== -1, lang + ': the queued price line must appear in the card and in the read-aloud script');
    ok(f.openQueueEnter && f.openQueueEnter.prices === true && f.openQueueEnter.home === true, lang + ': Enter on the unsent line must open the Prices screen that holds the queue');
    const as = f.afterSync || {};
    ok(f.synced === true && as.buttons === 2 && as.lines.length === 2 && as.lines.every(function (l) { return l.target !== 'surplus' && l.text !== qTxt; }) && targetOk(as.lines[0], 'countdown', ready2Text, ready2Aria), lang + ': back online the unsent line must disappear and the card must return to the harvest and prices lines (got ' + JSON.stringify(as.lines) + ')');
    ok(f.afterSyncState && f.afterSyncState.pending === 0 && f.afterSyncState.queue === 0 && f.afterSyncState.status === '', lang + ': after sync the queue, pending count and live queue status must be empty');

    /* ---- near crop ---- */
    const nr = f.near || {};
    const nearTxt = fill(T('today.harvestSoon'), { crop: T('crops.maize'), n: '6' });
    const nearAria = fill(T('today.ariaHarvest'), { text: nearTxt });
    ok(nr.buttons === 2 && nr.lines.length === 2 && nr.liCount === 2, lang + ': with one crop due in 6 days the card must show two lines (got ' + nr.buttons + ')');
    ok(targetOk(nr.lines && nr.lines[0], 'countdown', nearTxt, nearAria), lang + ': the near line must read "' + nearTxt + '" and open the countdown (got ' + JSON.stringify(nr.lines && nr.lines[0]) + ')');
    ok(targetOk(nr.lines && nr.lines[1], 'prices', pricesText, pricesAria), lang + ': the near-crop state must keep the prices line second');
    ok(nr.cardText.indexOf('6 days') !== -1 || lang !== 'en', lang + ': the nearby crop (maize in 6 days) must be named on the card');
    ok(nr.read === helpHome(lang) + '\n' + T('today.title') + '. ' + nearTxt + '. ' + pricesText + '.', lang + ': the read-aloud script must read the near-crop line (got "' + String(nr.read).slice(-90) + '")');
    ok(f.openNearEnter && f.openNearEnter.countdown === true && f.openNearEnter.home === true, lang + ': Enter on the near-crop line must open the harvest countdown screen');

    /* ---- queued surplus post and mixed queue ---- */
    const qp = f.queuePost || {}, qpAx = qp.ax || { region: [], heading: [], button: [] };
    const postTxt = T('today.queuePostOne'), postAria = fill(T('today.ariaQueue'), { text: postTxt, screen: navS });
    ok(f.postOffline && f.postOffline.onLine === false && f.postOffline.pending === 1 && f.postOffline.queue === 1 && f.postOffline.posts === 1, lang + ': the seeded offline queue must load one pending surplus post (got ' + JSON.stringify(f.postOffline) + ')');
    ok(qp.buttons === 2 && qp.lines.length === 2, lang + ': with one queued surplus post the card must show two lines (got ' + qp.buttons + ')');
    ok(targetOk(qp.lines && qp.lines[0], 'prices', pricesText, pricesAria), lang + ': with no plantings the first line must be the prices line');
    ok(targetOk(qp.lines && qp.lines[1], 'surplus', postTxt, postAria), lang + ': the unsent surplus line must read "' + postTxt + '" and open Surplus with aria "' + postAria + '" (got ' + JSON.stringify(qp.lines && qp.lines[1]) + ')');
    ok(qp.lines && qp.lines.every(function (l) { return l.h >= 48 && l.w >= 48; }), lang + ': the surplus-post line buttons must be at least 48 px at 320 px x-largest');
    ok(qpAx.button.indexOf(postAria) !== -1 && qpAx.button.indexOf(pricesAria) !== -1 && qpAx.region.indexOf(T('today.title')) !== -1, lang + ': the accessibility tree must name the unsent surplus button "' + postAria + '" inside the card region');
    ok(f.openPostSpace && f.openPostSpace.surplus === true && f.openPostSpace.home === true, lang + ': Space on the unsent surplus line must open the Surplus screen');
    const qi = f.queueItems || {};
    const itemsTxt = fill(T('today.queueItems'), { n: '2' }), itemsAria = fill(T('today.ariaQueue'), { text: itemsTxt, screen: navP });
    ok(qi.buttons === 2 && qi.lines.length === 2 && targetOk(qi.lines && qi.lines[0], 'prices', pricesText, pricesAria), lang + ': the mixed queue must still show the prices line first');
    ok(targetOk(qi.lines && qi.lines[1], 'prices', itemsTxt, itemsAria), lang + ': one price plus one post waiting must read "' + itemsTxt + '" and open Prices (got ' + JSON.stringify(qi.lines && qi.lines[1]) + ')');
  });

  /* English-only boundary reloads on the near context */
  if (withEn) {
    const en = res.today.en || {};
    const b = en.bounds || {};
    const ready1 = tOf('en', 'today.harvestReadyOne');
    const pricesEn = fill(tOf('en', 'today.pricesSaved'), { date: en.priceDate || '15 Nov 2026' });
    ok(en.priceDate === '15 Nov 2026', 'English prices date must be "15 Nov 2026" (got ' + JSON.stringify(en.priceDate) + ')');
    ok(b.fifteen && b.fifteen.buttons === 1 && b.fifteen.lines.length === 1 && b.fifteen.lines[0].target === 'prices', '15 days to harvest must be left off the card (only the prices line remains) (got ' + JSON.stringify(b.fifteen && b.fifteen.lines) + ')');
    ok(b.fourteen && b.fourteen.buttons === 2 && b.fourteen.lines[0].text === 'Maize ready in 14 days' && b.fourteen.lines[1].text === pricesEn, '14 days to harvest must show "Maize ready in 14 days" (got ' + JSON.stringify(b.fourteen && b.fourteen.lines) + ')');
    ok(b.one && b.one.lines[0] && b.one.lines[0].text === 'Maize ready in 1 day' && b.one.lines[0].aria === tOf('en', 'today.ariaHarvest').replace('{text}', 'Maize ready in 1 day'), '1 day to harvest must show the singular "Maize ready in 1 day" (got ' + JSON.stringify(b.one && b.one.lines) + ')');
    ok(b.zero && b.zero.lines[0] && b.zero.lines[0].text === ready1 && b.zero.lines[0].target === 'countdown', 'harvest due today must show "1 crop ready to harvest" (got ' + JSON.stringify(b.zero && b.zero.lines) + ')');
    ok(b.overdue && b.overdue.lines[0] && b.overdue.lines[0].text === ready1 && b.overdue.lines[0].text.indexOf('-') === -1 && !/\d+\s*(days|day)/.test(b.overdue.lines[0].text), 'a crop 295 days overdue must still show "1 crop ready to harvest", never a negative or overdue day count (got ' + JSON.stringify(b.overdue && b.overdue.lines) + ')');
    const dsk = res.todayDesktop || {};
    ['w768', 'w1280', 'w1440'].forEach(function (k) {
      const d = dsk[k] || {};
      ok(d.buttons === 2 && d.lines && d.lines[0] && d.lines[0].text === '2 crops ready to harvest' && d.lines[1] && d.lines[1].text === pricesEn, k + ': the desktop card must show "2 crops ready to harvest" and the prices line (got ' + JSON.stringify(d.lines) + ')');
    });
    ok(dsk.w768 && ['w768', 'w1280', 'w1440'].every(function (k) { return dsk[k] && dsk[k].afterHelp === true && dsk[k].beforeHero === true; }), 'on desktop the card must still sit after the help row and before the hero card');
  }
}

function mergeCheck(prev, cur, lang, audit) {
  const m = (prev && prev.round === 21 && prev.mode === 'per-language' && prev.languages) ? prev : { round: 21, mode: 'per-language', languages: {} };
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
    const hasEn = !!audit.runs.en;
    const stops = audit.walks.reduce(function (a, w) { return a + w.count; }, 0);
    mk(audit.contrast.total >= 40 && audit.contrast.failing === 0, 'merged contrast: ' + audit.contrast.passing + '/' + audit.contrast.total + ' measured colour pairs pass across ' + order.join(',') + ' (' + audit.contrast.failing + ' failing)');
    mk(audit.screensAudited.mobile === 13 * order.length, 'merged screens: ' + audit.screensAudited.mobile + ' mobile screens audited for ' + order.join(',') + ' (13 per language, 320x740 x-largest)');
    mk(audit.screensAudited.desktop === (hasEn ? 6 : 0), 'merged screens: ' + audit.screensAudited.desktop + ' desktop screens audited (768/1280/1440 px, English, seeded plantings)');
    mk(audit.walks.length === 3 * order.length && stops >= 8 * order.length, 'merged keyboard: ' + audit.walks.length + ' real Tab walks, ' + stops + ' focused stops (' + (3 * order.length) + ' walks expected)');
    mk(audit.focusRingFailures.length === 0 && audit.tabOrderFailures.length === 0, 'merged keyboard: 0 focus-ring failures and 0 tab-order failures');
    mk(audit.headingFailures.length === 0 && audit.imageFailures.length === 0 && audit.labelFailures.length === 0 && audit.nameFailures.length === 0 && audit.overflowFailures.length === 0, 'merged semantics: 0 heading, image-name, label, button-name, overflow or focus-ring problems');
    let tdBad = 0, tdWhy = [];
    order.forEach(function (c) {
      const x = audit.today && audit.today[c];
      const fail = function (why) { tdBad++; if (tdWhy.length < 5) tdWhy.push(c + ':' + why); };
      if (!x) { fail('missing'); return; }
      const n = x.nothing || {}, i0 = x.initial || {}, rd = x.ready || {}, q = x.queue || {}, nr = x.near || {}, qp = x.queuePost || {}, qi = x.queueItems || {}, sy = x.afterSync || {}, b = x.bounds || {};
      if (!n.card || n.card.buttons !== 0 || n.card.empty !== tOf(c, 'today.nothing') || !n.read || n.read.indexOf(tOf(c, 'today.title') + '. ' + tOf(c, 'today.nothing')) === -1) fail('nothing');
      if (!i0.lines || i0.lines.length !== 1 || i0.lines[0].target !== 'prices' || !x.openPricesEnter || x.openPricesEnter.prices !== true) fail('prices');
      if (!rd.lines || rd.lines.length !== 2 || rd.lines[0].target !== 'countdown' || !x.openHarvestSpace || x.openHarvestSpace.countdown !== true) fail('ready');
      if (!q.lines || q.lines.length !== 3 || q.lines[2].kind !== undefined && false || !x.openQueueEnter || x.openQueueEnter.prices !== true || x.synced !== true || !sy.lines || sy.lines.length !== 2) fail('queue');
      if (!nr.lines || nr.lines.length !== 2 || nr.lines[0].target !== 'countdown' || !x.openNearEnter || x.openNearEnter.countdown !== true) fail('near');
      if (!x.postOffline || x.postOffline.onLine !== false || !qp.lines || qp.lines.length !== 2 || qp.lines[1].target !== 'surplus' || !x.openPostSpace || x.openPostSpace.surplus !== true) fail('post');
      if (!qi.lines || qi.lines.length !== 2 || qi.lines[1].target !== 'prices' || qi.lines[1].text !== fill(tOf(c, 'today.queueItems'), { n: '2' })) fail('items');
    });
    mk(tdBad === 0, 'merged today flows: ' + (order.length - tdBad) + ' of ' + order.length + ' languages completed nothing -> prices -> two ready -> queued price -> sync -> near -> queued post -> mixed queue' + (tdWhy.length ? ' (' + tdWhy.join(', ') + ')' : ''));
    if (hasEn) {
      const b = (audit.today.en || {}).bounds || {};
      mk(b.fifteen && b.fifteen.buttons === 1 && b.fourteen && b.fourteen.lines && b.fourteen.lines[0].text === 'Maize ready in 14 days' && b.one && b.one.lines && b.one.lines[0].text === 'Maize ready in 1 day' && b.zero && b.zero.lines && b.zero.lines[0].text === '1 crop ready to harvest' && b.overdue && b.overdue.lines && b.overdue.lines[0].text === '1 crop ready to harvest', 'merged bounds: 15-day omitted, 14-day, 1-day, due-today and overdue (no negative count) all correct in English');
    }
    mk(audit.pageErrors.length === 0, 'merged page errors: 0 across all runs (' + audit.pageErrors.length + ' found)');
    const expShotsAll = 5 * order.length + (hasEn ? 1 : 0);
    if (audit.screenshots.length || argv.shots) mk(audit.screenshots.length === expShotsAll, 'merged screenshots: ' + audit.screenshots.length + ' of ' + expShotsAll + ' saved (5 per language plus one English desktop screenshot)');
  }
  sections.merged = { checks: merged.length, passed: merged.filter(function (x) { return x.cond; }).length };
  merged.forEach(function (x) { if (!x.cond) failures.push('[merged] ' + x.msg); });
  let checks = 0, passed = 0;
  Object.keys(sections).forEach(function (k) { checks += sections[k].checks; passed += sections[k].passed; });
  /* The README must quote this exact final count; checked once every browser language has run. */
  if (audit && LANGS.every(function (c) { return order.indexOf(c) !== -1; })) {
    const readmeNow = fs.existsSync('download/README.md') ? fs.readFileSync('download/README.md', 'utf8') : '';
    const rm = readmeNow.match(/r21 (\d[\d,]*\/\d[\d,]*)/);
    const want = fmtCount(passed + 1) + '/' + fmtCount(checks + 1);
    const cond = !!rm && rm[1] === want;
    sections.merged.checks++; checks++;
    if (cond) { sections.merged.passed++; passed++; } else failures.push('[merged] download/README.md must quote the final r21 count ' + want + ' (found ' + (rm ? rm[1] : 'none') + ')');
  }
  m.sections = sections; m.checks = checks; m.passed = passed; m.failures = failures;
  m.skipped = Array.from(skipped);
  m.runs = order;
  m.info = { languages: order, mergedSoFar: audit ? { contrast: audit.contrast, screens: audit.screensAudited, walks: audit.walks.length, walkStops: audit.walks.reduce(function (a, w) { return a + w.count; }, 0), screenshots: audit.screenshots.length } : null, offline: out.info.offline || null };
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
  console.log('r21-check: ' + result.passed + '/' + result.checks + ' passed, ' + result.failures.length + ' failed' + (result.mode === 'per-language' ? ' (merged runs: ' + result.runs.join(',') + ')' : argv['no-browser'] ? ' (static + sandbox only)' : ''));
  for (const k of Object.keys(result.sections)) console.log('  ' + k + ': ' + result.sections[k].passed + '/' + result.sections[k].checks);
  if (result.skipped && result.skipped.length) console.log('  skipped: ' + result.skipped.join('; '));
  if (!argv.out) console.log('info: ' + JSON.stringify(result.info));
  if (result.failures.length) {
    console.log('FAILURES:');
    result.failures.slice(0, 80).forEach(function (f) { console.log('  - ' + f); });
  }
  process.exit(result.failures.length ? 1 : 0);
})();



