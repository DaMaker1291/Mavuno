// Round 20 verification for Mavuno: "Days to harvest" (a Harvest countdown card on Home
// and its own screen: pick a crop the app already knows, pick the planting date, and see
// days left, harvest day, and "Ready to harvest" once the day has passed).
//   Part 1 (no browser needed): the HARVEST_DAYS table (one table, one source, midpoint
//     105 for maize, tomato deliberately absent), the helpers and storage rules in app.js,
//     the Home card, countdown screen, edit and delete sheets, polite live region, CSS
//     sizes and contrast, 54 new strings in English and Kiswahili plus five unchecked
//     drafts, the draft review list, cache mavuno-v23, unchanged snapshot/APK, offline
//     one-file build, README Round 20 notes, EXPORT.md and build_offline.py --check.
//   Part 2 (Node sandbox, no browser): date maths, the 105-day maize midpoint, the farmer's
//     own days for tomato, validation, save/edit/delete/no-negative wording, reload from
//     localStorage, limits, all 7 languages, and no English fallback in draft languages.
//   Part 3 (real Chromium via playwright, skipped cleanly if absent): every language at
//     320 px with x-largest text - Home card, empty state, crop choice with Enter/Space,
//     overdue maize, tomato custom days and validation, reload and offline reload, edit,
//     Escape focus return and Tab trap, delete confirm and cancel, honest empty state,
//     labels with values, contrast, heading order and overflow; English 768/1280 px.
// Usage: node scripts/r20-check.js [--no-browser] [--lang=en] [--out=path.json] [--audit=file.json] [--contrast=file.json] [--shots=dir] [--port=3020]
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

const out = { round: 20, checks: 0, passed: 0, sections: {}, failures: [], skipped: [], info: {} };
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
const SOURCE_URL = 'kalrotimps.com/timps/11';
const FOCUS = '#0b63ce';
const FOCUS_DARK = '#ffd166';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };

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
const CK_KEYS = Object.keys(STR.en.home).filter(function (k) { return /^countdown/.test(k); }).map(function (k) { return 'home.' + k; })
  .concat(Object.keys(STR.en.countdown).map(function (k) { return 'countdown.' + k; }));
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
  const reviewMd = fs.existsSync('reports/draft-review-round20.md') ? fs.readFileSync('reports/draft-review-round20.md', 'utf8') : '';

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
  const cCream = cssVar(css, 'cream'), cPaper = cssVar(css, 'paper'), cGreen950 = cssVar(css, 'green-950'), cGreen800 = cssVar(css, 'green-800'), cGreen50 = cssVar(css, 'green-50'), cGreen25 = cssVar(css, 'green-25'), cAmberSoft = cssVar(css, 'amber-soft');
  const cTabbar = (css.match(/\.tabbar \{[^}]*background:\s*(#[0-9a-fA-F]{6})/) || [])[1] || '';
  ok(cCream === '#f6f1e4' && cPaper === '#ffffff' && cGreen800 === '#14532d' && cGreen950 === '#0b2e1b' && cGreen50 === '#eaf3e7' && cGreen25 === '#f3f8f0' && cAmberSoft === '#fff4dd' && cTabbar === '#fffdf7', 'the page, card, top bar, green and amber tints must match the expected colours');
  [[cCream, 'cream page'], [cPaper, 'white card'], [cTabbar, 'light tab bar'], [cGreen50, 'green-50 panel']].forEach(function (pair) {
    const r = ratioHex(FOCUS, pair[0]);
    ok(r >= 3, 'blue focus ring ' + FOCUS + ' on ' + pair[1] + ' ' + pair[0] + ' must reach 3:1 (is ' + round2(r) + ')');
  });
  ok(ratioHex(FOCUS_DARK, cGreen800) >= 3, 'yellow focus ring on the top bar must reach 3:1');
  ok(ratioHex('#18241d', cCream) >= 4.5 && ratioHex('#3f5245', cPaper) >= 4.5 && ratioHex('#14532d', cCream) >= 4.5, 'body ink/muted/green text on their backgrounds must clear 4.5:1');
  [['#5a3600', cAmberSoft, 'ready-to-harvest status text on amber-soft'], [cGreen950, cGreen50, 'normal countdown status on green-50'], ['#33473a', cPaper, 'crop note on white card'], ['#33473a', cGreen25, 'source note on green-25'], [cGreen950, cGreen25, 'source title on green-25']].forEach(function (t) {
    const r = ratioHex(t[0], t[1]);
    ok(r >= 4.5, 'Round 20 contrast: ' + t[2] + ' ' + t[0] + ' on ' + t[1] + ' must reach 4.5:1 (is ' + round2(r) + ')');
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

  /* ---------------- app.js wiring: Round 17/18/19 standards kept ---------------- */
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

  /* ---------------- Round 20: the table, helpers and wiring ---------------- */
  section('countdown-source');
  const tableM = app.match(/var HARVEST_DAYS = \{[\s\S]*?\n\};/);
  const table = tableM ? tableM[0] : '';
  ok(!!table && (app.match(/var HARVEST_DAYS = \{/g) || []).length === 1, 'app.js must have exactly ONE HARVEST_DAYS table');
  ok(/^\s*maize: \{\s*days: 105,\s*sourceKey: 'countdown\.sourceMaize',\s*source: '[^']*'\s*\}\s*$/.test(table.replace(/\n\};$/, '').replace(/^var HARVEST_DAYS = \{\n/, '')) && (table.match(/\b[a-zA-Z]+: \{/g) || []).length === 1, 'HARVEST_DAYS must contain only the maize row with days 105, sourceKey countdown.sourceMaize and a source note');
  ok((table.match(/\bdays:\s*\d+/g) || []).length === 1, 'HARVEST_DAYS must hold exactly one days figure (maize 105)');
  ok(!/\btomato\b/.test(table), 'HARVEST_DAYS must deliberately leave tomato out');
  ok(/HARVEST_DAYS = \{[\s\S]*KALRO TIMPs[\s\S]*90–120 days[\s\S]*105 is the midpoint/.test(app), 'the table source note must name KALRO TIMPs, the 90–120 day range and that 105 is the midpoint');
  ok(app.indexOf(SOURCE_URL) !== -1, 'the source note must point to ' + SOURCE_URL);
  ok(/MAX_PLANTINGS = 100/.test(app) && /MAX_CUSTOM_DAYS = 730/.test(app), 'app.js must define MAX_PLANTINGS = 100 and MAX_CUSTOM_DAYS = 730');
  ok(/plantings: 'mavuno\.v1\.plantings'/.test(app), 'STORE_KEYS.plantings must be mavuno.v1.plantings');
  ok(/var CROPS = \['maize', 'tomato'\];/.test(app), 'the countdown must use the crops the app already knows (CROPS maize and tomato)');
  ['harvestDaysFor', 'harvestSourceFor', 'daysBetweenISO', 'sanitizePlanting', 'loadPlantings', 'plantingDaysValue', 'plantingHarvest', 'sortedPlantings', 'plantingStatusText', 'findPlanting', 'plantingRowHtml', 'renderCountdownSources', 'renderCountdownList', 'renderHomeCountdown', 'updateCountdownChoices', 'updateCountdownCropUI', 'renderCountdown', 'announceCountdown', 'handlePlantingSubmit', 'openPlantingEdit', 'closePlantingEdit', 'handlePlantingEditSubmit', 'openPlantingDelete', 'closePlantingDelete', 'confirmPlantingDelete', 'handleCountdownClick'].forEach(function (fn) {
    ok(fnBody(app, fn).length > 0, 'app.js must define ' + fn + '()');
  });
  const san = fnBody(app, 'sanitizePlanting');
  ok(/CROPS\.indexOf\(o\.crop\) === -1/.test(san) && /date > todayISO\(\)/.test(san), 'sanitizePlanting must reject unknown crops and future planting dates');
  ok(/harvestDaysFor\(o\.crop\) === null/.test(san) && /customDays < 1 \|\| customDays > MAX_CUSTOM_DAYS/.test(san) && /Math\.floor\(customDays\) !== customDays/.test(san), 'sanitizePlanting must require whole customDays from 1 to 730 only for crops with no table figure');
  ok(/customDays: customDays/.test(san) && /return \{ id: id, crop: o\.crop, date: date, customDays: customDays, at:/.test(san), 'a stored planting must be { id, crop, date, customDays, at }');
  const sd = fnBody(app, 'sortedPlantings');
  ok(/plantingHarvest\(a, today\)\.harvest/.test(sd) && /plantingHarvest\(b, today\)\.harvest/.test(sd) && /localeCompare/.test(sd), 'sortedPlantings must put the soonest harvest day first');
  const st = fnBody(app, 'plantingStatusText');
  ok(/info\.left === 1 \? 'countdown\.dayLeft' : 'countdown\.daysLeft'/.test(st) && /if \(info\.left === 0\) return t\('countdown\.readyToday'\)/.test(st), 'plantingStatusText must show days left, singular for 1, and "Ready to harvest — due today" at zero');
  ok(/info\.overdue === 1 \? 'countdown\.readyAgoOne' : 'countdown\.readyAgo'/.test(st) && /n: fmtNum\(info\.overdue\)/.test(st) && !/info\.left\}/.test(st), 'once passed, plantingStatusText must use the positive overdue count and never a negative number');
  const ph = fnBody(app, 'plantingHarvest');
  ok(/var harvest = addDaysISO\(p\.date, days\)/.test(ph) && /overdue: left < 0 \? -left : 0/.test(ph) && /ready: left <= 0/.test(ph), 'plantingHarvest must add the days to the planting date and report overdue as a positive number');
  const hps = fnBody(app, 'handlePlantingSubmit');
  ok(/if \(harvestDaysFor\(crop\) === null\)/.test(hps) && /n < 1 \|\| n > MAX_CUSTOM_DAYS/.test(hps) && /customDays = n/.test(hps), 'handlePlantingSubmit must ask for and validate the farmer\'s own days when the crop is not in the table');
  ok(/saveJSON\(STORE_KEYS\.plantings, next\)/.test(hps) && /renderCountdown\(\)/.test(hps) && /announceCountdown\('countdown\.saved'\)/.test(hps), 'handlePlantingSubmit must save to localStorage, re-render and announce "Planting saved"');
  ok(/saveJSON\(STORE_KEYS\.plantings, next\)/.test(fnBody(app, 'handlePlantingEditSubmit')) && /saveJSON\(STORE_KEYS\.plantings, next\)/.test(fnBody(app, 'confirmPlantingDelete')), 'editing and deleting must save the updated list to localStorage');
  ok(/countdown\.unknownNote|harvestSourceFor\(crop\)/.test(fnBody(app, 'updateCountdownCropUI')) && /els\.plantingDaysField\.hidden = known !== null/.test(fnBody(app, 'updateCountdownCropUI')), 'updateCountdownCropUI must show the unknown-crop note and the days field only for crops without a table figure');
  ok(/srSummary/.test(fnBody(app, 'plantingRowHtml')) && /changeDateAria/.test(fnBody(app, 'plantingRowHtml')) && /deleteAria/.test(fnBody(app, 'plantingRowHtml')), 'each planting row must include screen-reader summary and named Change/Delete buttons');
  ok(/home\.countdownEmpty/.test(fnBody(app, 'renderHomeCountdown')) && /home\.countdownNearest/.test(fnBody(app, 'renderHomeCountdown')) && /sortedPlantings\(state\.plantings/.test(fnBody(app, 'renderHomeCountdown')), 'renderHomeCountdown must show the honest empty line or the soonest-harvest planting');
  ok(/renderHomeCountdown\(\)/.test(fnBody(app, 'renderHome')), 'renderHome must call renderHomeCountdown()');
  ok(/renderCountdown\(\)/.test(fnBody(app, 'applyLanguage')), 'applyLanguage must call renderCountdown()');
  const setTabBody = fnBody(app, 'setTab');
  ok(/'countdown'/.test(setTabBody) && /closePlantingEdit\(false\)/.test(setTabBody) && /closePlantingDelete\(false\)/.test(setTabBody), 'setTab must know the countdown tab and close any open planting sheets');
  ok(/state\.plantings = loadPlantings\(\)/.test(fnBody(app, 'init')), 'init must load saved plantings from localStorage');
  ok(/addEventListener\('submit', handlePlantingSubmit\)/.test(app) && /addEventListener\('submit', handlePlantingEditSubmit\)/.test(app), 'bindEvents must wire the planting and edit forms');
  ok(/handleCountdownClick\(event\)/.test(app), 'the document click handler must call handleCountdownClick(event)');

  /* ---------------- Round 20: Home card and countdown screen markup ---------------- */
  section('countdown-html');
  ok(/<li class="card home-card home-countdown">[\s\S]*?<h2 data-i18n="home\.countdownTitle">Harvest countdown<\/h2>[\s\S]*?id="homeCountdownSummary"[\s\S]*?<button type="button" id="openCountdown" class="btn btn-secondary btn-countdown" data-goto="countdown" aria-label="Open harvest countdown" data-i18n-aria="home\.countdownOpenAria">[\s\S]*?data-i18n="home\.countdownOpen"/.test(html), 'Home must have the Harvest countdown card with #homeCountdownSummary and a labelled #openCountdown button pointing at data-goto="countdown"');
  ok(html.indexOf('home-countdown') < html.indexOf('home-harvest'), 'the countdown card must sit with the Home cards before the harvest log card');
  ok(/<section id="view-countdown" class="view" aria-labelledby="countdownHeading" hidden>/.test(html), 'index.html must have #view-countdown labelled by #countdownHeading and hidden by default');
  ok(/<h1 id="countdownHeading" tabindex="-1">[\s\S]*?data-i18n="countdown\.title"/.test(html), '#view-countdown must have an h1 heading using countdown.title');
  const pForm = (html.match(/<form id="plantingForm"[\s\S]*?<\/form>/) || [''])[0];
  ok(/data-countdown-crop="maize" aria-pressed="true"/.test(pForm) && /data-countdown-crop="tomato" aria-pressed="false"/.test(pForm), 'the planting form must offer maize and tomato buttons with aria-pressed');
  ok((pForm.match(/data-countdown-crop=/g) || []).length === 2, 'the planting form must offer exactly two crops (the ones the app already knows)');
  ok(/<legend data-i18n="countdown\.cropLabel">Crop<\/legend>/.test(pForm), 'crop buttons must sit in a fieldset with a legend');
  ok(/<input id="plantingDate" name="date" type="date" aria-describedby="plantingDateHelp plantingDateError">/.test(pForm) && /id="plantingDateHelp"/.test(pForm) && /id="plantingDateError" role="alert" hidden/.test(pForm), 'the planting form must have a labelled date input described by help and error text');
  ok(/<div class="field" id="plantingDaysField" hidden>/.test(pForm) && /<label for="plantingDays" data-i18n="countdown\.daysLabel">Days to harvest<\/label>/.test(pForm) && /<input id="plantingDays" name="days" type="text" inputmode="numeric" maxlength="3" autocomplete="off" aria-describedby="plantingDaysHelp plantingDaysError">/.test(pForm), 'the days field must be hidden by default and labelled for crops with no table figure');
  ok(/id="plantingDaysError" role="alert" hidden/.test(pForm) && /id="plantingFormError" role="alert" hidden/.test(pForm) && /<button type="submit" class="btn btn-primary btn-block">[\s\S]*?data-i18n="countdown\.save"/.test(pForm), 'the form must have error text, a submit button with countdown.save and a visible success line');
  ok(pForm.indexOf('plantingCropNote') !== -1 && pForm.indexOf('plantingCropNote') < pForm.indexOf('plantingDate'), 'the crop note (known figure or unknown-crop explanation) must sit above the date field');
  ok(/<h2 class="list-title" id="countdownListTitle" tabindex="-1" data-i18n="countdown\.listTitle">/.test(html) && /<div id="countdownList" class="card-list"><\/div>/.test(html), 'the countdown screen must have a focusable list title and an empty #countdownList container');
  ok(/<section class="card countdown-source-card" aria-labelledby="countdownSourceTitle">[\s\S]*?<h2 id="countdownSourceTitle" data-i18n="countdown\.sourceTitle">[\s\S]*?<ul id="countdownSources" class="countdown-source-list"><\/ul>/.test(html), 'the countdown screen must have a named source card with #countdownSources');
  const editBlock = (html.match(/<div id="plantingEdit"[\s\S]*?<\/form>\s*<\/div>\s*<\/div>/) || [''])[0];
  ok(/id="plantingEdit" class="easy-backdrop sale-delete-backdrop planting-sheet-backdrop" hidden/.test(html) && /role="dialog" aria-modal="true" aria-labelledby="plantingEditTitle" aria-describedby="plantingEditLead"/.test(editBlock), '#plantingEdit must be a hidden modal dialog named by its title and described by its lead');
  ok(/<h2 id="plantingEditTitle" data-i18n="countdown\.editTitle">/.test(editBlock) && /id="plantingEditClose"[^>]*aria-label="Close" data-i18n-aria="common\.close"/.test(editBlock) && /id="plantingEditLead"/.test(editBlock), 'the change-date sheet must have a title, a named Close button and a lead line');
  ok(/<form id="plantingEditForm" novalidate>/.test(editBlock) && /<label for="plantingEditDate" data-i18n="countdown\.editDateLabel">/.test(editBlock) && /<input id="plantingEditDate" name="date" type="date" aria-describedby="plantingEditDateError">/.test(editBlock), 'the change-date sheet must have a labelled date input with error text');
  ok(/id="plantingEditCancel"[^>]*data-i18n="countdown\.editCancel"/.test(editBlock) && /id="plantingEditSave"[^>]*data-i18n="countdown\.editSave"/.test(editBlock), 'the change-date sheet must have Cancel and Save new date buttons');
  const delBlock = (html.match(/<div id="plantingDelete"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/) || [''])[0];
  ok(/id="plantingDelete" class="easy-backdrop sale-delete-backdrop planting-sheet-backdrop" hidden/.test(html) && /role="dialog" aria-modal="true" aria-labelledby="plantingDeleteTitle" aria-describedby="plantingDeleteBody"/.test(delBlock), '#plantingDelete must be a hidden modal dialog named by its title and described by its body');
  ok(/id="plantingDeleteTitle" data-i18n="countdown\.confirmTitle"/.test(delBlock) && /id="plantingDeleteBody"/.test(delBlock) && /id="plantingDeleteClose"[^>]*aria-label="Close"/.test(delBlock), 'the delete sheet must have a title, the crop/date body and a named Close button');
  ok(/id="plantingDeleteCancel"[^>]*data-i18n="countdown\.confirmNo"/.test(delBlock) && /id="plantingDeleteConfirm"[^>]*data-i18n="countdown\.confirmYes"/.test(delBlock), 'the delete sheet must have Keep planting and Yes, delete planting buttons');
  ['openCountdown', 'plantingForm', 'plantingDate', 'plantingCropNote', 'plantingDaysField', 'plantingDays', 'countdownList', 'countdownSources', 'countdownStatus', 'plantingEdit', 'plantingEditForm', 'plantingEditDate', 'plantingEditError', 'plantingDelete', 'plantingDeleteBody', 'plantingDeleteError'].forEach(function (id) {
    ok((html.match(new RegExp('id="' + id + '"', 'g')) || []).length === 1, 'index.html must contain exactly one #' + id);
  });

  /* ---------------- Round 20: CSS sizes, wrapping and no colour-only meaning ---------------- */
  section('countdown-css');
  const r20css = css.slice(css.indexOf('/* ---------- Round 20: Harvest countdown ---------- */'));
  ok(/\.home-countdown \.btn-countdown \{\s*\n\s*min-height: 56px;\s*\n\}/.test(r20css), 'the Home countdown button must be at least 56 px tall');
  ok(/\.planting-action \{\s*\n\s*flex: 1 1 140px;\s*\n\s*min-height: 48px;\s*\n\}/.test(r20css), 'the Change date and Delete buttons must be at least 48 px tall');
  ok(/\.planting-row \{\s*\n\s*display: flex;[\s\S]*?border-left: 6px solid var\(--green-700\);/.test(r20css), 'planting rows must be stacked flex cards with a left border');
  ok(/\.planting-row\.is-ready \{\s*\n\s*border-left-color: #8a5a00;\s*\n\}/.test(r20css) && /\.planting-status \{[^}]*border: 1px solid #b9d6ae;[^}]*background: var\(--green-50\);/s.test(r20css), 'the status pill must have its own border and background in the normal state');
  ok(/\.planting-row\.is-ready \.planting-status \{\s*\n\s*border-color: var\(--amber-line\);\s*\n\s*background: var\(--amber-soft\);\s*\n\s*color: #5a3600;\s*\n\}/.test(r20css), 'the ready state must change border, background and text as well as wording (never colour alone)');
  ok(/\.planting-grid \{\s*\n\s*display: grid;\s*\n\s*grid-template-columns: 1fr;/.test(r20css) && /@media \(min-width: 560px\) \{\s*\n\s*\.planting-grid \{\s*\n\s*grid-template-columns: repeat\(3, minmax\(0, 1fr\)\);/.test(r20css), 'planting details must stack on phones and use three columns from 560 px');
  ok(/\.planting-sheet-backdrop \{\s*\n\s*z-index: 86;\s*\n\}/.test(r20css) && /#plantingEditForm \.field \{\s*\n\s*margin-bottom: 10px;\s*\n\}/.test(r20css), 'the planting sheets must keep their z-index and form spacing');
  ok((r20css.match(/overflow-wrap: anywhere;/g) || []).length >= 6 && /\.countdown-source-item strong,\s*\n\s*\.countdown-source-item span \{[^}]*overflow-wrap: anywhere;/s.test(r20css), 'long crop, status and source words must wrap (overflow-wrap: anywhere) in the new cards');
  ok(!/\.planting-row[^{]*\{[^}]*background[^}]*\}/.test(r20css.replace(/\.planting-row\.is-ready \.planting-status \{[^}]*\}/g, '')), 'a planting row must not rely on a background colour alone to show readiness (the wording and status border do)');

  /* ---------------- Round 20: strings in all seven languages ---------------- */
  section('countdown-strings');
  ok(CK_KEYS.length === 54, 'Round 20 must add exactly 54 keys (got ' + CK_KEYS.length + ')');
  ok(CK_KEYS.filter(function (k) { return k.indexOf('home.') === 0; }).length === 6 && CK_KEYS.filter(function (k) { return k.indexOf('countdown.') === 0; }).length === 48, 'the 54 keys must be 6 home.countdown* and 48 countdown.*');
  const enVals = {}, swVals = {};
  CK_KEYS.forEach(function (k) {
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
  ok(enVals['countdown.daysLeft'] === '{n} days to harvest' && enVals['countdown.dayLeft'] === '1 day to harvest', 'English must say "{n} days to harvest" and "1 day to harvest"');
  ok(enVals['countdown.daysValue'] === '{n} days' && enVals['countdown.daysValueOwn'] === '{n} days (your figure)', 'the stored-days value must mark the farmer\'s own figure with "(your figure)"');
  ok(enVals['countdown.readyToday'] === 'Ready to harvest — due today' && enVals['countdown.readyAgo'] === 'Ready to harvest — due {n} days ago' && enVals['countdown.readyAgoOne'] === 'Ready to harvest — due 1 day ago', 'the ready wording must say "Ready to harvest", due today or how many positive days ago');
  ok(enVals['countdown.readyAgo'].indexOf('-') === -1 && enVals['countdown.readyAgoOne'].indexOf('-') === -1, 'the overdue wording must not contain a minus sign');
  ok(/105/.test(enVals['countdown.sourceMaize']) && /90–120/.test(enVals['countdown.sourceMaize']) && /KALRO TIMPs/.test(enVals['countdown.sourceMaize']) && /midpoint/.test(enVals['countdown.sourceMaize']) && /kalrotimps\.com\/timps\/11/.test(enVals['countdown.sourceMaize']), 'English sourceMaize must keep KALRO TIMPs, 90–120 days, 105 midpoint and the URL');
  ok(/105/.test(swVals['countdown.sourceMaize']) && /90–120/.test(swVals['countdown.sourceMaize']) && /KALRO TIMPs/.test(swVals['countdown.sourceMaize']) && /kalrotimps\.com\/timps\/11/.test(swVals['countdown.sourceMaize']), 'Kiswahili sourceMaize must keep KALRO TIMPs, 90–120 days, 105 and the URL');
  ok(/tomato/i.test(enVals['countdown.unknownNote']) && /does not have one trusted/i.test(enVals['countdown.unknownNote']) && /your seed packet|extension officer/.test(enVals['countdown.unknownNote']) && /instead of guessing/.test(enVals['countdown.unknownNote']), 'English unknownNote must say plainly there is no single trusted tomato figure and ask for the farmer\'s own number');
  ok(/\{crop\}/.test(enVals['countdown.changeDateAria']) && /\{date\}/.test(enVals['countdown.changeDateAria']) && /\{crop\}/.test(enVals['countdown.deleteAria']) && /\{date\}/.test(enVals['countdown.deleteAria']), 'Change and Delete aria-labels must include the crop and the planting date');
  ok(/\{crop\}/.test(enVals['countdown.srSummary']) && /\{planted\}/.test(enVals['countdown.srSummary']) && /\{harvest\}/.test(enVals['countdown.srSummary']) && /\{status\}/.test(enVals['countdown.srSummary']), 'the screen-reader summary must include crop, planted date, harvest day and status');
  const singlePh = ['countdown.readyToday', 'countdown.editCancel', 'countdown.editSave', 'countdown.saved', 'countdown.updated', 'countdown.deleted', 'countdown.emptyTitle', 'countdown.emptyBody'];
  singlePh.forEach(function (k) { ok(placeholderNames(enVals[k]) === '' && placeholderNames(swVals[k]) === '', k + ' must not carry placeholders'); });
  DRAFT.forEach(function (c) {
    let good = 0, bad = [];
    CK_KEYS.forEach(function (k) {
      const v = tOf(c, k), e = enVals[k];
      if (typeof v !== 'string' || !v.trim()) { bad.push('missing ' + k); return; }
      if (placeholderNames(v) !== placeholderNames(e)) { bad.push('placeholder ' + k); return; }
      if (v === e) { bad.push('same as English ' + k); return; }
      good++;
    });
    ok(good === CK_KEYS.length && bad.length === 0, c + ': all 54 draft keys must exist, keep placeholders and differ from English (' + (bad.length ? bad.slice(0, 4).join('; ') : 'ok') + ')');
    ok(/95|105/.test(tOf(c, 'countdown.sourceMaize')) && /90–120/.test(tOf(c, 'countdown.sourceMaize')) && /KALRO TIMPs/.test(tOf(c, 'countdown.sourceMaize')) && /kalrotimps\.com\/timps\/11/.test(tOf(c, 'countdown.sourceMaize')), c + ': sourceMaize draft must keep KALRO TIMPs, the 90–120 range and the URL');
  });
  const manifestM = fs.readFileSync('lang-packs.js', 'utf8').match(/var DRAFT_REVIEW_ROUND20 = \{[\s\S]*?\n\};/);
  const manifestTxt = manifestM ? manifestM[0] : '';
  ok(!!manifestTxt && /group: "countdown"/.test(manifestTxt) && /reports\/draft-review-round20\.md/.test(manifestTxt), 'lang-packs.js must declare DRAFT_REVIEW_ROUND20 and point at reports/draft-review-round20.md');
  DRAFT.forEach(function (c) {
    const block = manifestTxt.match(new RegExp(c + ': \\[([^\\]]*)\\]'));
    const listed = block ? (block[1].match(/"/g) || []).length / 2 : 0;
    ok(listed === 54, 'DRAFT_REVIEW_ROUND20 must list all 54 keys for ' + c + ' (got ' + listed + ')');
  });
  ok(reviewMd.length > 12000, 'reports/draft-review-round20.md must be a full review list (got ' + reviewMd.length + ' bytes)');
  ok(CK_KEYS.every(function (k) { return reviewMd.indexOf('`' + k + '`') !== -1; }), 'the draft review doc must list every new key');
  ok(/draft/i.test(reviewMd) && /native speaker/i.test(reviewMd) && /105/.test(reviewMd) && /90–120/.test(reviewMd) && SOURCE_URL.replace(/\//g, '\\/') !== '' && reviewMd.indexOf(SOURCE_URL) !== -1, 'the draft review doc must explain the draft status, the 105 midpoint, 90–120 range and source URL');
  ok(/Tomato|tomato/.test(reviewMd) && /own number|type their own|your own/.test(reviewMd), 'the draft review doc must explain that tomato is left out and the farmer types their own days');
  ['Gĩkũyũ', 'Dholuo', 'Kikamba', 'Lubukusu', 'Soomaali'].forEach(function (nm) { ok(reviewMd.indexOf(nm) !== -1, 'the draft review doc must have a section for ' + nm); });

  /* ---------------- cache, offline build, untouched files ---------------- */
  section('cache-offline');
  ok(sw.indexOf("var CACHE_NAME = 'mavuno-v23';") !== -1, 'service worker cache must be mavuno-v23');
  ok(sw.indexOf('mavuno-v19') === -1, 'sw.js must not mention the old cache');
  SHELL.forEach(function (s) { ok(sw.indexOf("'" + s + "'") !== -1, 'sw.js SHELL must still list ' + s); });
  ok(offlineBuf.length === OFFLINE_BYTES, 'download/mavuno-offline.html must be ' + OFFLINE_BYTES + ' bytes (got ' + offlineBuf.length + ')');
  ok(sha256(offlineBuf) === OFFLINE_SHA, 'download/mavuno-offline.html SHA-256 must be ' + OFFLINE_SHA + ' (got ' + sha256(offlineBuf) + ')');
  ['id="openCountdown"', 'id="view-countdown"', 'id="plantingForm"', 'id="countdownStatus"', 'data-countdown-crop="maize"', 'data-countdown-crop="tomato"', 'id="plantingEdit"', 'id="plantingDelete"', 'DRAFT_REVIEW_ROUND20', 'var HARVEST_DAYS', 'Open harvest countdown', 'Fungua hesabu ya mavuno', 'Save planting', 'Hifadhi upandaji', 'Planting saved', 'Upandaji umehifadhiwa', 'Ready to harvest', 'Tayari kuvuna', 'kalrotimps.com/timps/11', 'mavuno.v1.plantings'].forEach(function (needle) {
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
  const r20sec = docSection(readme, 'Round 20');
  ok(r20sec.length > 2500, 'download/README.md must have a long "## Round 20 (date)" section (got ' + r20sec.length + ' chars)');
  ok(/22 December 2026/.test((readme.match(/\n## Round 20 \(([^)]+)\)/) || [])[1] || ''), 'Round 20 section must be dated 22 December 2026');
  ok(readme.indexOf(OFFLINE_SHA) !== -1 && readme.indexOf('808,242') !== -1, 'download/README.md must show the new offline size (808,242 bytes) and SHA-256');
  ok(readme.indexOf('| `mavuno-offline.html` | 808,242 bytes |') !== -1, 'download/README.md top table must show mavuno-offline.html at 808,242 bytes');
  ok(/SHA-256  mavuno-offline\.html  [0-9a-f]{64}/.test(readme) && readme.indexOf('SHA-256  mavuno-offline.html  ' + OFFLINE_SHA) !== -1, 'download/README.md checksum block must carry the new offline SHA-256');
  ok(/r20 \d[\d,]*\/\d[\d,]*/.test(readme), 'download/README.md must show the r20 check count (r20 <passed>/<checks>)');
  ['r8 1,558/1,558', 'r9 306/306', 'r10 450/450', 'r11 406/406', 'r12 595/595', 'r14 116/116', 'r15 494/494', 'r16 798/798', 'r17 1,153/1,153', 'r18 2,699/2,699', 'r19 3,272/3,272'].forEach(function (s) {
    ok(readme.indexOf(s) !== -1, 'download/README.md must keep the earlier count "' + s + '"');
  });
  ok(/APK is now \*\*version 1\.3 \(versionCode 4\)\*\*, 238,449 bytes/.test(readme), 'download/README.md must state the APK is now version 1.3 (versionCode 4), 238,449 bytes');
  ok(/keyboard/i.test(r20sec) && /screen reader/i.test(r20sec) && /contrast/i.test(r20sec) && /Escape/.test(r20sec), 'Round 20 section must cover keyboard, screen reader, contrast and Escape');
  ok(/320/.test(r20sec) && /seven languages|7 languages/i.test(r20sec) && /x-largest|xlarge/i.test(r20sec), 'Round 20 section must mention 320 px, x-largest text and seven languages');
  ok(/days to harvest|harvest countdown/i.test(r20sec) && /KALRO/.test(r20sec) && /105/.test(r20sec) && /tomato/i.test(r20sec) && /own number|type their own/i.test(r20sec), 'Round 20 section must describe the countdown, the KALRO 105-day maize midpoint and tomato asking for the farmer\'s own days');
  ok(/Enter/.test(r20sec) && /Space/.test(r20sec), 'Round 20 section must mention Enter and Space keyboard use');
  ok(/draft/i.test(r20sec) && /draft-review-round20\.md/.test(r20sec), 'Round 20 section must mention the five drafts and the review doc');
  ok(/54/.test(r20sec) && /reload|persistence|survives/i.test(r20sec) && /confirm/i.test(r20sec), 'Round 20 section must mention the 54 strings, reload persistence and the delete confirm step');
  ok(/node scripts\/r20-check\.js/.test(r20sec), 'Round 20 section must list node scripts/r20-check.js');
  ok(/not verified|Not verified|Unverified|unverified/i.test(r20sec), 'Round 20 section must list what was not verified');
  ok(exportMd.indexOf('Rounds 9–21') !== -1 || exportMd.indexOf('Rounds 9-21') !== -1 || exportMd.indexOf('Rounds 9–22') !== -1 || exportMd.indexOf('Rounds 9-22') !== -1 || exportMd.indexOf('Rounds 9–23') !== -1 || exportMd.indexOf('Rounds 9-23') !== -1 || exportMd.indexOf('Rounds 9–23') !== -1 || exportMd.indexOf('Rounds 9-23') !== -1, 'EXPORT.md must describe Rounds 9–21');
  ['scripts/r20-check.js', 'reports/draft-review-round20.md', 'reports/playtests/round20-check.json', 'reports/playtests/round20-audit.json', 'reports/playtests/r20-contrast.json', 'reports/playtests/round20/'].forEach(function (s) {
    ok(exportMd.indexOf(s) !== -1, 'EXPORT.md must list ' + s);
  });
  ok(exportMd.indexOf(OFFLINE_SHA) !== -1 && exportMd.indexOf('733,109') !== -1, 'EXPORT.md must record the Round 20 offline size and SHA-256');
  ok(/r19 3,272\/3,272|3,272\/3,272/.test(exportMd), 'EXPORT.md must keep the Round 19 count (3,272/3,272)');
  ok(/Round 20/.test(exportMd) && /"Days to harvest"|Days to harvest/.test(exportMd), 'EXPORT.md must describe Round 20 as "Days to harvest"');
  ok(exportMd.indexOf('mavuno-offline.html') !== -1 && exportMd.indexOf('Round 20') !== -1, 'EXPORT.md must keep the changed-file records current for Round 20');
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
    'plantingDelete', 'plantingDeleteBody', 'plantingDeleteError', 'plantingDeleteClose', 'plantingDeleteCancel', 'plantingDeleteConfirm', 'plantingDeleteTitle'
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
  /* Run timers at once so the polite regions can be read straight after a call. */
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
  sb.run("state.lang = 'en'; state.plantingCrop = 'maize'; state.plantings = [];");

  /* ---------------- table, maths, status wording ---------------- */
  section('sandbox-maths');
  ok(sb.run("Object.keys(HARVEST_DAYS).join(',')") === 'maize', 'the only row in HARVEST_DAYS must be maize');
  ok(sb.run("harvestDaysFor('maize')") === 105, 'harvestDaysFor("maize") must be 105');
  ok(sb.run("harvestDaysFor('tomato')") === null && sb.run("harvestDaysFor('beans')") === null && sb.run("harvestDaysFor('')") === null, 'crops with no honest figure (tomato, beans, empty) must return null');
  ok(/KALRO TIMPs/.test(sb.run("harvestSourceFor('maize')")) && /90–120/.test(sb.run("harvestSourceFor('maize')")) && /kalrotimps\.com\/timps\/11/.test(sb.run("harvestSourceFor('maize')")), 'harvestSourceFor("maize") must return the sourced KALRO note');
  ok(/not in the table/.test(sb.run("harvestSourceFor('tomato')")), 'harvestSourceFor("tomato") must say tomato is not in the table');
  ok(sb.run("HARVEST_DAYS.maize.days") === 105 && /KALRO TIMPs/.test(sb.run("HARVEST_DAYS.maize.source")), 'the table row itself must hold days 105 and the KALRO source note');
  ok(sb.run("daysBetweenISO('2028-02-28', '2028-03-01')") === 2 && sb.run("daysBetweenISO('2026-12-31', '2027-01-01')") === 1 && sb.run("daysBetweenISO('2026-12-22', '2026-12-22')") === 0 && sb.run("daysBetweenISO('2026-12-22', '2026-12-01')") === -21, 'daysBetweenISO must count calendar days, including leap day, year end and negative gaps');
  ok(isNaN(sb.run("daysBetweenISO('2026-02-30', '2026-03-01')")) && isNaN(sb.run("daysBetweenISO('', '2026-03-01')")), 'daysBetweenISO must return NaN for an invalid or missing date');
  ok(sb.run("addDaysISO('2026-12-31', 1)") === '2027-01-01' && sb.run("addDaysISO('2028-02-28', 1)") === '2028-02-29' && sb.run("addDaysISO('2028-03-01', -1)") === '2028-02-29' && sb.run("addDaysISO('2026-01-01', 365)") === '2027-01-01', 'addDaysISO must cross month, year and leap-day boundaries');
  const today = todayISO();
  const dAgo = function (n) { return addDays(today, -n); };
  const ago143 = dAgo(143); /* maize planted 143 days ago: 105 days to harvest + 38 days overdue */
  const ago10 = dAgo(10);
  const pMaize = { id: 'm1', crop: 'maize', date: ago143, customDays: null, at: 1 };
  const pTom = { id: 't1', crop: 'tomato', date: ago10, customDays: 80, at: 2 };
  ok(sb.run("plantingDaysValue({ crop: 'maize', customDays: null })") === 105 && sb.run("plantingDaysValue({ crop: 'maize', customDays: 50 })") === 105 && sb.run("plantingDaysValue({ crop: 'tomato', customDays: 80 })") === 80, 'plantingDaysValue must use the table for maize (never a custom value) and the farmer\'s own days for tomato');
  const infoOver = sb.js('plantingHarvest(' + JSON.stringify(pMaize) + ', ' + JSON.stringify(today) + ')');
  ok(infoOver.days === 105 && infoOver.harvest === dAgo(38) && infoOver.left === -38 && infoOver.ready === true && infoOver.overdue === 38, 'overdue maize: harvest must be planting date + 105, left -38, ready true, overdue 38 (got ' + JSON.stringify(infoOver) + ')');
  const infoToday = sb.js('plantingHarvest(' + JSON.stringify({ id: 'm0', crop: 'maize', date: dAgo(105), customDays: null }) + ', ' + JSON.stringify(today) + ')');
  ok(infoToday.left === 0 && infoToday.ready === true && infoToday.overdue === 0 && infoToday.harvest === today, 'maize planted exactly 105 days ago must be ready today with left 0 and overdue 0');
  const infoOne = sb.js('plantingHarvest(' + JSON.stringify({ id: 'm', crop: 'maize', date: dAgo(104), customDays: null }) + ', ' + JSON.stringify(today) + ')');
  ok(infoOne.left === 1 && infoOne.ready === false && infoOne.overdue === 0, 'maize planted 104 days ago must show left 1 and not ready');
  const infoTom = sb.js('plantingHarvest(' + JSON.stringify(pTom) + ', ' + JSON.stringify(today) + ')');
  ok(infoTom.days === 80 && infoTom.harvest === addDays(today, 70) && infoTom.left === 70 && infoTom.ready === false, 'tomato planted 10 days ago with 80 own days must have harvest today+70 and 70 days left');
  ok(sb.run("plantingStatusText(" + JSON.stringify({ left: 34, overdue: 0 }) + ")") === fill(tOf('en', 'countdown.daysLeft'), { n: '34' }) && sb.run("plantingStatusText(" + JSON.stringify({ left: 1, overdue: 0 }) + ")") === tOf('en', 'countdown.dayLeft'), 'plantingStatusText must say "34 days to harvest" and "1 day to harvest"');
  ok(sb.run("plantingStatusText(" + JSON.stringify({ left: 0, overdue: 0 }) + ")") === tOf('en', 'countdown.readyToday'), 'plantingStatusText at 0 must say "Ready to harvest — due today"');
  const ago38txt = sb.run("plantingStatusText(" + JSON.stringify({ left: -38, overdue: 38 }) + ")");
  const ago1txt = sb.run("plantingStatusText(" + JSON.stringify({ left: -1, overdue: 1 }) + ")");
  ok(ago38txt === fill(tOf('en', 'countdown.readyAgo'), { n: '38' }) && /^Ready to harvest/.test(ago38txt) && ago38txt.indexOf('-') === -1 && ago38txt.indexOf('38') !== -1, '38 days overdue must say "Ready to harvest — due 38 days ago" with no minus sign');
  ok(ago1txt === tOf('en', 'countdown.readyAgoOne') && ago1txt.indexOf('-') === -1 && /due 1 day ago/.test(ago1txt), '1 day overdue must use the singular "due 1 day ago"');
  ok(!/\d/.test(sb.run("plantingStatusText(" + JSON.stringify({ left: 0, overdue: 0 }) + ")")) && !/-\d/.test(sb.run("plantingStatusText(" + JSON.stringify({ left: -400, overdue: 400 }) + ")")), 'even 400 days overdue must never display a minus sign or a negative number');

  /* ---------------- storage sanitising, limits, sorting ---------------- */
  section('sandbox-storage');
  const sanCases = [
    [{ crop: 'maize', date: ago10 }, true, 'maize without customDays'],
    [{ crop: 'maize', date: dAgo(10), customDays: 50 }, true, 'maize with a custom value (stripped)'],
    [{ crop: 'tomato', date: ago10, customDays: 80 }, true, 'tomato with whole customDays 80'],
    [{ crop: 'tomato', date: ago10 }, false, 'tomato without its own days'],
    [{ crop: 'tomato', date: ago10, customDays: 0 }, false, 'tomato with zero days'],
    [{ crop: 'tomato', date: ago10, customDays: 731 }, false, 'tomato with 731 days'],
    [{ crop: 'tomato', date: ago10, customDays: 80.5 }, false, 'tomato with fractional days'],
    [{ crop: 'tomato', date: ago10, customDays: 'eighty' }, false, 'tomato with non-numeric days'],
    [{ crop: 'beans', date: ago10, customDays: 60 }, false, 'crop the app does not know'],
    [{ crop: 'maize', date: addDays(today, 1) }, false, 'future planting date'],
    [{ crop: 'maize', date: '2026-02-30' }, false, 'invalid calendar date'],
    [{ crop: 'maize', date: '' }, false, 'missing planting date'],
    [null, false, 'null record']
  ];
  sanCases.forEach(function (c) {
    const got = sb.js('sanitizePlanting(' + JSON.stringify(c[0]) + ')');
    ok(c[1] ? !!got : got === null, 'sanitizePlanting ' + (c[1] ? 'must accept ' : 'must reject ') + c[2] + (got ? ' (got ' + JSON.stringify(got).slice(0, 70) + ')' : ''));
    if (c[0] && c[0].crop === 'maize' && got) ok(got.customDays === null, 'sanitizePlanting must store customDays null for maize (' + c[2] + ')');
  });
  const sanBadId = sb.js('sanitizePlanting(' + JSON.stringify({ id: 'bad id!', crop: 'maize', date: ago10 }) + ')');
  ok(/^p/.test(sanBadId.id) && /^[a-zA-Z0-9_-]{1,48}$/.test(sanBadId.id), 'sanitizePlanting must replace an invalid id with a safe generated one');
  ok(sb.run("MAX_PLANTINGS") === 100 && sb.run("MAX_CUSTOM_DAYS") === 730, 'MAX_PLANTINGS must be 100 and MAX_CUSTOM_DAYS 730');
  const mixed = [
    { id: 'ok-m', crop: 'maize', date: ago10, at: 1 },
    { id: 'ok-t', crop: 'tomato', date: ago10, customDays: 80, at: 2 },
    { id: 'bad-future', crop: 'maize', date: addDays(today, 1) },
    { id: 'bad-tom', crop: 'tomato', date: ago10 },
    { id: 'bad-zero', crop: 'tomato', date: ago10, customDays: 0 },
    { id: 'bad-crop', crop: 'beans', date: ago10, customDays: 30 },
    { id: 'bad-date', crop: 'maize', date: 'not-a-date' }
  ];
  sb.sandbox.window.localStorage.setItem('mavuno.v1.plantings', JSON.stringify(mixed));
  const loadedMixed = sb.js('loadPlantings()');
  ok(loadedMixed.length === 2 && loadedMixed[0].id === 'ok-m' && loadedMixed[1].id === 'ok-t' && loadedMixed[1].customDays === 80, 'loadPlantings must keep only the 2 valid records and drop future, missing-days and unknown-crop ones');
  sb.sandbox.window.localStorage.setItem('mavuno.v1.plantings', '{broken json');
  ok(sb.js('loadPlantings()').length === 0, 'loadPlantings must return [] for corrupt storage');
  sb.sandbox.window.localStorage.setItem('mavuno.v1.plantings', JSON.stringify({ not: 'an array' }));
  ok(sb.js('loadPlantings()').length === 0, 'loadPlantings must return [] when storage is not an array');
  const many = [];
  for (let i = 0; i < 105; i++) many.push({ id: 'p' + i, crop: 'maize', date: today, at: i });
  sb.sandbox.window.localStorage.setItem('mavuno.v1.plantings', JSON.stringify(many));
  const loadedMany = sb.js('loadPlantings()');
  ok(loadedMany.length === 100 && loadedMany[0].id === 'p5' && loadedMany[99].id === 'p104', 'loadPlantings must keep at most the last 100 valid plantings');
  const sorted = sb.js('sortedPlantings(' + JSON.stringify([
    { id: 'late', crop: 'maize', date: today, customDays: null, at: 1 },
    { id: 'soon', crop: 'tomato', date: dAgo(10), customDays: 80, at: 2 },
    { id: 'middle', crop: 'maize', date: dAgo(143), customDays: null, at: 3 },
    { id: 'tie-new', crop: 'maize', date: dAgo(10), customDays: null, at: 4 },
    { id: 'tie-old', crop: 'maize', date: dAgo(10), customDays: null, at: 5 }
  ]) + ', ' + JSON.stringify(today) + ')');
  ok(sorted.map(function (x) { return x.id; }).join(',') === 'middle,soon,tie-old,tie-new,late', 'sortedPlantings must put soonest harvest first and break ties by newest planting then newest entry (got ' + sorted.map(function (x) { return x.id; }).join(',') + ')');

  /* ---------------- save, validate, edit, delete, empty state ---------------- */
  section('sandbox-save');
  sb.sandbox.window.localStorage.removeItem('mavuno.v1.plantings');
  sb.run("state.lang = 'en'; state.plantings = []; state.plantingCrop = 'maize'; state.plantingEditId = null; state.plantingDeleteId = null; renderCountdown();");
  ok(sb.el('countdownList').innerHTML.indexOf(tOf('en', 'countdown.emptyTitle')) !== -1 && sb.el('countdownList').innerHTML.indexOf(tOf('en', 'countdown.emptyBody')) !== -1, 'the empty state must show the honest title and one instruction');
  ok(!/\d+\s*days/.test(sb.el('countdownList').innerHTML) && !/0\s*\/\s*0|\bNaN\b|undefined/.test(sb.el('countdownList').innerHTML), 'the empty state must not show fake counts, NaN or undefined');
  ok(sb.el('homeCountdownSummary').innerHTML.indexOf(tOf('en', 'home.countdownEmpty')) !== -1, 'the Home card summary must show the honest empty line when nothing is saved');
  ok(sb.el('plantingDate').value === today && sb.el('plantingDate').max === today, 'the date picker must be prefilled with today and capped at today');
  ok(sb.el('plantingDaysField').hidden === true && sb.el('plantingDays').getAttribute('aria-required') === null, 'for maize the custom-days field must be hidden and not required');
  ok(sb.el('plantingCropNote').textContent === fill(tOf('en', 'countdown.knownNote'), { crop: STR.en.crops.maize, days: '105', source: tOf('en', 'countdown.sourceMaize') }), 'for maize the note must state 105 days and the full KALRO source');
  sb.el('plantingDate').value = dAgo(143);
  sb.call("handlePlantingSubmit({ preventDefault: function () {} });");
  let saved = sb.js('state.plantings');
  ok(saved.length === 1 && saved[0].crop === 'maize' && saved[0].date === ago143 && saved[0].customDays === null && /^p/.test(saved[0].id), 'saving maize must store { id, crop: maize, date, customDays: null, at }');
  ok(JSON.parse(sb.store.get('mavuno.v1.plantings')).length === 1, 'saving must write the list to localStorage mavuno.v1.plantings');
  ok(sb.el('plantingStatus').textContent === tOf('en', 'countdown.saved') && sb.el('plantingStatus').hidden === false && sb.el('countdownStatus').textContent === tOf('en', 'countdown.saved'), 'saving must show and announce "Planting saved"');
  ok(sb.el('plantingDate').value === today && sb.el('plantingDays').value === '', 'saving must reset the date to today and clear the days box');
  const rowHtml = sb.el('countdownList').innerHTML;
  ok(rowHtml.indexOf(STR.en.crops.maize) !== -1 && rowHtml.indexOf(ago38txt) !== -1 && rowHtml.indexOf(tOf('en', 'countdown.planted')) !== -1, 'the saved row must show the crop, the "Ready to harvest — due 38 days ago" status and its labels');
  ok(rowHtml.indexOf('105 days') !== -1 && rowHtml.indexOf('your figure') === -1 && rowHtml.indexOf(fill(tOf('en', 'countdown.srSummary'), { crop: STR.en.crops.maize, planted: sb.run('fmtDate(' + JSON.stringify(ago143) + ')'), harvest: sb.run('fmtDate(' + JSON.stringify(dAgo(38)) + ')'), status: ago38txt })) !== -1, 'the row must show 105 days without "your figure" and include the full screen-reader summary with dates and status');
  ok(rowHtml.indexOf(tOf('en', 'countdown.changeDate')) !== -1 && rowHtml.indexOf(tOf('en', 'countdown.delete')) !== -1, 'the row must have Change date and Delete buttons');
  ok(sb.el('homeCountdownSummary').innerHTML.indexOf(STR.en.crops.maize + ': ' + ago38txt) !== -1 && sb.el('homeCountdownSummary').innerHTML.indexOf(sb.run('fmtDate(' + JSON.stringify(dAgo(38)) + ')')) !== -1, 'the Home summary must show the soonest-harvest crop, its status and harvest date');
  sb.run("state.plantingCrop = 'tomato'; updateCountdownCropUI();");
  ok(sb.el('plantingDaysField').hidden === false && sb.el('plantingDays').getAttribute('aria-required') === 'true', 'for tomato the custom-days field must appear and be marked aria-required');
  ok(sb.el('plantingCropNote').textContent === tOf('en', 'countdown.unknownNote'), 'for tomato the note must be the plain unknown-crop explanation');
  ok(sb.el('plantingCropNote').textContent.indexOf('105') === -1 && /tomato/i.test(sb.el('plantingCropNote').textContent) && /seed packet|extension officer/.test(sb.el('plantingCropNote').textContent) && /guessing/.test(sb.el('plantingCropNote').textContent), 'the tomato note must not show a guessed number and must ask for the farmer\'s own days');
  sb.el('plantingDate').value = ago10;
  ['0', '731', '80.5', 'eighty', '', '-5'].forEach(function (bad) {
    sb.el('plantingDays').value = bad;
    sb.call("handlePlantingSubmit({ preventDefault: function () {} });");
    ok(sb.js('state.plantings').length === 1 && sb.el('plantingDaysError').hidden === false && sb.el('plantingDaysError').textContent === tOf('en', 'countdown.daysErr'), 'tomato days "' + bad + '" must be rejected with the 1 to 730 whole-number message and nothing saved');
  });
  sb.el('plantingDays').value = '80';
  sb.call("handlePlantingSubmit({ preventDefault: function () {} });");
  saved = sb.js('state.plantings');
  ok(saved.length === 2 && saved[1].crop === 'tomato' && saved[1].customDays === 80 && saved[1].date === ago10, 'tomato with 80 whole days must save with the farmer\'s own figure');
  const both = sb.el('countdownList').innerHTML;
  ok(both.indexOf(ago38txt) < both.indexOf(tOf('en', 'countdown.daysLeft').replace('{n}', '70')) && both.indexOf(tOf('en', 'countdown.daysValueOwn').replace('{n}', '80')) !== -1, 'with two plantings, the overdue maize must come before the tomato, and tomato must show "80 days (your figure)"');
  ok(both.indexOf(fill(tOf('en', 'countdown.srSummary'), { crop: STR.en.crops.tomato, planted: sb.run('fmtDate(' + JSON.stringify(ago10) + ')'), harvest: sb.run('fmtDate(' + JSON.stringify(addDays(today, 70)) + ')'), status: tOf('en', 'countdown.daysLeft').replace('{n}', '70') })) !== -1, 'the tomato row must have its screen-reader summary with crop, planted date, harvest day and 70-day status');
  ok(sb.run('state.plantings = loadPlantings(); state.plantings.length') === 2 && sb.run('state.plantings[1].customDays') === 80, 'reloading from localStorage must bring back both plantings with the custom tomato days');
  sb.run("state.plantingCrop = 'maize'; updateCountdownCropUI();");
  ok(sb.el('plantingDaysField').hidden === true && sb.el('plantingDays').getAttribute('aria-required') === null, 'switching back to maize must hide the custom-days field again');
  const idMaize = sb.run('state.plantings[0].id'), idTom = sb.run('state.plantings[1].id');
  sb.call('openPlantingEdit(' + JSON.stringify(idMaize) + ', null);');
  ok(sb.el('plantingEdit').hidden === false && sb.run('activeModalSheet() === els.plantingEdit') && sb.el('plantingEditLead').textContent === fill(tOf('en', 'countdown.editLead'), { crop: STR.en.crops.maize }), 'opening edit must show the change-date sheet with the crop name and make it the active modal');
  ok(sb.el('plantingEditDate').value === ago143 && sb.el('plantingEditDate').max === today, 'the edit date picker must start on the saved planting date and be capped at today');
  sb.el('plantingEditDate').value = addDays(today, 1);
  sb.call("handlePlantingEditSubmit({ preventDefault: function () {} });");
  ok(sb.el('plantingEdit').hidden === false && sb.el('plantingEditDateError').hidden === false && sb.el('plantingEditDateError').textContent === tOf('en', 'countdown.dateErr') && sb.js('state.plantings[0].date') === ago143, 'a future date in edit must be rejected and leave the planting unchanged');
  sb.el('plantingEditDate').value = today;
  sb.call("handlePlantingEditSubmit({ preventDefault: function () {} });");
  ok(sb.el('plantingEdit').hidden === true && sb.run('state.plantingEditId') === null && sb.js('state.plantings[0].date') === today && sb.js('state.plantings[0].customDays') === null && sb.el('plantingStatus').textContent === tOf('en', 'countdown.updated') && sb.el('countdownStatus').textContent === tOf('en', 'countdown.updated'), 'saving a new date must update only the date, keep the crop/days, close the sheet and announce "Planting date changed"');
  const edited = sb.el('countdownList').innerHTML;
  const txt70 = tOf('en', 'countdown.daysLeft').replace('{n}', '70'), txt105 = tOf('en', 'countdown.daysLeft').replace('{n}', '105');
  ok(edited.indexOf(txt70) !== -1 && edited.indexOf(txt105) !== -1 && edited.indexOf(txt70) < edited.indexOf(txt105), 'after editing maize to today, the list must re-sort with tomato (70 days) before maize (105 days)');
  sb.call('openPlantingDelete(' + JSON.stringify(idTom) + ', null);');
  ok(sb.el('plantingDelete').hidden === false && sb.run('activeModalSheet() === els.plantingDelete') && sb.el('plantingDeleteBody').textContent === fill(tOf('en', 'countdown.confirmBody'), { crop: STR.en.crops.tomato, date: sb.run('fmtDate(' + JSON.stringify(ago10) + ')') }), 'opening delete must show a confirm sheet naming the crop and its planting date');
  sb.run('closePlantingDelete(false);');
  ok(sb.el('plantingDelete').hidden === true && sb.js('state.plantings').length === 2, 'cancelling the delete confirm must leave both plantings untouched');
  sb.call('openPlantingDelete(' + JSON.stringify(idTom) + ', null); confirmPlantingDelete();');
  ok(sb.el('plantingDelete').hidden === true && sb.js('state.plantings').length === 1 && sb.js('state.plantings')[0].id === idMaize && sb.el('plantingStatus').textContent === tOf('en', 'countdown.deleted') && sb.el('countdownStatus').textContent === tOf('en', 'countdown.deleted'), 'confirming delete must remove only that planting and announce "Planting deleted"');
  ok(JSON.parse(sb.store.get('mavuno.v1.plantings')).length === 1 && sb.el('countdownList').innerHTML.indexOf(STR.en.crops.tomato) === -1, 'the delete must be saved to localStorage and the row removed');
  sb.call('openPlantingDelete(' + JSON.stringify(idMaize) + ', null); confirmPlantingDelete();');
  const emptyAgain = sb.el('countdownList').innerHTML;
  ok(sb.js('state.plantings').length === 0 && emptyAgain.indexOf(tOf('en', 'countdown.emptyTitle')) !== -1 && emptyAgain.indexOf(tOf('en', 'countdown.emptyBody')) !== -1 && !/\d+\s*days/.test(emptyAgain), 'deleting the last planting must show the honest empty state again with no counts');
  ok(sb.el('homeCountdownSummary').innerHTML.indexOf(tOf('en', 'home.countdownEmpty')) !== -1 && sb.store.get('mavuno.v1.plantings') === '[]', 'after deleting everything, Home must show the empty line and storage must hold []');
  ok(sb.el('plantingDaysField').hidden === true, 'the form must still be usable after the list becomes empty');

  /* ---------------- all seven languages, no English fallback ---------------- */
  section('sandbox-strings');
  const samples = { n: '7', days: '105', crop: 'Crop', date: 'D', planted: 'P', harvest: 'H', status: 'S', source: 'SRC' };
  LANGS.forEach(function (c) {
    let missing = 0, left = 0;
    CK_KEYS.forEach(function (k) {
      const raw = tOf(c, k);
      if (typeof raw !== 'string' || !raw.trim()) missing++;
      const filled = fill(raw, samples);
      if (/\{[a-zA-Z]+\}/.test(filled)) left++;
    });
    ok(missing === 0 && left === 0, c + ': every one of the 54 strings must exist and fill cleanly without leftover placeholders (' + missing + ' missing, ' + left + ' unfilled)');
  });
  DRAFT.forEach(function (c) {
    sb.run('state.lang = ' + JSON.stringify(c) + ';');
    ok(sb.run("t('countdown.title')") === tOf(c, 'countdown.title') && sb.run("t('countdown.title')") !== tOf('en', 'countdown.title'), c + ': t() must use the draft pack, not fall back to English');
    ok(sb.run("t('countdown.unknownNote')") === tOf(c, 'countdown.unknownNote') && sb.run("t('home.countdownEmpty')") === tOf(c, 'home.countdownEmpty'), c + ': the unknown-crop note and Home empty line must come from t() in the draft pack');
  });
  sb.run("state.lang = 'sw';");
  ok(sb.run("t('countdown.daysLeft', { n: fmtNum(34) })") === fill(tOf('sw', 'countdown.daysLeft'), { n: '34' }), 'Kiswahili t() must fill the days-left string with the count');
  ok(sb.run("plantingStatusText({ left: -1, overdue: 1 })") === tOf('sw', 'countdown.readyAgoOne') && sb.run("plantingStatusText({ left: 0, overdue: 0 })") === tOf('sw', 'countdown.readyToday'), 'Kiswahili status wording must use its own singular and due-today strings');
  sb.run("state.lang = 'en';");
  sb.run('state.plantings = loadPlantings(); renderCountdown();');
  ok(sb.js('state.plantings').length === 0 && sb.el('countdownList').innerHTML.indexOf(tOf('en', 'countdown.emptyTitle')) !== -1, 'the screen must still render cleanly after the language switch');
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
  const PORT = Number(argv.port || 3020);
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
    errors: [], dialogs: [], countdown: {}, shots: [], notes: []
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
    res.screens[/^w(768|1280) /.test(label) ? 'desktop' : 'mobile']++;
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
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(function (sel) {
        const s = document.querySelector(sel); const f = document.activeElement;
        return { in: !!s && s.contains(f), active: f ? (f.id || f.tagName) : 'none' };
      }, sheetSel);
      if (!inside.in) { trapped.push('Tab left dialog at stop ' + i + ': ' + inside.active); break; }
    }
    return trapped;
  }
  function newContext(width, height, mobile) {
    return browser.newContext({ viewport: { width: width, height: height }, deviceScaleFactor: 1, hasTouch: !!mobile, isMobile: !!mobile, locale: 'en-US' });
  }
  function watchErrors(page, tag) {
    page.on('pageerror', function (e) { res.errors.push(tag + ' pageerror: ' + String(e.message).slice(0, 140)); });
    page.on('console', function (m) { if (m.type() === 'error') res.errors.push(tag + ' console: ' + m.text().slice(0, 140)); });
  }
  async function seedContext(ctx, lang, plantings) {
    await ctx.addInitScript(function (o) {
      try {
        localStorage.setItem('mavuno.v1.lang', o.lang);
        localStorage.setItem('mavuno.v1.welcome', '1');
        localStorage.setItem('mavuno.v1.textSize', 'xlarge');
        localStorage.setItem('mavuno.v1.draftNotice.' + o.lang, '1');
        localStorage.setItem('mavuno.v1.region', 'ke');
        localStorage.setItem('mavuno.v1.market', 'Nakuru');
        /* Seed plantings only on the first load of this context; later reloads must see what the farmer saved. */
        if (!localStorage.getItem('mavuno.seedplanted')) {
          if (o.plantings) localStorage.setItem('mavuno.v1.plantings', JSON.stringify(o.plantings));
          else localStorage.removeItem('mavuno.v1.plantings');
          localStorage.setItem('mavuno.seedplanted', '1');
        }
      } catch (e) { /* storage still empty */ }
    }, { lang: lang, plantings: plantings || null });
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
  const plantedMaize = addDays(today, -143), harvestMaize = addDays(today, -38);
  const plantedTom = addDays(today, -10), harvestTom = addDays(today, 70);

  /* ======================= one full flow per language, 320 px x-largest ======================= */
  for (const lang of RUN_LANGS) {
    const ctx = await newContext(320, 740, true);
    await seedContext(ctx, lang, null);
    const page = await ctx.newPage();
    page.setDefaultTimeout(7000);
    watchErrors(page, lang);
    await page.goto(BASE, { waitUntil: 'load' });
    await page.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
    await poll(page, function (x) { return document.documentElement.lang === x; }, lang, 8000);
    await page.waitForTimeout(100);
    const f = res.countdown[lang] = { swReady: await waitReady(page) };
    f.dates = { today: today, plantedMaize: plantedMaize, harvestMaize: harvestMaize, plantedTom: plantedTom, harvestTom: harvestTom };
    f.fmt = {
      plantedMaize: await page.evaluate(function (x) { return fmtDate(x); }, plantedMaize),
      harvestMaize: await page.evaluate(function (x) { return fmtDate(x); }, harvestMaize),
      plantedTom: await page.evaluate(function (x) { return fmtDate(x); }, plantedTom),
      harvestTom: await page.evaluate(function (x) { return fmtDate(x); }, harvestTom),
      today: await page.evaluate(function (x) { return fmtDate(x); }, today)
    };
    f.homeEmpty = await page.evaluate(function () {
      const b = document.getElementById('openCountdown'), r = b.getBoundingClientRect();
      return {
        textSize: document.documentElement.getAttribute('data-text-size'), view: !document.getElementById('view-home').hidden,
        btnW: Math.round(r.width), btnH: Math.round(r.height), aria: b.getAttribute('aria-label'), label: b.innerText.replace(/\s+/g, ' ').trim(),
        summary: document.getElementById('homeCountdownSummary').innerText.replace(/\s+/g, ' ').trim()
      };
    });
    await auditPage(page, lang + ' home-empty');
    await page.evaluate(function () { document.getElementById('openCountdown').focus(); });
    await page.keyboard.press('Enter');
    await page.waitForSelector('#view-countdown:not([hidden])', { timeout: 5000 });
    await page.waitForTimeout(100);
    f.openEnter = await page.evaluate(function () { return !document.getElementById('view-countdown').hidden && document.getElementById('view-home').hidden; });
    await auditPage(page, lang + ' countdown-empty');
    await shot(page, 'countdown-empty-' + lang + '.png');
    f.empty = await page.evaluate(function () {
      const q = function (s) { return document.querySelector(s); };
      const txt = function (s) { const e = q(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; };
      return {
        heading: txt('#countdownHeading'), lead: txt('#view-countdown .lead'), dateValue: document.getElementById('plantingDate').value, dateMax: document.getElementById('plantingDate').max,
        maizePressed: q('[data-countdown-crop="maize"]').getAttribute('aria-pressed'), tomatoPressed: q('[data-countdown-crop="tomato"]').getAttribute('aria-pressed'),
        daysHidden: document.getElementById('plantingDaysField').hidden, daysRequired: document.getElementById('plantingDays').getAttribute('aria-required'),
        cropNote: document.getElementById('plantingCropNote').textContent.trim(), listText: txt('#countdownList'), rows: document.querySelectorAll('.planting-row').length,
        sourcesText: txt('#countdownSources'), emptyClass: !!q('#countdownList .countdown-empty')
      };
    });
    absorbWalk(lang + ' countdown-empty', await tabWalk(page, 75));
    await page.evaluate(function () { document.querySelector('[data-countdown-crop="tomato"]').focus(); });
    await page.keyboard.press('Space');
    await page.waitForTimeout(80);
    f.cropSpace = await page.evaluate(function () {
      const q = function (s) { return document.querySelector(s); };
      return { pressed: q('[data-countdown-crop="tomato"]').getAttribute('aria-pressed'), maize: q('[data-countdown-crop="maize"]').getAttribute('aria-pressed'), daysHidden: document.getElementById('plantingDaysField').hidden, daysRequired: document.getElementById('plantingDays').getAttribute('aria-required'), note: document.getElementById('plantingCropNote').textContent.trim() };
    });
    await page.evaluate(function () { document.querySelector('[data-countdown-crop="maize"]').focus(); });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
    f.cropEnter = await page.evaluate(function () {
      const q = function (s) { return document.querySelector(s); };
      return { pressed: q('[data-countdown-crop="maize"]').getAttribute('aria-pressed'), tomato: q('[data-countdown-crop="tomato"]').getAttribute('aria-pressed'), daysHidden: document.getElementById('plantingDaysField').hidden, note: document.getElementById('plantingCropNote').textContent.trim() };
    });
    /* --- overdue maize: planted 143 days ago = 105 days to harvest + 38 days overdue --- */
    await page.fill('#plantingDate', plantedMaize);
    await page.click('#plantingForm button[type="submit"]');
    await poll(page, function () { return document.querySelectorAll('.planting-row').length === 1; }, null, 4000);
    await page.waitForTimeout(100);
    f.maize = await page.evaluate(function () {
      const row = document.querySelector('.planting-row');
      const status = row.querySelector('.planting-status'), cs = getComputedStyle(status);
      const edit = row.querySelector('[data-edit-planting]'), del = row.querySelector('[data-delete-planting]');
      const cells = Array.prototype.map.call(row.querySelectorAll('.sale-val'), function (v) { return v.innerText.replace(/\s+/g, ' ').trim(); });
      let stored = null; try { stored = JSON.parse(localStorage.getItem('mavuno.v1.plantings')); } catch (e) {}
      return {
        rows: document.querySelectorAll('.planting-row').length, status: status.innerText.replace(/\s+/g, ' ').trim(), readyClass: row.classList.contains('is-ready'), dataReady: row.getAttribute('data-ready'),
        statusBorder: cs.borderTopStyle + ' ' + parseFloat(cs.borderTopWidth) + 'px', statusBg: cs.backgroundColor, statusText: cs.color,
        cells: cells, ariaSummary: row.querySelector('.sr-only').textContent.trim(), editAria: edit.getAttribute('aria-label'), deleteAria: del.getAttribute('aria-label'),
        editH: Math.round(edit.getBoundingClientRect().height), deleteH: Math.round(del.getBoundingClientRect().height),
        editText: edit.innerText.replace(/\s+/g, ' ').trim(), deleteText: del.innerText.replace(/\s+/g, ' ').trim(),
        live: document.getElementById('countdownStatus').textContent, savedText: document.getElementById('plantingStatus').textContent, savedHidden: document.getElementById('plantingStatus').hidden,
        homeSummary: document.getElementById('homeCountdownSummary').innerText.replace(/\s+/g, ' ').trim(), stored: stored, dateAfter: document.getElementById('plantingDate').value, daysAfter: document.getElementById('plantingDays').value
      };
    });
    await auditPage(page, lang + ' countdown-maize');
    await shot(page, 'countdown-maize-' + lang + '.png');
    await page.click('#tabbar .tab[data-tab="home"]');
    await page.waitForSelector('#view-home:not([hidden])');
    await page.waitForTimeout(100);
    await auditPage(page, lang + ' home-one');
    await page.click('#openCountdown');
    await page.waitForSelector('#view-countdown:not([hidden])');
    await page.waitForTimeout(100);
    /* --- tomato: no trusted figure, validation, then the farmer's own 80 days --- */
    await page.click('[data-countdown-crop="tomato"]');
    await page.fill('#plantingDate', plantedTom);
    await page.fill('#plantingDays', '0');
    await page.click('#plantingForm button[type="submit"]');
    await page.waitForTimeout(120);
    f.tomatoZero = await page.evaluate(function () {
      return { rows: document.querySelectorAll('.planting-row').length, err: document.getElementById('plantingDaysError').textContent.trim(), errHidden: document.getElementById('plantingDaysError').hidden, live: document.getElementById('countdownStatus').textContent };
    });
    await page.fill('#plantingDays', '731');
    await page.click('#plantingForm button[type="submit"]');
    await page.waitForTimeout(120);
    f.tomatoMax = await page.evaluate(function () {
      return { rows: document.querySelectorAll('.planting-row').length, err: document.getElementById('plantingDaysError').textContent.trim(), errHidden: document.getElementById('plantingDaysError').hidden };
    });
    await page.fill('#plantingDays', '80');
    await page.click('#plantingForm button[type="submit"]');
    await poll(page, function () { return document.querySelectorAll('.planting-row').length === 2; }, null, 4000);
    await page.waitForTimeout(100);
    f.tomato = await page.evaluate(function () {
      const rows = Array.prototype.slice.call(document.querySelectorAll('.planting-row'));
      let stored = null; try { stored = JSON.parse(localStorage.getItem('mavuno.v1.plantings')); } catch (e) {}
      return {
        rows: rows.length,
        rowText: rows.map(function (r) { return r.innerText.replace(/\s+/g, ' ').trim(); }),
        statuses: rows.map(function (r) { return r.querySelector('.planting-status').innerText.replace(/\s+/g, ' ').trim(); }),
        cells: rows.map(function (r) { return Array.prototype.map.call(r.querySelectorAll('.sale-val'), function (v) { return v.innerText.replace(/\s+/g, ' ').trim(); }); }),
        ariaSummaries: rows.map(function (r) { return r.querySelector('.sr-only').textContent.trim(); }),
        editArias: rows.map(function (r) { return r.querySelector('[data-edit-planting]').getAttribute('aria-label'); }),
        deleteArias: rows.map(function (r) { return r.querySelector('[data-delete-planting]').getAttribute('aria-label'); }),
        ready: rows.map(function (r) { return r.classList.contains('is-ready'); }),
        live: document.getElementById('countdownStatus').textContent, savedText: document.getElementById('plantingStatus').textContent,
        homeSummary: document.getElementById('homeCountdownSummary').innerText.replace(/\s+/g, ' ').trim(), stored: stored,
        daysHidden: document.getElementById('plantingDaysField').hidden, errHidden: document.getElementById('plantingDaysError').hidden
      };
    });
    await auditPage(page, lang + ' countdown-tomato');
    await shot(page, 'countdown-tomato-' + lang + '.png');
    /* --- reload: localStorage persistence --- */
    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
    await poll(page, function (x) { return document.documentElement.lang === x; }, lang, 8000);
    await page.waitForTimeout(120);
    f.homeTwo = await page.evaluate(function () {
      return { summary: document.getElementById('homeCountdownSummary').innerText.replace(/\s+/g, ' ').trim(), view: !document.getElementById('view-home').hidden, rowsInHiddenList: document.querySelectorAll('.planting-row').length };
    });
    await auditPage(page, lang + ' home-two');
    /* --- offline reload, then online reload again --- */
    f.offline = { error: '' };
    try {
      await ctx.setOffline(true);
      await page.reload({ waitUntil: 'load', timeout: 9000 });
      await page.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
      await poll(page, function (x) { return document.documentElement.lang === x; }, lang, 8000);
      await page.waitForTimeout(120);
      f.offline.home = await page.evaluate(function () { return { summary: document.getElementById('homeCountdownSummary').innerText.replace(/\s+/g, ' ').trim(), banner: document.getElementById('netBanner').hidden, title: document.title }; });
      await page.evaluate(function () { document.getElementById('openCountdown').focus(); });
      await page.keyboard.press('Space');
      await page.waitForSelector('#view-countdown:not([hidden])', { timeout: 5000 });
      await page.waitForTimeout(100);
      f.offline.openSpace = true;
      f.offline.rows = await page.evaluate(function () {
        return Array.prototype.map.call(document.querySelectorAll('.planting-row .planting-status'), function (s) { return s.innerText.replace(/\s+/g, ' ').trim(); });
      });
    } catch (e) { f.offline.error = String(e && e.message ? e.message : e).slice(0, 160); }
    try { await ctx.setOffline(false); } catch (e) { /* ignore */ }
    await page.reload({ waitUntil: 'load', timeout: 9000 });
    await page.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
    await poll(page, function (x) { return document.documentElement.lang === x; }, lang, 8000);
    await page.waitForTimeout(120);
    await page.evaluate(function () { document.getElementById('openCountdown').focus(); });
    await page.keyboard.press('Space');
    await page.waitForSelector('#view-countdown:not([hidden])', { timeout: 5000 });
    await page.waitForTimeout(100);
    f.openSpace = await page.evaluate(function () { return !document.getElementById('view-countdown').hidden; });
    f.reloaded = await page.evaluate(function () {
      const rows = Array.prototype.slice.call(document.querySelectorAll('.planting-row'));
      let stored = null; try { stored = JSON.parse(localStorage.getItem('mavuno.v1.plantings')); } catch (e) {}
      return {
        rows: rows.length, statuses: rows.map(function (r) { return r.querySelector('.planting-status').innerText.replace(/\s+/g, ' ').trim(); }),
        texts: rows.map(function (r) { return r.innerText.replace(/\s+/g, ' ').trim(); }), stored: stored, heading: document.getElementById('countdownHeading').innerText.replace(/\s+/g, ' ').trim()
      };
    });
    await auditPage(page, lang + ' countdown-reloaded');
    absorbWalk(lang + ' countdown-reloaded', await tabWalk(page, 85));
    /* --- edit maize from 143 days ago to today --- */
    const ids = await page.evaluate(function () { try { return JSON.parse(localStorage.getItem('mavuno.v1.plantings')).map(function (p) { return p.id; }); } catch (e) { return []; } });
    f.ids = ids;
    const maizeId = ids[0], tomatoId = ids[1];
    await page.click('[data-edit-planting="' + maizeId + '"]');
    await page.waitForSelector('#plantingEdit:not([hidden])');
    await page.waitForTimeout(100);
    f.editOpen = await page.evaluate(function () {
      const sheet = document.querySelector('#plantingEdit .easy-sheet');
      return { hidden: document.getElementById('plantingEdit').hidden, focusIn: sheet.contains(document.activeElement), active: document.activeElement && document.activeElement.id, lead: document.getElementById('plantingEditLead').textContent.trim(), dateValue: document.getElementById('plantingEditDate').value, dateMax: document.getElementById('plantingEditDate').max, closeAria: document.getElementById('plantingEditClose').getAttribute('aria-label') };
    });
    const trapEdit = await modalTrapAudit(page, '#plantingEdit .easy-sheet');
    res.dialogs.push({ lang: lang, name: 'edit', trap: trapEdit, open: f.editOpen });
    await auditPage(page, lang + ' countdown-edit-sheet');
    await shot(page, 'countdown-edit-' + lang + '.png');
    await page.fill('#plantingEditDate', addDays(today, 1));
    await page.click('#plantingEditSave');
    await page.waitForTimeout(130);
    f.editFuture = await page.evaluate(function () {
      const stored = JSON.parse(localStorage.getItem('mavuno.v1.plantings'));
      return { hidden: document.getElementById('plantingEdit').hidden, err: document.getElementById('plantingEditDateError').textContent.trim(), errHidden: document.getElementById('plantingEditDateError').hidden, dates: stored.map(function (p) { return p.date; }) };
    });
    await page.fill('#plantingEditDate', today);
    await page.click('#plantingEditSave');
    await poll(page, function () { return document.getElementById('plantingEdit').hidden === true; }, null, 4000);
    await page.waitForTimeout(120);
    f.edited = await page.evaluate(function () {
      const rows = Array.prototype.slice.call(document.querySelectorAll('.planting-row'));
      const stored = JSON.parse(localStorage.getItem('mavuno.v1.plantings'));
      const f = document.activeElement;
      return {
        sheetHidden: document.getElementById('plantingEdit').hidden, rows: rows.length,
        statuses: rows.map(function (r) { return r.querySelector('.planting-status').innerText.replace(/\s+/g, ' ').trim(); }),
        cells: rows.map(function (r) { return Array.prototype.map.call(r.querySelectorAll('.sale-val'), function (v) { return v.innerText.replace(/\s+/g, ' ').trim(); }); }),
        stored: stored, status: document.getElementById('plantingStatus').textContent, live: document.getElementById('countdownStatus').textContent,
        homeSummary: document.getElementById('homeCountdownSummary').innerText.replace(/\s+/g, ' ').trim(), focusId: f ? f.id : ''
      };
    });
    await auditPage(page, lang + ' countdown-after-edit');
    absorbWalk(lang + ' countdown-after-edit', await tabWalk(page, 85));
    /* --- Escape in the change-date sheet returns focus to its opener --- */
    await page.click('[data-edit-planting="' + maizeId + '"]');
    await page.waitForSelector('#plantingEdit:not([hidden])');
    await page.waitForTimeout(80);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(140);
    const editEsc = await page.evaluate(function (id) {
      const f = document.activeElement;
      return { hidden: document.getElementById('plantingEdit').hidden, onTrigger: !!(f && f.getAttribute && f.getAttribute('data-edit-planting') === id), rows: document.querySelectorAll('.planting-row').length, active: f ? (f.id || f.tagName) : '' };
    }, maizeId);
    res.dialogs.push({ lang: lang, name: 'edit-esc', trap: [], esc: editEsc });
    f.editEsc = editEsc;
    /* --- delete tomato: confirm sheet, Tab trap, Escape cancel, then confirm --- */
    await page.click('[data-delete-planting="' + tomatoId + '"]');
    await page.waitForSelector('#plantingDelete:not([hidden])');
    await page.waitForTimeout(100);
    f.deleteOpen = await page.evaluate(function () {
      const sheet = document.querySelector('#plantingDelete .easy-sheet');
      return { hidden: document.getElementById('plantingDelete').hidden, focusIn: sheet.contains(document.activeElement), active: document.activeElement && document.activeElement.id, body: document.getElementById('plantingDeleteBody').textContent.trim(), rows: document.querySelectorAll('.planting-row').length, closeAria: document.getElementById('plantingDeleteClose').getAttribute('aria-label') };
    });
    const trapDel = await modalTrapAudit(page, '#plantingDelete .easy-sheet');
    res.dialogs.push({ lang: lang, name: 'delete', trap: trapDel, open: f.deleteOpen });
    await auditPage(page, lang + ' countdown-delete-sheet');
    await shot(page, 'countdown-delete-' + lang + '.png');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(140);
    const delEsc = await page.evaluate(function (id) {
      const f = document.activeElement;
      return { hidden: document.getElementById('plantingDelete').hidden, onTrigger: !!(f && f.getAttribute && f.getAttribute('data-delete-planting') === id), rows: document.querySelectorAll('.planting-row').length, active: f ? (f.id || f.tagName) : '' };
    }, tomatoId);
    res.dialogs.push({ lang: lang, name: 'delete-esc', trap: [], esc: delEsc });
    f.deleteEsc = delEsc;
    await page.click('[data-delete-planting="' + tomatoId + '"]');
    await page.waitForSelector('#plantingDelete:not([hidden])');
    await page.click('#plantingDeleteConfirm');
    await poll(page, function () { return document.getElementById('plantingDelete').hidden === true && document.querySelectorAll('.planting-row').length === 1; }, null, 4000);
    await page.waitForTimeout(120);
    f.afterOneDelete = await page.evaluate(function () {
      const rows = Array.prototype.slice.call(document.querySelectorAll('.planting-row'));
      let stored = null; try { stored = JSON.parse(localStorage.getItem('mavuno.v1.plantings')); } catch (e) {}
      return { sheetHidden: document.getElementById('plantingDelete').hidden, rows: rows.length, texts: rows.map(function (r) { return r.innerText.replace(/\s+/g, ' ').trim(); }), status: document.getElementById('plantingStatus').textContent, live: document.getElementById('countdownStatus').textContent, stored: stored, homeSummary: document.getElementById('homeCountdownSummary').innerText.replace(/\s+/g, ' ').trim() };
    });
    await auditPage(page, lang + ' countdown-after-one-delete');
    /* --- delete the last planting: honest empty state again --- */
    await page.click('[data-delete-planting="' + maizeId + '"]');
    await page.waitForSelector('#plantingDelete:not([hidden])');
    await page.click('#plantingDeleteConfirm');
    await poll(page, function () { return document.getElementById('plantingDelete').hidden === true && document.querySelectorAll('.planting-row').length === 0; }, null, 4000);
    await page.waitForTimeout(120);
    f.finalEmpty = await page.evaluate(function () {
      const list = document.getElementById('countdownList');
      let stored = null; try { stored = JSON.parse(localStorage.getItem('mavuno.v1.plantings')); } catch (e) {}
      return { rows: document.querySelectorAll('.planting-row').length, listText: list.innerText.replace(/\s+/g, ' ').trim(), hasEmptyClass: !!list.querySelector('.countdown-empty'), status: document.getElementById('plantingStatus').textContent, live: document.getElementById('countdownStatus').textContent, stored: stored, homeSummary: document.getElementById('homeCountdownSummary').innerText.replace(/\s+/g, ' ').trim(), active: document.activeElement ? document.activeElement.id : '' };
    });
    await auditPage(page, lang + ' countdown-empty-final');
    await ctx.close();
  }

  /* ======================= English desktop: 768 and 1280 px ======================= */
  if (WITH_EN) {
    const seeds = [
      { id: 'dm', crop: 'maize', date: plantedMaize, customDays: null, at: 1 },
      { id: 'dt', crop: 'tomato', date: plantedTom, customDays: 80, at: 2 }
    ];
    for (const cfg of [{ w: 768, h: 900, key: 'w768' }, { w: 1280, h: 900, key: 'w1280' }]) {
      const dctx = await newContext(cfg.w, cfg.h, false);
      await seedContext(dctx, 'en', seeds);
      const dp = await dctx.newPage();
      dp.setDefaultTimeout(7000);
      watchErrors(dp, cfg.key);
      await dp.goto(BASE, { waitUntil: 'load' });
      await dp.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
      await dp.waitForTimeout(120);
      await auditPage(dp, cfg.key + ' home');
      await dp.click('#openCountdown');
      await dp.waitForSelector('#view-countdown:not([hidden])');
      await dp.waitForTimeout(120);
      await auditPage(dp, cfg.key + ' countdown');
      if (cfg.w === 1280) await shot(dp, 'desktop-countdown-en-1280.png');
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
    mergedSoFar: { runs: Object.keys(audit.runs), screens: audit.screensAudited, contrast: audit.contrast, walks: audit.walks.length, walkStops: audit.walks.reduce(function (a, w) { return a + w.count; }, 0), dialogs: audit.dialogs.length, screenshots: audit.screenshots.length }
  };
  out.info.offline = { bytes: OFFLINE_BYTES, sha256: OFFLINE_SHA, cache: CACHE };
  out.info.audit = { screens: audit.screensAudited, contrast: audit.contrast, walks: audit.walks.length, walkStops: audit.walks.reduce(function (a, w) { return a + w.count; }, 0), dialogs: audit.dialogs.length, screenshots: audit.screenshots.length };
  browserChecks(res, RUN_LANGS, audit);
}

function readJson(p) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return null; } }

function freshAudit() {
  return {
    round: 20, date: '2026-12-22', browser: 'Chromium (headless) via playwright-core',
    viewports: ['320x740 mobile, x-largest text (all 7 languages)', '768x900 and 1280x900 desktop with seeded plantings (en)'],
    /* Three real Tab walks per language at 320 px: the empty countdown screen, the screen with two plantings, and the screen after an edit (the third walk runs on the reloaded page). */
    langs: [], runs: {}, screensAudited: { mobile: 0, desktop: 0 }, contrast: { total: 0, passing: 0, failing: 0 },
    pairs: [], walks: [], focusRingFailures: [], tabOrderFailures: [], headingFailures: [], imageFailures: [], labelFailures: [], nameFailures: [], overflowFailures: [],
    dialogs: [], countdown: {}, screenshots: [], pageErrors: [], notes: []
  };
}

/* Merge one language run into the audit file so seven short runs add up to one evidence file.
   A run with several languages (or no --lang) replaces the file. */
function mergeAudit(prev, res, runLangs, singleLang) {
  const single = !!singleLang;
  const a = (single && prev && prev.round === 20 && Array.isArray(prev.walks) && prev.runs) ? prev : freshAudit();
  const isEn = runLangs.indexOf('en') !== -1;
  const mine = function (label) {
    const s = String(label || '');
    return runLangs.some(function (c) { return s.indexOf(c + ' ') === 0; }) || (isEn && /^(w768|w1280) /.test(s));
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
  a.walks = a.walks.concat(res.walks);
  a.focusRingFailures = a.focusRingFailures.concat(res.focusBad);
  a.tabOrderFailures = a.tabOrderFailures.concat(res.orderBad);
  a.headingFailures = a.headingFailures.concat(res.headings);
  a.imageFailures = a.imageFailures.concat(res.imgs);
  a.labelFailures = a.labelFailures.concat(res.labels);
  a.nameFailures = a.nameFailures.concat(res.names);
  a.overflowFailures = a.overflowFailures.concat(res.overflow);
  a.dialogs = a.dialogs.concat(res.dialogs);
  a.countdown = a.countdown || {};
  runLangs.forEach(function (c) { delete a.countdown[c]; });
  Object.assign(a.countdown, res.countdown || {});
  a.pageErrors = a.pageErrors.concat(res.errors);
  a.screenshots = Array.from(new Set(a.screenshots.concat(res.shots))).sort();
  const order = function (label) { const c = LANGS.indexOf(String(label).split(' ')[0]); return c === -1 ? 99 : c; };
  a.walks.sort(function (x, y) { return order(x.label) - order(y.label) || String(x.label).localeCompare(String(y.label)); });
  a.dialogs.sort(function (x, y) { return LANGS.indexOf(x.lang) - LANGS.indexOf(y.lang) || String(x.name).localeCompare(String(y.name)); });
  const runInfo = { mobileScreens: res.screens.mobile, desktopScreens: res.screens.desktop, walks: res.walks.length, walkStops: sum(res.walks), dialogs: res.dialogs.length, screenshots: res.shots.length };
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
  return a;
}

function contrastFromAudit(a) {
  return {
    round: 20, date: '2026-12-22',
    method: 'Every visible text node in headless Chromium at 320x740 with x-largest text, in all 7 languages, plus English at 768 and 1280 px with seeded plantings. Foreground is the computed text colour (opacity and alpha blended). Background is every real background layer composited from the page down, gradients kept as stops. Required: 4.5:1 for normal text, 3:1 for large text (WCAG 2.x AA).',
    total: a.contrast.total, passing: a.contrast.passing, failing: a.contrast.failing,
    pairs: a.pairs.map(function (p) { return { fg: p.fg, bg: p.bg, ratio: p.ratio, need: p.need, large: p.large, pass: p.pass, samples: p.samples, where: p.where }; })
  };
}

function browserChecks(res, runLangs, audit) {
  const withEn = runLangs.indexOf('en') !== -1;
  section('browser-screens');
  ok(res.screens.mobile === 12 * runLangs.length, 'this browser run must audit 12 mobile screens per language (got ' + res.screens.mobile + ' for ' + runLangs.join(',') + ')');
  ok(res.screens.desktop === (withEn ? 4 : 0), 'this browser run must audit 4 desktop screens (768/1280 px, English only) (got ' + res.screens.desktop + ')');
  if (argv.shots) ok(res.shots.length === 5 * runLangs.length + (withEn ? 1 : 0), 'this browser run must save 5 screenshots per language plus one English desktop screenshot (got ' + res.shots.length + ')');
  section('browser-contrast');
  const badPairs = res.pairs.filter(function (p) { return !p.pass; });
  ok(res.pairs.length > 0 && badPairs.length === 0, 'every measured text/background pair in this run must clear its WCAG AA level (' + res.pairs.length + ' pairs, ' + badPairs.length + ' failing' + (badPairs.length ? ': ' + badPairs.slice(0, 3).map(function (p) { return p.fg + ' on ' + p.bg + ' ' + p.ratio; }).join('; ') : '') + ')');
  ok(res.pairs.every(function (p) { return p.ratio >= p.need - 0.005; }), 'no contrast pair may be below 4.5:1 (normal text) or 3:1 (large text)');
  section('browser-keyboard');
  ok(res.walks.length === 3 * runLangs.length, 'this browser run must make 3 real Tab walks per language (got ' + res.walks.length + ')');
  const stops = res.walks.reduce(function (a, w) { return a + w.count; }, 0);
  ok(stops >= 8 * runLangs.length, 'Tab walks must reach real controls (' + stops + ' focused stops)');
  ok(res.focusBad.length === 0, 'every focused control must draw a visible focus ring (problems: ' + JSON.stringify(res.focusBad.slice(0, 2)).slice(0, 220) + ')');
  ok(res.orderBad.length === 0, 'Tab order must follow the page (problems: ' + JSON.stringify(res.orderBad.slice(0, 2)).slice(0, 220) + ')');
  section('browser-dialogs');
  ok(res.dialogs.length === 4 * runLangs.length, 'this browser run must record 4 dialog checks per language (edit open/trap, edit Escape, delete open/trap, delete Escape) (got ' + res.dialogs.length + ')');
  let trapBad = 0, escBad = 0;
  res.dialogs.forEach(function (d) {
    if (d.name === 'edit' || d.name === 'delete') {
      if (!(Array.isArray(d.trap) && d.trap.length === 0 && d.open && d.open.hidden === false && d.open.focusIn === true)) trapBad++;
    } else if (d.name === 'edit-esc' || d.name === 'delete-esc') {
      if (!(d.esc && d.esc.hidden === true && d.esc.onTrigger === true && d.esc.rows === 2)) escBad++;
    }
  });
  ok(trapBad === 0, 'both planting sheets must trap Tab and move focus inside when opened (' + trapBad + ' problems)');
  ok(escBad === 0, 'Escape must close both planting sheets, return focus to the opener and leave both plantings untouched (' + escBad + ' problems)');
  section('browser-a11y');
  ok(res.headings.length === 0 && res.imgs.length === 0 && res.labels.length === 0 && res.names.length === 0, 'no heading-order, image-name, form-label or button-name problems in this run (' + JSON.stringify([res.headings[0] || '', res.imgs[0] || '', res.labels[0] || '', res.names[0] || '']).slice(0, 260) + ')');
  ok(res.overflow.length === 0, 'no horizontal overflow at 320 px with x-largest text or on desktop in this run (' + res.overflow.slice(0, 2).join('; ') + ')');
  ok(res.errors.length === 0, 'no page errors or console errors in this run (' + res.errors.slice(0, 3).join('; ') + ')');
  section('browser-countdown');
  runLangs.forEach(function (lang) {
    const f = res.countdown[lang];
    if (!f) { ok(false, lang + ': the countdown flow did not run'); return; }
    const cropM = tOf(lang, 'crops.maize'), cropT = tOf(lang, 'crops.tomato');
    const ready38 = fill(tOf(lang, 'countdown.readyAgo'), { n: 38 });
    const left70 = fill(tOf(lang, 'countdown.daysLeft'), { n: 70 });
    const left105 = fill(tOf(lang, 'countdown.daysLeft'), { n: 105 });
    const own80 = fill(tOf(lang, 'countdown.daysValueOwn'), { n: 80 });
    const val105 = fill(tOf(lang, 'countdown.daysValue'), { n: 105 });
    const srcM = tOf(lang, 'countdown.sourceMaize'), unk = tOf(lang, 'countdown.unknownNote');
    const knownM = fill(tOf(lang, 'countdown.knownNote'), { crop: cropM, days: '105', source: srcM });
    const fmt = f.fmt || {};
    const he = f.homeEmpty || {}, em = f.empty || {}, mz = f.maize || {}, tm = f.tomato || {}, eo = f.editOpen || {}, ed = f.edited || {}, del = f.deleteOpen || {}, one = f.afterOneDelete || {}, fin = f.finalEmpty || {}, rel = f.reloaded || {}, off = f.offline || {};
    ok(he.textSize === 'xlarge' && he.view === true, lang + ': the Home pass must run at x-largest text');
    ok(he.btnH >= 48 && he.btnW >= 48, lang + ': the Home countdown button must be at least 48 px in both directions (got ' + he.btnW + 'x' + he.btnH + ')');
    ok(he.aria === tOf(lang, 'home.countdownOpenAria') && he.label === tOf(lang, 'home.countdownOpen'), lang + ': the Home button must have a visible label and an aria-label that names the countdown');
    ok(he.summary === tOf(lang, 'home.countdownEmpty'), lang + ': the Home card must show the honest empty line (got "' + he.summary + '")');
    ok(f.openEnter === true, lang + ': Enter on the Home countdown button must open the countdown screen');
    ok(em.heading === tOf(lang, 'countdown.title') && em.lead === tOf(lang, 'countdown.lead'), lang + ': the countdown screen must have its own heading and lead');
    ok(em.dateValue === f.dates.today && em.dateMax === f.dates.today, lang + ': the date picker must be prefilled with today and capped at today');
    ok(em.maizePressed === 'true' && em.tomatoPressed === 'false' && em.daysHidden === true && em.daysRequired === null, lang + ': maize must be preselected and the custom-days field hidden');
    ok(em.cropNote === knownM, lang + ': the default maize note must state 105 days and the KALRO source');
    ok(em.rows === 0 && em.emptyClass === true && em.listText.indexOf(tOf(lang, 'countdown.emptyTitle')) !== -1 && em.listText.indexOf(tOf(lang, 'countdown.emptyBody')) !== -1, lang + ': the empty state must show the honest title and one instruction, with no rows or fake counts');
    ok(em.sourcesText.indexOf('105') !== -1 && em.sourcesText.indexOf(srcM) !== -1 && em.sourcesText.indexOf(tOf(lang, 'countdown.sourceUnknown')) !== -1 && em.sourcesText.indexOf(cropT) !== -1, lang + ': the source card must show the sourced 105-day maize row and tomato left out with its plain explanation');
    ok(f.cropSpace && f.cropSpace.pressed === 'true' && f.cropSpace.maize === 'false' && f.cropSpace.daysHidden === false && f.cropSpace.daysRequired === 'true' && f.cropSpace.note === unk, lang + ': Space on Tomatoes must select it, show the days field as required and show the unknown-crop note with no guessed figure');
    ok(f.cropEnter && f.cropEnter.pressed === 'true' && f.cropEnter.tomato === 'false' && f.cropEnter.daysHidden === true && f.cropEnter.note === knownM, lang + ': Enter on Maize must select it again, hide the days field and restore the known note');
    ok(mz.rows === 1 && mz.status === ready38 && mz.readyClass === true && mz.dataReady === 'true', lang + ': overdue maize must say "Ready to harvest — due 38 days ago" with ready wording (got "' + mz.status + '")');
    ok(/^solid [1-9]/.test(mz.statusBorder || '') && mz.status.length > 0, lang + ': the ready state must include a visible status border as well as wording, not colour alone');
    ok(mz.cells && mz.cells[0] === fmt.plantedMaize && mz.cells[1] === fmt.harvestMaize && mz.cells[2] === val105, lang + ': the maize row must show planted date, harvest day and 105 days (got ' + JSON.stringify(mz.cells) + ')');
    ok(mz.ariaSummary === fill(tOf(lang, 'countdown.srSummary'), { crop: cropM, planted: fmt.plantedMaize, harvest: fmt.harvestMaize, status: ready38 }), lang + ': the screen-reader summary must include crop, planted date, harvest day and status');
    ok(mz.editAria === fill(tOf(lang, 'countdown.changeDateAria'), { crop: cropM, date: fmt.plantedMaize }) && mz.deleteAria === fill(tOf(lang, 'countdown.deleteAria'), { crop: cropM, date: fmt.plantedMaize }), lang + ': Change date and Delete aria-labels must include the crop and planting date');
    ok(mz.editH >= 48 && mz.deleteH >= 48 && mz.editText === tOf(lang, 'countdown.changeDate') && mz.deleteText === tOf(lang, 'countdown.delete'), lang + ': Change date and Delete must have visible labels and be at least 48 px tall');
    ok(mz.live === tOf(lang, 'countdown.saved') && mz.savedText === tOf(lang, 'countdown.saved') && mz.savedHidden === false, lang + ': saving must show and announce "Planting saved"');
    ok(mz.homeSummary.indexOf(cropM + ': ' + ready38) !== -1 && mz.homeSummary.indexOf(fmt.harvestMaize) !== -1, lang + ': the Home summary must show the soonest crop, its status and plain harvest date (got "' + mz.homeSummary + '")');
    ok(Array.isArray(mz.stored) && mz.stored.length === 1 && mz.stored[0].crop === 'maize' && mz.stored[0].date === f.dates.plantedMaize && mz.stored[0].customDays === null && mz.dateAfter === f.dates.today && mz.daysAfter === '', lang + ': saving must write the maize record to mavuno.v1.plantings and reset the form');
    ok(f.tomatoZero && f.tomatoZero.rows === 1 && f.tomatoZero.err === tOf(lang, 'countdown.daysErr') && f.tomatoZero.errHidden === false, lang + ': zero custom days must be rejected with the 1 to 730 whole-number message');
    ok(f.tomatoMax && f.tomatoMax.rows === 1 && f.tomatoMax.err === tOf(lang, 'countdown.daysErr') && f.tomatoMax.errHidden === false, lang + ': 731 custom days must be rejected with the 1 to 730 whole-number message');
    ok(tm.rows === 2 && tm.statuses && tm.statuses[0] === ready38 && tm.statuses[1] === left70, lang + ': with two plantings, overdue maize must come first and tomato must show "70 days to harvest" (got ' + JSON.stringify(tm.statuses) + ')');
    ok(tm.cells && tm.cells[1] && tm.cells[1][0] === fmt.plantedTom && tm.cells[1][1] === fmt.harvestTom && tm.cells[1][2] === own80, lang + ': the tomato row must show the planting date, plain harvest day and 80 days marked as the farmer\'s own figure');
    ok(tm.rowText && tm.rowText[1] && tm.rowText[1].indexOf(cropT) !== -1 && tm.ready && tm.ready[0] === true && tm.ready[1] === false, lang + ': the tomato row must be labelled with the crop name and not marked ready');
    ok(tm.ariaSummaries && tm.ariaSummaries[1] === fill(tOf(lang, 'countdown.srSummary'), { crop: cropT, planted: fmt.plantedTom, harvest: fmt.harvestTom, status: left70 }), lang + ': the tomato screen-reader summary must include crop, planted date, harvest day and 70-day status');
    ok(tm.editArias && tm.editArias[1] === fill(tOf(lang, 'countdown.changeDateAria'), { crop: cropT, date: fmt.plantedTom }) && tm.deleteArias && tm.deleteArias[1] === fill(tOf(lang, 'countdown.deleteAria'), { crop: cropT, date: fmt.plantedTom }), lang + ': the tomato row\'s Change date and Delete aria-labels must include the crop and date');
    ok(tm.homeSummary.indexOf(cropM + ': ' + ready38) !== -1 && tm.live === tOf(lang, 'countdown.saved') && tm.daysHidden === false && tm.errHidden === true, lang + ': Home must still show the nearest crop, the form must keep Tomatoes selected with its days field shown and clear the days error after a valid tomato save');
    ok(Array.isArray(tm.stored) && tm.stored.length === 2 && tm.stored[1].crop === 'tomato' && tm.stored[1].date === f.dates.plantedTom && tm.stored[1].customDays === 80 && tm.stored[0].customDays === null, lang + ': storage must hold both records, customDays 80 for tomato and null for maize');
    ok(f.homeTwo && f.homeTwo.summary.indexOf(cropM + ': ' + ready38) !== -1 && f.homeTwo.view === true, lang + ': Home must still show the nearest planting after a reload');
    ok(off.error === '' && off.home && off.home.summary.indexOf(cropM + ': ' + ready38) !== -1 && off.openSpace === true && off.rows && off.rows[0] === ready38 && off.rows[1] === left70, lang + ': reloading offline (service worker cache) must keep Home, the countdown screen and both saved plantings (' + (off.error || 'ok') + ')');
    ok(f.openSpace === true && rel.rows === 2 && rel.statuses && rel.statuses[0] === ready38 && rel.statuses[1] === left70 && rel.heading === tOf(lang, 'countdown.title') && rel.texts && rel.texts[1] && rel.texts[1].indexOf(own80) !== -1, lang + ': Space on Home must open the countdown again and both plantings must survive the online reload');
    ok(Array.isArray(rel.stored) && rel.stored.length === 2 && rel.stored[1].customDays === 80 && rel.stored[0].date === f.dates.plantedMaize, lang + ': localStorage must still hold both records with their dates and custom days after reload');
    ok(eo.hidden === false && eo.focusIn === true && eo.active === 'plantingEditDate' && eo.lead === fill(tOf(lang, 'countdown.editLead'), { crop: cropM }) && eo.dateValue === f.dates.plantedMaize && eo.dateMax === f.dates.today && eo.closeAria === tOf(lang, 'common.close'), lang + ': the change-date sheet must open with focus on the date picker prefilled with the saved date, crop lead and a named Close button');
    ok(f.editFuture && f.editFuture.hidden === false && f.editFuture.err === tOf(lang, 'countdown.dateErr') && f.editFuture.errHidden === false && f.editFuture.dates[0] === f.dates.plantedMaize, lang + ': a future date in the change-date sheet must show the date error and leave the saved date unchanged');
    ok(ed.sheetHidden === true && ed.rows === 2 && ed.statuses && ed.statuses[0] === left70 && ed.statuses[1] === left105, lang + ': after changing maize to today, tomato (70 days) must come before maize (105 days) (got ' + JSON.stringify(ed.statuses) + ')');
    ok(ed.cells && ed.cells[1] && ed.cells[1][0] === fmt.today && ed.cells[1][2] === val105 && ed.stored && ed.stored[0].date === f.dates.today && ed.stored[0].customDays === null && ed.stored[1].date === f.dates.plantedTom && ed.status === tOf(lang, 'countdown.updated') && ed.live === tOf(lang, 'countdown.updated'), lang + ': saving the new date must update only the date, keep crop and days, save to storage and announce "Planting date changed"');
    ok(ed.focusId === 'countdownListTitle' && ed.homeSummary.indexOf(cropT + ': ' + left70) !== -1, lang + ': after editing, focus must move to the list title and Home must show tomato as the nearest harvest');
    ok(f.editEsc && f.editEsc.hidden === true && f.editEsc.onTrigger === true && f.editEsc.rows === 2, lang + ': Escape in the change-date sheet must close it, return focus to Change date and leave both plantings');
    ok(del.hidden === false && del.focusIn === true && del.active === 'plantingDeleteCancel' && del.body === fill(tOf(lang, 'countdown.confirmBody'), { crop: cropT, date: fmt.plantedTom }) && del.rows === 2 && del.closeAria === tOf(lang, 'common.close'), lang + ': the delete sheet must ask for confirmation with the crop and planting date and start focus on Keep planting');
    ok(f.deleteEsc && f.deleteEsc.hidden === true && f.deleteEsc.onTrigger === true && f.deleteEsc.rows === 2, lang + ': Escape in the delete sheet must cancel it, return focus to Delete and keep both plantings');
    ok(one.sheetHidden === true && one.rows === 1 && one.texts && one.texts[0].indexOf(cropM) !== -1 && one.texts[0].indexOf(left105) !== -1 && one.status === tOf(lang, 'countdown.deleted') && one.live === tOf(lang, 'countdown.deleted'), lang + ': confirming delete must remove only tomato, leave maize with 105 days and announce "Planting deleted"');
    ok(Array.isArray(one.stored) && one.stored.length === 1 && one.stored[0].crop === 'maize' && one.homeSummary.indexOf(cropM + ': ' + left105) !== -1, lang + ': after deleting tomato, storage must hold only maize and Home must show maize as the nearest harvest');
    ok(fin.rows === 0 && fin.hasEmptyClass === true && fin.listText.indexOf(tOf(lang, 'countdown.emptyTitle')) !== -1 && fin.listText.indexOf(tOf(lang, 'countdown.emptyBody')) !== -1, lang + ': deleting the last planting must show the honest empty state again with no fake counts');
    ok(fin.status === tOf(lang, 'countdown.deleted') && fin.live === tOf(lang, 'countdown.deleted') && Array.isArray(fin.stored) && fin.stored.length === 0 && fin.homeSummary === tOf(lang, 'home.countdownEmpty') && fin.active === 'countdownListTitle', lang + ': after deleting everything, storage must hold [], Home must show the empty line and focus must sit on the list title');
  });
}

function mergeCheck(prev, cur, lang, audit) {
  const m = (prev && prev.round === 20 && prev.mode === 'per-language' && prev.languages) ? prev : { round: 20, mode: 'per-language', languages: {} };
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
    mk(audit.contrast.total >= 40 && audit.contrast.failing === 0, 'merged contrast: ' + audit.contrast.passing + '/' + audit.contrast.total + ' measured colour pairs pass across ' + order.join(',') + ' (' + audit.contrast.failing + ' failing; normal text needs 4.5:1, large text 3:1)');
    mk(audit.screensAudited.mobile === 12 * order.length, 'merged screens: ' + audit.screensAudited.mobile + ' mobile screens audited for ' + order.join(',') + ' (12 per language, 320x740 x-largest)');
    mk(audit.screensAudited.desktop === (hasEn ? 4 : 0), 'merged screens: ' + audit.screensAudited.desktop + ' desktop screens audited (768/1280 px, English, seeded plantings)');
    mk(audit.walks.length === 3 * order.length && stops >= 8 * order.length, 'merged keyboard: ' + audit.walks.length + ' real Tab walks, ' + stops + ' focused stops (' + (3 * order.length) + ' walks expected)');
    mk(audit.focusRingFailures.length === 0 && audit.tabOrderFailures.length === 0, 'merged keyboard: 0 focus-ring failures and 0 tab-order failures');
    mk(audit.headingFailures.length === 0 && audit.imageFailures.length === 0 && audit.labelFailures.length === 0 && audit.nameFailures.length === 0 && audit.overflowFailures.length === 0, 'merged semantics: 0 heading, image-name, label, button-name or overflow failures');
    let dlgBad = 0;
    (audit.dialogs || []).forEach(function (d) {
      const trapOk = Array.isArray(d.trap) && d.trap.length === 0;
      const esc = d.esc || {};
      if (d.name === 'edit' || d.name === 'delete') {
        if (!(trapOk && d.open && d.open.hidden === false && d.open.focusIn === true)) dlgBad++;
      } else if (d.name === 'edit-esc' || d.name === 'delete-esc') {
        if (!(esc.hidden === true && esc.onTrigger === true && esc.rows === 2)) dlgBad++;
      } else dlgBad++;
    });
    const expDlg = 4 * order.length;
    mk(dlgBad === 0 && audit.dialogs.length === expDlg, 'merged dialogs: ' + audit.dialogs.length + ' of ' + expDlg + ' open/Tab-trap/Escape checks pass, ' + dlgBad + ' problems');
    let cdBad = 0;
    order.forEach(function (c) {
      const x = audit.countdown && audit.countdown[c];
      if (!x || x.swReady !== true || x.openEnter !== true || x.openSpace !== true || !x.homeEmpty || x.homeEmpty.btnH < 48 || x.homeEmpty.btnW < 48 || !x.maize || x.maize.rows !== 1 || x.maize.readyClass !== true || !x.tomato || x.tomato.rows !== 2 || !x.reloaded || x.reloaded.rows !== 2 || !x.offline || x.offline.error !== '' || !x.offline.rows || x.offline.rows.length !== 2 || !x.edited || !x.edited.sheetHidden || !x.finalEmpty || x.finalEmpty.rows !== 0 || !x.finalEmpty.hasEmptyClass) cdBad++;
    });
    mk(cdBad === 0, 'merged countdown flows: ' + (order.length - cdBad) + ' of ' + order.length + ' languages completed Home card -> add -> reload -> offline -> edit -> delete -> empty state');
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
    const rm = readmeNow.match(/r20 (\d[\d,]*\/\d[\d,]*)/);
    const want = fmtCount(passed + 1) + '/' + fmtCount(checks + 1);
    const cond = !!rm && rm[1] === want;
    sections.merged.checks++; checks++;
    if (cond) { sections.merged.passed++; passed++; } else failures.push('[merged] download/README.md must quote the final r20 count ' + want + ' (found ' + (rm ? rm[1] : 'none') + ')');
  }
  m.sections = sections; m.checks = checks; m.passed = passed; m.failures = failures;
  m.skipped = Array.from(skipped);
  m.runs = order;
  m.info = { languages: order, mergedSoFar: audit ? { contrast: audit.contrast, screens: audit.screensAudited, walks: audit.walks.length, walkStops: audit.walks.reduce(function (a, w) { return a + w.count; }, 0), dialogs: audit.dialogs.length, screenshots: audit.screenshots.length } : null };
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
  console.log('r20-check: ' + result.passed + '/' + result.checks + ' passed, ' + result.failures.length + ' failed' + (result.mode === 'per-language' ? ' (merged runs: ' + result.runs.join(',') + ')' : argv['no-browser'] ? ' (static + sandbox only)' : ''));
  for (const k of Object.keys(result.sections)) console.log('  ' + k + ': ' + result.sections[k].passed + '/' + result.sections[k].checks);
  if (result.skipped && result.skipped.length) console.log('  skipped: ' + result.skipped.join('; '));
  if (!argv.out) console.log('info: ' + JSON.stringify(result.info));
  if (result.failures.length) {
    console.log('FAILURES:');
    result.failures.slice(0, 80).forEach(function (f) { console.log('  - ' + f); });
  }
  process.exit(result.failures.length ? 1 : 0);
})();
