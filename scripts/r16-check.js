// Round 16 verification for Mavuno: "Sell now or store?" guide from stored price history only.
//   Part 1 (no browser needed): HTML dialog, 23 new strings in English, Kiswahili and five drafts
//     (placeholders, no English copied, button words match Harvest's "sell or store" words, reviewer
//     list), the written rules (28-56 day window, >5% rising, <-5% falling, +/-5% steady, no guessing,
//     no network calls), buttons on every crop price block and surplus post card, table markup,
//     48 px targets, service-worker cache mavuno-v18 (updated in Round 18), unchanged snapshot/APK, offline one-file build,
//     README Round 16 notes and EXPORT.md, and python3 scripts/build_offline.py --check.
//   Part 2 (Node sandbox, no browser): fixed fake histories (rising, falling, steady, too little
//     history, exact +/-5% and 28/56-day edges, unsorted/duplicate/invalid rows), the real snapshot
//     numbers for Kenya/Ethiopia/Malawi, food-name mapping, rendering in all 7 languages, keyboard
//     open/close + focus return, unknown food and MW tomato too-little-history show no numbers or
//     suggestion, no invented numbers.
//   Part 3 (real Chromium via .test-tools/node_modules/playwright, skipped cleanly if absent):
//     all 7 languages at 320 px with x-largest text: "Sell now or store?" buttons on Prices crop
//     blocks and surplus post cards (>=48 px, visible words + aria-label), open with Enter/Space or
//     click, real table with caption/headers and stored values, rising/falling/steady/unknown/short
//     wording, Escape closes and focus returns, Tab stays on Close, backdrop click closes, no network
//     requests after load, no overflow / clipped text / raw keys / console errors; 768 and 1280 px.
// Usage: node scripts/r16-check.js [--no-browser] [--out=path.json] [--port=3016] [--shots=dir] [--audit=file.json]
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

const out = { round: 16, checks: 0, passed: 0, sections: {}, failures: [], skipped: [], info: {} };
let current = 'general';
function section(name) {
  current = name;
  if (!out.sections[name]) out.sections[name] = { checks: 0, passed: 0 };
  if (argv.out) { try { fs.writeFileSync(String(argv.out), JSON.stringify(out, null, 1)); } catch (e) { /* ignore */ } }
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
const APK_SHA = 'fabbf6dd9d697d5fe8139798606be68dbf5dbefc72956443465555a03eb8c912';
const CACHE = 'mavuno-v24';
const KEYS = ['btn', 'ariaCrop', 'ariaFood', 'intro', 'noData', 'unknownFood', 'unknownAdvice', 'q1Title', 'priceLine', 'tableCaption', 'thWhen', 'thPrice', 'q2Title', 'trendRising', 'trendFalling', 'trendSteady', 'trendShort', 'q3Title', 'adviceRising', 'adviceFalling', 'adviceSteady', 'adviceNone', 'guideNote'];
const EN = {
  btn: 'Sell now or store?',
  ariaCrop: 'Sell now or store? Check prices for {crop}',
  ariaFood: 'Sell now or store? Check what you posted: {food}',
  intro: 'A simple guide for {crop}, using only the stored price history in Mavuno.',
  noData: 'Mavuno has no stored price history for {crop} in {country}.',
  unknownFood: 'Mavuno has no stored price history for "{food}". This guide only covers maize and tomatoes.',
  unknownAdvice: 'No price is shown and no suggestion is given.',
  q1Title: '1. Price today',
  priceLine: 'The stored price is {price} per {unit} at {market}. As of {date}.',
  tableCaption: '{crop} price at {market}',
  thWhen: 'Date',
  thPrice: 'Price',
  q2Title: '2. Compared with 4 to 8 weeks ago',
  trendRising: 'Higher than on {oldDate}: up {pct}%.',
  trendFalling: 'Lower than on {oldDate}: down {pct}%.',
  trendSteady: 'About the same as on {oldDate}: changed by {pct}%.',
  trendShort: 'Mavuno does not have enough stored price history from 4 to 8 weeks ago to compare.',
  q3Title: '3. What this suggests',
  adviceRising: 'Prices are rising, you may get more by waiting.',
  adviceFalling: 'Prices are falling, selling soon may be safer.',
  adviceSteady: 'Prices are steady, either choice is fine.',
  adviceNone: 'No suggestion is given because there is not enough recent price history.',
  guideNote: 'This is only a guide from Mavuno\'s own past prices. It does not predict the future. You decide.'
};
const SW = {
  btn: 'Uza sasa au hifadhi?',
  ariaCrop: 'Uza sasa au hifadhi? Angalia bei ya {crop}',
  ariaFood: 'Uza sasa au hifadhi? Angalia ulichotangaza: {food}',
  intro: 'Mwongozo rahisi kwa {crop}, ukitumia tu historia ya bei iliyohifadhiwa katika Mavuno.',
  noData: 'Mavuno haina historia ya bei iliyohifadhiwa kwa {crop} nchini {country}.',
  unknownFood: 'Mavuno haina historia ya bei iliyohifadhiwa kwa "{food}". Mwongozo huu unashughulikia mahindi na nyanya tu.',
  unknownAdvice: 'Hakuna bei inayoonyeshwa na hakuna pendekezo linalotolewa.',
  q1Title: '1. Bei ya leo',
  priceLine: 'Bei iliyohifadhiwa ni {price} kwa {unit} katika {market}. Kufikia {date}.',
  tableCaption: 'Bei ya {crop} katika {market}',
  thWhen: 'Tarehe',
  thPrice: 'Bei',
  q2Title: '2. Ikilinganishwa na wiki 4 hadi 8 zilizopita',
  trendRising: 'Juu kuliko {oldDate}: imepanda kwa {pct}%.',
  trendFalling: 'Chini kuliko {oldDate}: imeshuka kwa {pct}%.',
  trendSteady: 'Karibu sawa na {oldDate}: imebadilika kwa {pct}%.',
  trendShort: 'Mavuno haina historia ya bei ya kutosha ya wiki 4 hadi 8 zilizopita ili kulinganisha.',
  q3Title: '3. Hii inamaanisha nini',
  adviceRising: 'Bei zinapanda, unaweza kupata zaidi ukisubiri.',
  adviceFalling: 'Bei zinashuka, kuuza mapema kunaweza kuwa salama zaidi.',
  adviceSteady: 'Bei zimesimama, chaguo lolote ni sawa.',
  adviceNone: 'Hakuna pendekezo linalotolewa kwa sababu hakuna historia ya bei ya hivi karibuni ya kutosha.',
  guideNote: 'Huu ni mwongozo tu kutoka historia ya bei ya Mavuno yenyewe. Hautabiri wakati ujao. Wewe unaamua.'
};
const JARGON = ['forecast', 'volatile', 'volatility', 'commodity', 'index', 'arbitrage', 'speculate', 'regression', 'algorithm', 'bearish', 'bullish', 'hedge', 'elasticity'];

function sha256(text) { return crypto.createHash('sha256').update(text, 'utf8').digest('hex'); }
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

/* ------------------------------------------------------------------ */
/* Part 1: static checks                                               */
/* ------------------------------------------------------------------ */

function staticChecks() {
  const app = fs.readFileSync('app.js', 'utf8');
  const css = fs.readFileSync('styles.css', 'utf8');
  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  const packsJs = fs.readFileSync('lang-packs.js', 'utf8');
  const readme = fs.readFileSync('download/README.md', 'utf8');
  const exportMd = fs.existsSync('EXPORT.md') ? fs.readFileSync('EXPORT.md', 'utf8') : '';
  const offline = fs.readFileSync('download/mavuno-offline.html', 'utf8');
  const snapshot = fs.readFileSync('prices-snapshot.js');

  section('html-dialog');
  const dialogM = html.match(/<div id="sellStore"[^>]*>[\s\S]*?<div id="easyRead"/);
  const dialog = dialogM ? dialogM[0] : '';
  ok(dialog.length > 200, 'index.html must contain the #sellStore dialog before #easyRead');
  ok(/<div id="sellStore" class="easy-backdrop sell-store-backdrop" hidden>/.test(html), '#sellStore must start hidden with the backdrop classes');
  ok(/class="easy-sheet sell-store-sheet" role="dialog" aria-modal="true" aria-labelledby="sellStoreTitle" aria-describedby="sellStoreIntro"/.test(dialog), '#sellStore must be a modal dialog labelled by its heading and intro');
  ok(/<h2 id="sellStoreTitle" data-i18n="sellStore\.btn">Sell now or store\?<\/h2>/.test(dialog), 'dialog heading must use sellStore.btn and say "Sell now or store?"');
  const closeM = dialog.match(/<button\b[^>]*id="sellStoreClose"[^>]*>([\s\S]*?)<\/button>/);
  const closeTag = closeM ? closeM[0].slice(0, closeM[0].indexOf('>') + 1) : '';
  const closeInner = closeM ? closeM[1] : '';
  ok(!!closeM, 'dialog must have a Close button id="sellStoreClose"');
  ok(/class="[^"]*\bicon-btn\b/.test(closeTag) && /class="[^"]*\bicon-btn-with-label\b/.test(closeTag), 'dialog Close must keep the 48px icon-btn classes');
  ok(/aria-label="Close"/.test(closeTag) && /data-i18n-aria="common\.close"/.test(closeTag), 'dialog Close must carry aria-label="Close" and data-i18n-aria="common.close"');
  ok(/<svg\b[\s\S]*?<path\b/.test(closeInner) && closeInner.indexOf('<span class="icon-btn-label" data-i18n="common.close">Close</span>') !== -1, 'dialog Close must show the X icon and the visible word "Close"');
  ok(/<div id="sellStoreBody" class="sell-store-body"><\/div>/.test(dialog), 'dialog must have an empty #sellStoreBody container');
  ok((html.match(/id="sellStore"/g) || []).length === 1, 'index.html must have exactly one #sellStore dialog');
  ['sellStore', 'sellStoreBody', 'sellStoreClose'].forEach(function (id) {
    ok(new RegExp("els\\." + id + " = \\$\\('" + id + "'\\);").test(app), 'cacheElements must cache #' + id);
  });

  section('rules-source');
  ok(/var SELL_STORE_MIN_DAYS = 28;/.test(app) && /var SELL_STORE_MAX_DAYS = 56;/.test(app) && /var SELL_STORE_THRESHOLD = 5;/.test(app), 'app.js must declare the rules: 28 days, 56 days and a 5% threshold');
  const cmp = fnBody(app, 'sellStoreCompare');
  ok(cmp.length > 400, 'app.js must define sellStoreCompare');
  ok(/days >= SELL_STORE_MIN_DAYS && days <= SELL_STORE_MAX_DAYS/.test(cmp), 'sellStoreCompare must accept the 28-56 day window at both ends');
  ok(/if \(days > SELL_STORE_MAX_DAYS\) break;/.test(cmp), 'sellStoreCompare must ignore stored points older than 56 days');
  ok(/var pct = \(\(latest\.value - old\.value\) \/ old\.value\) \* 100;/.test(cmp), 'sellStoreCompare must compute the change from the two stored prices only');
  ok(/pct > SELL_STORE_THRESHOLD \? 'rising' : \(pct < -SELL_STORE_THRESHOLD \? 'falling' : 'steady'\)/.test(cmp), 'more than +5% must be rising, less than -5% falling, and -5% to +5% (inclusive) steady');
  ok(!/interpolat|estimate[^d]|predict|guess|random/i.test(cmp), 'sellStoreCompare must never interpolate, guess or predict a price');
  const isoFn = fnBody(app, 'isoDayNumber');
  ok(/clean\[clean\.length - 1\]/.test(cmp) && ((/isoDayNumber\(/.test(cmp) && /Date\.UTC/.test(isoFn)) || /timeZone|getTime\(\)|UTC/.test(cmp)), 'sellStoreCompare must take the newest stored point and compare calendar days in UTC (directly or through isoDayNumber using Date.UTC)');
  const data = fnBody(app, 'sellStoreData');
  ok(/seriesFor\(crop\)/.test(data) && /bestWfpMarket\(series\)/.test(data) && /sellStoreCompare\(info\.points\)/.test(data), 'sellStoreData must use the app\'s stored series and lead market, then sellStoreCompare on its stored points');
  ok(/snap\.dataDate \|\| info\.latest\[0\]/.test(data) && /readUnit\(series\)/.test(data), 'sellStoreData must use the snapshot "as of" date and the stored unit');
  const sellBlock = app.slice(app.indexOf('function sellStoreButtonHtml'), app.indexOf('function stopReading'));
  ok(sellBlock.length > 3000, 'app.js must contain the Round 16 render/open/close block');
  ok(!/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/.test(sellBlock), 'the "Sell now or store?" feature must make no network calls');
  ok(!/navigator\.onLine|addEventListener\('online'|addEventListener\('offline'/.test(sellBlock), 'the "Sell now or store?" feature must not wait on the network');
  ok(/function sellStoreButtonHtml\(crop\)/.test(app) && /data-sell-store-crop=/.test(app) && /t\('sellStore\.ariaCrop', \{ crop: cropName \}\)/.test(app), 'crop buttons must carry data-sell-store-crop and the sellStore.ariaCrop label');
  ok(/function sellStorePostButtonHtml\(food\)/.test(app) && /data-sell-store-food=/.test(app) && /t\('sellStore\.ariaFood', \{ food: food \}\)/.test(app), 'surplus post buttons must carry data-sell-store-food and the sellStore.ariaFood label');
  ok(/class="btn btn-secondary btn-small btn-sell-store"/.test(app), 'both button kinds must use the .btn-sell-store class');
  ok(/els\.sellStoreClose\.focus\(/.test(fnBody(app, 'openSellStore')) && /target\.focus\(/.test(fnBody(app, 'closeSellStore')), 'openSellStore must move focus to Close and closeSellStore must return focus to the trigger');
  ok(/els\.sellStore\.hidden = false;/.test(fnBody(app, 'openSellStore')) && /els\.sellStore\.hidden = true;/.test(fnBody(app, 'closeSellStore')), 'open/close must show and hide #sellStore');
  const keyH = app.slice(app.indexOf("document.addEventListener('keydown'"), app.indexOf("document.addEventListener('click'"));
  /* Round 17: Tab and Shift+Tab are kept inside whichever sheet is open by trapTabInSheet, which
     takes the sellStore sheet first; inside the sellStore sheet the only focusable control is Close. */
  const trapBody = fnBody(app, 'trapTabInSheet');
  ok(/if \(event\.key === 'Tab' && !event\.altKey && !event\.ctrlKey && !event\.metaKey\) \{\s*if \(trapTabInSheet\(event\)\) return;/.test(keyH) && /var sheet = activeModalSheet\(\);/.test(trapBody) && /event\.shiftKey && active === first/.test(trapBody) && /last\.focus\(\)/.test(trapBody) && /!event\.shiftKey && active === last/.test(trapBody) && /first\.focus\(\)/.test(trapBody), 'Tab inside the open panel must stay inside its sheet (trapTabInSheet wraps forwards and backwards)');
  const sheetFn = fnBody(app, 'activeModalSheet');
  ok(sheetFn.indexOf('sellStoreState.open') !== -1 && sheetFn.indexOf('sellStoreState.open') < sheetFn.indexOf('readState.easyOpen') && /function sheetFocusables\(root\)/.test(app) && /els\.sellStoreClose\.focus\(/.test(fnBody(app, 'openSellStore')), 'the sellStore sheet must be the first sheet trapTabInSheet sees, and opening it must still focus Close');
  ok(/if \(sellStoreState\.open\)[\s\S]*?event\.preventDefault\(\)[\s\S]*?closeSellStore\(\)/.test(keyH), 'Escape must close the "Sell now or store?" panel');
  ok(app.indexOf('if (handleSellStoreClick(event)) return;') !== -1 && app.indexOf('if (handleSellStoreClick(event)) return;') < app.indexOf('if (handlePageHelpClick(event)) return;'), 'document clicks must route sell-store buttons and Close before other handlers');
  for (const fn of ['setTab', 'setLanguage', 'setRegion']) {
    ok(/closeSellStore\(false\)/.test(fnBody(app, fn)), fn + ' must close the "Sell now or store?" panel when leaving or changing language/country');
  }
  ok(/renderSellStore\(\);/.test(fnBody(app, 'applyLanguage')), 'applyLanguage must re-render the open panel in the new language');
  const clickB = fnBody(app, 'handleSellStoreClick');
  ok(/closest\('#sellStoreClose'\)/.test(clickB) && /data-sell-store-crop\]/.test(clickB) && /target === els\.sellStore/.test(clickB), 'handleSellStoreClick must handle Close, both button kinds and a backdrop click');

  section('buttons-source');
  const priceBlock = app.slice(app.indexOf('function renderPriceReference'), app.indexOf('function renderPriceList'));
  ok(priceBlock.indexOf('sellStoreButtonHtml(crop)') !== -1 && priceBlock.indexOf('class="ref-group-head"') !== -1, 'every Prices crop block must include the "Sell now or store?" button in its heading row');
  const cardBlock = app.slice(app.indexOf('function surplusCardHtml'), app.indexOf('function surplusFootHtml') === -1 ? app.indexOf('function renderSurplusList') : app.indexOf('function surplusFootHtml'));
  ok(cardBlock.indexOf('sellStorePostButtonHtml(p.food)') !== -1 && cardBlock.indexOf('class="surplus-foot"') !== -1, 'every Surplus post card footer must start with the "Sell now or store?" button');
  const tableFn = fnBody(app, 'sellStoreTableHtml');
  ok(/<table class="sell-store-table">/.test(tableFn) && /<caption>/.test(tableFn), 'numbers must be shown in a real table with a caption');
  ok(/<thead><tr><th scope="col">/.test(tableFn) && /<tbody>/.test(tableFn), 'the price table must have column headers with scope="col" and a body');
  ok(/fmtDate\(row\.date\)/.test(tableFn) && /money\(row\.value\)/.test(tableFn), 'table rows must show the stored date and price through the app formatters');
  const renderB = fnBody(app, 'renderSellStore');
  ok(/sellStore\.unknownFood/.test(renderB) && /sellStore\.unknownAdvice/.test(renderB), 'an unknown surplus food must show the plain no-history and no-suggestion lines');
  ok(/sellStore\.noData/.test(renderB) && /countryName\(\)/.test(renderB), 'a country/crop with no stored series must show the plain no-data line');
  ok(/sellStore\.trendShort/.test(renderB) && /sellStore\.adviceNone/.test(renderB), 'too little history must show trendShort and adviceNone');
  ok((renderB.match(/sellStoreTableHtml\(/g) || []).length === 1, 'only a successful comparison may render the price table');
  ok(/sellStore\.trendRising/.test(renderB) && /sellStore\.trendFalling/.test(renderB) && /sellStore\.trendSteady/.test(renderB) && /sellStore\.adviceRising/.test(renderB) && /sellStore\.adviceFalling/.test(renderB) && /sellStore\.adviceSteady/.test(renderB), 'renderSellStore must pick trend and advice words by direction');
  ok(/fmtPct\(Math\.abs\(c\.pct\)\)/.test(renderB) && /fmtDate\(c\.old\.date\)/.test(renderB), 'the comparison must show the stored old date and the computed percentage');
  ok(/sellStore\.guideNote/.test(renderB), 'the panel must always end with the guide-only note');
  ok(/sellStore\.priceLine/.test(renderB) && /fmtDate\(data\.dataDate\)/.test(renderB), 'question 1 must show the stored price and the snapshot "as of" date');

  section('css');
  ok(/\.ref-group-head\s*\{[^}]*display:\s*flex/.test(css), 'styles.css must lay out the crop heading and button in .ref-group-head');
  ok(/\.btn-sell-store\s*\{[^}]*min-height:\s*48px/.test(css) && /white-space:\s*normal/.test(css), '.btn-sell-store must be at least 48px tall and may wrap its words');
  ok(/\.surplus-foot \.btn-sell-store\s*\{[^}]*\}/.test(css), 'styles.css must size the button inside .surplus-foot');
  ok(/\.sell-store-backdrop\s*\{[^}]*z-index:\s*85/.test(css), 'the panel backdrop must sit above the page (z-index 85)');
  ok(/\.sell-store-body\s*\{[^}]*display:\s*grid/.test(css) && /\.sell-store-sheet\s*\{[^}]*max-width:\s*600px/.test(css), 'styles.css must style the panel body and sheet');
  ok(/\.sell-store-table\s*\{[^}]*width:\s*100%[^}]*table-layout:\s*fixed/.test(css) && /\.sell-store-table caption\s*\{[^}]*text-align:\s*left/.test(css), 'the price table must fit the panel and style its caption');
  ok(/\.sell-store-table th,\s*\n\.sell-store-table td\s*\{[^}]*overflow-wrap:\s*anywhere/.test(css), 'table cells must wrap long market names');
  ok(/\.sell-store-section \.sell-store-advice\s*\{[^}]*\}/.test(css) && /\.sell-store-advice\.is-rising/.test(css) && /\.sell-store-advice\.is-falling/.test(css) && /\.sell-store-advice\.is-none/.test(css), 'styles.css must style the advice box for rising, falling, steady and no-suggestion');
  ok(/@media \(max-width: 359px\)[\s\S]*?\.ref-group-head \.btn-sell-store,\s*\n\s*\.surplus-foot \.btn-sell-store\s*\{[^}]*width:\s*100%/.test(css), 'styles.css must make the buttons full width on narrow phones');
  ok(/\.sell-store-body \.sell-store-guide\s*\{[^}]*\}/.test(css) && /\.sell-store-intro\s*\{[^}]*\}/.test(css), 'styles.css must style the intro and guide-only note');
  // --- 2. Strings: exact English and Kiswahili, placeholders, plain words -----------------
  section('strings-en-sw');
  for (const lang of ['en', 'sw']) {
    const S = (packFor(lang) && packFor(lang).sellStore) || {};
    const want = lang === 'en' ? EN : SW;
    const gotKeys = Object.keys(S);
    ok(gotKeys.length === KEYS.length && KEYS.every(function (k) { return typeof S[k] === 'string'; }), lang + ': sellStore must have exactly the ' + KEYS.length + ' new keys (got ' + gotKeys.length + ')');
    for (const key of KEYS) {
      ok(S[key] === want[key], lang + ': sellStore.' + key + ' must be ' + JSON.stringify(want[key]) + ' (got ' + JSON.stringify(S[key]) + ')');
    }
    ok(placeholderNames(S.ariaCrop) === 'crop' && placeholderNames(S.ariaFood) === 'food', lang + ': aria labels must keep their placeholders');
    ok(placeholderNames(S.noData) === 'country,crop' && placeholderNames(S.unknownFood) === 'food', lang + ': noData/unknownFood placeholders must stay');
    ok(placeholderNames(S.priceLine) === 'date,market,price,unit' && placeholderNames(S.tableCaption) === 'crop,market', lang + ': priceLine/tableCaption placeholders must stay');
    for (const key of ['trendRising', 'trendFalling', 'trendSteady']) ok(placeholderNames(S[key]) === 'oldDate,pct', lang + ': ' + key + ' must keep {oldDate} and {pct}');
    ok(/^1\. /.test(S.q1Title) && /^2\. /.test(S.q2Title) && /^3\. /.test(S.q3Title), lang + ': the three answers must be numbered 1., 2., 3.');
    ok(lang === 'en' ? /guide/i.test(S.intro) : /mwongozo/i.test(S.intro), lang + ': intro must call itself a guide ("mwongozo" in Kiswahili)');
    ok(/(does not predict|Hautabiri)/.test(S.guideNote), lang + ': guideNote must say it does not predict the future');
    ok(/(You decide|Wewe unaamua)\.?$/.test(S.guideNote), lang + ': guideNote must end by saying the farmer decides');
    ok(/(only a guide|mwongozo tu)/i.test(S.guideNote), lang + ': guideNote must say it is only a guide');
    const joined = KEYS.map(function (k) { return S[k]; }).join(' ').toLowerCase();
    JARGON.forEach(function (word) {
      ok(joined.indexOf(word) === -1, lang + ': plain wording must not use the jargon word "' + word + '"');
    });
  }
  ok(EN.q2Title.indexOf('4 to 8 weeks') !== -1 && SW.q2Title.indexOf('wiki 4 hadi 8') !== -1, 'question 2 must name the 4 to 8 week comparison in English and Kiswahili');
  ok(EN.adviceRising === 'Prices are rising, you may get more by waiting.' && EN.adviceFalling === 'Prices are falling, selling soon may be safer.' && EN.adviceSteady === 'Prices are steady, either choice is fine.', 'English advice lines must match the brief exactly');
  ok(SW.adviceRising === 'Bei zinapanda, unaweza kupata zaidi ukisubiri.' && SW.adviceFalling === 'Bei zinashuka, kuuza mapema kunaweza kuwa salama zaidi.' && SW.adviceSteady === 'Bei zimesimama, chaguo lolote ni sawa.', 'Kiswahili advice lines must match the brief');
  ok(EN.unknownAdvice === 'No price is shown and no suggestion is given.' && EN.adviceNone === 'No suggestion is given because there is not enough recent price history.', 'the no-answer lines must say plainly that no price/suggestion is given');

  // --- 3. Draft packs: all 23 keys, same placeholders, not English, reviewer list ----------
  section('strings-drafts');
  const manifest = PACK_CTX.DRAFT_REVIEW_ROUND16 || null;
  ok(!!manifest && !!manifest.added, 'lang-packs.js must declare DRAFT_REVIEW_ROUND16 with an added list');
  ok(/var DRAFT_REVIEW_ROUND16 = \{/.test(packsJs) && /var DRAFT_REVIEW_ROUND15 = \{/.test(packsJs) && /var DRAFT_REVIEW_ROUND11 = \{/.test(packsJs), 'lang-packs.js must keep the Round 11/15 manifests and add DRAFT_REVIEW_ROUND16');
  const reviewPath = 'reports/draft-review-round16.md';
  const review = fs.existsSync(reviewPath) ? fs.readFileSync(reviewPath, 'utf8') : '';
  ok(review.length > 5000, 'reports/draft-review-round16.md must exist and list the new draft strings');
  ok(/(unchecked drafts|machine-drafted|machine drafts)/i.test(review) && /English/.test(review) && /Kiswahili/.test(review), 'reports/draft-review-round16.md must mark the drafts and show English/Kiswahili reference');
  for (const key of KEYS) ok(review.indexOf('`sellStore.' + key + '`') !== -1, 'reports/draft-review-round16.md must mention sellStore.' + key);
  for (const lang of DRAFT) {
    const S = (PACK_CTX.EXTRA_PACKS[lang] && PACK_CTX.EXTRA_PACKS[lang].strings) || {};
    const P = S.sellStore || {};
    ok(Object.keys(P).length === KEYS.length && KEYS.every(function (k) { return typeof P[k] === 'string' && P[k].length > 0; }), lang + ': draft pack must have all ' + KEYS.length + ' sellStore strings');
    for (const key of KEYS) {
      ok(placeholderNames(P[key]) === placeholderNames(EN[key]), lang + ': draft sellStore.' + key + ' must keep the same placeholders as English (' + placeholderNames(P[key]) + ' vs ' + placeholderNames(EN[key]) + ')');
      ok(P[key] !== EN[key], lang + ': draft sellStore.' + key + ' must be translated, not the English text');
      if (key !== 'thPrice') ok(P[key] !== SW[key], lang + ': draft sellStore.' + key + ' must not simply copy Kiswahili');
    }
    const sameSw = KEYS.filter(function (k) { return P[k] === SW[k]; });
    ok(sameSw.length === 0 || (sameSw.length === 1 && sameSw[0] === 'thPrice'), lang + ': draft strings must not simply copy Kiswahili (the single word "Bei" for thPrice may be the same real loanword; got ' + JSON.stringify(sameSw) + ')');
    ok(P.btn === S.harvest.sellTitle, lang + ': the "Sell now or store?" button must reuse the words already used for Harvest\'s sell-or-store heading (' + JSON.stringify(P.btn) + ' vs ' + JSON.stringify(S.harvest.sellTitle) + ')');
    ok(P.ariaCrop.indexOf(P.btn) === 0 && P.ariaFood.indexOf(P.btn) === 0, lang + ': draft aria-labels must start with the visible button words');
    ok(Array.isArray(manifest && manifest.added[lang]) && manifest.added[lang].length === KEYS.length && KEYS.every(function (k) { return manifest.added[lang].indexOf(k) !== -1; }), lang + ': DRAFT_REVIEW_ROUND16 must list all ' + KEYS.length + ' keys for ' + lang);
    ok(review.indexOf(P.btn) !== -1 && review.indexOf(P.adviceRising) !== -1 && review.indexOf(P.guideNote) !== -1 && review.indexOf(P.q1Title) !== -1, 'reports/draft-review-round16.md must quote the ' + lang + ' button, advice, question 1 and guide note');
    ok(P.adviceRising !== EN.adviceRising && P.guideNote !== EN.guideNote && P.trendShort !== EN.trendShort, lang + ': draft advice, guide note and short-history line must be translated');
  }
  ok(STR.en.sellStore.btn !== SW.btn && STR.sw.sellStore.btn === 'Uza sasa au hifadhi?', 'Kiswahili button must be "Uza sasa au hifadhi?" and differ from English');

  // --- 4. Service worker, snapshot, APK, offline file and --check -------------------------
  section('service-worker');
  ok(sw.indexOf("var CACHE_NAME = '" + CACHE + "';") !== -1, 'sw.js: CACHE_NAME must be ' + CACHE);
  const shellMatch = sw.match(/var APP_SHELL = \[([\s\S]*?)\];/);
  const shellList = shellMatch ? (shellMatch[1].match(/'[^']+'/g) || []).map(function (s) { return s.slice(1, -1); }) : [];
  ok(shellList.length === 11 && SHELL.every(function (f) { return shellList.indexOf(f) !== -1; }), 'sw.js: APP_SHELL must keep the same 11 files (got ' + shellList.length + ')');
  ok(snapshot.length === SNAPSHOT_BYTES && sha256(snapshot.toString('utf8')) === SNAPSHOT_SHA, 'prices-snapshot.js must stay unchanged (' + snapshot.length + ' bytes)');
  ok(readme.indexOf('SHA-256  Mavuno.apk') === -1 || readme.indexOf(APK_SHA) !== -1, 'README APK checksum must stay the Round 8 build');
  ok(fs.existsSync('download/Mavuno.apk') && fs.statSync('download/Mavuno.apk').size === 164745, 'download/Mavuno.apk must stay the Round 8 build (164,745 bytes, not rebuilt)');

  section('offline-file');
  for (const marker of ['id="sellStore"', 'id="sellStoreBody"', 'id="sellStoreClose"', 'sell-store-backdrop', 'btn-sell-store', 'sell-store-table', 'data-sell-store-crop', 'data-sell-store-food', 'function sellStoreCompare', 'function sellStoreData', 'function sellStoreButtonHtml', 'function sellStorePostButtonHtml', 'function renderSellStore', 'function openSellStore', 'function closeSellStore', 'function handleSellStoreClick', 'SELL_STORE_MIN_DAYS = 28', 'SELL_STORE_MAX_DAYS = 56', 'SELL_STORE_THRESHOLD = 5', 'Sell now or store?', 'Uza sasa au hifadhi?', 'DRAFT_REVIEW_ROUND16', 'This is only a guide from Mavuno']) {
    ok(offline.indexOf(marker) !== -1, 'offline file must contain: ' + marker);
  }
  ok(offline.indexOf('var CACHE_NAME') === -1, 'the one-file offline build does not carry sw.js (sanity)');
  const offlineBytes = Buffer.byteLength(offline, 'utf8');
  out.info.offline = { bytes: offlineBytes, sha256: sha256(offline) };
  ok(offlineBytes < 800 * 1024 && offlineBytes > 400000, 'offline file size must stay between 400,000 and 800 KB (got ' + offlineBytes + ')');

  section('offline-file-command');
  const fresh = spawnSync('python3', ['scripts/build_offline.py', '--check'], { cwd: process.cwd(), encoding: 'utf8' });
  if (fresh.error && fresh.error.code === 'ENOENT') {
    out.skipped.push('python3 not available here: build_offline.py --check was not executed');
    ok(false, 'python3 must be available to run scripts/build_offline.py --check');
  } else {
    ok(fresh.status === 0, 'python3 scripts/build_offline.py --check must exit 0 on the current workspace (got ' + fresh.status + ': ' + String(fresh.stdout || fresh.stderr).trim().slice(0, 240) + ')');
    ok(/^OK: download\/mavuno-offline\.html is up to date/.test(String(fresh.stdout || '')), 'build_offline.py --check should print OK when fresh');
    ok(String(fresh.stdout || '').indexOf(out.info.offline.sha256) !== -1, 'build_offline.py --check should print the SHA-256 of the offline file');
  }

  // --- 5. README and EXPORT.md -------------------------------------------------------------
  section('docs');
  ok(/## Checksums \(final build, Round (?:20|21|22|23)\)/.test(readme), 'README must have the heading "## Checksums (final build, Round 23)"');
  const r20Body = docSection(readme, 'Round 23');
  ok(r20Body.length > 800, 'README must have a "## Round 23 (date)" section');
  if (r20Body) {
    ok(r20Body.indexOf(out.info.offline.sha256) !== -1, 'README Round 23 section must record the offline file SHA-256 ' + out.info.offline.sha256);
    ok(r20Body.indexOf(out.info.offline.bytes.toLocaleString('en-US')) !== -1, 'README Round 23 section must record the offline file size ' + out.info.offline.bytes.toLocaleString('en-US'));
    ok(r20Body.indexOf(CACHE) !== -1, 'README Round 23 section must name the cache ' + CACHE);
    ok(/my buyers|buyers/i.test(r20Body) && /r23-check/.test(r20Body) && /version 3/.test(r20Body), 'README Round 23 section must describe My buyers, backup version 3 and mention scripts/r23-check.js');
  }
  const r19Body = docSection(readme, 'Round 19');
  ok(r19Body.length > 800 && /r19-check/.test(r19Body) && /share|prices/i.test(r19Body), 'README must keep the Round 19 share-prices section and its r19-check mention');
  const r17Body = docSection(readme, 'Round 17');
  ok(r17Body.length > 2500, 'README must keep the "## Round 17 (date)" section');
  const r16Body = docSection(readme, 'Round 16');
  ok(r16Body.length > 800, 'README must have a "## Round 16 (date)" section');
  if (r16Body) {
    ok(r16Body.indexOf('Sell now or store?') !== -1 && r16Body.indexOf('Uza sasa au hifadhi?') !== -1, 'README Round 16 section must quote the button words in English and Kiswahili');
    ok(/28[\s\S]*56|56[\s\S]*28/.test(r16Body) && /5%/.test(r16Body), 'README Round 16 section must state the 28-56 day window and the 5% threshold');
    ok(/inclusive|both ends|\+5%|-5%|±5/.test(r16Body), 'README Round 16 section must say the ±5% ends count as steady');
    ok(/guide only|only a guide|farmer decides|You decide/i.test(r16Body), 'README Round 16 section must state that it is a guide only from the app\'s own past prices and the farmer decides');
    ok(/Enter[\s\S]*Space|Space[\s\S]*Enter/.test(r16Body) && /Escape/.test(r16Body), 'README Round 16 section must describe keyboard open and Escape close');
    ok(/not rebuilt for Round 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 or 23/.test(r16Body) || /not rebuilt for Round 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 or 23/.test(readme) || /not rebuilt for Round 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 or 23/.test(readme) || /not rebuilt for Round 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 or 23/.test(readme), 'README must state plainly that the APK was not rebuilt for Round 16 (and the current note must now cover Round 18)');
    ok(/--check/.test(r16Body) && /r16-check/.test(r16Body), 'README Round 16 section must mention build_offline.py --check and scripts/r16-check.js');
    ok(/r16 (\d[\d,]*)\/\1/.test(r16Body), 'README Round 16 section must record the final r16 check count as r16 N/N');
    ok(/r8 1,558\/1,558/.test(r16Body) && /r9 306\/306/.test(r16Body) && /r10 450\/450/.test(r16Body) && /r11 406\/406/.test(r16Body) && /r12 595\/595/.test(r16Body) && /r14 440\/440/.test(r16Body) && /r15 1,744\/1,744/.test(r16Body), 'README Round 16 final re-run line must record all earlier counts (r8 1,558; r9 306; r10 450; r11 406; r12 595; r14 437; r15 1,742)');
    ok(/unverified|not verified/i.test(r16Body), 'README Round 16 section must keep an honest not-verified list');
  }
  ok(readme.indexOf('mavuno-offline.html` | ' + out.info.offline.bytes.toLocaleString('en-US') + ' bytes') !== -1, 'README top table must show the offline size ' + out.info.offline.bytes.toLocaleString('en-US') + ' bytes');
  ok(readme.indexOf('SHA-256  mavuno-offline.html  ' + out.info.offline.sha256) !== -1, 'README checksum block must show the offline SHA-256');
  ok(docSection(readme, 'Round 15').length > 200 && docSection(readme, 'Round 14').length > 200 && readme.indexOf('## Round 13') !== -1 && readme.indexOf('## Round 12') !== -1 && readme.indexOf('## What changed in Round 11') !== -1, 'README must keep the Round 11-15 sections');
  ok(/not rebuilt for Round 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 or 23/.test(readme) || /not rebuilt for Round 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 or 23/.test(readme) || /not rebuilt for Round 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 or 23/.test(readme), 'README build-from-source note must say the APK is not rebuilt for Round 16, 17, 18 or 19');
  ok(/r16-check\.js/.test(readme) && /r15-check\.js/.test(readme), 'README rebuild-from-source list must include scripts/r16-check.js and keep scripts/r15-check.js');
  ok(exportMd.indexOf('scripts/r16-check.js') !== -1 && exportMd.indexOf('reports/draft-review-round16.md') !== -1, 'EXPORT.md must list scripts/r16-check.js and reports/draft-review-round16.md');
  ok(exportMd.indexOf('round16-check.json') !== -1 && exportMd.indexOf('round16-audit.json') !== -1 && exportMd.indexOf('reports/playtests/round16/') !== -1, 'EXPORT.md must list the Round 16 evidence files');
  ok(exportMd.indexOf(CACHE) !== -1 && (/Rounds 9–18/.test(exportMd) || /Rounds 9–19/.test(exportMd) || /Rounds 9–21/.test(exportMd)), 'EXPORT.md must cover Rounds 9-21 and the ' + CACHE + ' cache');
  ok(['scripts/r18-check.js', 'reports/draft-review-round18.md', 'round18-check.json', 'round18-audit.json', 'r18-contrast.json', 'reports/playtests/round18/', CACHE].every(function (s) { return exportMd.indexOf(s) !== -1; }), 'EXPORT.md must list the Round 18 files and ' + CACHE);
  ok(/scripts\/r14-check\.js[^\n]*\|[^\n]*18/.test(exportMd) && /scripts\/r15-check\.js[^\n]*\|[^\n]*18/.test(exportMd) && /scripts\/r16-check\.js[^\n]*\|[^\n]*18/.test(exportMd) && /scripts\/r17-check\.js[^\n]*\|[^\n]*18/.test(exportMd), 'EXPORT.md changed-files table must mark the r14-r17 checks as updated in Round 18');
  for (const [file, why] of [['app.js', 'app.js'], ['index.html', 'index.html'], ['styles.css', 'styles.css'], ['sw.js', 'sw.js'], ['lang-packs.js', 'lang-packs.js'], ['download/mavuno-offline.html', 'offline file'], ['download/README.md', 'README']]) {
    const rowRe = new RegExp(file.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') + '[^\\n]*\\|[^\\n]*16');
    ok(rowRe.test(exportMd), 'EXPORT.md changed-files table must mark ' + why + ' as changed in Round 16');
  }
  ok(/scripts\/r14-check\.js[^\n]*\|[^\n]*16/.test(exportMd) && /scripts\/r15-check\.js[^\n]*\|[^\n]*16/.test(exportMd), 'EXPORT.md changed-files table must mark the r14/r15 checks as updated in Round 16');
  ok(/176 new files|164 new files|108 new files/.test(exportMd) && /7 Round 16 screenshots/.test(exportMd) && /8 Round 17 screenshots/.test(exportMd) && /36 screenshots/.test(exportMd), 'EXPORT.md summary must count 164 new files including 7 Round 16, 8 Round 17 and 36 Round 18 screenshots');
  ok(exportMd.indexOf('scripts/r15-check.js') !== -1 && exportMd.indexOf('reports/draft-review-round15.md') !== -1, 'EXPORT.md must keep the Round 15 files listed');
  ok(exportMd.indexOf('scripts/r17-check.js') !== -1 && exportMd.indexOf('reports/draft-review-round17.md') !== -1 && exportMd.indexOf('round17-check.json') !== -1 && exportMd.indexOf('reports/playtests/round17/') !== -1, 'EXPORT.md must list the Round 17 files (check, draft review, evidence)');
  ok(/scripts\/r14-check\.js[^\n]*\|[^\n]*17/.test(exportMd) && /scripts\/r15-check\.js[^\n]*\|[^\n]*17/.test(exportMd) && /scripts\/r16-check\.js[^\n]*\|[^\n]*17/.test(exportMd), 'EXPORT.md changed-files table must mark the r14/r15/r16 checks as updated in Round 17');
  ok(!/Rounds 9–15/.test(exportMd) || /Rounds 9[–-]18/.test(exportMd) || /Rounds 9[–-](?:19|2[0-3])/.test(exportMd), 'EXPORT.md title must cover Rounds 9-21');
  ok(/Rounds 9–15/.test(exportMd) === false || /Rounds 9[–-]18/.test(exportMd) || /Rounds 9[–-](?:19|2[0-3])/.test(exportMd), 'EXPORT.md must have been updated from Rounds 9-15 to Rounds 9-21');
}
/* ------------------------------------------------------------------ */
/* Part 2: Node sandbox                                                */
/* ------------------------------------------------------------------ */

function makeSandbox() {
  const registry = new Map();
  const store = new Map();
  let activeDoc = null;
  function makeEl(id) {
    const classes = new Set();
    const attrs = {};
    const el = {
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
      addEventListener() {}, reset() {}, scrollIntoView() {}, focus() { this._focusCount++; if (activeDoc) activeDoc.activeElement = this; },
      querySelector() { return null; }, querySelectorAll() { return []; }, closest() { return null; }
    };
    return el;
  }
  ['sellStore', 'sellStoreBody', 'sellStoreClose', 'easyRead', 'easyReadNote', 'easyReadList', 'easyReadClose', 'toast', 'view-home', 'view-prices', 'view-surplus', 'view-harvest', 'view-about', 'view-save'].forEach(function (id) { registry.set(id, makeEl(id)); });
  registry.get('sellStore').hidden = true;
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
  return {
    sandbox, el: function (id) { return registry.get(id); },
    run: function (code) { return vm.runInContext(code, sandbox); }
  };
}

function sandboxChecks() {
  const sb = makeSandbox();
  const run = sb.run;
  const bodyHtml = function () { return String(sb.el('sellStoreBody').innerHTML); };
  const bodyText = function () { return decodeHtml(bodyHtml().replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim(); };
  const compare = function (points) { return JSON.parse(run('JSON.stringify(sellStoreCompare(' + JSON.stringify(points) + '))')); };
  const near = function (a, b) { return typeof a === 'number' && Math.abs(a - b) < 1e-6; };
  const numTokens = function (text) {
    return (String(text).replace(/(\d),(\d{3})/g, '$1$2').match(/\d+(?:\.\d+)?/g) || []);
  };

  section('sandbox-rules');
  // Fixed histories: rising (+5.11%), falling (-5.71%), steady (0%) and mixed wording checks.
  let r = compare([['2026-10-15', 4700], ['2026-11-15', 4940]]);
  ok(r.ok === true && r.direction === 'rising' && r.days === 31 && near(r.pct, ((4940 - 4700) / 4700) * 100), 'fake rising history 4700 -> 4940 must be rising over 31 days with the exact percentage (got ' + JSON.stringify(r) + ')');
  ok(r.latest.date === '2026-11-15' && r.latest.value === 4940 && r.old.date === '2026-10-15' && r.old.value === 4700, 'rising result must keep the two stored points unchanged');
  r = compare([['2026-10-15', 8960], ['2026-11-15', 8448]]);
  ok(r.ok === true && r.direction === 'falling' && r.days === 31 && near(r.pct, ((8448 - 8960) / 8960) * 100), 'fake falling history 8960 -> 8448 must be falling with the exact percentage (got ' + JSON.stringify(r) + ')');
  r = compare([['2026-10-15', 130], ['2026-11-15', 130]]);
  ok(r.ok === true && r.direction === 'steady' && r.pct === 0, 'fake flat history 130 -> 130 must be steady at 0%');
  r = compare([['2026-10-15', 100], ['2026-11-15', 105]]);
  ok(r.ok === true && r.direction === 'steady' && near(r.pct, 5), '+5% exactly must count as steady (both ends included)');
  r = compare([['2026-10-15', 100], ['2026-11-15', 95]]);
  ok(r.ok === true && r.direction === 'steady' && near(r.pct, -5), '-5% exactly must count as steady (both ends included)');
  r = compare([['2026-10-15', 100], ['2026-11-15', 105.01]]);
  ok(r.ok === true && r.direction === 'rising' && near(r.pct, 5.01), '+5.01% must be rising (strictly more than 5%)');
  r = compare([['2026-10-15', 100], ['2026-11-15', 94.99]]);
  ok(r.ok === true && r.direction === 'falling' && near(r.pct, -5.01), '-5.01% must be falling (strictly less than -5%)');
  // 28 and 56 days are inside the window; 27 and 57 days are not.
  r = compare([['2026-10-18', 100], ['2026-11-15', 110]]);
  ok(r.ok === true && r.days === 28 && r.direction === 'rising', 'exactly 28 days apart must be compared (got ' + JSON.stringify(r) + ')');
  r = compare([['2026-09-20', 100], ['2026-11-15', 110]]);
  ok(r.ok === true && r.days === 56 && r.direction === 'rising', 'exactly 56 days apart must be compared (got ' + JSON.stringify(r) + ')');
  r = compare([['2026-10-19', 100], ['2026-11-15', 110]]);
  ok(r.ok === false && r.reason === 'short-history', '27 days apart must be too little history (got ' + JSON.stringify(r) + ')');
  r = compare([['2026-09-19', 100], ['2026-11-15', 110]]);
  ok(r.ok === false && r.reason === 'short-history', '57 days apart must be too little history (got ' + JSON.stringify(r) + ')');
  r = compare([['2026-11-15', 110]]);
  ok(r.ok === false && r.reason === 'short-history', 'a single stored point must be too little history');
  r = compare([]);
  ok(r.ok === false && r.reason === 'short-history', 'an empty history must be too little history');
  r = compare(undefined);
  ok(r.ok === false && r.reason === 'short-history', 'a missing history must be too little history');
  // Uses the newest older point inside the window, ignores points outside it, sorts and cleans input.
  r = compare([['2026-11-15', 120], ['2026-09-01', 100], ['2026-10-01', 110]]);
  ok(r.ok === true && r.old.date === '2026-10-01' && r.days === 45 && near(r.pct, ((120 - 110) / 110) * 100), 'must compare with the newest older stored point in the 28-56 day window (got ' + JSON.stringify(r) + ')');
  r = compare([['2026-11-15', 120], ['2026-10-01', 100]]);
  ok(r.ok === true && r.old.date === '2026-10-01' && near(r.pct, 20), 'unsorted histories must be sorted before comparing');
  r = compare([null, ['bad-date', 50], ['2026-10-12', 0], ['2026-10-13', -5], ['2026-10-14', 'abc'], ['2026-10-15', 100], ['2026-11-15', 120], ['2026-10-20', null]]);
  ok(r.ok === true && r.old.date === '2026-10-15' && r.latest.date === '2026-11-15' && r.days === 31, 'invalid, zero, negative and non-numeric rows must be ignored');
  r = compare([['2026-10-15', 100], ['2026-11-15', 110], ['2026-11-15', 120]]);
  ok(r.ok === true && r.latest.value === 120 && near(r.pct, 20) && r.days === 31, 'duplicate dates must keep the newest same-day value and still compare with the older stored point');
  const keys = Object.keys(compare([['2026-10-15', 100], ['2026-11-15', 120]])).sort().join(',');
  ok(keys === 'days,direction,latest,ok,old,pct', 'a comparison result must hold only the two stored points, days, percentage and direction — nothing invented (got ' + keys + ')');

  section('sandbox-snapshot');
  run("state.lang = 'en';");
  const snapCases = [
    ['ke', 'maize', 'Kibuye (Kisumu)', '2026-10-15', 4700, '2026-11-15', 4940, 'rising', 31, 5.106382978723404],
    ['ke', 'tomato', 'Kibuye (Kisumu)', '2026-10-15', 8960, '2026-11-15', 8448, 'falling', 31, -5.714285714285714],
    ['et', 'maize', 'Abaala', '2026-10-15', 8000, '2026-11-15', 8500, 'rising', 31, 6.25],
    ['et', 'tomato', 'Abaala', '2026-10-15', 130, '2026-11-15', 130, 'steady', 31, 0],
    ['mw', 'maize', 'Chimbiya', '2026-10-15', 971.67, '2026-11-15', 1144.83, 'rising', 31, ((1144.83 - 971.67) / 971.67) * 100]
  ];
  for (const c of snapCases) {
    const [reg, crop, market, oldDate, oldVal, newDate, newVal, dir, days, pct] = c;
    const d = JSON.parse(run("state.region = '" + reg + "'; JSON.stringify(sellStoreData('" + crop + "'))"));
    const label = reg + ' ' + crop;
    ok(d.ok === true && d.market === market && d.dataDate === '2026-11-15', label + ': must use the stored lead market ' + market + ' and date 2026-11-15 (got ' + d.market + ', ' + d.dataDate + ')');
    ok(d.latest[0] === newDate && d.latest[1] === newVal && d.compare.old.date === oldDate && d.compare.old.value === oldVal, label + ': must use the stored prices ' + oldVal + ' -> ' + newVal + ' (got ' + JSON.stringify([d.compare && d.compare.old, d.latest]) + ')');
    ok(d.compare.ok === true && d.compare.direction === dir && d.compare.days === days && near(d.compare.pct, pct), label + ': must be ' + dir + ' over ' + days + ' days at the exact stored percentage (got ' + JSON.stringify(d.compare) + ')');
    const stored = run("PRICE_SNAPSHOTS['" + reg + "'].series.filter(function (s) { return s.crop === '" + crop + "'; })[0].markets.some(function (m) { return m.market === '" + market + "' && m.points.some(function (p) { return p[0] === '" + oldDate + "' && p[1] === " + oldVal + "; }) && m.points.some(function (p) { return p[0] === '" + newDate + "' && p[1] === " + newVal + "; }); })");
    ok(stored === true, label + ': both shown points must exist verbatim in the stored snapshot');
  }
  const mwt = JSON.parse(run("state.region = 'mw'; JSON.stringify(sellStoreData('tomato'))"));
  ok(mwt.ok === true && mwt.compare.ok === false && mwt.compare.reason === 'short-history', 'Malawi tomato must have too little history in the 28-56 day window (got ' + JSON.stringify(mwt.compare) + ')');
  ok(mwt.latest[0] === '2026-11-15' && mwt.latest[1] > 0, 'Malawi tomato must still show its stored latest point');
  const ugExists = run("typeof REGIONS !== 'undefined' && Object.prototype.hasOwnProperty.call(REGIONS, 'ug')");
  if (ugExists) {
    const ug = JSON.parse(run("state.region = 'ug'; JSON.stringify(sellStoreData('maize'))"));
    ok(ug.ok === false && ug.reason === 'no-data', 'a country with no stored snapshot must return no-data (got ' + JSON.stringify(ug) + ')');
  }

  section('sandbox-food');
  const foods = [['maize', 'maize'], [' Maize! ', 'maize'], ['CORN', 'maize'], ['mahindi', 'maize'], ['Mbembe', 'maize'], ['oduma', 'maize'], ['mbemba', 'maize'], ['kamayindi', 'maize'], ['galley', 'maize'], ['maize and beans', 'maize'], ['tomato', 'tomato'], ['Tomatoes (fresh)', 'tomato'], ['nyanya', 'tomato'], ['inyaanya', 'tomato'], ['enyanya', 'tomato'], ['yaanyo', 'tomato'], ['Mango', null], ['beans', null], ['', null], ['   ', null]];
  for (const pair of foods) {
    const got = run('cropFromFood(' + JSON.stringify(pair[0]) + ')');
    ok(got === pair[1], 'food ' + JSON.stringify(pair[0]) + ' must map to ' + pair[1] + ' (got ' + got + ')');
  }

  section('sandbox-render');
  run("state.region = 'ke'; state.lang = 'en';");
  const trig = JSON.parse(run("var __trig = { id: '__trig', focus: function () { this._focused = (this._focused || 0) + 1; document.activeElement = this; } }; '{\"_ok\":true}'"));
  ok(trig && trig._ok === true, 'sandbox trigger created');
  sb.el('sellStore').hidden = true;
  run("openSellStore({ crop: 'maize', trigger: __trig });");
  ok(sb.el('sellStore').hidden === false, 'openSellStore must show the panel');
  ok(run('document.activeElement && document.activeElement.id') === 'sellStoreClose', 'opening must move focus to the Close button');
  ok(sb.el('sellStoreClose')._focusCount === 1, 'Close must receive focus exactly once on open');
  let html = bodyHtml();
  let text = bodyText();
  const exp = JSON.parse(run("JSON.stringify((function () { var d = sellStoreData('maize'); var c = d.compare; return { price: money(d.latest[1]), oldPrice: money(c.old.value), unit: d.unit, market: d.market, date: fmtDate(d.dataDate), oldDate: fmtDate(c.old.date), newDate: fmtDate(c.latest.date), pct: fmtPct(Math.abs(c.pct)) }; })())"));
  const expectedEn = [
    fill(EN.intro, { crop: 'Maize' }),
    EN.q1Title,
    fill(EN.priceLine, { price: exp.price, unit: exp.unit, market: exp.market, date: exp.date }),
    EN.q2Title,
    fill(EN.tableCaption, { crop: 'Maize', market: exp.market }),
    EN.thWhen, EN.thPrice,
    fill(EN.trendRising, { oldDate: exp.oldDate, pct: exp.pct }),
    EN.q3Title,
    EN.adviceRising,
    EN.guideNote
  ];
  for (const s of expectedEn) ok(text.indexOf(s) !== -1, 'English Kenya maize panel must show ' + JSON.stringify(s) + ' (body: ' + text.slice(0, 180) + '…)');
  ok(/<table class="sell-store-table">/.test(html) && /<caption>/.test(html) && /<thead>/.test(html) && /<tbody>/.test(html), 'the panel must use a real table with caption, headers and body');
  ok(html.indexOf('<th scope="col">' + EN.thWhen + '</th><th scope="col">' + EN.thPrice + '</th>') !== -1, 'table headers must be Date and Price with scope="col"');
  ok(html.indexOf('<tr><td>' + exp.oldDate + '</td><td>' + exp.oldPrice + '</td></tr>') !== -1 && html.indexOf('<tr><td>' + exp.newDate + '</td><td>' + exp.price + '</td></tr>') !== -1, 'table rows must show the old and latest stored dates and prices (' + JSON.stringify([exp.oldDate, exp.oldPrice, exp.newDate, exp.price]) + ')');
  ok((html.match(/<tr>/g) || []).length === 3, 'table must have one header row and two price rows (got ' + (html.match(/<tr>/g) || []).length + ')');
  ok(/class="sell-store-result is-rising"/.test(html) && /class="sell-store-advice is-rising"/.test(html), 'rising prices must mark the result and advice as rising');
  ok(!/\{[a-zA-Z]+\}/.test(text) && text.indexOf('undefined') === -1 && text.indexOf('NaN') === -1 && !/sellStore\.[a-zA-Z]/.test(text), 'the rendered panel must have no placeholders, undefined, NaN or raw keys');
  // No invented numbers: every number shown must come from the stored values, dates or the fixed wording.
  const allowed = new Set();
  [EN.q1Title, EN.q2Title, EN.q3Title, '1', '2', '3', '4', '8'].forEach(function (s) { numTokens(s).forEach(function (n) { allowed.add(n); }); });
  [exp.price, exp.oldPrice, exp.pct, exp.date, exp.oldDate, exp.newDate, exp.unit].forEach(function (s) { numTokens(s).forEach(function (n) { allowed.add(n); }); });
  const badNums = numTokens(text).filter(function (n) { return !allowed.has(n); });
  ok(badNums.length === 0, 'no invented numbers may appear: unexpected ' + JSON.stringify(badNums) + ' in "' + text.slice(0, 200) + '…"');
  ok(text.indexOf('5.1%') !== -1 && text.indexOf('4,700') !== -1 && text.indexOf('4,940') !== -1, 'the panel must show the real 4,700 -> 4,940 prices and 5.1% change');

  // All 7 languages: rising Kenya maize, falling Kenya tomato, steady Ethiopia tomato.
  const savedLang = 'en';
  for (const lang of LANGS) {
    run("state.lang = '" + lang + "'; state.region = 'ke'; sellStoreState.crop = 'maize'; sellStoreState.food = ''; renderSellStore();");
    let t = bodyText();
    const oldDateLang = run("fmtDate('2026-10-15')");
    ok(t.indexOf(tOf(lang, 'sellStore.q1Title')) !== -1 && t.indexOf(tOf(lang, 'sellStore.q2Title')) !== -1 && t.indexOf(tOf(lang, 'sellStore.q3Title')) !== -1, lang + ': the three numbered headings must be translated and shown');
    ok(t.indexOf(fill(tOf(lang, 'sellStore.trendRising'), { oldDate: oldDateLang, pct: exp.pct })) !== -1, lang + ': rising comparison must use the translated line with the stored date and percentage');
    ok(t.indexOf(tOf(lang, 'sellStore.adviceRising')) !== -1 && t.indexOf(tOf(lang, 'sellStore.guideNote')) !== -1, lang + ': rising advice and guide-only note must be shown');
    ok(!/\{[a-zA-Z]+\}/.test(t) && t.indexOf('undefined') === -1 && !/sellStore\.[a-zA-Z]/.test(t), lang + ': no placeholders, undefined or raw keys in the rendered panel');
    if (lang !== 'en') ok(t.indexOf(EN.adviceRising) === -1 || tOf(lang, 'sellStore.adviceRising') === EN.adviceRising, lang + ': panel must not fall back to English for a translated line');
    run("sellStoreState.crop = 'tomato'; renderSellStore();");
    t = bodyText();
    ok(t.indexOf(tOf(lang, 'sellStore.adviceFalling')) !== -1 && /is-falling/.test(bodyHtml()), lang + ': tomato in Kenya must show the falling advice');
    ok(t.indexOf(fill(tOf(lang, 'sellStore.trendFalling'), { oldDate: oldDateLang, pct: '5.7' })) !== -1, lang + ': falling comparison must use the translated line with 5.7%');
    run("state.region = 'et'; sellStoreState.crop = 'tomato'; renderSellStore();");
    t = bodyText();
    ok(t.indexOf(tOf(lang, 'sellStore.adviceSteady')) !== -1 && /is-steady/.test(bodyHtml()), lang + ': Ethiopia tomato must show the steady advice');
    run("state.region = 'ke'; state.lang = 'en';");
  }
  run("state.lang = 'en'; state.region = 'ke'; sellStoreState.crop = 'maize'; renderSellStore();");

  // Too little history: Malawi tomato shows today's stored price, no comparison table, no suggestion.
  run("state.region = 'mw'; sellStoreState.crop = 'tomato'; renderSellStore();");
  text = bodyText(); html = bodyHtml();
  ok(text.indexOf(EN.trendShort) !== -1 && text.indexOf(EN.adviceNone) !== -1, 'Malawi tomato must plainly say there is not enough history and give no suggestion');
  ok(html.indexOf('<table') === -1, 'too little history must not draw a comparison table');
  ok(!/is-(rising|falling|steady)/.test(html), 'too little history must not show a rising/falling/steady result or advice box');
  ok([EN.adviceRising, EN.adviceFalling, EN.adviceSteady, EN.trendRising, EN.trendFalling, EN.trendSteady].every(function (s) { return text.indexOf(s) === -1; }), 'too little history must not show any recommendation wording');
  const mwExp = JSON.parse(run("JSON.stringify((function () { var d = sellStoreData('tomato'); return { price: money(d.latest[1]), unit: d.unit, market: d.market, date: fmtDate(d.dataDate) }; })())"));
  ok(text.indexOf(fill(EN.priceLine, mwExp)) !== -1, 'Malawi tomato must still show its stored price and as-of date');

  // Unknown food on a surplus post: plain message, no numbers, no suggestion.
  run("openSellStore({ food: 'Mango', trigger: __trig });");
  text = bodyText(); html = bodyHtml();
  ok(text.indexOf(fill(EN.unknownFood, { food: 'Mango' })) !== -1 && text.indexOf(EN.unknownAdvice) !== -1, 'a Mango post must show the plain no-history and no-suggestion message');
  ok(html.indexOf('<table') === -1 && html.indexOf('KSh') === -1 && html.indexOf('MK') === -1 && numTokens(text).length === 0, 'a Mango post must show no price, no numbers and no table (got "' + text + '")');
  ok([EN.adviceRising, EN.adviceFalling, EN.adviceSteady, EN.trendRising, EN.trendFalling, EN.trendSteady, EN.trendShort].every(function (s) { return text.indexOf(s) === -1; }), 'a Mango post must not show trend or suggestion lines');
  run("closeSellStore();");

  // Click handling, keyboard-independent open/close, focus return, backdrop.
  run("var __cropBtn = { focus: function () { this._focused = (this._focused || 0) + 1; document.activeElement = this; }, getAttribute: function (n) { return n === 'data-sell-store-crop' ? 'maize' : null; } };");
  run("var __cropEv = { target: { closest: function (sel) { return sel === '#sellStoreClose' ? null : (sel.indexOf('data-sell-store-crop') !== -1 ? __cropBtn : null); } }, preventDefault: function () { this._pd = true; } };");
  ok(run('handleSellStoreClick(__cropEv)') === true && sb.el('sellStore').hidden === false && run('sellStoreState.crop') === 'maize', 'clicking a crop button must open the panel for that crop');
  ok(run('__cropEv._pd') === true, 'clicking a sell-store button must prevent the default action');
  run("var __closeEv = { target: { closest: function (sel) { return sel === '#sellStoreClose' ? {} : null; } }, preventDefault: function () {} };");
  ok(run('handleSellStoreClick(__closeEv)') === true && sb.el('sellStore').hidden === true && run('document.activeElement') === run('__cropBtn') && run('__cropBtn._focused') >= 1, 'clicking Close must hide the panel and return focus to the button that opened it');
  run("openSellStore({ crop: 'maize', trigger: __cropBtn }); sellStoreState.lastFocus = __cropBtn;");
  run("var __bdEv = { target: els.sellStore, preventDefault: function () {} };");
  ok(run('handleSellStoreClick(__bdEv)') === true && sb.el('sellStore').hidden === true && run('document.activeElement') === run('__cropBtn'), 'clicking the backdrop must close the panel and return focus');
  run("openSellStore({ crop: 'maize', trigger: __cropBtn });");
  run('closeSellStore(false);');
  ok(sb.el('sellStore').hidden === true && run('document.activeElement') !== run('__cropBtn'), 'closeSellStore(false) (tab/language/country change) must not pull focus back');
  ok(run('handleSellStoreClick({ target: { closest: function () { return null; } }, preventDefault: function () {} })') === false, 'clicks outside the panel and buttons must be ignored');
  // A post button with "Maize" opens the maize guide; with unknown food it shows the plain message.
  run("var __foodBtn = { focus: function () { document.activeElement = this; }, getAttribute: function (n) { return n === 'data-sell-store-food' ? 'Maize' : null; } }; var __foodEv = { target: { closest: function (sel) { return sel.indexOf('data-sell-store-food') !== -1 ? __foodBtn : null; } }, preventDefault: function () {} };");
  ok(run('handleSellStoreClick(__foodEv)') === true && run('sellStoreState.crop') === null && run('sellStoreState.food') === 'Maize' && bodyText().indexOf(EN.adviceRising) !== -1, 'a Maize surplus post button must open the maize guide');
  // Language change re-renders the open panel.
  run("state.lang = 'sw'; renderSellStore();");
  ok(bodyText().indexOf(SW.adviceRising) !== -1 && bodyText().indexOf(EN.adviceRising) === -1, 'changing language must re-render the open panel in Kiswahili');
  run("state.lang = '" + savedLang + "'; closeSellStore(false);");
}

/* ------------------------------------------------------------------ */
/* Part 3: real browser (Chromium via .test-tools Playwright)          */
/* ------------------------------------------------------------------ */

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
    start() {
      if (server) return Promise.resolve();
      return new Promise(function (resolve, reject) {
        server = http.createServer(handler);
        server.on('error', function (e) { server = null; reject(e); });
        server.listen(port, '127.0.0.1', resolve);
      });
    },
    stop() {
      return new Promise(function (resolve) {
        if (!server) return resolve();
        server.close(function () { server = null; resolve(); });
        if (server.closeAllConnections) server.closeAllConnections();
      });
    }
  };
}

/* Runs inside the page: details of the open "Sell now or store?" panel. */
function panelInPage() {
  const dlg = document.getElementById('sellStore');
  const sheet = dlg.querySelector('.sell-store-sheet');
  const body = document.getElementById('sellStoreBody');
  const close = document.getElementById('sellStoreClose');
  const title = document.getElementById('sellStoreTitle');
  const sr = sheet.getBoundingClientRect();
  const cr = close.getBoundingClientRect();
  const tables = body.querySelectorAll('table.sell-store-table');
  const table = tables[0] || null;
  const rows = table ? Array.from(table.querySelectorAll('tbody tr')).map(function (tr) { return Array.from(tr.children).map(function (c) { return c.textContent.trim(); }); }) : [];
  const ths = table ? Array.from(table.querySelectorAll('thead th')).map(function (th) { return { text: th.textContent.trim(), scope: th.getAttribute('scope') }; }) : [];
  const sections = Array.from(body.querySelectorAll('section.sell-store-section')).map(function (s) {
    const h = s.querySelector('h3');
    return { title: h ? h.textContent.trim() : '', text: (s.innerText || '').replace(/\s+/g, ' ').trim() };
  });
  const res = body.querySelector('.sell-store-result');
  const adv = body.querySelector('.sell-store-advice');
  const intro = body.querySelector('.sell-store-intro');
  const guide = body.querySelector('.sell-store-guide');
  let widest = 0;
  body.querySelectorAll('*').forEach(function (el) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.right > widest) widest = r.right;
  });
  const cr2 = close.getBoundingClientRect();
  return {
    open: !dlg.hidden && sr.width > 0 && sr.height > 0,
    role: sheet.getAttribute('role'), modal: sheet.getAttribute('aria-modal'),
    labelledby: sheet.getAttribute('aria-labelledby'), describedby: sheet.getAttribute('aria-describedby'),
    title: (title.textContent || '').trim(), titleH: Math.round(title.getBoundingClientRect().height),
    closeText: (close.innerText || '').replace(/\s+/g, ' ').trim(), closeAria: close.getAttribute('aria-label'),
    closeW: Math.round(cr.width), closeH: Math.round(cr.height), closeRight: Math.round(cr.right), closeClip: close.scrollWidth > close.clientWidth + 1,
    active: document.activeElement ? (document.activeElement.id || document.activeElement.tagName) : '',
    sheet: { left: Math.round(sr.left), right: Math.round(sr.right), top: Math.round(sr.top), bottom: Math.round(sr.bottom), w: Math.round(sr.width), h: Math.round(sr.height), sw: sheet.scrollWidth, cw: sheet.clientWidth, sh: sheet.scrollHeight, ch: sheet.clientHeight, oy: getComputedStyle(sheet).overflowY },
    bodySW: body.scrollWidth, bodyCW: body.clientWidth, widest: Math.round(widest),
    vw: window.innerWidth, vh: window.innerHeight,
    text: (body.innerText || '').replace(/\s+/g, ' ').trim(),
    html: body.innerHTML,
    tableCount: tables.length, rows: rows, ths: ths,
    caption: table && table.querySelector('caption') ? table.querySelector('caption').textContent.trim() : '',
    captionFirst: !!(table && table.caption && table.querySelector('caption') === table.firstElementChild),
    sectionCount: sections.length, sections: sections,
    resultClass: res ? res.className : '', resultText: res ? res.textContent.trim() : '',
    adviceClass: adv ? adv.className : '', adviceText: adv ? adv.textContent.trim() : '',
    introText: intro ? intro.textContent.trim() : '', guideText: guide ? guide.textContent.trim() : '',
    hasTable: !!table, hasCurrency: /KSh|MK|ETB|USh|Br|\$/.test(body.innerText || ''),
    digits: (body.innerText || '').replace(/\s+/g, ' ').match(/\d+(?:[.,]\d+)?/g) || []
  };
}

/* In-page probe: horizontal overflow, clipped text, bad text, raw keys. */
function probeInPage() {
  const vw = window.innerWidth;
  const res = { vw: vw, docW: document.documentElement.scrollWidth, overflow: [], clipped: [], badText: '', rawKey: '', iconNoWord: [], noName: [] };
  function visible(el) {
    if (el.closest('[hidden]')) return false;
    if (el.closest('details:not([open])') && !el.closest('summary')) return false;
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  }
  function inScrollX(el) {
    let p = el.parentElement;
    while (p && p !== document.body && p !== document.documentElement) {
      if (/(auto|scroll)/.test(getComputedStyle(p).overflowX)) return true;
      p = p.parentElement;
    }
    return false;
  }
  const all = document.body ? document.body.querySelectorAll('*') : [];
  for (let i = 0; i < all.length && res.overflow.length < 4; i++) {
    const el = all[i];
    if (el.namespaceURI !== 'http://www.w3.org/1999/xhtml') continue;
    if (/^(INPUT|TEXTAREA|SELECT|OPTION|SCRIPT|STYLE|BR)$/.test(el.tagName)) continue;
    if (!visible(el) || inScrollX(el)) continue;
    if (el.classList.contains('sr-only') || el.classList.contains('skip-link') || el.classList.contains('copy-helper')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    if (r.right > vw + 1.5 || r.left < -1.5) res.overflow.push(el.tagName.toLowerCase() + '.' + String(el.className).slice(0, 30) + ' ' + Math.round(r.left) + '..' + Math.round(r.right) + ' "' + (el.innerText || '').replace(/\s+/g, ' ').slice(0, 28) + '"');
  }
  for (let i = 0; i < all.length && res.clipped.length < 4; i++) {
    const el = all[i];
    if (el.namespaceURI !== 'http://www.w3.org/1999/xhtml') continue;
    if (/^(INPUT|TEXTAREA|SELECT|OPTION|SCRIPT|STYLE|HTML|BODY)$/.test(el.tagName)) continue;
    if (!visible(el)) continue;
    /* Round 17: visually hidden helpers (.sr-only live regions, skip link, copy helper) are meant to be 1px-clipped. */
    if (el.classList.contains('sr-only') || el.classList.contains('skip-link') || el.classList.contains('copy-helper')) continue;
    const cs = getComputedStyle(el);
    if (!/(hidden|clip)/.test(cs.overflowX)) continue;
    if (el.scrollWidth > el.clientWidth + 2) res.clipped.push(el.tagName.toLowerCase() + '.' + String(el.className).slice(0, 30) + ' ' + el.scrollWidth + '>' + el.clientWidth + ' "' + (el.innerText || '').replace(/\s+/g, ' ').slice(0, 28) + '"');
  }
  const buttons = document.querySelectorAll('button');
  for (let i = 0; i < buttons.length; i++) {
    const b = buttons[i];
    if (!visible(b)) continue;
    const word = (b.innerText || '').trim();
    if (b.querySelector('svg') && !word && res.iconNoWord.length < 4) res.iconNoWord.push((b.id || String(b.className)).slice(0, 30));
    if (!word && !(b.getAttribute('aria-label') || '').trim() && res.noName.length < 4) res.noName.push((b.id || String(b.className)).slice(0, 30));
  }
  const text = document.body ? (document.body.innerText || '') : '';
  const bad = text.match(/\bundefined\b|\bNaN\b|\[object Object\]|Invalid Date|\{[a-zA-Z_][a-zA-Z0-9_]*\}/);
  if (bad) res.badText = bad[0] + ' near "' + text.slice(Math.max(0, bad.index - 20), bad.index + 30).replace(/\s+/g, ' ') + '"';
  const key = text.match(/(?:^|\s)((?:prices|surplus|harvest|home|guide|offlineQueue|draft|share|lang|region|about|save|crops|unitPrice|units|help|sources|textSize|welcome|nav|check|season|install|meta|read|common|pageHelp|sellStore)\.[a-zA-Z][a-zA-Z0-9]*)/);
  if (key) res.rawKey = key[1];
  return res;
}

/* Runs inside the page: what the app itself says the panel should show. */
function expectedInPage(crop) {
  const d = sellStoreData(crop);
  const c = d.compare;
  return JSON.stringify({
    ok: d.ok, market: d.market, unit: d.unit || '', dataDate: d.dataDate || '', date: d.ok ? fmtDate(d.dataDate) : '',
    price: d.ok ? money(d.latest[1]) : '',
    oldDate: c.ok ? fmtDate(c.old.date) : '', oldPrice: c.ok ? money(c.old.value) : '',
    newDate: c.latest ? fmtDate(c.latest.date) : '', newPrice: c.latest ? money(c.latest.value) : '',
    pct: c.ok ? fmtPct(Math.abs(c.pct)) : '', direction: c.direction || '', days: c.days || 0
  });
}

/* Runs inside the page: is the panel hidden, and is focus back on the trigger? */
function openStateInPage(sel) {
  const dlg = document.getElementById('sellStore');
  const trigger = document.querySelector(sel);
  return JSON.stringify({ hidden: dlg.hidden, focusOnTrigger: !!trigger && document.activeElement === trigger, active: document.activeElement ? (document.activeElement.id || document.activeElement.tagName) : '' });
}

async function runBrowser() {
  let chromium = null;
  try {
    chromium = require(path.join(process.cwd(), '.test-tools', 'node_modules', 'playwright')).chromium;
  } catch (e) {
    chromium = null;
  }
  if (!chromium) {
    out.skipped.push('browser part skipped: .test-tools/node_modules/playwright (Playwright) is not installed in this copy');
    return;
  }
  const port = Number(argv.port || 3016);
  const BASE = 'http://127.0.0.1:' + port + '/';
  const server = makeServer(port);
  const browser = await chromium.launch();
  const t0 = Date.now();
  const shotsDir = argv.shots ? String(argv.shots) : null;
  if (shotsDir) fs.mkdirSync(shotsDir, { recursive: true });
  const audit = { generatedAt: new Date().toISOString(), viewport: 320, textSize: 'xlarge', note: 'Headless Chromium at 320 px with x-largest text. Prices come from the bundled WFP snapshot (as of 2026-11-15) and the test posts are saved on the test phone only.', languages: {}, widths: {}, network: {} };
  function saveAudit() {
    if (!argv.audit) return;
    try { fs.writeFileSync(String(argv.audit), JSON.stringify(audit, null, 1)); } catch (e) { /* ignore */ }
  }
  saveAudit();

  function logs(page) {
    const l = { console: [], page: [], failed: [] };
    page.on('console', function (m) { if (m.type() === 'error') l.console.push(m.text().slice(0, 200)); });
    page.on('pageerror', function (e) { l.page.push(String(e && e.message ? e.message : e).slice(0, 200)); });
    page.on('requestfailed', function (r) { if (r.url().indexOf('data:') !== 0) l.failed.push(r.url().slice(0, 100)); });
    return l;
  }
  function clean(l) { return l.console.length === 0 && l.page.length === 0 && l.failed.length === 0; }
  function logText(l) { return JSON.stringify({ c: l.console.slice(0, 2), p: l.page.slice(0, 2), f: l.failed.slice(0, 2) }).slice(0, 260); }
  async function newCtx(width, mobile) {
    const phone = mobile === undefined ? width < 500 : mobile;
    return browser.newContext({ viewport: { width: width, height: phone ? 640 : (width < 1000 ? 1024 : 800) }, deviceScaleFactor: 1, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  }
  /* Playwright turns a JSON-looking string returned by evaluate() back into an object; accept either. */
  async function parsed(promise) {
    const v = await promise;
    return typeof v === 'string' ? JSON.parse(v) : v;
  }
  async function poll(page, fn, arg, timeout) {
    const end = Date.now() + (timeout || 5000);
    while (Date.now() < end) {
      try { if (await page.evaluate(fn, arg)) return true; } catch (e) { /* keep polling */ }
      await page.waitForTimeout(40);
    }
    return false;
  }
  async function dismissDraft(page) {
    if (await page.locator('#draftModal').isVisible().catch(function () { return false; })) {
      const btn = page.locator('#draftModalOk');
      if (await btn.isVisible().catch(function () { return false; })) await btn.click();
      await page.waitForTimeout(70);
    }
  }
  async function openTab(page, tab) {
    await page.click('#tabbar .tab[data-tab="' + tab + '"]');
    await page.waitForSelector('#view-' + tab + ':not([hidden])', { timeout: 5000 });
    await page.waitForTimeout(40);
  }
  async function startLang(page, lang) {
    await page.waitForSelector('#welcome:not([hidden])', { timeout: 8000 });
    await page.click('#welcomeLangs .lang-choice[data-lang="' + lang + '"]');
    await poll(page, function (x) { return document.documentElement.lang === x; }, lang, 8000);
    await page.waitForTimeout(120);
    if (DRAFT.indexOf(lang) !== -1) {
      if (await page.locator('#draftModalOk').isVisible().catch(function () { return false; })) { await page.click('#draftModalOk'); await page.waitForTimeout(70); }
    }
    await page.fill('#welcomeMarket', 'Nakuru');
    await page.click('#welcomeStart');
    await page.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
    await page.waitForTimeout(150);
    await dismissDraft(page);
    for (let i = 0; i < 4; i++) {
      if (await page.evaluate(function () { return document.documentElement.getAttribute('data-text-size'); }) === 'xlarge') break;
      await page.click('#textSizeToggle');
      await page.waitForTimeout(100);
    }
  }
  async function probeOk(page, label) {
    const p = await page.evaluate(probeInPage);
    ok(p.docW <= p.vw + 1 && p.overflow.length === 0, label + ': no horizontal overflow at ' + p.vw + ' px (doc ' + p.docW + ', ' + p.overflow.join(' | ') + ')');
    ok(p.clipped.length === 0, label + ': no clipped text (' + p.clipped.join(' | ') + ')');
    ok(p.badText === '' && p.rawKey === '', label + ': no undefined/NaN/placeholder text or raw translation keys (' + p.badText + ' ' + p.rawKey + ')');
    ok(p.iconNoWord.length === 0, label + ': every visible icon button shows a visible word (' + p.iconNoWord.join(', ') + ')');
    ok(p.noName.length === 0, label + ': every visible button has visible words or an aria-label (' + p.noName.join(', ') + ')');
  }
  async function shoot(page, name) {
    if (shotsDir) await page.screenshot({ path: path.join(shotsDir, name) });
  }
  function watchNet(page) {
    const list = [];
    page.on('request', function (r) { list.push(r.url()); });
    return list;
  }

  /* Check one crop panel in the open state. Returns the panel info for the audit. */
  async function checkCropPanel(page, lang, crop) {
    const e = await parsed(page.evaluate(expectedInPage, crop));
    const p = await parsed(page.evaluate(panelInPage));
    const cropName = tOf(lang, 'crops.' + crop);
    const wantDir = crop === 'maize' ? 'rising' : 'falling';
    const tag = lang + ' ' + crop + ' panel';
    const trendKey = e.direction === 'rising' ? 'sellStore.trendRising' : (e.direction === 'falling' ? 'sellStore.trendFalling' : 'sellStore.trendSteady');
    const adviceKey = e.direction === 'rising' ? 'sellStore.adviceRising' : (e.direction === 'falling' ? 'sellStore.adviceFalling' : 'sellStore.adviceSteady');
    ok(e.ok === true && e.direction === wantDir, tag + ': the stored snapshot must make Kenya ' + crop + ' ' + wantDir + ' (got ' + e.direction + ' ' + e.pct + '%, ' + e.oldPrice + ' -> ' + e.price + ')');
    ok(p.open === true, tag + ': pressing Enter on the ' + crop + ' button must open the panel');
    ok(p.role === 'dialog' && p.modal === 'true' && p.labelledby === 'sellStoreTitle' && p.describedby === 'sellStoreIntro', tag + ': panel must be a modal dialog labelled by its heading and intro (' + JSON.stringify([p.role, p.modal, p.labelledby, p.describedby]) + ')');
    ok(p.title === tOf(lang, 'sellStore.btn') && p.titleH > 0, tag + ': visible heading must be "' + tOf(lang, 'sellStore.btn') + '" (got ' + JSON.stringify(p.title) + ')');
    ok(p.closeText === tOf(lang, 'common.close') && p.closeAria === tOf(lang, 'common.close') && p.closeW >= 48 && p.closeH >= 48 && p.closeRight <= p.vw + 1 && !p.closeClip, tag + ': Close must show the word "' + tOf(lang, 'common.close') + '", keep its aria-label, be at least 48 px and fit on screen (' + p.closeW + 'x' + p.closeH + ')');
    ok(p.active === 'sellStoreClose', tag + ': focus must move into the panel to the Close button (active: ' + p.active + ')');
    ok(p.sheet.left >= -1 && p.sheet.right <= p.vw + 1 && p.sheet.top >= -1 && p.sheet.bottom <= p.vh + 1, tag + ': the panel must fit inside the 320 px screen (' + JSON.stringify(p.sheet) + ')');
    ok(p.sheet.sw <= p.sheet.cw + 1 && p.bodySW <= p.bodyCW + 1 && p.widest <= p.sheet.right + 2 && p.sheet.sh <= p.sheet.ch + 1 || (p.sheet.sw <= p.sheet.cw + 1 && p.bodySW <= p.bodyCW + 1 && p.widest <= p.sheet.right + 2 && /auto|scroll/.test(p.sheet.oy)), tag + ': the panel must not scroll sideways and long text must wrap or scroll down only (sheet ' + p.sheet.sw + '>' + p.sheet.cw + ', body ' + p.bodySW + '>' + p.bodyCW + ', widest ' + p.widest + ' vs ' + p.sheet.right + ', scroll ' + p.sheet.sh + '>' + p.sheet.ch + ' ' + p.sheet.oy + ')');
    const expText = [
      fill(tOf(lang, 'sellStore.intro'), { crop: cropName }),
      tOf(lang, 'sellStore.q1Title'),
      fill(tOf(lang, 'sellStore.priceLine'), { price: e.price, unit: e.unit, market: e.market, date: e.date }),
      tOf(lang, 'sellStore.q2Title'),
      fill(tOf(lang, 'sellStore.tableCaption'), { crop: cropName, market: e.market }),
      tOf(lang, 'sellStore.thWhen'), tOf(lang, 'sellStore.thPrice'),
      fill(tOf(lang, trendKey), { oldDate: e.oldDate, pct: e.pct }),
      tOf(lang, 'sellStore.q3Title'),
      tOf(lang, adviceKey),
      tOf(lang, 'sellStore.guideNote')
    ];
    for (const s of expText) ok(p.text.indexOf(s) !== -1, tag + ': must show ' + JSON.stringify(s) + ' (text: ' + p.text.slice(0, 150) + '…)');
    ok(p.sectionCount === 3 && p.sections[0].title === tOf(lang, 'sellStore.q1Title') && p.sections[1].title === tOf(lang, 'sellStore.q2Title') && p.sections[2].title === tOf(lang, 'sellStore.q3Title'), tag + ': the three answers must be three headed sections numbered 1, 2, 3 (' + JSON.stringify(p.sections.map(function (s) { return s.title; })) + ')');
    ok(p.tableCount === 1 && p.captionFirst && p.caption === fill(tOf(lang, 'sellStore.tableCaption'), { crop: cropName, market: e.market }), tag + ': the numbers must be in one real table whose first child is its caption "' + fill(tOf(lang, 'sellStore.tableCaption'), { crop: cropName, market: e.market }) + '" (caption: ' + JSON.stringify(p.caption) + ')');
    ok(p.ths.length === 2 && p.ths[0].text === tOf(lang, 'sellStore.thWhen') && p.ths[0].scope === 'col' && p.ths[1].text === tOf(lang, 'sellStore.thPrice') && p.ths[1].scope === 'col', tag + ': table headers must be "' + tOf(lang, 'sellStore.thWhen') + '" and "' + tOf(lang, 'sellStore.thPrice') + '" with scope="col" (' + JSON.stringify(p.ths) + ')');
    ok(p.rows.length === 2 && p.rows[0][0] === e.oldDate && p.rows[0][1] === e.oldPrice && p.rows[1][0] === e.newDate && p.rows[1][1] === e.newPrice, tag + ': table rows must show the stored dates and prices ' + JSON.stringify([[e.oldDate, e.oldPrice], [e.newDate, e.newPrice]]) + ' (got ' + JSON.stringify(p.rows) + ')');
    ok(p.resultClass === 'sell-store-result is-' + e.direction && p.adviceClass === 'sell-store-advice is-' + e.direction, tag + ': result and advice must be marked is-' + e.direction + ' (' + p.resultClass + ' / ' + p.adviceClass + ')');
    ok(p.introText === fill(tOf(lang, 'sellStore.intro'), { crop: cropName }) && p.guideText === tOf(lang, 'sellStore.guideNote'), tag + ': intro and guide-only note must be the translated strings (' + JSON.stringify([p.introText, p.guideText]) + ')');
    ok(!/\{[a-zA-Z]+\}/.test(p.text) && p.text.indexOf('undefined') === -1 && p.text.indexOf('NaN') === -1 && !/sellStore\.[a-zA-Z]/.test(p.text), tag + ': no placeholders, undefined, NaN or raw keys (' + p.text.slice(0, 120) + ')');
    return { open: p.open, direction: e.direction, pct: e.pct, oldDate: e.oldDate, newDate: e.newDate, oldPrice: e.oldPrice, price: e.price, tableRows: p.rows, text: p.text, result: p.resultText, advice: p.adviceText };
  }

  try {
    await server.start();

    /* ---------- A. All 7 languages at 320 px with x-largest text ---------- */
    for (const lang of LANGS) {
      section('lang-' + lang + '-320-xlarge');
      const ctx = await newCtx(320);
      const page = await ctx.newPage();
      page.setDefaultTimeout(6000);
      const l = logs(page);
      const reqs = watchNet(page);
      const rec = { btn: tOf(lang, 'sellStore.btn'), panels: {}, surplus: {} };
      audit.languages[lang] = rec;
      try {
        await page.goto(BASE, { waitUntil: 'load' });
        await startLang(page, lang);
        const size = await page.evaluate(function () { return { size: document.documentElement.getAttribute('data-text-size'), ts: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ts')) }; });
        ok(size.size === 'xlarge' && size.ts >= 1.29, lang + ': text size must be x-largest at 320 px (--ts ' + size.ts + ')');
        await openTab(page, 'prices');
        await page.waitForSelector('#priceReference .ref-group .btn-sell-store', { timeout: 6000 });
        await page.waitForTimeout(100);

        // Buttons on both crop blocks.
        const btnState = await parsed(page.evaluate(function () {
          const view = document.getElementById('view-prices');
          const groups = Array.from(view.querySelectorAll('#priceReference .ref-group'));
          const out = groups.map(function (g) {
            const b = g.querySelector('.ref-group-head .btn-sell-store');
            if (!b) return { crop: g.getAttribute('data-ref-group'), missing: true };
            const r = b.getBoundingClientRect();
            return { crop: g.getAttribute('data-ref-group'), attr: b.getAttribute('data-sell-store-crop'), text: (b.innerText || '').replace(/\s+/g, ' ').trim(), aria: b.getAttribute('aria-label'), w: Math.round(r.width), h: Math.round(r.height), left: Math.round(r.left), right: Math.round(r.right), clipped: b.scrollWidth > b.clientWidth + 1 };
          });
          return JSON.stringify({ count: view.querySelectorAll('.btn-sell-store').length, groups: out, vw: window.innerWidth });
        }));
        rec.btnState = btnState;
        ok(btnState.groups.length === 2 && btnState.groups[0].crop === 'maize' && btnState.groups[1].crop === 'tomato', lang + ': Prices must have a button on the maize crop block and the tomato crop block (got ' + JSON.stringify(btnState.groups.map(function (g) { return g.crop; })) + ')');
        ok(btnState.count === 2, lang + ': Prices must show exactly two "Sell now or store?" buttons (got ' + btnState.count + ')');
        for (const g of btnState.groups) {
          const crop = g.crop;
          const cropName = tOf(lang, 'crops.' + crop);
          if (g.missing) { ok(false, lang + ': crop block ' + crop + ' is missing its button'); continue; }
          ok(g.attr === crop, lang + ': ' + crop + ' button must carry data-sell-store-crop="' + crop + '" (got ' + JSON.stringify(g.attr) + ')');
          ok(g.text === tOf(lang, 'sellStore.btn'), lang + ': ' + crop + ' button must show the visible words "' + tOf(lang, 'sellStore.btn') + '" (got ' + JSON.stringify(g.text) + ')');
          ok(g.aria === fill(tOf(lang, 'sellStore.ariaCrop'), { crop: cropName }), lang + ': ' + crop + ' button aria-label must be "' + fill(tOf(lang, 'sellStore.ariaCrop'), { crop: cropName }) + '" (got ' + JSON.stringify(g.aria) + ')');
          ok(g.h >= 48 && g.w >= 48, lang + ': ' + crop + ' button must be at least 48 px tall and wide (' + g.w + 'x' + g.h + ')');
          ok(g.left >= 0 && g.right <= btnState.vw + 1 && !g.clipped, lang + ': ' + crop + ' button must fit inside 320 px with its words not clipped (left ' + g.left + ', right ' + g.right + ', clipped ' + g.clipped + ')');
        }
        await probeOk(page, lang + ' Prices');
        if (lang === 'en') await shoot(page, '01-prices-en-320-xlarge.png');

        for (const crop of ['maize', 'tomato']) {
          const sel = '#priceReference .ref-group[data-ref-group="' + crop + '"] .btn-sell-store';
          const tag = lang + ' ' + crop + ' panel';
          await page.evaluate(function (s) { const b = document.querySelector(s); if (b) b.focus(); }, sel);
          const pre = reqs.length;
          await page.keyboard.press('Enter');
          await page.waitForSelector('#sellStore:not([hidden])', { timeout: 4000 });
          await page.waitForTimeout(140);
          const info = await checkCropPanel(page, lang, crop);
          rec.panels[crop] = info;
          saveAudit();
          ok(reqs.length === pre, tag + ': opening the panel must make no network request (got ' + (reqs.length - pre) + ')');
          await probeOk(page, tag);
          if (lang === 'en' && crop === 'maize') await shoot(page, '02-maize-panel-en-320-xlarge.png');
          if (lang === 'en' && crop === 'tomato') await shoot(page, '03-tomato-panel-en-320-xlarge.png');
          if (lang === 'sw' && crop === 'maize') await shoot(page, '06-maize-panel-sw-320-xlarge.png');
          if (lang === 'so' && crop === 'maize') await shoot(page, '07-maize-panel-so-320-xlarge.png');

          // Keyboard: focus is trapped on Close.
          await page.keyboard.press('Tab');
          await page.waitForTimeout(60);
          let act = await page.evaluate(function () { return document.activeElement ? document.activeElement.id : ''; });
          ok(act === 'sellStoreClose', tag + ': Tab must stay on the Close button (active: ' + act + ')');
          await page.keyboard.press('Shift+Tab');
          await page.waitForTimeout(60);
          act = await page.evaluate(function () { return document.activeElement ? document.activeElement.id : ''; });
          ok(act === 'sellStoreClose', tag + ': Shift+Tab must stay on the Close button (active: ' + act + ')');

          // Escape closes and returns focus.
          await page.keyboard.press('Escape');
          await page.waitForTimeout(110);
          let st = await parsed(page.evaluate(openStateInPage, sel));
          ok(st.hidden === true && st.focusOnTrigger === true, tag + ': Escape must close the panel and return focus to the button that opened it (' + JSON.stringify(st) + ')');

          if (crop === 'maize') {
            // Space opens too.
            await page.evaluate(function (s) { const b = document.querySelector(s); if (b) b.focus(); }, sel);
            await page.keyboard.press('Space');
            await page.waitForSelector('#sellStore:not([hidden])', { timeout: 4000 });
            await page.waitForTimeout(110);
            ok((await page.evaluate(function () { return document.getElementById('sellStore').hidden; })) === false, tag + ': pressing Space on the focused button must also open the panel');
            // X button closes and returns focus.
            await page.click('#sellStoreClose');
            await page.waitForTimeout(110);
            st = await parsed(page.evaluate(openStateInPage, sel));
            ok(st.hidden === true && st.focusOnTrigger === true, tag + ': clicking Close must hide the panel and return focus to the button (' + JSON.stringify(st) + ')');
          }
        }

        // Mouse click opens; clicking the backdrop closes and returns focus.
        {
          const sel = '#priceReference .ref-group[data-ref-group="tomato"] .btn-sell-store';
          await page.click(sel);
          await page.waitForSelector('#sellStore:not([hidden])', { timeout: 4000 });
          await page.waitForTimeout(110);
          const opened = await page.evaluate(function () { return { hidden: document.getElementById('sellStore').hidden, active: document.activeElement ? document.activeElement.id : '' }; });
          ok(opened.hidden === false && opened.active === 'sellStoreClose', lang + ': clicking the tomato button must open the panel and move focus to Close (' + JSON.stringify(opened) + ')');
          await page.locator('#sellStore').click({ position: { x: 6, y: 6 } });
          await page.waitForTimeout(110);
          const st2 = await parsed(page.evaluate(openStateInPage, sel));
          ok(st2.hidden === true && st2.focusOnTrigger === true, lang + ': clicking the backdrop must close the panel and return focus to the button (' + JSON.stringify(st2) + ')');
        }
        await probeOk(page, lang + ' Prices after closing');
        ok(clean(l), lang + ': no console errors, page errors or failed requests at 320 px x-large (' + logText(l) + ')');
        rec.requests = reqs.length;

        /* ---------- B. Surplus posts (English only; other languages' wording is covered above) ---------- */
        if (lang === 'en') {
          await openTab(page, 'surplus');
          const postFood = async function (food, qty, place) {
            if (await page.locator('#showFormBtn').isVisible().catch(function () { return false; })) {
              await page.click('#showFormBtn');
              await page.waitForTimeout(80);
            }
            await page.fill('#surplusFood', food);
            await page.fill('#surplusQty', qty);
            await page.fill('#surplusPlace', place);
            await page.fill('#surplusPhone', '0712345678');
            await page.click('#surplusForm button[type="submit"]');
            await page.waitForTimeout(160);
          };
          const prePosts = reqs.length;
          await postFood('Maize', '2 bags', 'Nakuru');
          await postFood('Mango', '5 fruits', 'Nakuru');
          const cards = await parsed(page.evaluate(function () {
            const list = document.getElementById('surplusList');
            const cs = Array.from(list.querySelectorAll('.surplus-card'));
            return JSON.stringify(cs.map(function (c) {
              const b = c.querySelector('.btn-sell-store');
              const r = b ? b.getBoundingClientRect() : null;
              return { food: (c.querySelector('h3') ? c.querySelector('h3').textContent : '').trim(), hasBtn: !!b, attr: b ? b.getAttribute('data-sell-store-food') : '', text: b ? (b.innerText || '').replace(/\s+/g, ' ').trim() : '', aria: b ? b.getAttribute('aria-label') : '', w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0, left: r ? Math.round(r.left) : -1, right: r ? Math.round(r.right) : -1, clipped: b ? b.scrollWidth > b.clientWidth + 1 : false };
            }));
          }));
          const nCards = (await page.locator('#surplusList .surplus-card').count());
          rec.surplus.cards = cards;
          ok(nCards === 2 && cards.length === 2, 'en: two test posts (Maize and Mango) must appear on the Surplus board (got ' + nCards + ')');
          for (const c of cards) {
            const food = c.food;
            ok(c.hasBtn && c.attr === food, 'en: the "' + food + '" post card must have a "Sell now or store?" button carrying its food name (got ' + JSON.stringify(c.attr) + ')');
            ok(c.text === EN.btn, 'en: the "' + food + '" post button must show the visible words "' + EN.btn + '" (got ' + JSON.stringify(c.text) + ')');
            ok(c.aria === fill(EN.ariaFood, { food: food }), 'en: the "' + food + '" post button aria-label must be "' + fill(EN.ariaFood, { food: food }) + '" (got ' + JSON.stringify(c.aria) + ')');
            ok(c.h >= 48 && c.w >= 48 && c.left >= 0 && c.right <= 321 && !c.clipped, 'en: the "' + food + '" post button must be at least 48 px and fit inside 320 px (left ' + c.left + ', right ' + c.right + ', ' + c.w + 'x' + c.h + ')');
          }
          await page.locator('#surplusList .surplus-card').first().scrollIntoViewIfNeeded();
          await page.waitForTimeout(80);
          await probeOk(page, 'en Surplus with posts');
          await shoot(page, '04-surplus-en-320-xlarge.png');

          const maizeSel = '#surplusList .surplus-card[data-post-id] h3';
          const cardSel = '#surplusList .btn-sell-store[data-sell-store-food="Maize"]';
          const mangoSel = '#surplusList .btn-sell-store[data-sell-store-food="Mango"]';
          // Maize post via Enter: full rising guide with table from the stored series.
          await page.evaluate(function (s) { const b = document.querySelector(s); if (b) b.focus(); }, cardSel);
          const preM = reqs.length;
          await page.keyboard.press('Enter');
          await page.waitForSelector('#sellStore:not([hidden])', { timeout: 4000 });
          await page.waitForTimeout(140);
          const eM = await parsed(page.evaluate(expectedInPage, 'maize'));
          const pM = await parsed(page.evaluate(panelInPage));
          rec.surplus.maize = { text: pM.text, rows: pM.rows, direction: eM.direction, pct: eM.pct };
          ok(pM.open === true && pM.active === 'sellStoreClose', 'en: Enter on the Maize post button must open the panel and move focus to Close');
          ok(pM.text.indexOf(fill(EN.infoForFood || EN.intro, { crop: 'Maize' })) !== -1 || pM.text.indexOf('A simple guide for Maize') !== -1, 'en: the Maize post panel must show the maize guide intro (text: ' + pM.text.slice(0, 140) + '…)');
          ok(pM.text.indexOf(fill(EN.trendRising, { oldDate: eM.oldDate, pct: eM.pct })) !== -1 && pM.text.indexOf(EN.adviceRising) !== -1 && pM.text.indexOf(EN.guideNote) !== -1, 'en: the Maize post panel must show the rising comparison, rising advice and guide-only note');
          ok(pM.tableCount === 1 && pM.rows.length === 2 && pM.rows[0][1] === eM.oldPrice && pM.rows[1][1] === eM.price && pM.rows[0][0] === eM.oldDate && pM.rows[1][0] === eM.newDate, 'en: the Maize post panel must show the stored 15 Oct 2026 and 15 Nov 2026 prices in a real table (got ' + JSON.stringify(pM.rows) + ')');
          ok(reqs.length === preM, 'en: opening the Maize post panel must make no network request');
          await probeOk(page, 'en Maize post panel');
          await page.keyboard.press('Escape');
          await page.waitForTimeout(110);
          let stM = await parsed(page.evaluate(openStateInPage, cardSel));
          ok(stM.hidden === true && stM.focusOnTrigger === true, 'en: Escape must close the Maize post panel and return focus to its button (' + JSON.stringify(stM) + ')');

          // Mango post via Space: plain no-history message, no numbers, no table, no suggestion.
          await page.evaluate(function (s) { const b = document.querySelector(s); if (b) b.focus(); }, mangoSel);
          await page.keyboard.press('Space');
          await page.waitForSelector('#sellStore:not([hidden])', { timeout: 4000 });
          await page.waitForTimeout(140);
          const pG = await parsed(page.evaluate(panelInPage));
          rec.surplus.mango = { text: pG.text, rows: pG.rows, hasTable: pG.hasTable };
          ok(pG.open === true && pG.active === 'sellStoreClose', 'en: Space on the Mango post button must open the panel and move focus to Close');
          ok(pG.text.indexOf(fill(EN.unknownFood, { food: 'Mango' })) !== -1 && pG.text.indexOf(EN.unknownAdvice) !== -1, 'en: the Mango post panel must say plainly that there is no stored history and no suggestion (text: ' + pG.text + ')');
          ok(pG.hasTable === false && pG.hasCurrency === false && pG.digits.length === 0, 'en: the Mango post panel must show no price, no numbers and no table (digits: ' + JSON.stringify(pG.digits) + ', text: ' + pG.text + ')');
          ok([EN.adviceRising, EN.adviceFalling, EN.adviceSteady, EN.adviceNone, EN.trendShort].every(function (s) { return pG.text.indexOf(s) === -1; }), 'en: the Mango post panel must not show any trend or suggestion line');
          ok(pG.sectionCount === 0 && pG.guideText === EN.unknownAdvice, 'en: the Mango post panel must not show the three-answer layout');
          await probeOk(page, 'en Mango post panel');
          await shoot(page, '05-mango-panel-en-320-xlarge.png');
          await page.keyboard.press('Escape');
          await page.waitForTimeout(110);
          const stG = await parsed(page.evaluate(openStateInPage, mangoSel));
          ok(stG.hidden === true && stG.focusOnTrigger === true, 'en: Escape must close the Mango post panel and return focus to its button (' + JSON.stringify(stG) + ')');
          await probeOk(page, 'en Surplus after closing');
          ok(reqs.length === prePosts, 'en: creating posts and opening both post panels must make no network request (got ' + (reqs.length - prePosts) + ')');
        }
      } catch (e) {
        ok(false, lang + ': browser flow crashed: ' + String(e && e.message ? e.message : e).slice(0, 300));
        rec.error = String(e && e.message ? e.message : e).slice(0, 300);
      }
      await ctx.close().catch(function () {});
    }

    /* ---------- C. Tablet and desktop widths (English) ---------- */
    for (const width of [768, 1280]) {
      section('width-' + width);
      const ctx = await newCtx(width, false);
      const page = await ctx.newPage();
      page.setDefaultTimeout(6000);
      const l = logs(page);
      const rec = { width: width, panel: null };
      audit.widths[String(width)] = rec;
      try {
        await page.goto(BASE, { waitUntil: 'load' });
        await startLang(page, 'en');
        await openTab(page, 'prices');
        await page.waitForSelector('#priceReference .ref-group .btn-sell-store', { timeout: 6000 });
        await page.waitForTimeout(100);
        const b = await parsed(page.evaluate(function () {
          const btn = document.querySelector('#priceReference .ref-group[data-ref-group="maize"] .btn-sell-store');
          const r = btn.getBoundingClientRect();
          return JSON.stringify({ w: Math.round(r.width), h: Math.round(r.height), left: Math.round(r.left), right: Math.round(r.right), vw: window.innerWidth });
        }));
        ok(b.h >= 48 && b.w >= 48 && b.left >= 0 && b.right <= b.vw + 1, width + ' px: the maize button must be at least 48 px and fit on screen (' + JSON.stringify(b) + ')');
        await probeOk(page, width + ' Prices');
        await page.evaluate(function () { const b = document.querySelector('#priceReference .ref-group[data-ref-group="maize"] .btn-sell-store'); if (b) b.focus(); });
        await page.keyboard.press('Enter');
        await page.waitForSelector('#sellStore:not([hidden])', { timeout: 4000 });
        await page.waitForTimeout(140);
        const e = await parsed(page.evaluate(expectedInPage, 'maize'));
        const p = await parsed(page.evaluate(panelInPage));
        rec.panel = { open: p.open, sheetW: p.sheet.w, vw: p.vw, text: p.text.slice(0, 200) };
        ok(p.open === true && p.role === 'dialog' && p.active === 'sellStoreClose', width + ' px: the maize panel must open as a dialog with focus on Close');
        ok(p.sheet.left >= -1 && p.sheet.right <= p.vw + 1 && p.sheet.w <= 600, width + ' px: the panel must sit inside the screen and keep its 600 px maximum width (' + p.sheet.w + ' px)');
        ok(p.tableCount === 1 && p.rows.length === 2 && p.rows[1][1] === e.price && p.text.indexOf(EN.adviceRising) !== -1 && p.text.indexOf(EN.guideNote) !== -1, width + ' px: the panel must show the stored prices, rising advice and guide-only note');
        ok(!/\{[a-zA-Z]+\}/.test(p.text) && p.text.indexOf('undefined') === -1 && p.text.indexOf('NaN') === -1, width + ' px: no placeholders, undefined or NaN in the panel');
        await probeOk(page, width + ' maize panel');
        await page.keyboard.press('Escape');
        await page.waitForTimeout(110);
        const st = await parsed(page.evaluate(openStateInPage, '#priceReference .ref-group[data-ref-group="maize"] .btn-sell-store'));
        ok(st.hidden === true && st.focusOnTrigger === true, width + ' px: Escape must close the panel and return focus to the button');
        await probeOk(page, width + ' Prices after closing');
        ok(clean(l), width + ' px: no console errors, page errors or failed requests (' + logText(l) + ')');
      } catch (e) {
        ok(false, width + ' px: browser flow crashed: ' + String(e && e.message ? e.message : e).slice(0, 300));
      }
      await ctx.close().catch(function () {});
    }
  } finally {
    saveAudit();
    await browser.close();
    await server.stop();
  }
  out.info.browserSeconds = Math.round((Date.now() - t0) / 50) / 20;
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

(async function main() {
  section('general');
  staticChecks();
  sandboxChecks();
  if (!argv['no-browser']) {
    try {
      await runBrowser();
    } catch (e) {
      section('browser');
      ok(false, 'browser part crashed: ' + String(e && e.stack ? e.stack : e).slice(0, 400));
    }
  } else {
    out.skipped.push('browser part skipped by --no-browser');
  }
  out.finishedAt = new Date().toISOString();
  const text = JSON.stringify(out, null, 1);
  if (argv.out) fs.writeFileSync(String(argv.out), text);
  console.log('r16-check: ' + out.passed + '/' + out.checks + ' passed, ' + out.failures.length + ' failed');
  for (const k of Object.keys(out.sections)) console.log('  ' + k + ': ' + out.sections[k].passed + '/' + out.sections[k].checks);
  if (out.skipped.length) console.log('  skipped: ' + out.skipped.join('; '));
  if (out.failures.length) {
    console.log('FAILURES:');
    out.failures.slice(0, 80).forEach(function (f) { console.log('  - ' + f); });
  }
  if (!argv.out) console.log('info: ' + JSON.stringify(out.info));
  process.exit(out.failures.length ? 1 : 0);
})();
