// Round 24 verification for Mavuno: "My costs" and the profit line.
// Usage: node scripts/r24-check.js [--no-browser] [--lang=en] [--out=path.json] [--audit=file.json] [--contrast=file.json] [--shots=dir] [--port=3024]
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

const out = { round: 24, checks: 0, passed: 0, sections: {}, failures: [], skipped: [], info: {} };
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
const APK_BYTES = 238449;
const CACHE = 'mavuno-v25';
const OFFLINE_BYTES = 882442;
const OFFLINE_SHA = 'c2d6bde2b05584f476de6ade4cd3727707ac9b3536bea2c9394c617a9aa9e22b';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const COST_KEYS = ['title', 'lead', 'homeTitle', 'homeText', 'homeOpen', 'homeOpenAria', 'homeEmpty', 'homeSummary', 'backHome', 'summaryTitle', 'period30', 'periodAll', 'totalLine', 'noneRecent', 'countOne', 'countMany', 'formTitle', 'cropLabel', 'typeLabel', 'type.seed', 'type.fertiliser', 'type.labour', 'type.transport', 'type.other', 'amountLabel', 'amountPh', 'dateLabel', 'save', 'saved', 'deleted', 'errCrop', 'errType', 'errAmount', 'errDate', 'listTitle', 'listNote', 'emptyTitle', 'emptyBody', 'addFirst', 'colAmount', 'colCrop', 'colType', 'colDate', 'delete', 'deleteAria', 'confirmTitle', 'confirmBody', 'confirmNo', 'confirmYes', 'profitTitle', 'profitNote', 'profitLine', 'profitPeriod', 'profitPeriodOne', 'profitMissingSale', 'profitMissingCost', 'profitMissingBoth'];
const NEW_KEYS = COST_KEYS.map(function (k) { return 'costs.' + k; }).concat(['pageHelp.costs']);
const REWRITTEN = ['backup.lead'];
const COST_TYPES = ['seed', 'fertiliser', 'labour', 'transport', 'other'];
const COST_FNS = ['costTypeLabel', 'sanitizeCost', 'loadCosts', 'sortedCosts', 'costsSummary', 'cropProfitTotals', 'costDiffText', 'cropProfitHtml', 'costRowHtml', 'renderHomeCostsSummary', 'renderCostsSummary', 'renderCostsList', 'renderCostsProfit', 'updateCostChoices', 'renderCosts', 'announceCost', 'handleCostSubmit', 'openCostDelete', 'closeCostDelete', 'confirmCostDelete', 'handleCostsClick'];
const COST_IDS = ['view-costs', 'costsHeading', 'costsSummary', 'costForm', 'costsFormTitle', 'costAmount', 'costAmountError', 'costDate', 'costDateError', 'costCropError', 'costTypeError', 'costFormError', 'costsStatus', 'costsProfit', 'profitTitle', 'costsListTitle', 'costsList', 'homeCostsSummary', 'openCosts', 'costDelete', 'costDeleteTitle', 'costDeleteBody', 'costDeleteError', 'costDeleteClose', 'costDeleteCancel', 'costDeleteConfirm'];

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
function nativeWord(s) { return /native speaker/i.test(String(s || '')); }
function docSection(text, heading) {
  const m = text.match(new RegExp('\\n## ' + heading + ' \\(([^)]+)\\)([\\s\\S]*?)(?=\\n## |$)'));
  return m ? m[2] : '';
}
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

/* ---------------- Part 1: static checks ---------------- */
function staticChecks() {
  const app = fs.readFileSync('app.js', 'utf8');
  const html = fs.readFileSync('index.html', 'utf8');
  const css = fs.readFileSync('styles.css', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  const packsTxt = fs.readFileSync('lang-packs.js', 'utf8');
  const offline = fs.readFileSync('download/mavuno-offline.html', 'utf8');
  const offlineBuf = fs.readFileSync('download/mavuno-offline.html');
  const snapshot = fs.readFileSync('prices-snapshot.js');
  const readme = fs.readFileSync('download/README.md', 'utf8');
  const exportMd = fs.readFileSync('EXPORT.md', 'utf8');
  const reviewMd = fs.existsSync('reports/draft-review-round24.md') ? fs.readFileSync('reports/draft-review-round24.md', 'utf8') : '';

  /* ---------------- costs source rules ---------------- */
  section('costs-source');
  const bStart = app.indexOf('/* ---------------------------- Round 24: My costs and profit');
  const bEnd = app.indexOf('/* ---------------------------- Round 20: Harvest countdown', bStart + 10);
  const block = bStart === -1 || bEnd === -1 ? '' : app.slice(bStart, bEnd);
  ok(block.length > 6000, 'app.js must hold the Round 24 My costs block (got ' + block.length + ' chars)');
  COST_FNS.forEach(function (fn) { ok(block.indexOf('function ' + fn + '(') !== -1, 'app.js Round 24 block must define ' + fn); });
  ok(/costs:\s*'mavuno\.v1\.costs'/.test(app), "STORE_KEYS.costs must be 'mavuno.v1.costs'");
  ok(/var COST_TYPES = \['seed', 'fertiliser', 'labour', 'transport', 'other'\];/.test(app), 'COST_TYPES must be seed, fertiliser, labour, transport, other');
  ok(/var MAX_COST_AMOUNT = 1000000;/.test(app) && /var MAX_COSTS = 500;/.test(app) && /var COSTS_RECENT_DAYS = 30;/.test(app), 'cost limits must be 1,000,000 KES, 500 records and 30 recent days');
  ok(/if \(CROPS\.indexOf\(o\.crop\) === -1 \|\| COST_TYPES\.indexOf\(o\.type\) === -1\) return null;/.test(block), 'sanitizeCost must accept only maize/tomato and the five cost types');
  ok(/Math\.floor\(amount\) !== amount \|\| amount < 1 \|\| amount > MAX_COST_AMOUNT/.test(block), 'sanitizeCost must require a whole amount from 1 to 1,000,000');
  ok(/date > todayISO\(\)\) return null;/.test(block), 'sanitizeCost must refuse a future date');
  ok(/return out\.slice\(-MAX_COSTS\);/.test(block), 'loadCosts must cap stored costs at 500');
  ok(/b\.date\.localeCompare\(a\.date\)/.test(block), 'sortedCosts must sort newest date first');
  ok(/addDaysISO\(today, -\(COSTS_RECENT_DAYS - 1\)\)/.test(block), 'the 30-day window must be today minus 29 days through today');
  ok(/if \(c\.date >= from && c\.date <= today\)/.test(block), 'costsSummary must include both ends of the 30-day window only');
  ok(/data\.hasSale && data\.hasCost/.test(block) && /if \(!data\.hasSale && !data\.hasCost\)/.test(block) && /if \(!data\.hasSale\)/.test(block) && /return open \+ head \+ '<p class="profit-missing" data-profit-missing="cost">'/.test(block), 'cropProfitHtml must show the profit line only when both sides exist and name the missing side otherwise');
  ok(/if \(!options\.showEmpty\) return '';/.test(block), 'cropProfitHtml must show nothing on a price screen when neither side exists');
  ok(/return \{\s*crop: crop, hasSale: saleCount > 0, hasCost: costCount > 0,\s*moneyIn: moneyIn, moneyOut: moneyOut, diff: moneyIn - moneyOut,/.test(block), 'cropProfitTotals must sum real sales and costs only and keep the difference');
  ok(/if \(n < 0\) return '-' \+ fmtNum\(-n\);/.test(block), 'costDiffText must show a minus sign for a loss');
  ok(/if \(!state\.costs\.length\) \{[\s\S]{0,260}costs\.emptyTitle[\s\S]{0,120}costs\.emptyBody/.test(block), 'renderCostsSummary must show the plain empty state, not 0 as data');
  ok(/if \(!state\.costs\.length\) \{[\s\S]{0,200}homeEmpty/.test(block), 'renderHomeCostsSummary must show the plain empty sentence, not 0');
  ok(/els\.costsStatus\.textContent = '';[\s\S]{0,180}window\.setTimeout\([\s\S]{0,160}, 30\);/.test(block), 'announceCost must clear then announce in a polite live region');
  ok(/saveJSON\(STORE_KEYS\.costs, next\)/.test(block) && /state\.costs = next;/.test(block), 'handleCostSubmit must save costs to the versioned key and update state');
  ok(/focusEl = els\.costDeleteCancel \|\| els\.costDeleteClose;[\s\S]{0,160}focusEl\.focus/.test(block), 'openCostDelete must focus Keep cost first');
  ok(/if \(restoreFocus !== false && wasOpen && target && typeof target\.focus === 'function'/.test(block), 'closeCostDelete must return focus to the opener');
  ok(/els\.costsListTitle[\s\S]{0,140}\.focus\(/.test(block), 'confirmCostDelete must move focus to the Saved costs heading');
  ok(/PAGE_HELP_VIEWS = \['home', 'guide', 'prices', 'costs', 'surplus', 'harvest', 'save', 'about'\]/.test(app), 'PAGE_HELP_VIEWS must include costs');
  ok(/closest\('\[data-goto\]'\)[\s\S]{0,500}setTab\(/.test(app) && /var tabs = \['home', 'guide', 'harvest', 'prices', 'sales', 'costs',/.test(app), 'the data-goto handler must allow costs');
  ok(/var tabs = \['home', 'guide', 'harvest', 'prices', 'sales', 'costs', 'countdown', 'surplus', 'about', 'save'\];/.test(app), 'setTab must include the costs view');
  ok(/closeSaleDelete\(false\);\s*closeCostDelete\(false\);/.test(app), 'changing tab must close the cost delete sheet without restoring focus');
  ok(/if \(state\.costDeleteId\) \{\s*event\.preventDefault\(\);\s*closeCostDelete\(true\);/.test(app), 'Escape must close the cost delete sheet and restore focus');
  ok(/renderCosts\(\);\s*renderPriceReference\(\);/.test(block), 'saving and deleting a cost must refresh the costs screen and price profit lines');
  ok(/cropProfitHtml\(crop, \{ showEmpty: false, tag: 'h4' \}\)/.test(app), 'a crop price block must show profit only when a side exists (h4)');
  ok((function () { var a0 = app.indexOf('function renderHome() {'); var b0 = app.indexOf('\nfunction ', a0 + 10); var body0 = a0 === -1 || b0 === -1 ? '' : app.slice(a0, b0); return body0.length > 0 && body0.indexOf('renderHomeCostsSummary()') !== -1; })(), 'renderHome must refresh the Home costs summary');
  ok(/function applyLanguage\(\) \{[\s\S]{0,2600}renderCosts\(\)/.test(app), 'applyLanguage must re-render the costs screen');
  ok(/state\.costs = loadCosts\(\);/.test(app), 'init must load saved costs');

  /* ---------------- markup ---------------- */
  section('costs-markup');
  COST_IDS.forEach(function (id) { ok(html.indexOf('id="' + id + '"') !== -1, 'index.html must contain #' + id); });
  ok(/<section id="view-costs"[^>]*aria-labelledby="costsHeading"[^>]*hidden>/.test(html), 'index.html must have a hidden #view-costs section');
  ok(/id="costsHeading"[^>]*tabindex="-1"/.test(html), 'the My costs heading must be focusable for focus return');
  ok(/data-page-help="costs"/.test(html), 'the My costs screen must have a Hear this page button for costs');
  ok(/id="openCosts"[^>]*data-goto="costs"/.test(html), 'the Home card must open costs with data-goto="costs"');
  ok(/id="homeCostsSummary"/.test(html), 'the Home card must hold #homeCostsSummary');
  ok((html.match(/data-cost-crop="[a-z]+"/g) || []).sort().join(',') === 'data-cost-crop="maize",data-cost-crop="tomato"', 'the crop choice must offer only maize and tomato');
  COST_TYPES.forEach(function (ty) { ok(html.indexOf('data-cost-type="' + ty + '"') !== -1, 'the form must offer the cost type ' + ty); });
  ok((html.match(/data-cost-type="/g) || []).length === 5, 'the form must offer exactly five cost types');
  ok(/<form id="costForm"[^>]*novalidate>/.test(html), 'the costs form must be #costForm with novalidate');
  ok(/id="costAmount"[^>]*inputmode="numeric"/.test(html), 'the amount field must use a numeric keypad');
  ok(/id="costDate"[^>]*type="date"/.test(html), 'the date field must be a date input');
  ['costAmountError', 'costDateError', 'costCropError', 'costTypeError', 'costFormError'].forEach(function (id) {
    ok(new RegExp('id="' + id + '"[^>]*role="alert"').test(html), '#' + id + ' must be an alert region');
  });
  ok(/id="costsStatus"[^>]*role="status"[^>]*aria-live="polite"/.test(html), 'the cost status must be a polite status region');
  ok(/id="costDelete"[^>]*hidden>[\s\S]*?role="dialog"[^>]*aria-modal="true"[^>]*aria-labelledby="costDeleteTitle"[^>]*aria-describedby="costDeleteBody"/.test(html), 'the cost delete sheet must be a labelled modal dialog');
  const delHtml = html.slice(html.indexOf('id="costDelete"'), html.indexOf('id="plantingEdit"'));
  ok(delHtml.indexOf('id="costDeleteCancel"') !== -1 && delHtml.indexOf('id="costDeleteConfirm"') !== -1 && delHtml.indexOf('id="costDeleteCancel"') < delHtml.indexOf('id="costDeleteConfirm"'), 'the delete sheet must put Keep cost before the destructive button');
  const tabbar = html.slice(html.indexOf('<nav class="tabbar"'), html.indexOf('</nav>', html.indexOf('<nav class="tabbar"')));
  ok(tabbar.indexOf('data-tab="costs"') === -1 && (tabbar.match(/class="tab"/g) || []).length === 6, 'the bottom tab bar must stay the same six tabs (My costs is reached from Home)');
  ok(!/\son(?:click|input|change|submit|keydown)=/i.test(html.slice(html.indexOf('id="view-costs"'), html.indexOf('id="view-countdown"'))), 'the costs markup must not use inline event handlers');

  /* ---------------- CSS ---------------- */
  section('costs-css');
  ok(css.indexOf('/* Round 24: my costs and profit */') !== -1, 'styles.css must carry the Round 24 section');
  ['.costs-form-card .btn {', '.costs-form-card .field input {', '.seg-wrap .seg-btn {', '.cost-delete-btn {', '.costs-back .btn {', '.costs-list-empty .btn {'].forEach(function (sel) {
    ok(css.indexOf(sel) !== -1, 'styles.css Round 24 must style ' + sel);
  });
  const css24 = css.slice(css.indexOf('/* Round 24: my costs and profit */'));
  ok((css24.match(/min-height: 48px;/g) || []).length >= 6, 'Round 24 buttons and inputs must be at least 48 px tall');
  ok(/\.costs-form-card \.field input \{[\s\S]{0,120}min-height: 48px;/.test(css24), 'the amount and date inputs must be 48 px');
  ok(css.indexOf('@media (max-width: 360px)') !== -1, 'the 360 px rule must keep split controls readable');
  const vars = { 'green-950': '#0b2e1b', 'green-800': '#14532d', 'green-700': '#17603a', 'green-50': '#eaf3e7', 'amber-soft': '#fff4dd' };
  [['#0b2e1b', '#ffffff', 4.5, 'amount and cost values'], ['#33473a', '#ffffff', 4.5, 'small cost labels'], ['#33473a', '#eaf3e7', 4.5, 'none-recent text'], ['#14532d', '#ffffff', 4.5, 'amount value'], ['#0b2e1b', '#eaf3e7', 4.5, 'profit box text'], ['#0b2e1b', '#fff4dd', 4.5, 'missing-side text'], ['#0b2e1b', '#ffffff', 4.5, 'profit crop name']].forEach(function (t) {
    const r = ratioHex(t[0], t[1]);
    ok(r >= t[2], 'Round 24 contrast: ' + t[3] + ' ' + t[0] + ' on ' + t[1] + ' must reach ' + t[2] + ':1 (is ' + round2(r) + ')');
  });
  ok(ratioHex(vars['green-700'], '#ffffff') >= 4.5, 'white text on green-700 buttons must reach 4.5:1');

  /* ---------------- strings in all 7 languages ---------------- */
  section('costs-strings');
  LANGS.forEach(function (lang) {
    const p = packFor(lang);
    const bad = COST_KEYS.filter(function (k) { const v = lookup(p, 'costs.' + k); return typeof v !== 'string' || !v.trim(); });
    ok(bad.length === 0, lang + ': every costs.* string must be present and non-empty (missing: ' + bad.slice(0, 4).join(', ') + ')');
    ok(typeof lookup(p, 'pageHelp.costs') === 'string' && lookup(p, 'pageHelp.costs').length > 80, lang + ': pageHelp.costs must be present and useful');
    ok(typeof lookup(p, 'backup.lead') === 'string' && lookup(p, 'backup.lead').length > 40, lang + ': backup.lead must stay present');
    COST_KEYS.forEach(function (k) {
      const v = lookup(p, 'costs.' + k);
      if (typeof v !== 'string') return;
      const want = placeholderNames(lookup(STR.en, 'costs.' + k));
      const got = placeholderNames(v);
      if (want !== got) ok(false, lang + ': costs.' + k + ' must keep the placeholders [' + want + '] (got [' + got + '])');
    });
    ok(!nativeWord(lookup(p, 'costs.lead')), lang + ': user-facing strings must not mention the draft review');
  });
  ok(out.failures.filter(function (f) { return /^\[costs-strings\]/.test(f); }).length === 0, 'all costs.* placeholder sets must match English in all 7 languages');
  ok(/cost|gharama/i.test(STR.en.backup.lead), 'English backup.lead must mention costs');
  ok(/gharama/i.test(STR.sw.backup.lead), 'Kiswahili backup.lead must mention gharama');

  /* ---------------- draft manifest and review doc ---------------- */
  section('costs-drafts');
  const man = PACK_CTX.DRAFT_REVIEW_ROUND24;
  ok(!!man && man.group === 'costs', 'lang-packs.js must define DRAFT_REVIEW_ROUND24 for the costs group');
  ok((packsTxt.match(/var DRAFT_REVIEW_ROUND24 = /g) || []).length === 1, 'DRAFT_REVIEW_ROUND24 must be defined exactly once');
  DRAFT.forEach(function (code) {
    const list = man && man.added && man.added[code];
    ok(Array.isArray(list) && list.length === 58, 'DRAFT_REVIEW_ROUND24.added.' + code + ' must list the 58 new keys (got ' + (Array.isArray(list) ? list.length : 'none') + ')');
    ok(Array.isArray(list) && NEW_KEYS.every(function (k) { return list.indexOf(k) !== -1; }), 'DRAFT_REVIEW_ROUND24.added.' + code + ' must name every costs.* key and pageHelp.costs');
    const rw = man && man.rewritten && man.rewritten[code];
    ok(Array.isArray(rw) && rw.indexOf('backup.lead') !== -1, 'DRAFT_REVIEW_ROUND24.rewritten.' + code + ' must list backup.lead');
    const same = COST_KEYS.filter(function (k) { return lookup(packFor(code), 'costs.' + k) === lookup(STR.en, 'costs.' + k); });
    ok(same.length <= 2, code + ': draft costs strings must be translated, not copied from English (identical: ' + same.length + ')');
  });
  ok(nativeWord(man && man.note), 'DRAFT_REVIEW_ROUND24.note must say the drafts need a native speaker');
  ok(reviewMd.length > 2000, 'reports/draft-review-round24.md must exist');
  NEW_KEYS.forEach(function (key) {
    ok(reviewMd.indexOf('`' + key + '`') !== -1, 'reports/draft-review-round24.md must list ' + key);
  });
  ['Kikuyu', 'Dholuo', 'Kamba', 'Bukusu', 'Somali', 'English', 'Kiswahili'].forEach(function (n) {
    ok(reviewMd.indexOf(n) !== -1, 'reports/draft-review-round24.md must mention ' + n);
  });
  DRAFT.forEach(function (code) { ok(reviewMd.indexOf('`' + code + '`') !== -1, 'reports/draft-review-round24.md must mention the code ' + code); });
  ok(/native speaker/i.test(reviewMd) && /\{total\}/.test(reviewMd) && /\{moneyIn\}/.test(reviewMd) && /\{diff\}/.test(reviewMd) && /\{crop\}/.test(reviewMd), 'the draft review must ask for a native speaker and list the placeholders');
  ok(/backup\.lead/.test(reviewMd), 'the draft review must list the rewritten backup.lead');

  /* ---------------- cache, snapshot, APK, offline ---------------- */
  section('offline-build');
  ok(new RegExp("var CACHE_NAME = '" + CACHE + "';").test(sw), 'sw.js CACHE_NAME must be ' + CACHE);
  ok(sw.indexOf('mavuno-v23') === -1, 'sw.js must not keep the old mavuno-v23 cache name');
  const shellM = sw.match(/var APP_SHELL = \[([\s\S]*?)\];/);
  const shellList = shellM ? (shellM[1].match(/'[^']+'/g) || []).map(function (s) { return s.slice(1, -1); }) : [];
  ok(shellList.length === 11 && SHELL.every(function (s) { return shellList.indexOf(s) !== -1; }), 'APP_SHELL must keep the same 11 files');
  ok(snapshot.length === SNAPSHOT_BYTES && sha256(snapshot) === SNAPSHOT_SHA, 'prices-snapshot.js must be unchanged (' + snapshot.length + ' bytes, ' + sha256(snapshot).slice(0, 12) + '...)');
  const apkBuf = fs.existsSync('download/Mavuno.apk') ? fs.readFileSync('download/Mavuno.apk') : Buffer.alloc(0); ok(apkBuf.length === APK_BYTES && sha256(apkBuf) === APK_SHA && readme.indexOf('238,449') !== -1 && readme.indexOf(APK_SHA) !== -1, 'download/Mavuno.apk must be the version 1.3 build (' + APK_BYTES + ' bytes, SHA-256 ' + APK_SHA + '); got ' + apkBuf.length + ' bytes, and README must state it');
  ok(offlineBuf.length === OFFLINE_BYTES, 'download/mavuno-offline.html must be ' + OFFLINE_BYTES + ' bytes (got ' + offlineBuf.length + ')');
  ok(sha256(offlineBuf) === OFFLINE_SHA, 'download/mavuno-offline.html SHA-256 must be ' + OFFLINE_SHA + ' (got ' + sha256(offlineBuf) + ')');
  ok(offline.indexOf('id="view-costs"') !== -1 && offline.indexOf('id="costDelete"') !== -1 && offline.indexOf('id="homeCostsSummary"') !== -1, 'the offline app must contain the My costs view, delete sheet and Home card summary');
  ['My costs', 'Add a cost', 'Save cost', 'Cost saved', 'Cost deleted', 'Keep cost', 'No costs recorded yet.', 'Profit by crop'].forEach(function (w) {
    ok(offline.indexOf(w) !== -1, 'the offline app must contain the English words "' + w + '"');
  });
  ok(offline.indexOf('mavuno.v1.costs') !== -1 && offline.indexOf('version: 4') !== -1, 'the offline app must contain the costs store key and backup version 4');
  ok(new RegExp("CACHE_NAME\\s*=\\s*['\"]" + CACHE + "['\"]").test(fs.readFileSync('sw.js', 'utf8')), 'sw.js must carry cache ' + CACHE + ' (the one-file offline HTML has no service worker of its own; it carries the app code itself)');
  ok(!/src="(?:app|lang-packs)\.js"|href="styles\.css"/.test(offline), 'the offline file must stay self-contained');
  const chk1 = spawnSync('python3', ['scripts/build_offline.py', '--check'], { encoding: 'utf8', timeout: 30000 });
  ok(chk1.status === 0, 'python3 scripts/build_offline.py --check must pass (' + String(chk1.stdout || chk1.stderr || '').trim().slice(0, 160) + ')');
  const chk2 = spawnSync('python3', ['scripts/update_prices.py', '--check'], { encoding: 'utf8', timeout: 30000 });
  ok(chk2.status === 0, 'python3 scripts/update_prices.py --check must pass (' + String(chk2.stdout || chk2.stderr || '').trim().slice(0, 160) + ')');
  ok(!fs.readdirSync('scripts').some(function (f) { return /^\.?tmp/i.test(f) || /\.tmp$/i.test(f); }), 'scripts/ must hold no temp files');
  ok(!fs.existsSync('tools'), 'no leftover tools/ folder');

  /* ---------------- README and EXPORT ---------------- */
  section('docs');
  ok(/## Round 24 \(22 December 2026\):/.test(readme), 'README must have a "## Round 24 (22 December 2026):" section');
  const r24sec = docSection(readme, 'Round 24');
  [['My costs', 'My costs'], ['Cost saved', 'Cost saved'], ['Cost deleted', 'Cost deleted'], ['Keep cost', 'Keep cost'], ['No costs recorded yet', 'the empty-state words'],
    ['mavuno.v1.costs', 'the costs store key'], ['Last 30 days', 'Last 30 days'], ['All time', 'All time'], ['mavuno-v24', 'cache mavuno-v24'], ['866,802', 'offline size'], ['5803deda1aaa38d2875fc18b0c62241def219f6132dfa0262903a6a318a92ac5', 'the Round 24 offline SHA-256'],
    ['r24-check.js', 'the check script'], ['--no-browser', '--no-browser'], ['--lang', '--lang'], ['--out', '--out'], ['draft-review-round24.md', 'the draft review doc'], ['Not verified', 'an honest not-verified list'],
    ['320', '320 px'], ['seven languages', 'seven languages'], ['x-largest', 'x-largest text'], ['48 px', '48 px targets'], ['contrast', 'contrast'], ['keyboard', 'keyboard'], ['screen reader', 'screen reader'],
    ['Escape', 'Escape'], ['Enter', 'Enter'], ['Space', 'Space'], ['draft', 'draft languages'], ['57 new', 'the 57 new strings'], ['version 4', 'backup version 4'], ['backup', 'backup'], ['offline', 'offline use'],
    [String(APK_BYTES), 'the new APK size'], [APK_SHA, 'the new APK SHA-256'], ['1.3', 'APK version 1.3']
  ].forEach(function (pair) {
    ok(r24sec.indexOf(pair[0]) !== -1, 'README Round 24 section must mention ' + pair[1] + ' ("' + pair[0] + '")');
  });
  ok(/r24 \d[\d,]*\/\d[\d,]*/.test(r24sec), 'README Round 24 section must quote the r24 check count as "r24 N/N"');
  ok(readme.indexOf('| `mavuno-offline.html` | 882,442 bytes |') !== -1, 'the README file table must show mavuno-offline.html at 882,442 bytes');
  ok(readme.indexOf('| `Mavuno.apk` | 238,449 bytes |') !== -1, 'the README file table must show Mavuno.apk at 238,449 bytes');
  ok(readme.indexOf('## Checksums (final build, Round 25)') !== -1, 'the README checksum heading must be "## Checksums (final build, Round 25)"');
  ok(readme.indexOf('SHA-256  mavuno-offline.html  ' + OFFLINE_SHA) !== -1, 'the README checksum block must list the new offline SHA-256');
  ok(/not rebuilt for Round 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24 or 25/.test(readme), 'the APK note must say not rebuilt for Round 9 ... 23, 24 or 25');
  ok(readme.indexOf('SHA-256  Mavuno.apk            ' + APK_SHA) !== -1, 'the README checksum block must list the new APK SHA-256');
  ok(exportMd.indexOf('Rounds 9–25') !== -1 || exportMd.indexOf('Rounds 9-25') !== -1, 'EXPORT.md must cover Rounds 9–25');
  ok(exportMd.indexOf('Round 24') !== -1 && exportMd.indexOf('scripts/r24-check.js') !== -1 && exportMd.indexOf('reports/draft-review-round24.md') !== -1, 'EXPORT.md must list the Round 24 script and draft review');
  ok(exportMd.indexOf('Round 25') !== -1 && exportMd.indexOf('scripts/r25-check.js') !== -1 && exportMd.indexOf('reports/draft-review-round25.md') !== -1, 'EXPORT.md must list the Round 25 script and draft review');
  ok(exportMd.indexOf('round24') !== -1 && exportMd.indexOf('round25') !== -1, 'EXPORT.md must mention the round24 and round25 evidence folders/files');
  ok(exportMd.indexOf('882,442') !== -1 && exportMd.indexOf(OFFLINE_SHA) !== -1 && exportMd.indexOf(CACHE) !== -1, 'EXPORT.md must quote the new offline size, SHA-256 and cache name');
  ok(exportMd.indexOf('PENDING') === -1, 'EXPORT.md must have no PENDING placeholders');
  const finalTbl = exportMd.slice(exportMd.indexOf('Final counts for this build'));
  ok(finalTbl.length > 0, 'EXPORT.md must hold the "Final counts for this build" table');
  ['r8', 'r9', 'r10', 'r11', 'r12', 'r14', 'r15', 'r16', 'r17', 'r18', 'r19', 'r20', 'r21', 'r22', 'r23', 'r24', 'r25'].forEach(function (n) {
    ok(new RegExp('\\|\\s*' + n + '\\s*\\|').test(finalTbl), 'the EXPORT final counts table must have a row for ' + n);
  });
  ok(/r24-check\.js/.test(finalTbl) && finalTbl.indexOf('r24') !== -1, 'the EXPORT final counts table must describe r24');
  ok(/r25-check\.js/.test(finalTbl) && finalTbl.indexOf('r25') !== -1, 'the EXPORT final counts table must describe r25');
  /* ---------------- Round 25 docs and evidence ---------------- */
  ok(/## Round 25 \(23 December 2026\):/.test(readme), 'README must have a "## Round 25 (23 December 2026):" section');
  const r25sec = docSection(readme, 'Round 25');
  ['Kenya', 'Ethiopia', 'Malawi', 'mavuno.v1.country', 'No verified', '15 November 2026', 'mavuno-v25', '882,442', OFFLINE_SHA,
    'r25-check.js', 'draft-review-round25.md', 'Not verified', '320', 'seven languages', 'x-largest', '48 px', 'contrast', 'keyboard',
    'screen reader', 'Escape', 'Tab', 'Change country', 'live region', 'backup', 'region.change', 'region.snapshotLine', 'r25 340/340'
  ].forEach(function (w) {
    ok(r25sec.indexOf(w) !== -1, 'README Round 25 section must mention "' + w + '"');
  });
  ok(fs.existsSync('reports/draft-review-round25.md'), 'reports/draft-review-round25.md must exist');
  const review25 = fs.existsSync('reports/draft-review-round25.md') ? fs.readFileSync('reports/draft-review-round25.md', 'utf8') : '';
  ok(review25.length > 1500, 'reports/draft-review-round25.md must be a full reviewer list');
  ['region.change', 'region.noDataHarvestTitle', 'region.noDataHarvest', 'region.snapshotLine', 'region.noDataCrop'].forEach(function (key) {
    ok(review25.indexOf('`' + key + '`') !== -1, 'reports/draft-review-round25.md must list ' + key);
  });
  ['Kikuyu', 'Dholuo', 'Kamba', 'Bukusu', 'Somali', 'English', 'Kiswahili'].forEach(function (n) {
    ok(review25.indexOf(n) !== -1, 'reports/draft-review-round25.md must mention ' + n);
  });
  ['`ki`', '`luo`', '`kam`', '`bxk`', '`so`'].forEach(function (c) { ok(review25.indexOf(c) !== -1, 'reports/draft-review-round25.md must mention the code ' + c); });
  ok(/native speaker/i.test(review25) && /\{country\}/.test(review25) && /\{crop\}/.test(review25) && /\{source\}/.test(review25) && /\{dataset\}/.test(review25) && /\{date\}/.test(review25), 'the Round 25 draft review must ask for a native speaker and list the placeholders');
  const evDir = 'reports/playtests/round25';
  ok(fs.existsSync(evDir + '/round25-check.json') && fs.existsSync(evDir + '/round25-audit.json') && fs.existsSync(evDir + '/r25-contrast.json'), 'Round 25 evidence must include round25-check.json, round25-audit.json and r25-contrast.json');
  const evShots = fs.existsSync(evDir) ? fs.readdirSync(evDir).filter(function (f) { return /\.(jpg|png)$/i.test(f); }).length : 0;
  ok(evShots === 57, 'Round 25 evidence must hold 57 screenshots (8 per language plus 1 desktop), got ' + evShots);
  let evCheck = null; try { evCheck = JSON.parse(fs.readFileSync(evDir + '/round25-check.json', 'utf8')); } catch (e) { evCheck = null; }
  ok(!!evCheck && evCheck.round === 25 && evCheck.checks > 0 && evCheck.passed === evCheck.checks && Array.isArray(evCheck.failures) && evCheck.failures.length === 0, 'round25-check.json must record a full pass with 0 failures');
  let evAudit = null; try { evAudit = JSON.parse(fs.readFileSync(evDir + '/round25-audit.json', 'utf8')); } catch (e) { evAudit = null; }
  ok(!!evAudit && evAudit.round === 25 && ['en', 'sw', 'ki', 'luo', 'kam', 'bxk', 'so'].every(function (l) { return evAudit.languages && evAudit.languages[l] && evAudit.languages[l].errors.length === 0 && evAudit.languages[l].steps.every(function (s) { return s.ok; }); }), 'round25-audit.json must hold passing, error-free flows for all seven languages');
}
module.exports = { staticChecks: staticChecks, helpers: { LANGS: LANGS, DRAFT: DRAFT, COST_KEYS: COST_KEYS, NEW_KEYS: NEW_KEYS, COST_FNS: COST_FNS, COST_IDS: COST_IDS, COST_TYPES: COST_TYPES, sha256: sha256, parseStrings: parseStrings, loadPacks: loadPacks, lookup: lookup, STR: STR, PACK_CTX: PACK_CTX, packFor: packFor, tOf: tOf, fill: fill, placeholderNames: placeholderNames, fmtCount: fmtCount, pad2: pad2, isoOf: isoOf, addDays: addDays, todayISO: todayISO, section: section, ok: ok, out: out, argv: argv, MIME: MIME } };
'use strict';
/* ---------------- Part 2: Node sandbox (no browser) ---------------- */
function makeSandbox() {
  const registry = new Map();
  const store = new Map();
  let activeDoc = null;
  function makeEl(id) {
    const classes = new Set();
    const attrs = {};
    return {
      id, hidden: false, textContent: '', innerHTML: '', value: '', className: '', style: {}, dataset: {}, files: null, checked: false,
      _focusCount: 0, _clicked: 0,
      classList: {
        add(c) { classes.add(c); },
        remove(c) { classes.delete(c); },
        contains(c) { return classes.has(c); },
        toggle(c, force) { const on = force === undefined ? !classes.has(c) : !!force; if (on) classes.add(c); else classes.delete(c); return on; }
      },
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return k in attrs ? attrs[k] : null; },
      removeAttribute(k) { delete attrs[k]; },
      addEventListener() {}, reset() {}, scrollIntoView() {}, click() { this._clicked++; },
      focus() { this._focusCount++; if (activeDoc) activeDoc.activeElement = this; },
      getClientRects() { return [{ width: 40, height: 40 }]; },
      contains() { return false; },
      matches() { return false; },
      querySelector() { return null; }, querySelectorAll() { return []; }, closest() { return null; }
    };
  }
  const ids = ['sellStore', 'sellStoreBody', 'sellStoreClose', 'easyRead', 'easyReadNote', 'easyReadList', 'easyReadClose', 'toast', 'queueStatus', 'readStatus', 'langToggle', 'langModal', 'langList',
    'salesForm', 'saleKg', 'saleKgError', 'salePrice', 'salePriceError', 'saleDate', 'saleDateError', 'saleFormError', 'salesStatus', 'salesSummary30', 'salesSummaryAll', 'salesList',
    'saleDelete', 'saleDeleteBody', 'saleDeleteError', 'saleDeleteClose', 'saleDeleteCancel', 'saleDeleteConfirm',
    'sharePricesBtn', 'priceShare', 'priceShareTitle', 'priceShareIntro', 'priceShareSummaryLabel', 'priceShareClose', 'priceShareSummary', 'priceShareLinks', 'priceShareStatus',
    'countdownStatus', 'homeCountdownSummary', 'plantingForm', 'plantingDate', 'plantingDateHelp', 'plantingDateError', 'plantingCropNote', 'plantingDaysField', 'plantingDays',
    'plantingDaysHelp', 'plantingDaysError', 'plantingFormError', 'plantingStatus', 'countdownList', 'countdownListTitle', 'countdownHeading', 'countdownSources',
    'plantingEdit', 'plantingEditForm', 'plantingEditLead', 'plantingEditDate', 'plantingEditDateError', 'plantingEditError', 'plantingEditClose', 'plantingEditCancel', 'plantingEditSave', 'plantingEditTitle',
    'plantingDelete', 'plantingDeleteBody', 'plantingDeleteError', 'plantingDeleteClose', 'plantingDeleteCancel', 'plantingDeleteConfirm', 'plantingDeleteTitle',
    'todayLines', 'todayTitle', 'todayCard',
    'backupCard', 'backupTitle', 'backupCreate', 'backupCopy', 'backupImport', 'backupPick', 'backupFile', 'backupOut', 'backupOutStatus', 'backupIn', 'backupInStatus', 'backupInError',
    'backupRestore', 'backupRestoreTitle', 'backupRestoreBody', 'backupRestoreClose', 'backupRestoreCancel', 'backupRestoreConfirm', 'backupRestoreError', 'backupMerge', 'backupReplace',
    'buyersTitle', 'buyersCount', 'buyersList', 'buyersStatus', 'buyerStatus', 'buyerForm', 'buyerName', 'buyerNameError', 'buyerPhone', 'buyerPhoneHelp', 'buyerPhoneError',
    'buyerCrop', 'buyerCropError', 'buyerNote', 'buyerNoteError', 'buyerFormError', 'saleBuyer', 'saleBuyerHelp',
    'buyerEdit', 'buyerEditTitle', 'buyerEditForm', 'buyerEditClose', 'buyerEditCancel', 'buyerEditSave', 'buyerEditName', 'buyerEditNameError', 'buyerEditPhone', 'buyerEditPhoneHelp', 'buyerEditPhoneError',
    'buyerEditCrop', 'buyerEditCropError', 'buyerEditNote', 'buyerEditNoteError', 'buyerEditError',
    'buyerDelete', 'buyerDeleteTitle', 'buyerDeleteBody', 'buyerDeleteError', 'buyerDeleteClose', 'buyerDeleteCancel', 'buyerDeleteConfirm',
    'view-home', 'view-guide', 'view-harvest', 'view-prices', 'view-sales', 'view-costs', 'view-countdown', 'view-surplus', 'view-about', 'view-save',
    'homeCostsSummary', 'openCosts', 'costsSummary', 'costsHeading', 'costForm', 'costsFormTitle', 'costAmount', 'costAmountError', 'costDate', 'costDateError',
    'costCropError', 'costTypeError', 'costFormError', 'costsStatus', 'costsProfit', 'profitTitle', 'costsListTitle', 'costsList',
    'costDelete', 'costDeleteTitle', 'costDeleteBody', 'costDeleteError', 'costDeleteClose', 'costDeleteCancel', 'costDeleteConfirm'];
  ids.forEach(function (id) { registry.set(id, makeEl(id)); });
  ['sellStore', 'easyRead', 'langModal', 'saleDelete', 'priceShare', 'plantingEdit', 'plantingDelete', 'backupRestore', 'buyerEdit', 'buyerDelete', 'costDelete'].forEach(function (id) { registry.get(id).hidden = true; });
  registry.get('plantingDaysField').hidden = true;
  ['view-guide', 'view-harvest', 'view-prices', 'view-sales', 'view-countdown', 'view-surplus', 'view-about', 'view-save'].forEach(function (id) { registry.get(id).hidden = true; });
  const sandbox = {
    console,
    document: {
      readyState: 'loading', hidden: false, activeElement: null, title: '',
      addEventListener() {},
      getElementById(id) { return registry.get(id) || null; },
      querySelector() { return null; }, querySelectorAll() { return []; },
      createElement(tag) { return makeEl('__' + tag); },
      documentElement: { lang: 'en', setAttribute() {}, classList: { add() {}, remove() {} } },
      body: { contains() { return true; }, appendChild() {}, removeChild() {} },
      head: { appendChild() {} }
    },
    navigator: { userAgent: '', onLine: true, languages: ['en'], language: 'en' },
    TextEncoder, TextDecoder,
    setTimeout: function () { return 0; }, clearTimeout: function () {}
  };
  sandbox.window = {
    navigator: sandbox.navigator,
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
  sandbox.File = function (parts, name, opts) { this.name = name; this.parts = parts; this.type = opts && opts.type; this.size = String(parts && parts[0] || '').length; };
  sandbox.Blob = function (parts, opts) { this.parts = parts; this.type = opts && opts.type; this.size = String(parts && parts[0] || '').length; };
  sandbox.URL = { createObjectURL: function (blob) { return 'blob:mavuno-test/' + String(blob && blob.size || 0); }, revokeObjectURL: function () {} };
  sandbox.FileReader = function () { this.result = ''; this.onload = null; this.onerror = null; };
  sandbox.FileReader.prototype.readAsText = function (file) { this.result = file && typeof file._text === 'string' ? file._text : ''; if (this.onload) this.onload(); };
  activeDoc = sandbox.document;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('prices-snapshot.js', 'utf8'), sandbox, { filename: 'prices-snapshot.js' });
  vm.runInContext(fs.readFileSync('app.js', 'utf8'), sandbox, { filename: 'app.js' });
  vm.runInContext(fs.readFileSync('lang-packs.js', 'utf8'), sandbox, { filename: 'lang-packs.js' });
  vm.runInContext('cacheElements();', sandbox, { filename: 'cacheElements' });
  sandbox.window.setTimeout = function (fn) { try { fn(); } catch (e) { /* ignore timer work in sandbox */ } return 1; };
  sandbox.window.clearTimeout = function () {};
  return {
    sandbox, store, el: function (id) { return registry.get(id); },
    run: function (code) { return vm.runInContext(code, sandbox); },
    js: function (expr) { return JSON.parse(vm.runInContext('JSON.stringify(' + expr + ')', sandbox)); }
  };
}

function sandboxChecks() {
  const today = todayISO();
  const ago = function (n) { return addDays(today, -n); };
  const sb = makeSandbox();
  const run = function (c) { return sb.run(c); };
  const js = function (e) { return sb.js(e); };
  const E = function (id) { return sb.el(id); };
  const T = function (k) { return tOf('en', k); };

  /* sanitizeCost and loadCosts */
  section('sandbox-cost-rules');
  const goodCost = { id: 'c-ok', crop: 'maize', type: 'seed', amount: 2500, date: today, at: 7 };
  let s = js('sanitizeCost(' + JSON.stringify(goodCost) + ')');
  ok(!!s && s.id === 'c-ok' && s.crop === 'maize' && s.type === 'seed' && s.amount === 2500 && s.date === today, 'sanitizeCost must keep a valid maize seed cost of 2,500 KES today');
  ok(js('sanitizeCost({crop:"beans",type:"seed",amount:10,date:"' + today + '"})') === null, 'sanitizeCost must refuse any crop other than maize or tomato');
  ok(js('sanitizeCost({crop:"tomato",type:"rent",amount:10,date:"' + today + '"})') === null, 'sanitizeCost must refuse an unknown cost type');
  [0, -5, 1.5, 1000001, 999999999].forEach(function (amt) {
    ok(js('sanitizeCost({crop:"maize",type:"labour",amount:' + amt + ',date:"' + today + '"})') === null, 'sanitizeCost must refuse amount ' + amt);
  });
  ok(js('sanitizeCost({crop:"maize",type:"labour",amount:1,date:"' + today + '"})').amount === 1, 'sanitizeCost must accept the smallest amount, 1 KES');
  ok(js('sanitizeCost({crop:"maize",type:"labour",amount:1000000,date:"' + today + '"})').amount === 1000000, 'sanitizeCost must accept the largest amount, 1,000,000 KES');
  ok(js('sanitizeCost({crop:"maize",type:"other",amount:50,date:"' + addDays(today, 1) + '"})') === null, 'sanitizeCost must refuse tomorrow (a future date)');
  ok(js('sanitizeCost({crop:"maize",type:"other",amount:50,date:"2026-13-40"})') === null, 'sanitizeCost must refuse an impossible date');
  const newId = js('sanitizeCost({crop:"tomato",type:"transport",amount:300,date:"' + today + '"})');
  ok(/^c-[a-z0-9-]+$/i.test(newId.id), 'sanitizeCost must give a missing id a fresh c- id');
  sb.store.set('mavuno.v1.costs', JSON.stringify([goodCost, { crop: 'beans', type: 'seed', amount: 1, date: today }, { crop: 'tomato', type: 'labour', amount: 500, date: ago(3), id: 'c-2', at: 3 }, 'junk', null]));
  const loaded = js('loadCosts()');
  ok(loaded.length === 2 && loaded[0].id === 'c-ok' && loaded[1].id === 'c-2', 'loadCosts must keep only valid cost records');
  sb.store.set('mavuno.v1.costs', '{"not":"array"}');
  ok(js('loadCosts()').length === 0, 'loadCosts must return an empty list for non-array storage');
  const manyCosts = [];
  for (let i = 0; i < 510; i++) manyCosts.push({ id: 'c-' + i, crop: 'maize', type: 'seed', amount: 10, date: ago(i % 20), at: i });
  sb.store.set('mavuno.v1.costs', JSON.stringify(manyCosts));
  const cap = js('loadCosts()');
  ok(cap.length === 500 && cap[0].id === 'c-10' && cap[499].id === 'c-509', 'loadCosts must cap stored costs at the last 500 records');

  /* sortedCosts, costsSummary and profit totals with fake data */
  section('sandbox-totals-profit');
  const sortIn = [{ id: 'c-a', date: ago(2), at: 5 }, { id: 'c-b', date: today, at: 1 }, { id: 'c-c', date: today, at: 9 }, { id: 'c-d', date: ago(31), at: 99 }];
  const sorted = js('sortedCosts(' + JSON.stringify(sortIn) + ')');
  ok(sorted.length === 4 && sorted[0].id === 'c-c' && sorted[1].id === 'c-b' && sorted[2].id === 'c-a' && sorted[3].id === 'c-d', 'sortedCosts must put the newest date first and break ties with the newest saved record');
  ok(sortIn[0].id === 'c-a', 'sortedCosts must not reorder the stored array in place');

  const emptySum = js('costsSummary([], "' + today + '")');
  ok(emptySum.recent.n === 0 && emptySum.recent.kes === 0 && emptySum.all.n === 0 && emptySum.all.kes === 0 && emptySum.from === ago(29) && emptySum.today === today, 'costsSummary on no costs must be empty and set the window to today minus 29 days through today');
  const oneSum = js('costsSummary([{id:"c-1",crop:"maize",type:"seed",amount:2500,date:"' + today + '"}], "' + today + '")');
  ok(oneSum.recent.n === 1 && oneSum.recent.kes === 2500 && oneSum.all.n === 1 && oneSum.all.kes === 2500, 'costsSummary on one cost today must count it in both periods');
  const boundary = [
    { id: 'c-t', crop: 'maize', type: 'seed', amount: 1000, date: today },
    { id: 'c-29', crop: 'maize', type: 'labour', amount: 2000, date: ago(29) },
    { id: 'c-30', crop: 'maize', type: 'transport', amount: 4000, date: ago(30) },
    { id: 'c-60', crop: 'tomato', type: 'other', amount: 8000, date: ago(60) }
  ];
  const bSum = js('costsSummary(' + JSON.stringify(boundary) + ', "' + today + '")');
  ok(bSum.recent.n === 2 && bSum.recent.kes === 3000, 'last 30 days must include today and 29 days ago, and exclude 30 days ago (got ' + JSON.stringify(bSum.recent) + ')');
  ok(bSum.all.n === 4 && bSum.all.kes === 15000, 'all time totals must include every cost, including older than 30 days (got ' + JSON.stringify(bSum.all) + ')');
  ok(js('costsSummary([{id:"x",crop:"maize",type:"seed",amount:777,date:"' + addDays(today, 2) + '"}], "' + today + '").recent.n') === 0, 'a future-dated record must never count in the last 30 days');

  const sales = [
    { id: 's-1', crop: 'maize', kg: 20, price: 60, date: ago(10), at: 1 },
    { id: 's-2', crop: 'maize', kg: 5, price: 40, date: ago(2), at: 2 },
    { id: 's-3', crop: 'tomato', kg: 10, price: 30, date: ago(1), at: 3 }
  ];
  const costs = [
    { id: 'c-1', crop: 'maize', type: 'seed', amount: 2500, date: ago(5), at: 1 },
    { id: 'c-2', crop: 'maize', type: 'labour', amount: 500, date: today, at: 2 },
    { id: 'c-3', crop: 'tomato', type: 'transport', amount: 1000, date: ago(3), at: 3 }
  ];
  let p = js('cropProfitTotals("maize", ' + JSON.stringify(sales) + ', ' + JSON.stringify(costs) + ', "' + today + '")');
  ok(p.hasSale === true && p.hasCost === true && p.moneyIn === 1400 && p.moneyOut === 3000 && p.diff === -1600 && p.saleCount === 2 && p.costCount === 2, 'maize with both sides must total money in 1,400, money out 3,000 and difference -1,600 (got ' + JSON.stringify(p) + ')');
  ok(p.from === ago(10) && p.to === today, 'the profit period must be the real earliest and latest record dates (got ' + p.from + '..' + p.to + ')');
  p = js('cropProfitTotals("tomato", ' + JSON.stringify(sales) + ', ' + JSON.stringify(costs) + ', "' + today + '")');
  ok(p.hasSale === true && p.hasCost === true && p.moneyIn === 300 && p.moneyOut === 1000 && p.diff === -700 && p.from === ago(3) && p.to === ago(1) && p.saleCount === 1 && p.costCount === 1, 'tomato with both sides must total 300 in, 1,000 out, -700, period 3 days ago to yesterday');
  p = js('cropProfitTotals("tomato", ' + JSON.stringify(sales) + ', [], "' + today + '")');
  ok(p.hasSale === true && p.hasCost === false && p.moneyIn === 300 && p.moneyOut === 0 && p.costCount === 0 && p.from === ago(1) && p.to === ago(1), 'missing cost: hasCost must be false and money out must be 0, not invented');
  p = js('cropProfitTotals("tomato", [], ' + JSON.stringify(costs) + ', "' + today + '")');
  ok(p.hasSale === false && p.hasCost === true && p.moneyIn === 0 && p.moneyOut === 1000 && p.saleCount === 0 && p.from === ago(3) && p.to === ago(3), 'missing sale: hasSale must be false and money in must be 0, not invented');
  p = js('cropProfitTotals("maize", [], [], "' + today + '")');
  ok(p.hasSale === false && p.hasCost === false && p.from === '' && p.to === '' && p.diff === 0, 'no records: both sides false and no period');
  ok(js('costDiffText(1600)') === '+1,600' && js('costDiffText(-1600)') === '-1,600' && js('costDiffText(0)') === '0' && js('costDiffText(1000000)') === '+1,000,000', 'costDiffText must format positive, negative, zero and large differences');

  /* profit HTML rules */
  section('sandbox-profit-html');
  run('state.lang = "en"; state.sales = ' + JSON.stringify(sales) + '; state.costs = ' + JSON.stringify(costs) + ';');
  let h = run('cropProfitHtml("maize", { showEmpty: true })');
  ok(h.indexOf('data-profit-in="1400"') !== -1 && h.indexOf('data-profit-out="3000"') !== -1 && h.indexOf('data-profit-diff="-1600"') !== -1 && h.indexOf('data-profit-from="' + ago(10) + '"') !== -1 && h.indexOf('data-profit-to="' + today + '"') !== -1, 'profit HTML for maize must carry the real in/out/diff and period dates');
  ok(h.indexOf(fill(T('costs.profitLine'), { moneyIn: '1,400', moneyOut: '3,000', diff: '-1,600' })) !== -1 && h.indexOf(fill(T('costs.profitPeriod'), { from: fmtDateLocal(ago(10)), to: fmtDateLocal(today) })) !== -1, 'profit HTML for maize must show the filled line and period in English');
  ok(h.indexOf('profit-missing') === -1, 'profit HTML with both sides must not show a missing-side sentence');
  ok(run('cropProfitHtml("maize", { showEmpty: false })').indexOf('profit-line') !== -1, 'the price screen profit uses the same line when both sides exist');
  run('state.sales = [];');
  h = run('cropProfitHtml("maize", { showEmpty: true })');
  ok(h.indexOf('data-profit-missing="sale"') !== -1 && h.indexOf(fill(T('costs.profitMissingSale'), { crop: T('crops.maize') })) !== -1 && h.indexOf('profit-box') === -1 && h.indexOf('profit-line') === -1, 'missing sale must show only the sentence naming the missing sale, no numbers');
  ok(run('cropProfitHtml("maize", { showEmpty: false })').indexOf('data-profit-missing="sale"') !== -1, 'the price screen must show the missing-sale sentence when a cost exists without a sale');
  run('state.sales = ' + JSON.stringify(sales) + '; state.costs = [];');
  h = run('cropProfitHtml("maize", { showEmpty: true })');
  ok(h.indexOf('data-profit-missing="cost"') !== -1 && h.indexOf(fill(T('costs.profitMissingCost'), { crop: T('crops.maize') })) !== -1 && h.indexOf('profit-box') === -1, 'missing cost must show only the sentence naming the missing cost, no numbers');
  ok(run('cropProfitHtml("maize", { showEmpty: false })').indexOf('data-profit-missing="cost"') !== -1, 'the price screen must show the missing-cost sentence when a sale exists without a cost');
  run('state.sales = []; state.costs = [];');
  ok(run('cropProfitHtml("maize", { showEmpty: false })') === '', 'the price screen must show nothing for a crop with neither a sale nor a cost');
  h = run('cropProfitHtml("maize", { showEmpty: true })');
  ok(h.indexOf('data-profit-missing="both"') !== -1 && h.indexOf(fill(T('costs.profitMissingBoth'), { crop: T('crops.maize') })) !== -1 && h.indexOf('profit-box') === -1, 'My costs must say plainly when both sides are missing');

  /* rendering: empty state and live saved flow */
  section('sandbox-costs-render');
  sb.store.set('mavuno.v1.costs', '[]');
  run('state.sales = []; state.costs = []; state.costCrop = "maize"; state.costType = "seed"; renderCosts();');
  let sumHtml = E('costsSummary').innerHTML, listHtml = E('costsList').innerHTML, homeHtml = E('homeCostsSummary').innerHTML, profHtml = E('costsProfit').innerHTML;
  ok(sumHtml.indexOf(T('costs.emptyTitle')) !== -1 && sumHtml.indexOf(T('costs.emptyBody')) !== -1 && sumHtml.indexOf('data-total') === -1 && sumHtml.indexOf('KES 0') === -1, 'empty My costs must say nothing is recorded yet and show no 0 total');
  ok(listHtml.indexOf(T('costs.emptyTitle')) !== -1 && listHtml.indexOf(T('costs.addFirst')) !== -1 && listHtml.indexOf('cost-row') === -1, 'empty list must show the plain empty state and an add-first button');
  ok(homeHtml.indexOf(T('costs.homeEmpty')) !== -1 && homeHtml.indexOf('KES') === -1, 'Home empty summary must say no costs recorded yet and show no number');
  ok(profHtml.indexOf('data-profit-missing="both"') !== -1 && profHtml.indexOf('data-profit-in') === -1 && profHtml.indexOf('data-profit-crop="maize"') !== -1 && profHtml.indexOf('data-profit-crop="tomato"') !== -1, 'My costs must show a both-missing sentence for both crops and no invented profit');

  /* invalid submissions save nothing */
  function submit() { run('handleCostSubmit({ preventDefault: function () {} });'); }
  function fillForm(crop, type, amount, date) {
    run('state.costCrop = ' + JSON.stringify(crop) + '; state.costType = ' + JSON.stringify(type) + ';');
    E('costAmount').value = amount; E('costDate').value = date;
  }
  function clearErrors() { ['costAmountError', 'costDateError', 'costCropError', 'costTypeError', 'costFormError'].forEach(function (id) { E(id).hidden = true; E(id).textContent = ''; }); }
  fillForm('maize', 'seed', '', today); clearErrors(); submit();
  ok(E('costAmountError').hidden === false && E('costAmountError').textContent === T('costs.errAmount') && sb.sandbox.document.activeElement === E('costAmount') && E('costsList').innerHTML.indexOf('cost-row') === -1 && (sb.store.get('mavuno.v1.costs') || '[]') === '[]', 'an empty amount must show the amount message, focus the amount field and save nothing');
  ['abc', '0', '1000001', '12.5', '-3'].forEach(function (bad) {
    fillForm('maize', 'seed', bad, today); clearErrors(); submit();
    ok(E('costAmountError').hidden === false && E('costAmountError').textContent === T('costs.errAmount') && (sb.store.get('mavuno.v1.costs') || '[]') === '[]', 'amount "' + bad + '" must be refused with the amount message and nothing saved');
  });
  ok(E('costsStatus').textContent === '', 'a refused cost must not announce "Cost saved"');
  fillForm('maize', 'seed', '2500', addDays(today, 1)); clearErrors(); submit();
  ok(E('costDateError').hidden === false && E('costDateError').textContent === T('costs.errDate') && sb.sandbox.document.activeElement === E('costDate') && (sb.store.get('mavuno.v1.costs') || '[]') === '[]', 'a future date must be refused with the date message, focus the date field and save nothing');
  fillForm('maize', 'seed', '2500', '2026-02-30'); clearErrors(); submit();
  ok(E('costDateError').hidden === false && E('costDateError').textContent === T('costs.errDate') && (sb.store.get('mavuno.v1.costs') || '[]') === '[]', 'an impossible date must be refused and save nothing');
  fillForm('beans', 'seed', '2500', today); clearErrors(); submit();
  ok(E('costCropError').hidden === false && E('costCropError').textContent === T('costs.errCrop') && (sb.store.get('mavuno.v1.costs') || '[]') === '[]', 'an unknown crop must be refused with the crop message and save nothing');
  fillForm('maize', 'rent', '2500', today); clearErrors(); submit();
  ok(E('costTypeError').hidden === false && E('costTypeError').textContent === T('costs.errType') && (sb.store.get('mavuno.v1.costs') || '[]') === '[]', 'an unknown cost type must be refused with the type message and save nothing');

  /* add: one cost with a chosen date, then default today, then boundary costs */
  fillForm('maize', 'labour', '2500', ago(4)); clearErrors(); submit();
  let stored = js('state.costs');
  ok(stored.length === 1 && stored[0].crop === 'maize' && stored[0].type === 'labour' && stored[0].amount === 2500 && stored[0].date === ago(4) && /^c-[a-z0-9-]+$/i.test(stored[0].id) && stored[0].at > 0, 'saving a maize labour cost of 2,500 KES four days ago must store the exact record');
  ok(E('costAmount').value === '' && E('costDate').value === today, 'after saving, the amount must clear and the date must go back to today');
  ok(E('costsStatus').textContent === T('costs.saved') && E('costsStatus').hidden === false, 'saving must announce "Cost saved" in the polite status region');
  let sumText = E('costsSummary').innerHTML;
  ok(sumText.indexOf(fill(T('costs.totalLine'), { total: '2,500' })) !== -1 && sumText.indexOf(T('costs.countOne')) !== -1 && sumText.indexOf(fill(T('costs.noneRecent'), {})) === -1, 'with one recent cost the totals must show 2,500 KES, 1 cost, in both periods');
  ok(E('costsList').innerHTML.indexOf('data-cost-id="' + stored[0].id + '"') !== -1 && E('costsList').innerHTML.indexOf('2,500') !== -1 && E('costsList').innerHTML.indexOf(T('costs.type.labour')) !== -1 && E('costsList').innerHTML.indexOf(T('crops.maize')) !== -1 && E('costsList').innerHTML.indexOf(fill(T('costs.deleteAria'), { type: T('costs.type.labour'), crop: T('crops.maize'), amount: '2,500', date: fmtDateLocal(ago(4)) })) !== -1, 'the saved row must show amount, crop, type, date and a labelled delete button');
  ok(E('homeCostsSummary').innerHTML.indexOf(fill(T('costs.homeSummary'), { total: '2,500' })) !== -1, 'Home must show the all-time costs total');

  fillForm('tomato', 'transport', '4000', ago(30)); clearErrors(); submit();
  fillForm('maize', 'seed', '1000', ago(29)); clearErrors(); submit();
  fillForm('maize', 'other', '50', ''); clearErrors(); submit();
  stored = js('state.costs');
  ok(stored.length === 4 && stored[3].amount === 50 && stored[3].date === today, 'an empty date must default to today');
  sumText = E('costsSummary').innerHTML;
  ok(sumText.indexOf('data-total="recent" data-total-count="3" data-total-amount="3550"') !== -1, 'last 30 days must count the cost today, 4 days ago and 29 days ago, but not 30 days ago (3 costs, 3,550 KES)');
  ok(sumText.indexOf('data-total="all" data-total-count="4" data-total-amount="7550"') !== -1, 'all time must count all four costs (7,550 KES)');
  listHtml = E('costsList').innerHTML;
  const order = stored.map(function (c) { return listHtml.indexOf('data-cost-id="' + c.id + '"'); });
  ok(order[3] < order[0] && order[0] < order[2] && order[2] < order[1], 'the list must show newest first: today, 4 days ago, 29 days ago, 30 days ago');
  run('state.sales = []');
  ok(E('costsProfit').innerHTML.indexOf('data-profit-missing="sale"') !== -1 && E('costsProfit').innerHTML.indexOf(fill(T('costs.profitMissingSale'), { crop: T('crops.maize') })) !== -1 && E('costsProfit').innerHTML.indexOf('data-profit-diff') === -1 && E('costsProfit').innerHTML.indexOf('data-profit-in') === -1, 'with costs and no sales My costs must name the sale as the missing side for that crop and never show a profit number');
  run('state.sales = ' + JSON.stringify([{ id: 's-m', crop: 'maize', kg: 30, price: 55, date: ago(6), at: 1 }]) + '; renderCosts();');
  const prof = E('costsProfit').innerHTML;
  ok(prof.indexOf('data-profit-crop="maize"') !== -1 && prof.indexOf('data-profit-in="1650"') !== -1 && prof.indexOf('data-profit-out="3550"') !== -1 && prof.indexOf('data-profit-diff="-1900"') !== -1 && prof.indexOf('data-profit-from="' + ago(29) + '"') !== -1 && prof.indexOf('data-profit-to="' + today + '"') !== -1 && prof.indexOf(fill(T('costs.profitPeriod'), { from: fmtDateLocal(ago(29)), to: fmtDateLocal(today) })) !== -1, 'with a maize sale and maize costs, the profit line must show money in 1,650, money out 3,550, difference -1,900 over the real dates');
  ok(prof.indexOf('data-profit-missing="sale"') !== -1 && prof.indexOf('data-profit-crop="tomato"') !== -1, 'tomato (cost only) must show the missing-sale sentence');

  /* a cost dated today only: single-day period sentence */
  run('state.costs = ' + JSON.stringify([{ id: 'c-only', crop: 'maize', type: 'seed', amount: 1000, date: today, at: 1 }]) + '; state.sales = ' + JSON.stringify([{ id: 's-only', crop: 'maize', kg: 10, price: 60, date: today, at: 1 }]) + '; renderCosts();');
  ok(E('costsProfit').innerHTML.indexOf(fill(T('costs.profitPeriodOne'), { date: fmtDateLocal(today) })) !== -1 && E('costsProfit').innerHTML.indexOf('data-profit-diff="-400"') !== -1, 'when every record falls on one date the period must be the single-date sentence');

  /* storage failure writes nothing */
  section('sandbox-costs-storage');
  run('state.costs = ' + JSON.stringify(boundary.slice(0, 1)) + '; renderCosts();');
  const beforeCosts = sb.store.get('mavuno.v1.costs');
  const realSet = sb.sandbox.window.localStorage.setItem;
  sb.sandbox.window.localStorage.setItem = function () { throw new Error('quota'); };
  sb.sandbox.localStorage.setItem = sb.sandbox.window.localStorage.setItem;
  fillForm('maize', 'seed', '999', today); clearErrors(); submit();
  ok(E('costFormError').hidden === false && E('costFormError').textContent === tOf('en', 'common.storageError') && js('state.costs').length === 1 && sb.store.get('mavuno.v1.costs') === beforeCosts, 'if storage refuses the write, the form must show the storage error and keep the old list');
  const victim = js('state.costs')[0];
  run('openCostDelete(' + JSON.stringify(victim.id) + ', null); state.costDeleteId = ' + JSON.stringify(victim.id) + ';');
  run('confirmCostDelete();');
  ok(E('costDeleteError').hidden === false && E('costDeleteError').textContent === tOf('en', 'common.storageError') && js('state.costs').length === 1 && E('costDelete').hidden === false, 'if storage refuses a delete, the sheet must show the storage error and keep the cost');
  sb.sandbox.window.localStorage.setItem = realSet;
  sb.sandbox.localStorage.setItem = realSet;
  run('closeCostDelete(false);');

  /* delete sheet: focus, body, cancel, confirm */
  section('sandbox-costs-delete');
  run('state.costs = ' + JSON.stringify([{ id: 'c-d1', crop: 'tomato', type: 'transport', amount: 4000, date: ago(30), at: 1 }, { id: 'c-d2', crop: 'maize', type: 'seed', amount: 1200, date: ago(1), at: 2 }]) + '; renderCosts();');
  E('costDeleteCancel')._focusCount = 0; E('costDeleteConfirm')._focusCount = 0;
  const trigger = { focus: function () { this.focused = (this.focused || 0) + 1; } };
  run('window.__costTrigger = null;', '');
  sb.sandbox.__costTrigger = trigger;
  run('openCostDelete("c-d1", __costTrigger);');
  ok(E('costDelete').hidden === false && js('state.costDeleteId') === 'c-d1' && E('costDeleteBody').textContent === fill(T('costs.confirmBody'), { type: T('costs.type.transport'), crop: T('crops.tomato'), amount: '4,000', date: fmtDateLocal(ago(30)) }), 'opening Delete must name the cost type, crop, amount and date in the sheet');
  ok(E('costDeleteCancel')._focusCount === 1 && E('costDeleteConfirm')._focusCount === 0, 'Keep cost must be focused first');
  run('closeCostDelete(true);');
  ok(E('costDelete').hidden === true && js('state.costDeleteId') === null && trigger.focused === 1 && js('state.costs').length === 2, 'Escape/Keep cost must close the sheet, restore focus to the opener and delete nothing');
  run('openCostDelete("c-d1", __costTrigger); closeCostDelete(false);');
  ok(trigger.focused === 1 && E('costDelete').hidden === true, 'closing without focus restore (tab change) must not move focus');
  run('openCostDelete("c-d1", __costTrigger); confirmCostDelete();');
  const afterDel = js('state.costs');
  ok(afterDel.length === 1 && afterDel[0].id === 'c-d2' && JSON.parse(sb.store.get('mavuno.v1.costs')).length === 1, 'confirming delete must remove only that cost from state and storage');
  ok(E('costDelete').hidden === true && E('costsStatus').textContent === T('costs.deleted') && E('costsListTitle')._focusCount >= 1 && E('costsList').innerHTML.indexOf('c-d1') === -1 && E('costsList').innerHTML.indexOf('c-d2') !== -1, 'delete must announce "Cost deleted", focus the list heading and update the list');
  run('openCostDelete("c-d2", __costTrigger); confirmCostDelete();');
  ok(js('state.costs').length === 0 && E('costsList').innerHTML.indexOf(T('costs.emptyTitle')) !== -1 && E('costsSummary').innerHTML.indexOf(T('costs.emptyBody')) !== -1 && E('homeCostsSummary').innerHTML.indexOf(T('costs.homeEmpty')) !== -1, 'deleting the last cost must restore the honest empty states on My costs and Home');
  ok(JSON.parse(sb.store.get('mavuno.v1.costs')).length === 0, 'deleting the last cost must store an empty list, not a missing key');

  /* backup version 4 with costs */
  section('sandbox-backup');
  run('state.costs = ' + JSON.stringify([{ id: 'c-b1', crop: 'maize', type: 'seed', amount: 2500, date: ago(3), at: 1 }, { id: 'c-b2', crop: 'tomato', type: 'labour', amount: 800, date: today, at: 2 }]) + '; state.sales = ' + JSON.stringify(sales) + '; state.buyers = [{ id: "b-1", name: "Zawadi", phone: "", crop: "", note: "", at: 1 }];');
  const built = JSON.parse(run('buildBackupText()'));
  ok(built.app === 'Mavuno' && built.version === 4 && Array.isArray(built.data.costs) && built.data.costs.length === 2 && built.data.costs[0].id === 'c-b1', 'buildBackupText must write version 4 with the costs list');
  const bc = js('backupCounts(' + JSON.stringify(built.data) + ')');
  ok(bc.costs === 2 && bc.buyers === 1 && bc.total === built.data.prices.length + built.data.posts.length + built.data.harvests.length + built.data.sales.length + built.data.plantings.length + 1 + 2, 'backupCounts must count costs in the total and on their own');
  const parsed = js('parseBackup(' + JSON.stringify(JSON.stringify(built)) + ')');
  ok(parsed.version === 4 && parsed.counts.costs === 2 && parsed.data.costs.length === 2 && parsed.counts.total === bc.total, 'parseBackup must accept version 4 and count its costs');
  const v4NoCosts = JSON.parse(JSON.stringify(built)); delete v4NoCosts.data.costs;
  ok(js('parseBackup(' + JSON.stringify(JSON.stringify(v4NoCosts)) + ')') === null, 'a version 4 backup without a costs list must be refused');
  const v5 = JSON.parse(JSON.stringify(built)); v5.version = 5;
  ok(js('parseBackup(' + JSON.stringify(JSON.stringify(v5)) + ')') === null, 'an unknown backup version 5 must be refused');
  const v0 = JSON.parse(JSON.stringify(built)); v0.version = 0;
  ok(js('parseBackup(' + JSON.stringify(JSON.stringify(v0)) + ')') === null, 'backup version 0 must be refused');
  const v4Junk = JSON.parse(JSON.stringify(built));
  v4Junk.data.costs.push({ crop: 'beans', type: 'seed', amount: 5, date: today }, { crop: 'maize', type: 'seed', amount: 0, date: today }, { crop: 'maize', type: 'seed', amount: 5, date: addDays(today, 1) });
  const pj = js('parseBackup(' + JSON.stringify(JSON.stringify(v4Junk)) + ')');
  ok(pj && pj.data.costs.length === 2 && pj.counts.costs === 2, 'parseBackup must drop invalid cost records and count only the valid ones');
  [1, 2, 3].forEach(function (ver) {
    const old = JSON.parse(JSON.stringify(built)); old.version = ver; delete old.data.costs; if (ver === 1) { delete old.data.sales; delete old.data.plantings; }
    const oldP = js('parseBackup(' + JSON.stringify(JSON.stringify(old)) + ')');
    ok(!!oldP && oldP.version === ver && Array.isArray(oldP.data.costs) && oldP.data.costs.length === 0 && oldP.counts.costs === 0, 'a version ' + ver + ' backup without costs must restore cleanly with an empty costs list');
  });

  /* applyBackup merge, replace, rollback */
  sb.store.clear();
  run('state.prices = []; state.posts = []; state.harvests = []; state.plantings = []; state.buyers = []; state.sales = []; state.costs = [{ id: "c-keep", crop: "maize", type: "seed", amount: 111, date: "' + today + '", at: 1 }];');
  run('var __bk = parseBackup(' + JSON.stringify(JSON.stringify(built)) + ');');
  let r = js('applyBackup(__bk, "merge")');
  ok(r.status === 'ok' && r.mode === 'merge' && js('state.costs').length === 3 && JSON.parse(sb.store.get('mavuno.v1.costs')).length === 3 && JSON.parse(sb.store.get('mavuno.v1.costs')).some(function (c) { return c.id === 'c-keep'; }), 'merge restore must keep the existing cost and add both backup costs');
  r = js('applyBackup(__bk, "merge")');
  ok(js('state.costs').length === 3, 'merging the same backup twice must not duplicate costs (merge by id)');
  run('state.costs = [{ id: "c-old", crop: "maize", type: "seed", amount: 50, date: "' + today + '", at: 1 }];');
  r = js('applyBackup(__bk, "replace")');
  const rep = js('state.costs');
  ok(r.status === 'ok' && r.mode === 'replace' && rep.length === 2 && rep[0].id === 'c-b1' && rep[1].id === 'c-b2' && JSON.parse(sb.store.get('mavuno.v1.costs')).length === 2 && !JSON.parse(sb.store.get('mavuno.v1.costs')).some(function (c) { return c.id === 'c-old'; }), 'replace restore must swap the costs list for the backup costs');
  ok(r.added === bc.total && r.total === bc.total, 'replace restore must report the backup total including costs');
  const keepBefore = sb.store.get('mavuno.v1.costs');
  sb.sandbox.window.localStorage.setItem = function () { throw new Error('quota'); };
  sb.sandbox.localStorage.setItem = sb.sandbox.window.localStorage.setItem;
  r = js('applyBackup(__bk, "merge")');
  sb.sandbox.window.localStorage.setItem = realSet;
  sb.sandbox.localStorage.setItem = realSet;
  ok(r.status === 'storage', 'a storage failure during restore must be reported');
  ok(sb.store.get('mavuno.v1.costs') === keepBefore, 'a failed restore must leave the saved costs key unchanged');
  const v1 = JSON.parse(JSON.stringify(built)); v1.version = 1; delete v1.data.costs; delete v1.data.sales; delete v1.data.plantings; delete v1.data.buyers;
  run('state.costs = [{ id: "c-keep", crop: "maize", type: "seed", amount: 111, date: "' + today + '", at: 1 }];');
  run('var __bk1 = parseBackup(' + JSON.stringify(JSON.stringify(v1)) + '); var __r1 = applyBackup(__bk1, "merge");');
  ok(js('__r1.status') === 'ok' && js('state.costs').length === 1 && js('state.costs')[0].id === 'c-keep', 'restoring an old version 1 backup in merge mode must leave existing costs untouched');

  /* backup with no costs key in state and renderCosts after applyLanguage does not throw */
  section('sandbox-costs-views');
  run('state.lang = "sw"; applyLanguage();');
  ok(E('costsSummary').innerHTML.indexOf(tOf('sw', 'costs.emptyTitle')) !== -1 || js('state.costs').length > 0, 'switching language must re-render the costs screen in Kiswahili');
  run('setTab("costs", { focus: false, scroll: false });');
  ok(E('view-costs').hidden === false && E('view-home').hidden === true, 'setTab("costs") must show My costs and hide Home');
  run('setTab("home", { focus: false, scroll: false }); state.lang = "en"; applyLanguage();');
}
function fmtDateLocal(iso) {
  const p = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return p[2] + ' ' + months[p[1] - 1] + ' ' + p[0];
}
module.exports = { makeSandbox: makeSandbox, sandboxChecks: sandboxChecks };

/* ======================= Round 24: real-browser half ======================= */
const PREVIEW_BASE = 'https://damaker1291-mavuno-sand.freecode.build/';
const DESK_VIEWPORTS = [['w768', 768, 900], ['w1280', 1280, 900], ['w1440', 1440, 900]];
const SHOTS_PER_LANG = 3, DESK_SHOTS = 1, MOBILE_SCREENS_PER_LANG = 4, MIN_WALK_STOPS = 24;

function readJson(p) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return null; } }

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
   document-relative position (fixed bars pinned top/bottom). */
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

async function poll(page, fn, arg, timeout) {
  const end = Date.now() + (timeout || 5000);
  while (Date.now() < end) {
    try { if (await page.evaluate(fn, arg)) return true; } catch (e) { /* retry */ }
    await page.waitForTimeout(40);
  }
  return false;
}

async function gotoView(page, view) {
  await page.click('#tabbar .tab[data-tab="' + view + '"]');
  await page.waitForSelector('#view-' + view + ':not([hidden])', { timeout: 5000 });
  await page.waitForTimeout(80);
}

async function tabWalk(page, max) {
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

function fmtDateLang(months, iso) {
  const p = String(iso).split('-').map(Number);
  if (!Array.isArray(months) || months.length !== 12) return '(missing local month names)';
  return p[2] + ' ' + months[p[1] - 1] + ' ' + p[0];
}

/* ---------------- read the My costs screen from inside the page ---------------- */
function readCostStateInPage() {
  function txt(id) { const el = document.getElementById(id); return el ? (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function err(id) { const el = document.getElementById(id); return el ? { hidden: !!el.hidden, text: (el.textContent || '').trim() } : null; }
  const view = document.getElementById('view-costs');
  let stored = [];
  try { stored = JSON.parse(localStorage.getItem('mavuno.v1.costs') || '[]'); } catch (e) { stored = []; }
  const rows = Array.from(document.querySelectorAll('#costsList [data-cost-id]'));
  function tot(el) { return el ? { count: Number(el.getAttribute('data-total-count')), amount: el.getAttribute('data-total-amount'), text: (el.innerText || '').replace(/\s+/g, ' ').trim() } : null; }
  const recent = document.querySelector('#costsSummary [data-total="recent"]');
  const all = document.querySelector('#costsSummary [data-total="all"]');
  const none = document.querySelector('#costsSummary .is-none[data-total="recent"]');
  function small(sel) {
    const b = [];
    document.querySelectorAll(sel).forEach(function (el) {
      if (el.closest('[hidden]')) return;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      if (r.height < 47.5) b.push(((el.id || el.className || el.tagName) + '').slice(0, 30) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
    });
    return b;
  }
  const a = document.activeElement;
  const sheetEl = document.getElementById('costDelete');
  let sheet = { hidden: true };
  if (sheetEl && !sheetEl.hidden) {
    const card = sheetEl.querySelector('.sheet') || sheetEl;
    const q = card.getBoundingClientRect();
    const buttons = Array.from(sheetEl.querySelectorAll('button')).filter(function (el) { return !el.closest('[hidden]'); }).map(function (el) { const r = el.getBoundingClientRect(); return { id: el.id, w: Math.round(r.width), h: Math.round(r.height) }; });
    sheet = { hidden: false, fits: q.top >= -1 && q.bottom <= window.innerHeight + 1 && q.left >= -1 && q.right <= window.innerWidth + 1, buttons: buttons, body: txt('costDeleteBody'), error: txt('costDeleteError') };
  }
  return {
    viewShown: !!view && !view.hidden, homeHidden: !!document.getElementById('view-home') && document.getElementById('view-home').hidden,
    stored: stored,
    rows: rows.map(function (el) { return { id: el.getAttribute('data-cost-id'), text: (el.innerText || '').replace(/\s+/g, ' ').trim() }; }),
    listText: txt('costsList'),
    summaryHtml: (document.getElementById('costsSummary') || {}).innerHTML || '',
    summaryText: txt('costsSummary'),
    recent: tot(recent), all: tot(all), recentNone: !!none,
    home: txt('homeCostsSummary'),
    profitHtml: (document.getElementById('costsProfit') || {}).innerHTML || '',
    status: txt('costsStatus'), statusHidden: !!(document.getElementById('costsStatus') || {}).hidden,
    errAmount: err('costAmountError'), errDate: err('costDateError'), errCrop: err('costCropError'), errType: err('costTypeError'), errForm: err('costFormError'),
    activeId: a && a.id ? a.id : '', activeDelete: a && a.getAttribute ? (a.getAttribute('data-delete-cost') || '') : '',
    amountValue: (document.getElementById('costAmount') || {}).value, dateValue: (document.getElementById('costDate') || {}).value,
    docW: document.documentElement.scrollWidth, vw: window.innerWidth,
    smallTargets: small('#view-costs button, #view-costs input'),
    sheet: sheet
  };
}

function readProfitInPage(sel) {
  const root = document.querySelector(sel);
  if (!root) return { found: false, crops: {} };
  const crops = {};
  root.querySelectorAll('[data-profit-crop]').forEach(function (el) {
    const box = el.querySelector('[data-profit-in]');
    const miss = el.querySelector('[data-profit-missing]');
    crops[el.getAttribute('data-profit-crop')] = {
      text: (el.innerText || '').replace(/\s+/g, ' ').trim(),
      in: box ? box.getAttribute('data-profit-in') : null, out: box ? box.getAttribute('data-profit-out') : null, diff: box ? box.getAttribute('data-profit-diff') : null,
      from: box ? box.getAttribute('data-profit-from') : null, to: box ? box.getAttribute('data-profit-to') : null,
      missing: miss ? miss.getAttribute('data-profit-missing') : null,
      missingText: miss ? (miss.innerText || '').replace(/\s+/g, ' ').trim() : ''
    };
  });
  return { found: true, crops: crops, html: root.innerHTML };
}

/* ---------------- the flow (one language) ---------------- */
async function runLangFlow(browser, base, lang, shotDir, makeContext, watchErrors) {
  const rec = { steps: [], flow: {}, pairs: [], screens: { mobile: 0, desktop: 0 }, walks: [], focusBad: [], orderBad: [], headings: [], imgs: [], labels: [], names: [], overflow: [], errors: [], shots: [] };
  const T = function (k) { return tOf(lang, k); };
  const F = function (k, v) { return fill(T(k), v); };
  function step(name, cond, detail) { rec.steps.push({ step: name, ok: !!cond, detail: lang + ' ' + name + ': ' + detail }); }
  function absorb(label, a) {
    a.pairs.forEach(function (p) {
      const key = p.fg + '|' + p.bg + '|' + (p.large ? 'L' : 'N');
      const ex = rec.pairs.find(function (x) { return x.key === key; });
      if (!ex) rec.pairs.push(Object.assign({ key: key, where: [label] }, p));
      else {
        if (ex.where.indexOf(label) === -1) ex.where.push(label);
        if (p.ratio < ex.ratio) ex.ratio = p.ratio;
        ex.pass = ex.pass && p.pass;
        ex.count += p.count;
        if (ex.samples.length < 3) p.samples.forEach(function (s) { if (ex.samples.length < 3 && ex.samples.indexOf(s) === -1) ex.samples.push(s); });
      }
    });
    if (a.headingsIssue.length) rec.headings.push({ label: label, issues: a.headingsIssue });
    if (a.imgIssues.length) rec.imgs.push({ label: label, issues: a.imgIssues });
    if (a.labelIssues.length) rec.labels.push({ label: label, issues: a.labelIssues });
    if (a.nameIssues.length) rec.names.push({ label: label, issues: a.nameIssues });
    if (a.docW > a.vw + 1) rec.overflow.push(label + ': page is ' + a.docW + ' px wide in a ' + a.vw + ' px window');
  }
  async function auditPage(page, label) {
    const a = await page.evaluate(inPageAudit, label);
    absorb(label, a);
    rec.screens.mobile++;
    return a;
  }
  async function walk(page, label) {
    const seq = await tabWalk(page, 160);
    const w = walkIssues(seq);
    if (w.bad.length) rec.focusBad.push({ label: label, issues: w.bad });
    if (w.order.length) rec.orderBad.push({ label: label, issues: w.order });
    rec.walks.push({ label: label, count: seq.length });
    return seq.length;
  }
  async function shot(page, name) {
    if (!shotDir) return;
    await page.screenshot({ path: path.join(shotDir, name), type: 'jpeg', quality: 24 });
    rec.shots.push(name);
  }
  async function centerOn(page, sel) {
    await page.evaluate(function (s) { const el = document.querySelector(s); if (el) el.scrollIntoView({ block: 'center' }); }, sel);
    await page.waitForTimeout(60);
  }
  async function read(page) {
    const r = await page.evaluate(readCostStateInPage);
    r.profit = await page.evaluate(readProfitInPage, '#costsProfit');
    return r;
  }
  async function readPrices(page) { return await page.evaluate(readProfitInPage, '#view-prices'); }

  const today = todayISO();
  const ago = function (n) { return addDays(today, -n); };
  let dateMonths = null;
  function fmtDateL(iso) { return fmtDateLang(dateMonths, iso); }
  function statusIs(expected) { const el = document.getElementById('costsStatus'); return !!el && !el.hidden && (el.textContent || '').trim() === expected; }
  function storedLen(n) { try { return JSON.parse(localStorage.getItem('mavuno.v1.costs') || '[]').length === n; } catch (e) { return false; } }

  const ctx = await makeContext(320, 740, true);
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  watchErrors(page, rec, lang);
  try {
    await page.goto(base, { waitUntil: 'load' });
    await page.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
    await poll(page, function (x) { return document.documentElement.lang === x; }, lang, 6000);
    dateMonths = await page.evaluate(function (l) { try { return (typeof MONTHS !== 'undefined' && MONTHS[l]) ? MONTHS[l].slice() : null; } catch (e) { return null; } }, lang);
    rec.flow.dateMonths = dateMonths;

    /* 1. reachable from Home */
    const home = await page.evaluate(function () {
      const b = document.getElementById('openCosts');
      return { text: (document.getElementById('homeCostsSummary') || {}).innerText || '', btn: !!b && !b.closest('[hidden]'), goto: b ? b.getAttribute('data-goto') : null, tabs: document.querySelectorAll('#tabbar .tab').length, costsTab: !!document.querySelector('#tabbar [data-tab="costs"]'), textSize: document.documentElement.getAttribute('data-text-size') };
    });
    rec.flow.home = home;
    step('home-card', home.btn && home.goto === 'costs' && home.text.indexOf(T('costs.homeEmpty')) !== -1 && home.costsTab === false && home.tabs === 6, 'Home must have a My costs card with "No costs recorded yet" and the button must open costs (tab bar stays 6 tabs, no costs tab); got ' + JSON.stringify(home));
    await page.click('#openCosts');
    await page.waitForSelector('#view-costs:not([hidden])', { timeout: 5000 });
    const opened = await page.evaluate(function () { return { view: !document.getElementById('view-costs').hidden, home: document.getElementById('view-home').hidden, title: (document.getElementById('costsHeading') || {}).textContent || '', active: document.activeElement ? (document.activeElement.id || document.activeElement.tagName.toLowerCase()) : '' }; });
    rec.flow.opened = opened;
    step('open-from-home', opened.view === true && opened.home === true, 'clicking the Home My costs button must show #view-costs and hide Home; got ' + JSON.stringify(opened));

    /* 2. empty state: nothing recorded yet, never 0 as data */
    const s0 = await read(page);
    rec.flow.empty = { summary: s0.summaryText, list: s0.listText, rows: s0.rows.length, recentNone: s0.recentNone, recent: s0.recent, all: s0.all };
    step('empty-state', s0.rows.length === 0 && s0.summaryText.indexOf(T('costs.emptyTitle')) !== -1 && s0.summaryHtml.indexOf('data-total') === -1 && s0.summaryHtml.indexOf('KES 0') === -1 && s0.listText.indexOf(T('costs.emptyTitle')) !== -1 && s0.recent === null && s0.all === null && s0.stored.length === 0, 'empty My costs must say nothing is recorded yet, show no 0 total and have no rows; got ' + JSON.stringify({ rows: s0.rows.length, summary: s0.summaryText, html: s0.summaryHtml.slice(0, 200) }));
    step('empty-targets', s0.smallTargets.length === 0 && s0.docW <= s0.vw + 1, 'every My costs control must be at least 48 px tall with no horizontal overflow at 320 px; got ' + JSON.stringify({ small: s0.smallTargets, docW: s0.docW, vw: s0.vw }));
    await auditPage(page, lang + ' costs-empty');
    await shot(page, 'costs-empty-' + lang + '.jpg');
    rec.flow.walk1 = await walk(page, lang + ' costs-empty');

    /* 3. bad input is refused and saves nothing */
    await page.fill('#costAmount', 'abc');
    await page.click('#costForm button[type="submit"]');
    await page.waitForTimeout(100);
    const badA = await read(page);
    step('bad-amount', badA.errAmount.hidden === false && badA.errAmount.text === T('costs.errAmount') && badA.stored.length === 0 && badA.status === '' && badA.rows.length === 0, 'an amount of "abc" must show the amount message, save nothing and announce nothing; got ' + JSON.stringify({ err: badA.errAmount, stored: badA.stored.length, status: badA.status }));
    await page.fill('#costAmount', '2500');
    await page.fill('#costDate', addDays(today, 1));
    await page.click('#costForm button[type="submit"]');
    await page.waitForTimeout(100);
    const badD = await read(page);
    step('future-date', badD.errDate.hidden === false && badD.errDate.text === T('costs.errDate') && badD.stored.length === 0 && badD.rows.length === 0, 'a date later than today must show the date message and save nothing; got ' + JSON.stringify({ err: badD.errDate, stored: badD.stored.length }));
    await auditPage(page, lang + ' costs-error');
    await page.fill('#costAmount', '');
    await page.fill('#costDate', today);

    /* 4. before any cost: a recorded sale with no cost names the missing cost on the Prices screen */
    await gotoView(page, 'prices');
    const pp0 = await readPrices(page);
    rec.flow.pricesBefore = pp0.crops;
    step('prices-missing-cost', !!pp0.crops.maize && pp0.crops.maize.missing === 'cost' && pp0.crops.maize.missingText === F('costs.profitMissingCost', { crop: T('crops.maize') }) && pp0.crops.maize.in === null && !pp0.crops.tomato, 'on Prices, maize (sale, no cost) must show only the missing-cost sentence and tomato (neither side) must show nothing; got ' + JSON.stringify(pp0.crops));
    await gotoView(page, 'home');
    await page.click('#openCosts');
    await page.waitForSelector('#view-costs:not([hidden])', { timeout: 5000 });

    /* 5. add a maize labour cost of 2,500 today */
    await page.click('[data-cost-type="labour"]');
    await page.fill('#costAmount', '2500');
    await page.fill('#costDate', today);
    await page.click('#costForm button[type="submit"]');
    const gotSaved = await poll(page, statusIs, T('costs.saved'), 3000);
    if (!gotSaved) await page.waitForTimeout(200);
    const s1 = await read(page);
    const c1 = s1.stored[0] || {};
    rec.flow.first = { stored: s1.stored, status: s1.status, summary: s1.summaryText };
    step('add-saved', s1.stored.length === 1 && c1.crop === 'maize' && c1.type === 'labour' && c1.amount === 2500 && c1.date === today && /^c-[a-zA-Z0-9_-]+$/.test(c1.id || '') && s1.status.indexOf(T('costs.saved')) !== -1 && s1.statusHidden === false, 'saving maize labour 2,500 KES today must store one exact record under mavuno.v1.costs and announce "Cost saved"; got ' + JSON.stringify({ stored: s1.stored, status: s1.status, hidden: s1.statusHidden }));
    step('home-summary', s1.home.indexOf(F('costs.homeSummary', { total: '2,500' })) !== -1, 'Home must show the all-time costs total of 2,500 KES; got ' + JSON.stringify(s1.home));
    step('totals-one', !!s1.recent && s1.recent.count === 1 && s1.recent.amount === '2500' && !!s1.all && s1.all.count === 1 && s1.all.amount === '2500' && s1.summaryText.indexOf(T('costs.period30')) !== -1 && s1.summaryText.indexOf(T('costs.periodAll')) !== -1, 'with one recent cost, Last 30 days and All time must both be 1 cost, 2,500 KES; got ' + JSON.stringify({ recent: s1.recent, all: s1.all, text: s1.summaryText }));
    step('row-one', s1.rows.length === 1 && s1.rows[0].id === c1.id && s1.rows[0].text.indexOf('2,500') !== -1 && s1.rows[0].text.indexOf(T('costs.type.labour')) !== -1 && s1.rows[0].text.indexOf(T('crops.maize')) !== -1 && s1.rows[0].text.indexOf(fmtDateL(today)) !== -1, 'the saved row must show amount, crop, type and date; got ' + JSON.stringify(s1.rows));
    const pr1 = s1.profit.crops || {};
    step('profit-both', !!pr1.maize && pr1.maize.in === '1200' && pr1.maize.out === '2500' && pr1.maize.diff === '-1300' && pr1.maize.from === ago(10) && pr1.maize.to === today && pr1.maize.text.indexOf(F('costs.profitLine', { moneyIn: '1,200', moneyOut: '2,500', diff: '-1,300' })) !== -1 && pr1.maize.text.indexOf(F('costs.profitPeriod', { from: fmtDateL(ago(10)), to: fmtDateL(today) })) !== -1, 'maize (sale 1,200 ago(10) + cost 2,500 today) must show money in 1,200, money out 2,500, difference -1,300 over the real period; got ' + JSON.stringify(pr1.maize));
    step('profit-none-tomato', !!pr1.tomato && pr1.tomato.missing === 'both' && pr1.tomato.in === null, 'tomato (no sale, no cost) must show only the plain both-missing sentence; got ' + JSON.stringify(pr1.tomato));
    step('status-polite', await page.evaluate(function () { const el = document.getElementById('costsStatus'); return !!el && el.getAttribute('role') === 'status' && el.getAttribute('aria-live') === 'polite'; }), 'the saved announcement must sit in a polite live region (#costsStatus role=status aria-live=polite)');

    /* 6. add a tomato transport cost 4,000 from 30 days ago: outside Last 30 days, inside All time */
    await page.click('[data-cost-crop="tomato"]');
    await page.click('[data-cost-type="transport"]');
    await page.fill('#costAmount', '4000');
    await page.fill('#costDate', ago(30));
    await page.click('#costForm button[type="submit"]');
    const gotSaved2 = await poll(page, storedLen, 2, 3000);
    if (!gotSaved2) await page.waitForTimeout(200);
    const s2 = await read(page);
    const c2 = s2.stored[1] || {};
    rec.flow.second = { stored: s2.stored, summary: s2.summaryText, rows: s2.rows };
    step('add-older', s2.stored.length === 2 && c2.crop === 'tomato' && c2.type === 'transport' && c2.amount === 4000 && c2.date === ago(30), 'saving a tomato transport cost of 4,000 KES dated 30 days ago must store a second record; got ' + JSON.stringify(c2));
    step('boundary-totals', !!s2.recent && s2.recent.count === 1 && s2.recent.amount === '2500' && !!s2.all && s2.all.count === 2 && s2.all.amount === '6500' && s2.summaryText.indexOf(F('costs.totalLine', { total: '2,500' })) !== -1 && s2.summaryText.indexOf(F('costs.totalLine', { total: '6,500' })) !== -1, 'Last 30 days must count only today\'s cost (1 cost, 2,500 KES) and All time both costs (6,500 KES) when the second cost is 30 days old; got ' + JSON.stringify({ recent: s2.recent, all: s2.all, text: s2.summaryText }));
    step('newest-first', s2.rows.length === 2 && s2.rows[0].id === c1.id && s2.rows[1].id === c2.id, 'the cost list must show newest first (today\'s maize cost above the 30-day-old tomato cost); got ' + JSON.stringify(s2.rows.map(function (r) { return r.id; })));
    step('delete-labels', s2.rows.every(function (r) { return r.text.indexOf(T('costs.delete')) !== -1; }) && s2.smallTargets.length === 0 && s2.docW <= s2.vw + 1, 'every row needs a labelled Delete button, all controls at least 48 px tall, no horizontal overflow at 320 px; got ' + JSON.stringify({ small: s2.smallTargets, docW: s2.docW, vw: s2.vw }));
    const pr2 = s2.profit.crops || {};
    step('profit-missing-sale', !!pr2.tomato && pr2.tomato.missing === 'sale' && pr2.tomato.in === null && pr2.tomato.missingText === F('costs.profitMissingSale', { crop: T('crops.tomato') }) && !!pr2.maize && pr2.maize.diff === '-1300', 'tomato (cost only) must show only the missing-sale sentence, maize must keep its full profit line; got ' + JSON.stringify(pr2.tomato));
    step('profit-aria', await page.evaluate(function () { return document.getElementById('costsProfit').getAttribute('aria-live') !== null; }) === false, 'profit box is plain content (no live region needed)');
    step('help-button', await page.evaluate(function () { const b = document.querySelector('#view-costs [data-page-help="costs"]'); return !!b && !b.closest('[hidden]'); }), '"Hear this page" must be present on My costs');

    await auditPage(page, lang + ' costs-filled');
    await centerOn(page, '#costsProfit');
    await shot(page, 'costs-filled-' + lang + '.jpg');
    rec.flow.walk2 = await walk(page, lang + ' costs-filled');

    /* 7. Prices screen: maize profit line with period; tomato names the missing sale */
    await gotoView(page, 'prices');
    const pp1 = await readPrices(page);
    rec.flow.pricesAfter = pp1.crops;
    const pm = pp1.crops.maize || {}, pt = pp1.crops.tomato || {};
    step('prices-profit-maize', pm.in === '1200' && pm.out === '2500' && pm.diff === '-1300' && pm.from === ago(10) && pm.to === today && pm.text.indexOf(F('costs.profitLine', { moneyIn: '1,200', moneyOut: '2,500', diff: '-1,300' })) !== -1 && pm.text.indexOf(F('costs.profitPeriod', { from: fmtDateL(ago(10)), to: fmtDateL(today) })) !== -1, 'the maize crop price screen must show money in 1,200, money out 2,500, difference -1,300 over 10 days ago to today; got ' + JSON.stringify(pm));
    step('prices-profit-tomato', pt.missing === 'sale' && pt.in === null && pt.missingText === F('costs.profitMissingSale', { crop: T('crops.tomato') }), 'the tomato crop price screen must name the missing sale and show no numbers; got ' + JSON.stringify(pt));
    await gotoView(page, 'home');
    await page.click('#openCosts');
    await page.waitForSelector('#view-costs:not([hidden])', { timeout: 5000 });

    /* 8. delete sheet: "Keep cost" focused first, Escape and Close return focus, confirm deletes */
    await centerOn(page, '[data-delete-cost="' + c2.id + '"]');
    await page.click('[data-delete-cost="' + c2.id + '"]');
    await page.waitForSelector('#costDelete:not([hidden])', { timeout: 4000 });
    await page.waitForTimeout(80);
    const sh = await read(page);
    rec.flow.sheet = { activeId: sh.activeId, body: sh.sheet.body, buttons: sh.sheet.buttons, fits: sh.sheet.fits, stored: sh.stored.length };
    step('sheet-open', sh.sheet.hidden === false && sh.activeId === 'costDeleteCancel' && sh.sheet.body === F('costs.confirmBody', { type: T('costs.type.transport'), crop: T('crops.tomato'), amount: '4,000', date: fmtDateL(ago(30)) }) && sh.stored.length === 2, 'Delete must open a confirm sheet naming type, crop, amount and date with "Keep cost" focused first; got ' + JSON.stringify(rec.flow.sheet));
    step('sheet-targets', sh.sheet.fits === true && sh.sheet.buttons.length >= 2 && sh.sheet.buttons.every(function (b) { return b.h >= 48; }), 'the delete sheet must fit the 320 px window with 48 px buttons; got ' + JSON.stringify({ fits: sh.sheet.fits, buttons: sh.sheet.buttons }));
    await auditPage(page, lang + ' costs-delete');
    await shot(page, 'costs-delete-' + lang + '.jpg');
    await page.keyboard.press('Escape');
    const escOk = await poll(page, function () { return document.getElementById('costDelete').hidden === true; }, null, 3000);
    await page.waitForTimeout(80);
    const afterEsc = await read(page);
    rec.flow.esc = { hidden: afterEsc.sheet.hidden, activeDelete: afterEsc.activeDelete, stored: afterEsc.stored.length };
    step('escape-returns-focus', escOk && afterEsc.sheet.hidden === true && afterEsc.activeDelete === c2.id && afterEsc.stored.length === 2, 'Escape must close the sheet, delete nothing and return focus to the Delete button that opened it; got ' + JSON.stringify(rec.flow.esc));
    await page.click('[data-delete-cost="' + c2.id + '"]');
    await page.waitForSelector('#costDelete:not([hidden])', { timeout: 4000 });
    await page.click('#costDeleteClose');
    const closeOk = await poll(page, function () { return document.getElementById('costDelete').hidden === true; }, null, 3000);
    await page.waitForTimeout(80);
    const afterClose = await page.evaluate(function () { return { hidden: document.getElementById('costDelete').hidden, activeDelete: document.activeElement && document.activeElement.getAttribute ? (document.activeElement.getAttribute('data-delete-cost') || '') : '' }; });
    step('close-returns-focus', closeOk && afterClose.hidden === true && afterClose.activeDelete === c2.id, 'Close must close the sheet and return focus to its opener; got ' + JSON.stringify(afterClose));
    await page.click('[data-delete-cost="' + c2.id + '"]');
    await page.waitForSelector('#costDelete:not([hidden])', { timeout: 4000 });
    await page.click('#costDeleteConfirm');
    const delOk = await poll(page, storedLen, 1, 3000);
    const delStatus = await poll(page, statusIs, T('costs.deleted'), 2000);
    await page.waitForTimeout(120);
    const s3 = await read(page);
    rec.flow.deletedOne = { stored: s3.stored.length, rows: s3.rows.length, status: s3.status, summary: s3.summaryText, profit: s3.profit.crops };
    step('confirm-delete', delOk && s3.stored.length === 1 && s3.stored[0].id === c1.id && s3.rows.length === 1 && s3.rows[0].id === c1.id && delStatus && s3.status.indexOf(T('costs.deleted')) !== -1, 'confirming must delete only the tomato cost, leave one row and announce "Cost deleted"; got ' + JSON.stringify({ stored: s3.stored.length, rows: s3.rows.length, status: s3.status }));
    step('after-delete-totals', !!s3.recent && s3.recent.count === 1 && s3.recent.amount === '2500' && !!s3.all && s3.all.count === 1 && s3.all.amount === '2500' && !!s3.profit.crops.tomato && s3.profit.crops.tomato.missing === 'both', 'after deleting the tomato cost, totals must fall to 1 cost / 2,500 KES and tomato must go back to both-missing; got ' + JSON.stringify({ recent: s3.recent, all: s3.all, tomato: s3.profit.crops.tomato }));
    await centerOn(page, '[data-delete-cost="' + c1.id + '"]');
    await page.click('[data-delete-cost="' + c1.id + '"]');
    await page.waitForSelector('#costDelete:not([hidden])', { timeout: 4000 });
    await page.click('#costDeleteConfirm');
    const delAll = await poll(page, storedLen, 0, 3000);
    await page.waitForTimeout(150);
    const s4 = await read(page);
    rec.flow.deletedAll = { stored: s4.stored.length, rows: s4.rows.length, summary: s4.summaryText, home: s4.home, profit: s4.profit.crops };
    step('empty-again', delAll && s4.stored.length === 0 && s4.rows.length === 0 && s4.summaryText.indexOf(T('costs.emptyTitle')) !== -1 && s4.summaryHtml.indexOf('data-total') === -1 && s4.home.indexOf(T('costs.homeEmpty')) !== -1 && s4.profit.crops.maize && s4.profit.crops.maize.missing === 'cost' && s4.profit.crops.maize.in === null, 'deleting the last cost must bring back the plain empty state on My costs and Home and show no 0 total; got ' + JSON.stringify({ rows: s4.rows.length, summary: s4.summaryText, home: s4.home }));
    await gotoView(page, 'prices');
    const pp2 = await readPrices(page);
    rec.flow.pricesAfterAll = pp2.crops;
    step('prices-empty-after', !!pp2.crops.maize && pp2.crops.maize.missing === 'cost' && pp2.crops.maize.in === null && !pp2.crops.tomato, 'with no costs left, the Prices maize block (sale, no cost) must go back to only the missing-cost sentence with no numbers, and tomato (nothing recorded) must show no profit element; got ' + JSON.stringify(pp2.crops));
  } catch (e) {
    rec.errors.push('flow: ' + String(e && e.message ? e.message : e).slice(0, 200));
    step('flow-completed', false, 'the browser flow stopped early: ' + String(e && e.message ? e.message : e).slice(0, 200));
  }
  try { await ctx.close(); } catch (e) { /* ignore */ }
  return rec;
}

async function runDesktop(browser, base, shotDir, makeContext, watchErrors) {
  const rec = { viewports: [], pairs: [], screens: { mobile: 0, desktop: 0 }, walks: [], focusBad: [], orderBad: [], headings: [], imgs: [], labels: [], names: [], overflow: [], errors: [], shots: [] };
  function absorb(label, a) {
    a.pairs.forEach(function (p) {
      const key = p.fg + '|' + p.bg + '|' + (p.large ? 'L' : 'N');
      const ex = rec.pairs.find(function (x) { return x.key === key; });
      if (!ex) rec.pairs.push(Object.assign({ key: key, where: [label] }, p));
      else { if (ex.where.indexOf(label) === -1) ex.where.push(label); if (p.ratio < ex.ratio) ex.ratio = p.ratio; ex.pass = ex.pass && p.pass; ex.count += p.count; }
    });
    if (a.headingsIssue.length) rec.headings.push({ label: label, issues: a.headingsIssue });
    if (a.imgIssues.length) rec.imgs.push({ label: label, issues: a.imgIssues });
    if (a.labelIssues.length) rec.labels.push({ label: label, issues: a.labelIssues });
    if (a.nameIssues.length) rec.names.push({ label: label, issues: a.nameIssues });
    if (a.docW > a.vw + 1) rec.overflow.push(label + ': page is ' + a.docW + ' px wide in a ' + a.vw + ' px window');
  }
  const today = todayISO();
  for (const vp of DESK_VIEWPORTS) {
    const k = vp[0], w = vp[1], h = vp[2];
    const ctx = await makeContext(w, h, false);
    const page = await ctx.newPage();
    page.setDefaultTimeout(8000);
    watchErrors(page, rec, 'desktop-' + k);
    try {
      await page.goto(base, { waitUntil: 'load' });
      await page.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
      await poll(page, function (x) { return document.documentElement.lang === x; }, 'en', 6000);
      await page.click('#openCosts');
      await page.waitForSelector('#view-costs:not([hidden])', { timeout: 5000 });
      await page.waitForTimeout(120);
      const label = k + ' costs-filled';
      const a = await page.evaluate(inPageAudit, label);
      absorb(label, a);
      rec.screens.desktop++;
      const info = await page.evaluate(function () {
        const rows = Array.from(document.querySelectorAll('#costsList [data-cost-id]'));
        const box = document.querySelector('#costsProfit [data-profit-in]');
        const sheetProbe = (function () { const b = document.querySelector('[data-delete-cost]'); if (!b) return null; const r = b.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; })();
        return { rows: rows.length, profit: !!box && box.getAttribute('data-profit-diff') === '-1300', docW: document.documentElement.scrollWidth, vw: window.innerWidth, cardW: Math.round((document.querySelector('.costs-form-card') || document.body).getBoundingClientRect().width), del: sheetProbe };
      });
      rec.viewports.push(Object.assign({ k: k, w: w, h: h }, info));
      if (k === 'w1440' && shotDir) {
        await page.evaluate(function () { const el = document.getElementById('costsProfit'); if (el) el.scrollIntoView({ block: 'center' }); });
        await page.waitForTimeout(80);
        await page.screenshot({ path: path.join(shotDir, 'desktop-costs-en-1440.jpg'), type: 'jpeg', quality: 24 });
        rec.shots.push('desktop-costs-en-1440.jpg');
      }
    } catch (e) {
      rec.errors.push('desktop ' + k + ': ' + String(e && e.message ? e.message : e).slice(0, 160));
      rec.viewports.push({ k: k, w: w, h: h, error: true });
    }
    try { await ctx.close(); } catch (e) { /* ignore */ }
  }
  return rec;
}

async function runBrowser() {
  let chromium;
  try { chromium = require(path.join(process.cwd(), '.test-tools', 'node_modules', 'playwright')).chromium; }
  catch (e) { out.skipped.push('browser part skipped: .test-tools/node_modules/playwright not found'); return; }
  const auditPath = argv.audit ? String(argv.audit) : '';
  let audit = (auditPath && fs.existsSync(auditPath) && readJson(auditPath)) || null;
  if (!audit || audit.round !== 24) audit = { round: 24, date: '2026-12-22', base: '', preview: '', languages: {}, desktop: {} };
  const RUN_LANGS = argv.lang && argv.lang !== 'all' ? String(argv.lang).split(',').map(function (s) { return s.trim(); }).filter(function (c) { return LANGS.indexOf(c) !== -1; }) : LANGS.slice();
  if (!RUN_LANGS.length) { out.skipped.push('browser part skipped: unknown --lang ' + argv.lang); return; }
  const shotDir = argv.shots ? String(argv.shots) : '';
  if (shotDir) fs.mkdirSync(shotDir, { recursive: true });

  /* The workspace preview needs the owner's sign-in (it answers 401 to this Linux sandbox), so when
     that happens the same workspace build is served from 127.0.0.1 for the real-browser pass. */
  const wanted = argv.base ? String(argv.base) : PREVIEW_BASE;
  let base = wanted; let server = null; let reach = null;
  try { const r = await fetch(wanted, { method: 'GET', redirect: 'manual', signal: AbortSignal.timeout(8000) }); reach = r.status; try { await r.text(); } catch (e) { /* drain */ } } catch (e) { reach = 'error: ' + String(e && e.message ? e.message : e).slice(0, 60); }
  audit.preview = { url: wanted, status: reach };
  if (reach !== 200) {
    out.skipped.push('preview URL ' + wanted + ' answered ' + reach + ' to this Linux sandbox (owner sign-in required); the browser pass ran against the same workspace build served locally');
    const PORT = Number(argv.port || 3024);
    server = makeServer(PORT); await server.start(); base = 'http://127.0.0.1:' + PORT + '/';
  }
  audit.base = base;
  let browser;
  try { browser = await chromium.launch(); } catch (e) { if (server) await server.stop(); throw e; }
  const today = todayISO();
  const ago = function (n) { return addDays(today, -n); };
  const C1 = { id: 'c-seed1', crop: 'maize', type: 'labour', amount: 2500, date: today, at: 2 };
  const C2 = { id: 'c-seed2', crop: 'tomato', type: 'transport', amount: 4000, date: ago(30), at: 1 };
  const SALE = { id: 's-b1', crop: 'maize', kg: 20, price: 60, date: ago(10), at: Date.now() - 86400000 };
  const P1 = { id: 'pr-b1', crop: 'maize', unit: 'kg', market: 'Nakuru', price: 55, size: '', date: ago(2), enteredAt: Date.now() - 7200000, region: 'ke', currency: 'KES' };
  const PLANT1 = { id: 'pl-b1', crop: 'maize', date: ago(100), customDays: null, at: 1 };
  async function makeContext(width, height, mobile, lang, seeds) {
    const opts = { viewport: { width: width, height: height }, deviceScaleFactor: 1, hasTouch: !!mobile, isMobile: !!mobile, locale: 'en-US', acceptDownloads: true };
    const ctx = await browser.newContext(opts);
    await ctx.addInitScript(function (o) {
      try {
        if (!localStorage.getItem('mavuno.r24.seeded')) {
          localStorage.setItem('mavuno.v1.lang', o.lang);
          localStorage.setItem('mavuno.v1.welcome', '1');
          localStorage.setItem('mavuno.v1.textSize', o.textSize || 'xlarge');
          localStorage.setItem('mavuno.v1.draftNotice.' + o.lang, '1');
          localStorage.setItem('mavuno.v1.region', 'ke');
          localStorage.setItem('mavuno.v1.market', 'Nakuru');
          var put = function (k, v) { localStorage.setItem('mavuno.v1.' + k, JSON.stringify(v || [])); };
          put('prices', o.seeds.prices); put('posts', []); put('harvests', []); put('sales', o.seeds.sales); put('plantings', o.seeds.plantings); put('buyers', []);
          if (o.seeds.costs) put('costs', o.seeds.costs);
          localStorage.setItem('mavuno.r24.seeded', '1');
        }
      } catch (e) { /* storage still empty */ }
    }, { lang: lang, seeds: seeds });
    return ctx;
  }
  const marker = { bad: [] };
  function watchErrors(page, rec, tag) {
    page.on('pageerror', function (e) { rec.errors.push(tag + ' pageerror: ' + String(e.message).slice(0, 140)); });
    page.on('console', function (m) { if (m.type() === 'error') rec.errors.push(tag + ' console: ' + m.text().slice(0, 140)); });
  }
  try {
    for (const lang of RUN_LANGS) {
      const rec = await runLangFlow(browser, base, lang, shotDir,
        function (w, h, m) { return makeContext(w, h, m, lang, { prices: [P1], plantings: [PLANT1], sales: [SALE] }); }, watchErrors);
      audit.languages[lang] = rec;
      if (auditPath) fs.writeFileSync(auditPath, JSON.stringify(audit, null, 1));
      console.log('  browser ' + lang + ': ' + rec.steps.filter(function (s) { return s.ok; }).length + '/' + rec.steps.length + ' flow steps, ' + rec.screens.mobile + ' screens, ' + rec.walks.length + ' walks, ' + rec.pairs.length + ' pairs, ' + rec.errors.length + ' errors');
    }
    if (RUN_LANGS.indexOf('en') !== -1) {
      const d = await runDesktop(browser, base, shotDir,
        function (w, h, m) { return makeContext(w, h, m, 'en', { prices: [P1], plantings: [PLANT1], sales: [SALE], costs: [C2, C1] }); }, watchErrors);
      audit.desktop.en = d;
      if (auditPath) fs.writeFileSync(auditPath, JSON.stringify(audit, null, 1));
      console.log('  browser desktop(en): ' + d.screens.desktop + ' screens, ' + d.pairs.length + ' pairs, ' + d.errors.length + ' errors');
    }
  } finally {
    try { await browser.close(); } catch (e) { /* ignore */ }
    if (server) await server.stop();
  }
  void marker;
}

/* ---------------- browser checks from the saved audit ---------------- */
function mergeAuditPairs(list) {
  const m = new Map();
  list.forEach(function (pairs) {
    pairs.forEach(function (p) {
      const key = p.fg + '|' + p.bg + '|' + (p.large ? 'L' : 'N');
      const ex = m.get(key);
      const where = Array.isArray(p.where) ? p.where : [];
      if (!ex) m.set(key, { fg: p.fg, bg: p.bg, ratio: p.ratio, need: p.need, large: p.large, pass: p.pass, samples: p.samples.slice(), count: p.count, where: where.slice() });
      else {
        if (p.ratio < ex.ratio) ex.ratio = p.ratio;
        ex.pass = ex.pass && p.pass;
        ex.count += p.count;
        where.forEach(function (w) { if (ex.where.indexOf(w) === -1) ex.where.push(w); });
        p.samples.forEach(function (s) { if (ex.samples.length < 3 && ex.samples.indexOf(s) === -1) ex.samples.push(s); });
      }
    });
  });
  return Array.from(m.values()).sort(function (a, b) { return a.pass - b.pass || a.ratio - b.ratio; });
}

function browserChecks(audit) {
  const order = LANGS.filter(function (c) { return audit.languages && audit.languages[c]; });
  const withEn = order.indexOf('en') !== -1;
  order.forEach(function (lang) {
    const rec = audit.languages[lang];
    section('browser-costs');
    rec.steps.forEach(function (s) { ok(s.ok, s.detail); });
    section('browser-screens');
    ok(rec.screens.mobile === MOBILE_SCREENS_PER_LANG, lang + ': the run must audit ' + MOBILE_SCREENS_PER_LANG + ' My costs screens at 320 px with x-largest text (empty, bad input, filled with profit line, delete sheet); got ' + rec.screens.mobile);
    if (argv.shots) ok(rec.shots.length === SHOTS_PER_LANG, lang + ': the run must save ' + SHOTS_PER_LANG + ' screenshots (got ' + rec.shots.length + ': ' + rec.shots.join(', ') + ')');
    section('browser-keyboard');
    const stops = rec.walks.reduce(function (a, w) { return a + w.count; }, 0);
    ok(rec.walks.length === 2, lang + ': My costs must get 2 real Tab walks (got ' + rec.walks.length + ')');
    ok(rec.walks.length === 2 && rec.walks.every(function (w) { return w.count >= MIN_WALK_STOPS; }), lang + ': the empty and the filled My costs screen must each get a real Tab walk of at least ' + MIN_WALK_STOPS + ' focused stops (got ' + JSON.stringify(rec.walks.map(function (w) { return { label: w.label, count: w.count }; })) + ')');
    ok(rec.focusBad.length === 0, lang + ': every focused control must draw a visible focus ring (problems: ' + JSON.stringify(rec.focusBad.slice(0, 2)).slice(0, 280) + ')');
    ok(rec.orderBad.length === 0, lang + ': Tab order must follow the page (problems: ' + JSON.stringify(rec.orderBad.slice(0, 2)).slice(0, 280) + ')');
    section('browser-a11y');
    ok(rec.headings.length === 0 && rec.imgs.length === 0 && rec.labels.length === 0 && rec.names.length === 0, lang + ': no heading-order, image-name, form-label or button-name problems on the My costs screens (' + JSON.stringify([rec.headings[0] || '', rec.imgs[0] || '', rec.labels[0] || '', rec.names[0] || '']).slice(0, 320) + ')');
    ok(rec.overflow.length === 0, lang + ': no horizontal overflow at 320 px with x-largest text on the My costs screens (' + rec.overflow.slice(0, 2).join('; ') + ')');
    ok(rec.errors.length === 0, lang + ': no page errors, console errors or failed flow steps in the My costs run (' + rec.errors.slice(0, 3).join('; ') + ')');
  });
  section('browser-desktop');
  if (withEn && audit.desktop && audit.desktop.en) {
    const d = audit.desktop.en;
    ok(d.viewports.length === 3, 'English desktop: the My costs screen must be audited at 768, 1280 and 1440 px (got ' + d.viewports.length + ')');
    d.viewports.forEach(function (v) {
      ok(!v.error && v.rows === 2 && v.profit === true && v.docW <= v.vw + 1 && v.del && v.del.h >= 48 && v.cardW > 0 && v.cardW <= v.w, v.k + ': the filled My costs screen on desktop must show 2 rows and the maize profit line, fit the window with no horizontal overflow and keep 48 px Delete buttons (got ' + JSON.stringify(v) + ')');
    });
    ok(d.headings.length === 0 && d.imgs.length === 0 && d.labels.length === 0 && d.names.length === 0 && d.overflow.length === 0 && d.errors.length === 0, 'English desktop: no heading, image-name, label, button-name, overflow or page-error problems on My costs (' + JSON.stringify([d.headings[0] || '', d.imgs[0] || '', d.labels[0] || '', d.names[0] || '', d.overflow[0] || '', d.errors[0] || '']).slice(0, 320) + ')');
    if (argv.shots) ok(d.shots.length === DESK_SHOTS, 'English desktop: the run must save ' + DESK_SHOTS + ' screenshot (' + d.shots.join(', ') + ')');
  } else ok(!withEn, 'desktop checks are English-only and skipped in this run');

  const allPairs = mergeAuditPairs(order.map(function (l) { return audit.languages[l].pairs; }).concat(withEn && audit.desktop && audit.desktop.en ? [audit.desktop.en.pairs] : []));
  section('browser-contrast');
  const badPairs = allPairs.filter(function (p) { return !p.pass; });
  ok(allPairs.length >= 24 && badPairs.length === 0, 'every measured text/background pair on the My costs screens must clear WCAG AA (' + allPairs.length + ' pairs, ' + badPairs.length + ' failing' + (badPairs.length ? ': ' + badPairs.slice(0, 3).map(function (p) { return p.fg + ' on ' + p.bg + ' ' + p.ratio + ' (' + p.samples[0] + ')'; }).join('; ') : '') + ')');
  ok(allPairs.every(function (p) { return p.ratio >= p.need - 0.005; }), 'no contrast pair may be below 4.5:1 (normal text) or 3:1 (large text)');

  section('browser-merged');
  ok(order.length === LANGS.length, 'all seven languages must have real-browser evidence for My costs (have: ' + order.join(',') + ')');
  const flowsOk = order.filter(function (l) { return audit.languages[l].steps.length > 0 && audit.languages[l].steps.every(function (s) { return s.ok; }); });
  ok(flowsOk.length === order.length && order.length > 0, 'merged cost flows: ' + flowsOk.length + ' of ' + order.length + ' languages completed reach from Home -> empty state -> bad input refused -> add two costs -> totals with the 30-day boundary -> profit with both sides, missing sale and missing cost -> Prices profit line -> Escape/Close focus return -> delete sheet -> empty state again');
  const shotsN = order.reduce(function (a, l) { return a + audit.languages[l].shots.length; }, 0) + (withEn && audit.desktop && audit.desktop.en ? audit.desktop.en.shots.length : 0);
  if (argv.shots) ok(shotsN === SHOTS_PER_LANG * order.length + (withEn ? DESK_SHOTS : 0), 'merged screenshots: ' + shotsN + ' of ' + (SHOTS_PER_LANG * order.length + (withEn ? DESK_SHOTS : 0)) + ' saved (' + SHOTS_PER_LANG + ' per language plus ' + DESK_SHOTS + ' English desktop)');
  const screensM = order.reduce(function (a, l) { return a + audit.languages[l].screens.mobile; }, 0);
  const screensD = withEn && audit.desktop && audit.desktop.en ? audit.desktop.en.screens.desktop : 0;
  const stops = order.reduce(function (a, l) { return a + audit.languages[l].walks.reduce(function (x, w) { return x + w.count; }, 0); }, 0);
  ok(screensM === MOBILE_SCREENS_PER_LANG * order.length && screensD === (withEn ? 3 : 0), 'merged screens: ' + screensM + ' mobile (320x740, x-largest; ' + MOBILE_SCREENS_PER_LANG + ' per language) and ' + screensD + ' desktop (768/1280/1440 px, English)');
  const errs = order.reduce(function (a, l) { return a + audit.languages[l].errors.length; }, 0) + (withEn && audit.desktop && audit.desktop.en ? audit.desktop.en.errors.length : 0);
  ok(errs === 0, 'merged page errors: 0 across ' + order.length + ' language runs (' + errs + ' found)');
  out.info.browser = {
    base: audit.base, preview: audit.preview, languages: order, screens: { mobile: screensM, desktop: screensD }, walks: order.reduce(function (a, l) { return a + audit.languages[l].walks.length; }, 0),
    walkStops: stops, contrast: { total: allPairs.length, passing: allPairs.filter(function (p) { return p.pass; }).length, failing: badPairs.length }, screenshots: shotsN, langSteps: order.reduce(function (a, l) { return a + audit.languages[l].steps.length; }, 0)
  };
  return allPairs;
}

function writeContrast(audit, pairs) {
  if (!argv.contrast) return;
  const outC = {
    round: 24, date: '2026-12-22',
    method: 'Every visible text node in headless Chromium on the My costs screens at 320x740 with x-largest text in every language that ran (empty state, bad-input messages, filled with totals, list and profit lines, delete sheet), plus English at 768, 1280 and 1440 px. Foreground is the computed text colour (opacity and alpha blended). Background is every background layer behind it, worst case kept. Same CSS colours repeat across languages, so distinct pairs are counted once.',
    total: pairs.length, passing: pairs.filter(function (p) { return p.pass; }).length, failing: pairs.filter(function (p) { return !p.pass; }).length,
    pairs: pairs.map(function (p) { return { fg: p.fg, bg: p.bg, ratio: p.ratio, need: p.need, large: p.large, pass: p.pass, samples: p.samples, where: p.where }; })
  };
  try { fs.writeFileSync(String(argv.contrast), JSON.stringify(outC, null, 1)); } catch (e) { /* ignore */ }
}

/* ---------------- main ---------------- */
(async function main() {
  const reportOnly = !!argv['report-only'];
  try {
    staticChecks();
    await sandboxChecks();
    if (argv['no-browser']) out.skipped.push('browser part skipped by --no-browser');
    else if (!reportOnly) await runBrowser();
  } catch (e) {
    out.failures.push('[crash] ' + String(e && e.stack ? e.stack : e).slice(0, 900));
  }
  if (!argv['no-browser']) {
    const audit = argv.audit && fs.existsSync(String(argv.audit)) ? readJson(String(argv.audit)) : null;
    if (audit && audit.round === 24 && audit.languages && Object.keys(audit.languages).length) {
      const pairs = browserChecks(audit);
      writeContrast(audit, pairs);
    } else if (!reportOnly) {
      out.skipped.push('browser checks skipped: no audit file with language evidence at ' + (argv.audit || '(no --audit given)'));
    }
  }
  const result = out;
  const text = JSON.stringify(result, null, 1);
  if (argv.out) { try { fs.writeFileSync(String(argv.out), text); } catch (e) { /* ignore */ } }
  const langs = result.info && result.info.browser ? result.info.browser.languages : [];
  console.log('r24-check: ' + result.passed + '/' + result.checks + ' passed, ' + result.failures.length + ' failed (' + (argv['no-browser'] ? 'static + sandbox only' : reportOnly ? 'static + sandbox + browser checks from saved audit; no browser launched' : 'static + sandbox + browser') + (langs.length ? '; browser languages: ' + langs.join(',') : '') + ')');
  for (const k of Object.keys(result.sections || {})) console.log('  ' + k + ': ' + result.sections[k].passed + '/' + result.sections[k].checks);
  if (result.skipped && result.skipped.length) console.log('  skipped: ' + result.skipped.join('; '));
  if (result.failures.length) {
    console.log('FAILURES:');
    result.failures.slice(0, 80).forEach(function (f) { console.log('  - ' + f); });
  }
  process.exit(result.failures.length ? 1 : 0);
})();
