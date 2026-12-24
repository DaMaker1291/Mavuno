// Round 25 verification for Mavuno: country choice, honest no-data states, backup country.
// Usage: node scripts/r25-check.js [--no-browser] [--report-only] [--lang=en] [--out=path.json] [--audit=file.json] [--contrast=file.json] [--shots=dir] [--port=3024] [--base=url]
'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');

const argv = {};
process.argv.slice(2).forEach(function (a) {
  const m = a.match(/^--([a-z-]+)(?:=(.*))?$/);
  if (m) argv[m[1]] = m[2] === undefined ? true : m[2];
});

const out = { round: 25, checks: 0, passed: 0, sections: {}, failures: [], skipped: [], info: {} };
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
const COUNTRIES = ['ke', 'et', 'mw'];
const NEW_REGION_KEYS = ['region.change', 'region.noDataHarvestTitle', 'region.noDataHarvest', 'region.snapshotLine', 'region.noDataCrop'];
const SNAPSHOT_BYTES = 11913;
const SNAPSHOT_SHA = '4807df7207fa7e9dff192745e674498e38e797618a149692577b50467b6fb1fc';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const SHOTS_PER_LANG = 8, MOBILE_AUDITS = 9, DESK_SHOTS = 1, DESK_AUDITS = 3;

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
function lookup(dict, key) { return key.split('.').reduce(function (node, part) { return node == null ? undefined : node[part]; }, dict); }
const STR = parseStrings();
const PACK_CTX = loadPacks();
function packFor(lang) { return (lang === 'en' || lang === 'sw') ? STR[lang] : PACK_CTX.EXTRA_PACKS[lang].strings; }
function tOf(lang, key) { const v = lookup(packFor(lang), key); return v === undefined ? lookup(STR.en, key) : v; }
function fill(template, vars) { return String(template).replace(/\{(\w+)\}/g, function (m, name) { return vars[name] == null ? '' : String(vars[name]); }); }
function placeholderNames(s) { return (String(s).match(/\{[a-zA-Z]+\}/g) || []).map(function (x) { return x.slice(1, -1); }).sort().join(','); }

/* ---------------- Part 1: static checks ---------------- */
function staticChecks() {
  const app = fs.readFileSync('app.js', 'utf8');
  const html = fs.readFileSync('index.html', 'utf8');
  const css = fs.readFileSync('styles.css', 'utf8');
  const packsTxt = fs.readFileSync('lang-packs.js', 'utf8');
  const snapBuf = fs.readFileSync('prices-snapshot.js');
  const snapTxt = snapBuf.toString('utf8');

  section('static-snapshot');
  ok(snapBuf.length === SNAPSHOT_BYTES && sha256(snapBuf) === SNAPSHOT_SHA, 'prices-snapshot.js must be unchanged from the verified WFP snapshot (' + SNAPSHOT_BYTES + ' bytes, sha ' + SNAPSHOT_SHA.slice(0, 12) + '…): got ' + snapBuf.length + ' bytes, sha ' + sha256(snapBuf).slice(0, 12) + '…');
  ok(COUNTRIES.every(function (c) { return snapTxt.indexOf('"' + c + '":{') !== -1; }) && !/"ug":\{/.test(snapTxt), 'the snapshot must hold only Kenya, Ethiopia and Malawi');

  section('static-country-data');
  ok(/country:\s*'mavuno\.v1\.country'/.test(app), 'app.js must define STORE_KEYS.country as mavuno.v1.country');
  ok(/var REGION_CODES = \['ke', 'et', 'mw'\];/.test(app), "REGION_CODES must be exactly ['ke', 'et', 'mw']");
  const regionsBlock = app.slice(app.indexOf('var REGIONS = {'), app.indexOf('var REGION_CODES'));
  ok(!/\n  (ug|tz|rw|zm|mz|gh|ng|in): \{/.test(regionsBlock), 'REGIONS must not keep unverified countries (ug, tz, rw, zm, mz, gh, ng, in)');
  const etBlock = regionsBlock.slice(regionsBlock.indexOf('  et: {'), regionsBlock.indexOf('  mw: {'));
  const mwBlock = regionsBlock.slice(regionsBlock.indexOf('  mw: {'));
  ok(etBlock.indexOf('calendar:') === -1 && etBlock.indexOf('seasonMap:') === -1 && etBlock.indexOf('metName:') === -1, 'Ethiopia must carry no calendar, seasonMap or metName (rain seasons are not verified)');
  ok(mwBlock.indexOf('calendar:') === -1 && mwBlock.indexOf('seasonMap:') === -1 && mwBlock.indexOf('metName:') === -1, 'Malawi must carry no calendar, seasonMap or metName (rain seasons are not verified)');
  ok(/function regionHasSeasons\(\)/.test(app) && /function regionHasHarvestDays\(\)/.test(app) && /function snapshotCrops\(\)/.test(app) && /function priceCrops\(\)/.test(app) && /function snapshotSourceLine\(\)/.test(app), 'app.js must define regionHasSeasons, regionHasHarvestDays, snapshotCrops, priceCrops and snapshotSourceLine');
  ok(/function regionHasHarvestDays\(\) \{\s*return state\.region === 'ke';\s*\}/.test(app), 'days to harvest must be Kenya only (regionHasHarvestDays returns state.region === ke)');
  ok(app.indexOf('if (!regionHasHarvestDays()) return;') !== -1, 'handlePlantingSubmit must refuse to save plantings for a country without verified days');
  ok(/renderCountdownCountry\(\)/.test(app) && /els\.countdownNoData/.test(app), 'renderCountdown must switch to the countdown no-data card for non-Kenya countries');
  ok(/function snapshotSourceLine\(\)[\s\S]*?t\('region\.snapshotLine'/.test(app), 'snapshotSourceLine must use region.snapshotLine (source, dataset and snapshot date)');

  section('static-html');
  ok(/id="welcomeRegionNote"[^>]*role="status"[^>]*aria-live="polite"/.test(html), 'the welcome country note must be a polite live region');
  ok(html.indexOf('id="regionSelect"') === -1, 'the old About country select (#regionSelect) must be removed');
  ok(/id="countryCurrent"/.test(html) && /id="countryOpen"[^>]*aria-haspopup="dialog"[^>]*aria-controls="countrySheet"[^>]*aria-expanded="false"/.test(html), 'About must have #countryCurrent and a #countryOpen button with aria-haspopup="dialog", aria-controls="countrySheet" and aria-expanded');
  ok(/id="countrySheet"[^>]*hidden/.test(html) && /id="countrySheet"[\s\S]{0,400}role="dialog" aria-modal="true" aria-labelledby="countrySheetTitle"/.test(html), '#countrySheet must be a hidden modal dialog labelled by countrySheetTitle');
  ok(/id="countryList"[^>]*role="group"/.test(html) && /id="countryClose"/.test(html), '#countrySheet needs #countryList and a close button');
  ok(/id="countryStatus"[^>]*class="sr-only"[^>]*role="status"[^>]*aria-live="polite"/.test(html), 'a polite sr-only #countryStatus live region must exist for country changes');
  ok(/id="countdownNoData"/.test(html) && /id="countdownListNote"/.test(html) && /id="countdownSourcesCard"/.test(html), 'the countdown view needs #countdownNoData, #countdownListNote and #countdownSourcesCard');
  ok(/src="\.\/prices-snapshot\.js"/.test(html) && /src="\.\/app\.js"/.test(html) && /var LANG_PACKS_FILE = '\.\/lang-packs\.js';/.test(app), 'index.html must still load prices-snapshot.js and app.js, and app.js must keep loading lang-packs.js on demand for draft languages');

  section('static-css');
  ok(/\.country-grid \.lang-choice \{[^}]*min-height:\s*52px/.test(css) && /\.lang-choice \{[^}]*min-height:\s*48px/.test(css), 'country choices in the welcome grid and the sheet must keep targets of at least 48 px');
  ok(/\.country-row \.btn \{[^}]*min-height:\s*48px/.test(css) && /#countrySheet \.icon-btn \{[^}]*min-height:\s*48px/.test(css), 'the Change country button and sheet close button must be at least 48 px tall');
  ok(/\.ref-snapshot \{/.test(css), 'styles.css must style .ref-snapshot');

  section('static-strings');
  LANGS.forEach(function (lang) {
    NEW_REGION_KEYS.forEach(function (key) {
      const v = tOf(lang, key);
      ok(typeof v === 'string' && v.length > 0, lang + ': missing new string ' + key);
      if (typeof v === 'string' && key !== 'region.change') {
        const enPh = placeholderNames(tOf('en', key));
        ok(placeholderNames(v) === enPh, lang + ': ' + key + ' must keep the same placeholders as English (' + enPh + '), got ' + placeholderNames(v));
      }
    });
  });
  ok(/var DRAFT_REVIEW_ROUND25 = \{/.test(packsTxt), 'lang-packs.js must carry the Round 25 draft review manifest DRAFT_REVIEW_ROUND25');
  const man = PACK_CTX.DRAFT_REVIEW_ROUND25;
  ok(!!man && man.group === 'region' && DRAFT.every(function (l) { return man.added && Array.isArray(man.added[l]) && NEW_REGION_KEYS.every(function (k) { return man.added[l].indexOf(k) !== -1; }); }), 'DRAFT_REVIEW_ROUND25 must list all five new region keys for each of the five draft languages');
  ok(/if \(typeof applyExtraPacks === 'function'\) applyExtraPacks\(\);/.test(packsTxt), 'lang-packs.js must still apply the extra packs');
}

/* ---------------- Part 2: sandbox rules ---------------- */
function makeSandbox(initial) {
  const registry = new Map();
  const store = new Map(Object.entries(initial || {}));
  let activeDoc = null;
  function makeEl(id) {
    const classes = new Set();
    const attrs = {};
    return {
      id, hidden: false, textContent: '', innerHTML: '', value: '', className: '', style: {}, dataset: {}, files: null, checked: false, options: [],
      classList: {
        add(c) { classes.add(c); }, remove(c) { classes.delete(c); }, contains(c) { return classes.has(c); },
        toggle(c, force) { const on = force === undefined ? !classes.has(c) : !!force; if (on) classes.add(c); else classes.delete(c); return on; }
      },
      setAttribute(k, v) { attrs[k] = String(v); }, getAttribute(k) { return k in attrs ? attrs[k] : null; }, removeAttribute(k) { delete attrs[k]; },
      addEventListener() {}, reset() {}, scrollIntoView() {}, click() {},
      focus() { if (activeDoc) activeDoc.activeElement = this; },
      getClientRects() { return [{ width: 40, height: 40 }]; }, contains() { return false; }, matches() { return false; },
      querySelector() { return null; }, querySelectorAll() { return []; }, closest() { return null; }, appendChild() {}
    };
  }
  const ids = ['sellStore', 'sellStoreBody', 'sellStoreClose', 'easyRead', 'easyReadNote', 'easyReadList', 'easyReadClose', 'toast', 'queueStatus', 'readStatus', 'langToggle', 'langModal', 'langList', 'langClose',
    'countryOpen', 'countryCurrent', 'countrySheet', 'countryList', 'countryClose', 'countryStatus',
    'welcome', 'welcomeLangs', 'welcomeRegions', 'welcomeRegionNote', 'welcomeMarket', 'welcomeMarketList', 'welcomeStart', 'welcomeError',
    'brandTagline', 'guideCards', 'guideRegionNote', 'seasonCalendar', 'monthCard', 'homeHarvestSource', 'priceLabel', 'priceUnitHelp',
    'regionMarket', 'regionMarketList', 'regionSaved', 'aboutPriceSource', 'helpContacts', 'sourcesList', 'priceReference', 'priceList',
    'priceForm', 'priceMarket', 'priceAmount', 'priceDate', 'priceSize', 'priceMarketError', 'priceAmountError', 'priceDateError', 'priceFormError', 'priceStatus',
    'plantingForm', 'plantingDate', 'plantingDateError', 'plantingCropNote', 'plantingDaysField', 'plantingDays', 'plantingDaysError', 'plantingFormError', 'plantingStatus',
    'countdownStatus', 'countdownNoData', 'countdownList', 'countdownListTitle', 'countdownListNote', 'countdownSources', 'countdownSourcesCard', 'countdownHeading', 'homeCountdownSummary',
    'todayLines', 'todayTitle', 'todayCard', 'draftBar', 'draftBarText', 'draftBarBtn', 'draftModal', 'draftGap', 'draftGapBtn', 'draftModalClose', 'draftModalOk', 'draftNoticeOpen',
    'backupCard', 'backupTitle', 'backupCreate', 'backupCopy', 'backupImport', 'backupPick', 'backupFile', 'backupOut', 'backupOutStatus', 'backupIn', 'backupInStatus', 'backupInError',
    'backupRestore', 'backupRestoreTitle', 'backupRestoreBody', 'backupRestoreClose', 'backupRestoreCancel', 'backupRestoreConfirm', 'backupRestoreError', 'backupMerge', 'backupReplace',
    'view-home', 'view-guide', 'view-harvest', 'view-prices', 'view-sales', 'view-costs', 'view-countdown', 'view-surplus', 'view-about', 'view-save',
    'homeInstallTip', 'aboutInstallTip', 'pageHelpGuide', 'netBanner', 'installTip', 'topbar', 'main', 'tabbar'];
  ids.forEach(function (id) { registry.set(id, makeEl(id)); });
  (fs.readFileSync('index.html', 'utf8').match(/id="[^"]+"/g) || []).forEach(function (m) {
    const id = m.slice(4, -1);
    if (!registry.has(id)) registry.set(id, makeEl(id));
  });
  ['sellStore', 'easyRead', 'langModal', 'countrySheet', 'backupRestore', 'draftModal'].forEach(function (id) { registry.get(id).hidden = true; });
  registry.get('plantingDaysField').hidden = true;
  ['view-guide', 'view-harvest', 'view-prices', 'view-sales', 'view-costs', 'view-countdown', 'view-surplus', 'view-about', 'view-save'].forEach(function (id) { registry.get(id).hidden = true; });
  const sandbox = {
    console,
    document: {
      readyState: 'loading', hidden: false, activeElement: null, title: '',
      addEventListener() {}, getElementById(id) { return registry.get(id) || null; },
      querySelector() { return null; }, querySelectorAll() { return []; }, createElement(tag) { return makeEl('__' + tag); },
      documentElement: { lang: 'en', setAttribute() {}, classList: { add() {}, remove() {} } },
      body: { contains() { return true; }, appendChild() {}, removeChild() {} }, head: { appendChild() {} }
    },
    navigator: { userAgent: '', onLine: true, languages: ['en'], language: 'en' },
    TextEncoder, TextDecoder, setTimeout: function () { return 0; }, clearTimeout: function () {}
  };
  sandbox.window = {
    navigator: sandbox.navigator, speechSynthesis: { getVoices() { return []; }, speak() {}, cancel() {} },
    SpeechSynthesisUtterance: function (text) { this.text = text; },
    location: { protocol: 'https:', origin: 'https://mavuno.test', pathname: '/', hostname: 'mavuno.test', hash: '' },
    history: { replaceState() {} },
    localStorage: { getItem(k) { return store.has(k) ? store.get(k) : null; }, setItem(k, v) { store.set(k, String(v)); }, removeItem(k) { store.delete(k); } },
    addEventListener() {}, matchMedia() { return { matches: false }; }, scrollTo() {}, confirm() { return true; },
    setTimeout: function () { return 0; }, clearTimeout: function () {}
  };
  sandbox.localStorage = sandbox.window.localStorage;
  sandbox.File = function (parts, name, opts) { this.name = name; this.parts = parts; this.type = opts && opts.type; this.size = String(parts && parts[0] || '').length; };
  sandbox.Blob = function (parts, opts) { this.parts = parts; this.type = opts && opts.type; this.size = String(parts && parts[0] || '').length; };
  sandbox.URL = { createObjectURL: function (blob) { return 'blob:mavuno-test/' + String(blob && blob.size || 0); }, revokeObjectURL: function () {} };
  activeDoc = sandbox.document;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('prices-snapshot.js', 'utf8'), sandbox, { filename: 'prices-snapshot.js' });
  vm.runInContext(fs.readFileSync('app.js', 'utf8'), sandbox, { filename: 'app.js' });
  vm.runInContext(fs.readFileSync('lang-packs.js', 'utf8'), sandbox, { filename: 'lang-packs.js' });
  vm.runInContext('cacheElements();', sandbox, { filename: 'cacheElements' });
  sandbox.window.setTimeout = function (fn) { try { fn(); } catch (e) { /* ignore */ } return 1; };
  return {
    sandbox, store, el: function (id) { return registry.get(id); },
    run: function (code) { return vm.runInContext(code, sandbox); },
    js: function (expr) { return JSON.parse(vm.runInContext('JSON.stringify(' + expr + ')', sandbox)); }
  };
}

function sandboxChecks() {
  section('sandbox-country-data');
  let sb = makeSandbox();
  let js = function (e) { return sb.js(e); };
  let run = function (c) { return sb.run(c); };
  let E = function (id) { return sb.el(id); };
  let T = function (k, vars) { return fill(tOf('en', k), vars || {}); };
  const today = (function () { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();

  ok(JSON.stringify(js('REGION_CODES').slice().sort()) === JSON.stringify(COUNTRIES.slice().sort()), 'REGION_CODES in the sandbox must be ke, et, mw and nothing else');
  ok(JSON.stringify(Object.keys(js('REGIONS')).sort()) === JSON.stringify(COUNTRIES.slice().sort()), 'REGIONS must hold only Kenya, Ethiopia and Malawi');
  COUNTRIES.forEach(function (c) {
    ok(js('REGIONS.' + c + '.verified') === true, c + ' must stay marked verified for its checked prices and contacts');
    ok(Array.isArray(js('PRICE_SNAPSHOTS.' + c + '.series')) && js('PRICE_SNAPSHOTS.' + c + '.series.length') > 0, c + ' must have its own verified price snapshot rows');
    ok(js('typeof PRICE_SNAPSHOTS.' + c + '.source') === 'string' && js('typeof PRICE_SNAPSHOTS.' + c + '.dataset') === 'string' && js('typeof PRICE_SNAPSHOTS.' + c + '.dataDate') === 'string', c + ': the snapshot must carry source, dataset and dataDate for the source line');
  });
  ok(js('regionHasSeasons()') === true && js('regionHasHarvestDays()') === true, 'Kenya must keep verified rain seasons and days to harvest');
  ok(JSON.stringify(js('snapshotCrops()')) === JSON.stringify(['maize', 'tomato']) && JSON.stringify(js('priceCrops()')) === JSON.stringify(['maize', 'tomato']), 'Kenya price crops must stay maize and tomato');
  const keLine = js('snapshotSourceLine()');
  ok(keLine === T('region.snapshotLine', { source: js('PRICE_SNAPSHOTS.ke.source'), dataset: js('PRICE_SNAPSHOTS.ke.dataset'), date: js('fmtDate(PRICE_SNAPSHOTS.ke.dataDate)') }) && keLine.indexOf(js('PRICE_SNAPSHOTS.ke.source')) !== -1 && keLine.indexOf(js('PRICE_SNAPSHOTS.ke.dataset')) !== -1, 'Kenya snapshot source line must name source, dataset and as-of date');

  section('sandbox-ethiopia');
  run('setRegion("et")');
  ok(js('activeRegion().code') === 'et' && js('regionHasSeasons()') === false && js('regionHasHarvestDays()') === false, 'Ethiopia must have no verified rain seasons and no verified days to harvest');
  ok(JSON.stringify(js('priceCrops()')) === JSON.stringify(js('snapshotCrops()')) && js('snapshotCrops().length') > 0, 'Ethiopia price crops must come from its own snapshot rows');
  let priceHtml = E('priceReference').innerHTML;
  ok(E('priceReference').getAttribute('data-ref-country') === 'et' && priceHtml.indexOf('data-ref-date="' + js('PRICE_SNAPSHOTS.et.dataDate') + '"') !== -1, 'Ethiopia prices must show the Ethiopia snapshot as-of date');
  ok(priceHtml.indexOf(T('region.snapshotLine', { source: js('PRICE_SNAPSHOTS.et.source'), dataset: js('PRICE_SNAPSHOTS.et.dataset'), date: js('fmtDate(PRICE_SNAPSHOTS.et.dataDate)') }).split('"').join('&quot;')) !== -1 || priceHtml.indexOf('World Food Programme') !== -1 && priceHtml.indexOf(js('PRICE_SNAPSHOTS.et.dataset')) !== -1, 'Ethiopia prices must show source, dataset and snapshot date');
  ok(priceHtml.indexOf('KSh') === -1 && priceHtml.indexOf('Nakuru') === -1 && priceHtml.indexOf('Kisumu') === -1 && priceHtml.indexOf('wfp-food-prices-for-kenya') === -1, 'Ethiopia prices must not show Kenyan currency, markets or the Kenya dataset link');
  ok(priceHtml.indexOf('Br ') !== -1 && priceHtml.indexOf(js('PRICE_SNAPSHOTS.et.series[0].markets[0].market')) !== -1, 'Ethiopia prices must show birr (Br) and its own snapshot markets');
  let helpHtml = E('helpContacts').innerHTML;
  ok(helpHtml.indexOf('+251 11 646 21 99') !== -1 && helpHtml.indexOf('+251116462199') !== -1, 'Ethiopia contacts must show the Ethiopian Ministry of Agriculture numbers');
  ok(helpHtml.indexOf('KALRO') === -1 && helpHtml.indexOf('0800 724 891') === -1 && helpHtml.indexOf('0800724891') === -1 && helpHtml.indexOf('kilimo.go.ke') === -1, 'Ethiopia contacts must not show Kenyan helplines or links');
  ok(helpHtml.indexOf('moa.gov.et') !== -1, 'Ethiopia contacts must keep their own government source link');
  let calHtml = E('seasonCalendar').innerHTML;
  ok(calHtml.indexOf(T('region.noDataSeason', { country: 'Ethiopia' })) !== -1 && calHtml.indexOf('meteo.go.ke') === -1 && calHtml.indexOf('calendar.long') === -1, 'Ethiopia season calendar must show the no-data message and no Kenyan calendar');
  let monthHtml = E('monthCard').innerHTML;
  ok(monthHtml.indexOf('data-month-season="none"') !== -1 && monthHtml.indexOf('region.noDataSeason') === -1 && monthHtml.indexOf('Kenya Meteorological') === -1 && monthHtml.indexOf('meteo.go.ke') === -1, 'Ethiopia month card must show the no-data rain-season note and never Kenyan meteorology');
  ok(monthHtml.indexOf('data-month-season="none"') !== -1 && /class="month-note region-empty"/.test(monthHtml), 'Ethiopia month card must use the plain no-data note');
  ok(E('countdownNoData').hidden === false && E('plantingForm').hidden === true && E('countdownList').hidden === true && E('countdownListTitle').hidden === true && E('countdownListNote').hidden === true && E('countdownSourcesCard').hidden === true, 'Ethiopia countdown must hide the form, list and sources card and show the no-data card');
  ok(E('countdownNoData').innerHTML.indexOf(T('region.noDataHarvestTitle', { country: 'Ethiopia' })) !== -1 && E('countdownNoData').innerHTML.indexOf(T('region.noDataHarvest', { country: 'Ethiopia' })) !== -1, 'Ethiopia countdown card must show the honest no-data title and body');
  ok(!/\b105\b/.test(E('countdownNoData').innerHTML) && E('countdownNoData').innerHTML.indexOf('KALRO') === -1 && E('countdownSources').innerHTML === '' && E('countdownList').innerHTML === '', 'Ethiopia countdown must show no Kenyan days (105), no KALRO text and empty list/sources');
  ok(E('homeCountdownSummary').innerHTML.indexOf('data-countdown-nodata="true"') !== -1 && E('homeCountdownSummary').innerHTML.indexOf(T('region.noDataHarvestTitle', { country: 'Ethiopia' })) !== -1, 'Ethiopia home countdown line must show the no-data title');
  ok(E('countryCurrent').textContent === 'Ethiopia', 'About must show the current country name (Ethiopia)');
  ok(js('monthSeasonValue(0)') === null && js('monthSeasonValue(6)') === null, 'Ethiopia monthSeasonValue must return null (no Kenyan fallback)');
  ok(js('buildReadScript("guide-maize")').indexOf(T('region.guideNote', { country: 'Ethiopia' })) !== -1 && js('buildReadScript("guide-maize")').indexOf(T('guide.whereGlobal')) !== -1 && js('buildReadScript("guide-maize")').indexOf('KALRO') === -1, 'Ethiopia guide read-aloud must say it is general FAO advice, not Kenyan advice');
  ok(js('buildReadScript("home")').indexOf(T('region.noDataHarvestTitle', { country: 'Ethiopia' })) !== -1 && js('buildReadScript("home")').indexOf(T('region.noDataSeason', { country: 'Ethiopia' })) !== -1, 'Ethiopia home read-aloud must include the no-data lines');
  ok(js('pageHelpScript("home")').indexOf(T('region.noDataHarvestTitle', { country: 'Ethiopia' })) !== -1 && js('pageHelpScript("prices")').indexOf(js('PRICE_SNAPSHOTS.et.dataset')) !== -1 && js('pageHelpScript("about")').indexOf(T('region.aboutLead')) !== -1, 'Hear this page must cover the Ethiopia no-data state, price source line and About country note');
  ok(js('pageHelpScript("guide")').indexOf(T('region.guideNote', { country: 'Ethiopia' })) !== -1, 'Hear this page on the guide must carry the general-FAO note for Ethiopia');

  section('sandbox-missing-crop');
  run('PRICE_SNAPSHOTS.et.series = PRICE_SNAPSHOTS.et.series.filter(function (s) { return s.crop !== "tomato"; });');
  const cropsEt = js('snapshotCrops()');
  ok(cropsEt.indexOf('tomato') === -1 && cropsEt.indexOf('maize') !== -1, 'sandbox check setup: Ethiopia snapshot without tomato rows');
  run('renderPriceReference()');
  priceHtml = E('priceReference').innerHTML;
  ok(priceHtml.indexOf('data-ref-nodata="tomato"') !== -1 && priceHtml.indexOf(T('region.noDataCrop', { crop: T('crops.tomato'), country: 'Ethiopia' })) !== -1, 'a crop with no snapshot rows must show the honest no-data crop line');
  ok(priceHtml.indexOf('data-ref-group="tomato"') === -1 && priceHtml.indexOf('data-ref-group="maize"') !== -1, 'the missing crop must have no price block while maize still shows');
  ok(JSON.stringify(js('priceCrops()')) === JSON.stringify(cropsEt), 'price form crops must follow the snapshot rows actually present');
  run('renderMonthCard()');
  ok(E('monthCard').innerHTML.indexOf('data-month-season="none"') !== -1, 'month card stays no-data when Ethiopia rows are reduced');

  section('sandbox-malawi');
  sb = makeSandbox(); js = function (e) { return sb.js(e); }; run = function (c) { return sb.run(c); }; E = function (id) { return sb.el(id); };
  run('setRegion("mw")');
  ok(js('activeRegion().code') === 'mw' && js('regionHasSeasons()') === false && js('regionHasHarvestDays()') === false, 'Malawi must have no verified rain seasons and no verified days to harvest');
  priceHtml = E('priceReference').innerHTML;
  ok(E('priceReference').getAttribute('data-ref-country') === 'mw' && priceHtml.indexOf('data-ref-date="' + js('PRICE_SNAPSHOTS.mw.dataDate') + '"') !== -1 && priceHtml.indexOf(js('PRICE_SNAPSHOTS.mw.dataset')) !== -1, 'Malawi prices must show the Malawi snapshot date, source and dataset');
  ok(priceHtml.indexOf('MK ') !== -1 && priceHtml.indexOf(js('PRICE_SNAPSHOTS.mw.series[0].markets[0].market')) !== -1, 'Malawi prices must show kwacha (MK) and Malawi snapshot markets');
  ok(priceHtml.indexOf('KSh') === -1 && priceHtml.indexOf('Nakuru') === -1 && priceHtml.indexOf('Kisumu') === -1 && priceHtml.indexOf('wfp-food-prices-for-kenya') === -1 && priceHtml.indexOf('Br ') === -1, 'Malawi prices must not show Kenyan or Ethiopian currency, markets or dataset');
  helpHtml = E('helpContacts').innerHTML;
  ok(helpHtml.indexOf('+265') !== -1 && helpHtml.indexOf('agriculture.gov.mw') !== -1 && helpHtml.indexOf('KALRO') === -1 && helpHtml.indexOf('+251') === -1 && helpHtml.indexOf('0800 724 891') === -1, 'Malawi contacts must show only Malawi helplines and sources');
  ok(E('seasonCalendar').innerHTML.indexOf(T('region.noDataSeason', { country: 'Malawi' })) !== -1 && E('seasonCalendar').innerHTML.indexOf('meteo.go.ke') === -1, 'Malawi season calendar must show the no-data message');
  ok(E('monthCard').innerHTML.indexOf('data-month-season="none"') !== -1 && E('monthCard').innerHTML.indexOf('Kenya Meteorological') === -1, 'Malawi month card must show the no-data season note');
  ok(E('countdownNoData').hidden === false && E('plantingForm').hidden === true && E('countdownNoData').innerHTML.indexOf(T('region.noDataHarvestTitle', { country: 'Malawi' })) !== -1 && !/\b105\b/.test(E('countdownNoData').innerHTML), 'Malawi countdown must show its own no-data card and no Kenyan 105-day figure');
  ok(E('homeCountdownSummary').innerHTML.indexOf(T('region.noDataHarvestTitle', { country: 'Malawi' })) !== -1, 'Malawi home countdown line must show the no-data title');

  section('sandbox-kenya-unchanged');
  sb = makeSandbox(); js = function (e) { return sb.js(e); }; run = function (c) { return sb.run(c); }; E = function (id) { return sb.el(id); };
  run('init()');
  ok(js('state.region') === 'ke', 'with nothing saved the default country must stay Kenya');
  priceHtml = E('priceReference').innerHTML;
  ok(E('priceReference').getAttribute('data-ref-country') === 'ke' && priceHtml.indexOf('KSh ') !== -1 && priceHtml.indexOf('data-ref-group="maize"') !== -1 && priceHtml.indexOf('data-ref-group="tomato"') !== -1, 'Kenya prices must stay KSh with maize and tomato blocks');
  ok(priceHtml.indexOf('data-ref-nodata') === -1, 'Kenya prices must show no missing-crop no-data line');
  ok(priceHtml.indexOf('wfp-food-prices-for-kenya') !== -1, 'Kenya prices must keep the Kenya WFP dataset link');
  helpHtml = E('helpContacts').innerHTML;
  ok(helpHtml.indexOf('KALRO') !== -1 && (helpHtml.indexOf('0800 721 741') !== -1 || helpHtml.indexOf('0800721741') !== -1) && helpHtml.indexOf('0800 724 891') !== -1, 'Kenya contacts must keep KALRO and the Ministry helplines');
  calHtml = E('seasonCalendar').innerHTML;
  ok(calHtml.indexOf('meteo.go.ke') !== -1 && calHtml.indexOf('region.noDataSeason') === -1 && calHtml.indexOf('calendar-long') === -1 && calHtml.indexOf('Long rains') !== -1, 'Kenya season calendar must stay the verified Kenya calendar');
  monthHtml = E('monthCard').innerHTML;
  ok(monthHtml.indexOf('data-month-season="none"') === -1 && monthHtml.indexOf('Kenya Meteorological Department') !== -1 && monthHtml.indexOf(T('region.noDataSeason', { country: 'Kenya' })) === -1, 'Kenya month card must keep the month season sentence and Kenya Meteorological Department');
  ok(E('countdownNoData').hidden === true && E('plantingForm').hidden === false && E('countdownListTitle').hidden === false && E('countdownSourcesCard').hidden === false, 'Kenya countdown must keep the form, list and sources card visible');
  ok(E('countdownSources').innerHTML.indexOf('KALRO TIMPs') !== -1 && /\b105\b/.test(E('countdownSources').innerHTML), 'Kenya countdown sources must keep the KALRO 105-day maize figure');
  ok(E('countdownList').innerHTML.indexOf('countdown.emptyTitle') !== -1 || E('countdownList').innerHTML.length > 0, 'Kenya countdown must keep rendering its list area');
  ok(js('buildReadScript("home")') === T('read.home'), 'Kenya home read-aloud script must stay exactly the original read.home script');
  ok(js('buildReadScript("guide-maize")') === T('read.guideMaize'), 'Kenya guide read-aloud must stay read.guideMaize');
  ok(js('monthSeasonValue(2)') === 'long' && js('monthSeasonValue(6)') === 'cool', 'Kenya monthSeasonValue must keep the Kenya season map');

  section('sandbox-country-save');
  sb = makeSandbox(); js = function (e) { return sb.js(e); }; run = function (c) { return sb.run(c); }; E = function (id) { return sb.el(id); };
  run('setRegion("et")');
  ok(sb.store.get('mavuno.v1.country') === 'et' && sb.store.get('mavuno.v1.region') === 'et', 'changing country in About must save mavuno.v1.country and keep mavuno.v1.region in step');
  ok(E('countryStatus').textContent === T('region.saved', { country: 'Ethiopia' }), 'changing country must announce the saved country in the polite live region');
  run('setRegion("mw")');
  ok(sb.store.get('mavuno.v1.country') === 'mw' && sb.store.get('mavuno.v1.region') === 'mw' && E('countryStatus').textContent === T('region.saved', { country: 'Malawi' }), 'changing to Malawi must save both keys and announce Malawi');
  sb = makeSandbox(); js = function (e) { return sb.js(e); }; run = function (c) { return sb.run(c); }; E = function (id) { return sb.el(id); };
  run('pickWelcomeRegion("mw")');
  ok(sb.store.get('mavuno.v1.country') === 'mw' && sb.store.get('mavuno.v1.region') === 'mw', 'picking a country on the welcome screen must save mavuno.v1.country at once');
  ok(E('welcomeRegions').innerHTML.indexOf('data-region="ke"') !== -1 && E('welcomeRegions').innerHTML.indexOf('data-region="et"') !== -1 && E('welcomeRegions').innerHTML.indexOf('data-region="mw"') !== -1 && E('welcomeRegions').innerHTML.indexOf('data-region="ug"') === -1 && E('welcomeRegions').innerHTML.indexOf('data-region="tz"') === -1, 'the welcome country choices must be only Kenya, Ethiopia and Malawi');

  section('sandbox-country-restore');
  /* Fresh page load reads mavuno.v1.country first, then mavuno.v1.region, then Kenya. */
  let lastErr = '';
  try {
    sb = makeSandbox({ 'mavuno.v1.country': 'mw', 'mavuno.v1.region': 'ke', 'mavuno.v1.welcome': '1' });
    run = function (c) { return sb.run(c); };
    run('init()');
    ok(sb.run('state.region') === 'mw', 'on load the saved mavuno.v1.country (Malawi) must win over an older mavuno.v1.region (ke)');
  } catch (e) { lastErr = String(e && e.message ? e.message : e); ok(false, 'loading a page with a saved country must not crash (' + lastErr.slice(0, 120) + ')'); }
  try {
    sb = makeSandbox({ 'mavuno.v1.region': 'et', 'mavuno.v1.welcome': '1' });
    run = function (c) { return sb.run(c); };
    run('init()');
    ok(sb.run('state.region') === 'et', 'an older phone that only saved mavuno.v1.region (Ethiopia) must restore that country on load');
  } catch (e) { lastErr = String(e && e.message ? e.message : e); ok(false, 'loading a page with only an old region key must not crash (' + lastErr.slice(0, 120) + ')'); }
  try {
    sb = makeSandbox({ 'mavuno.v1.country': 'xx', 'mavuno.v1.region': 'ug', 'mavuno.v1.welcome': '1' });
    run = function (c) { return sb.run(c); };
    run('init()');
    ok(sb.run('state.region') === 'ke', 'a stored country/region that is not Kenya, Ethiopia or Malawi (e.g. ug) must fall back to Kenya, never show that country');
  } catch (e) { lastErr = String(e && e.message ? e.message : e); ok(false, 'loading a page with an unverified saved country must not crash (' + lastErr.slice(0, 120) + ')'); }

  sb = makeSandbox(); js = function (e) { return sb.js(e); }; run = function (c) { return sb.run(c); }; E = function (id) { return sb.el(id); };
  run('setRegion("mw")');
  const newBackupText = run('buildBackupText()');
  const newBackup = JSON.parse(newBackupText);
  ok(newBackup.app === 'Mavuno' && newBackup.data && newBackup.data.settings && newBackup.data.settings.country === 'mw' && newBackup.data.settings.region === 'mw', 'a new backup must carry the chosen country in settings.country and settings.region');
  /* New backup restores the country after the phone was changed to Kenya. */
  run('setRegion("ke")');
  ok(sb.store.get('mavuno.v1.country') === 'ke', 'sandbox setup: country changed to Kenya before restore');
  const r1 = js('restoreBackup(' + JSON.stringify(newBackupText) + ', "replace")');
  ok(r1 === 'ok' && js('state.region') === 'mw' && sb.store.get('mavuno.v1.country') === 'mw' && sb.store.get('mavuno.v1.region') === 'mw', 'restoring a new backup must bring back the saved country (Malawi) in state and storage');
  /* Older backup with no settings.country restores its settings.region. */
  const oldBackup = JSON.parse(newBackupText);
  delete oldBackup.data.settings.country;
  oldBackup.data.settings.region = 'et';
  run('setRegion("ke")');
  const r2 = js('restoreBackup(' + JSON.stringify(JSON.stringify(oldBackup)) + ', "replace")');
  ok(r2 === 'ok' && js('state.region') === 'et' && sb.store.get('mavuno.v1.country') === 'et' && sb.store.get('mavuno.v1.region') === 'et', 'an older backup without settings.country must still restore its settings.region (Ethiopia)');
  /* settings.country wins over settings.region when both exist. */
  const bothBackup = JSON.parse(newBackupText);
  bothBackup.data.settings.country = 'mw';
  bothBackup.data.settings.region = 'ke';
  const r3 = js('restoreBackup(' + JSON.stringify(JSON.stringify(bothBackup)) + ', "replace")');
  ok(r3 === 'ok' && js('state.region') === 'mw' && sb.store.get('mavuno.v1.country') === 'mw', 'when a backup has both settings.country and settings.region, settings.country must be used');
  /* An old backup naming an unverified country (ug) must not select it. */
  const ugBackup = JSON.parse(newBackupText);
  delete ugBackup.data.settings.country;
  ugBackup.data.settings.region = 'ug';
  run('setRegion("ke")');
  const r4 = js('restoreBackup(' + JSON.stringify(JSON.stringify(ugBackup)) + ', "replace")');
  ok(r4 === 'ok' && js('state.region') === 'ke' && sb.store.get('mavuno.v1.country') === 'ke', 'an old backup naming a country Mavuno no longer offers (ug) must keep the current country instead of selecting it');
  /* A merge restore keeps the current country. */
  run('setRegion("mw")');
  const mergeOld = JSON.parse(newBackupText);
  delete mergeOld.data.settings.country;
  mergeOld.data.settings.region = 'et';
  const r5 = js('restoreBackup(' + JSON.stringify(JSON.stringify(mergeOld)) + ', "merge")');
  ok(r5 === 'ok' && js('state.region') === 'mw' && sb.store.get('mavuno.v1.country') === 'mw', 'a merge restore must keep the phone current country (Malawi)');
}

/* ---------------- Part 3: real-browser pass ---------------- */
const PREVIEW_BASE = 'https://damaker1291-mavuno-sand.freecode.build/';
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
  function over(fg, bg) { const a = fg.a; return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 }; }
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
  root.querySelectorAll('img').forEach(function (im) { if (!im.hasAttribute('alt')) imgIssues.push('img without alt: ' + (im.getAttribute('src') || '').slice(0, 40)); });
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
  return { label: label, vw: window.innerWidth, docW: document.documentElement.scrollWidth, headingsIssue: headingsIssue, imgIssues: imgIssues, labelIssues: labelIssues, nameIssues: nameIssues, pairs: outPairs };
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
  const isTab = await page.evaluate(function (v) { return !!document.querySelector('#tabbar .tab[data-tab="' + v + '"]'); }, view);
  if (isTab) await page.click('#tabbar .tab[data-tab="' + view + '"]');
  else await page.evaluate(function (v) { setTab(v, { focus: false, scroll: false }); }, view);
  await page.waitForSelector('#view-' + view + ':not([hidden])', { timeout: 5000 });
  await page.waitForTimeout(80);
}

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

async function runLangFlow(browser, base, lang, shotDir, makeContext, watchErrors) {
  const rec = { lang: lang, steps: [], screens: { mobile: 0 }, shots: [], pairs: [], headings: [], imgs: [], labels: [], names: [], overflow: [], errors: [] };
  const step = async function (name, fn) {
    let good = true; let detail = name;
    try { const r = await fn(); if (r && r.ok === false) { good = false; detail = name + ': ' + String(r.why || 'failed').slice(0, 220); } }
    catch (e) { good = false; detail = name + ': ' + String(e && e.message ? e.message : e).slice(0, 180); }
    rec.steps.push({ label: name, ok: good, detail: detail });
    return good;
  };
  const T = function (k, vars) { return fill(tOf(lang, k), vars || {}); };
  const ctx = await makeContext(320, 740, true, lang, { fresh: true });
  const page = await ctx.newPage();
  watchErrors(page, rec, lang);
  const audit = async function (label) {
    const a = await page.evaluate(inPageAudit, label);
    rec.screens.mobile++;
    rec.pairs = rec.pairs.concat(a.pairs);
    rec.headings = rec.headings.concat(a.headingsIssue.map(function (x) { return label + ': ' + x; }));
    rec.imgs = rec.imgs.concat(a.imgIssues.map(function (x) { return label + ': ' + x; }));
    rec.labels = rec.labels.concat(a.labelIssues.map(function (x) { return label + ': ' + x; }));
    rec.names = rec.names.concat(a.nameIssues.map(function (x) { return label + ': ' + x; }));
    if (a.docW > a.vw + 1) rec.overflow.push(label + ' docW=' + a.docW + ' vw=' + a.vw);
  };
  const shot = async function (name) {
    if (!shotDir) return;
    const p = path.join(shotDir, lang + '-' + name + '.jpg');
    await page.screenshot({ path: p, type: 'jpeg', quality: 70 });
    rec.shots.push(path.basename(p));
  };
  try {
    await page.goto(base, { waitUntil: 'load' });
    await poll(page, function () { return document.querySelectorAll('#welcomeRegions .region-choice').length === 3 && document.querySelectorAll('#welcomeLangs .lang-choice').length >= 7 && !document.getElementById('welcome').hidden; }, null, 8000);
    if (lang !== 'en') {
      await step('a first-time visitor can pick ' + lang + ' on the welcome screen', async function () {
        await page.click('#welcomeLangs .lang-choice[data-lang="' + lang + '"]');
        const applied = await poll(page, function (l) { return document.documentElement.lang === l && !document.getElementById('welcome').hidden; }, lang, 8000);
        const modal = await poll(page, function () { const m = document.getElementById('draftModal'); return !!m && !m.hidden; }, null, 2500);
        if (modal) {
          await page.click('#draftModalOk');
          await poll(page, function () { return document.getElementById('draftModal').hidden; }, null, 3000);
        }
        return { ok: applied, why: 'document language did not switch to ' + lang + ' on the welcome screen' };
      });
    }

    await step('welcome shows exactly Kenya, Ethiopia and Malawi with 48 px targets and a polite note', async function () {
      const w = await page.evaluate(function () {
        const btns = Array.from(document.querySelectorAll('#welcomeRegions .region-choice'));
        const note = document.getElementById('welcomeRegionNote');
        return {
          codes: btns.map(function (b) { return b.getAttribute('data-region'); }).join(','),
          small: btns.filter(function (b) { return b.getBoundingClientRect().height < 47.5; }).length,
          live: note.getAttribute('aria-live'), role: note.getAttribute('role'),
          note: (note.textContent || '').trim(), exp: t('region.verified')
        };
      });
      return { ok: w.codes === 'ke,et,mw' && w.small === 0 && w.live === 'polite' && w.role === 'status' && w.note === w.exp, why: JSON.stringify(w) };
    });
    await step('picking Ethiopia on the welcome screen saves mavuno.v1.country and region', async function () {
      await page.click('#welcomeRegions .region-choice[data-region="et"]');
      const saved = await poll(page, function () { return localStorage.getItem('mavuno.v1.country') === 'et' && localStorage.getItem('mavuno.v1.region') === 'et'; }, null, 3000);
      return { ok: saved, why: 'storage did not save et' };
    });
    await shot('welcome-et');
    await audit('welcome-et');

    await step('Start lands on Home', async function () {
      await page.click('#welcomeStart');
      await page.waitForSelector('#view-home:not([hidden])', { timeout: 5000 });
      const modal = await poll(page, function () { const m = document.getElementById('draftModal'); return !!m && !m.hidden; }, null, 600);
      if (modal) {
        await page.click('#draftModalOk');
        await poll(page, function () { return document.getElementById('draftModal').hidden; }, null, 3000);
      }
      await page.waitForTimeout(120);
      return { ok: true };
    });
    await step('Ethiopia Home shows no-data rain season and countdown lines, no Kenyan values', async function () {
      const r = await page.evaluate(function () {
        const month = document.querySelector('#monthCard [data-month-season="none"]');
        const expMonth = t('region.noDataSeason', { country: countryName('et') });
        const hc = document.querySelector('#homeCountdownSummary [data-countdown-nodata="true"]');
        const expHc = t('region.noDataHarvestTitle', { country: countryName('et') });
        const txt = document.getElementById('view-home').innerText;
        return { month: month ? month.textContent.trim() : '', expMonth: expMonth, hc: hc ? hc.textContent.trim() : '', expHc: expHc, hasKe: /KSh|KALRO|Kenya Meteorological/.test(txt) };
      });
      return { ok: r.month === r.expMonth && r.hc === r.expHc && r.month.length > 0 && !r.hasKe, why: JSON.stringify(r) };
    });
    await shot('home-et');
    await audit('home-et');

    await step('Ethiopia guide keeps general FAO advice labelled and no KALRO text', async function () {
      await gotoView(page, 'guide');
      const r = await page.evaluate(function () {
        const note = document.getElementById('guideRegionNote');
        const txt = document.getElementById('view-guide').innerText;
        const read = buildReadScript('guide-maize');
        return {
          note: note && !note.hidden ? note.textContent.trim() : '',
          exp: t('region.guideNote', { country: countryName('et') }),
          cards: document.querySelectorAll('#guideCards [data-guide]').length,
          kalro: txt.indexOf('KALRO') !== -1, kalroRead: read.indexOf('KALRO') !== -1,
          readNote: read.indexOf(t('region.guideNote', { country: countryName('et') })) !== -1 && read.indexOf(t('guide.whereGlobal')) !== -1
        };
      });
      return { ok: r.note === r.exp && r.cards === 2 && !r.kalro && !r.kalroRead && r.readNote, why: JSON.stringify(r) };
    });
    await audit('guide-et');

    await step('Ethiopia Prices shows only its own snapshot with source and as-of date', async function () {
      await gotoView(page, 'prices');
      const r = await page.evaluate(function () {
        const ref = document.getElementById('priceReference');
        const snapLine = ref.querySelector('.ref-snapshot');
        const dateLine = ref.querySelector('.ref-date');
        const exp = t('region.snapshotLine', { source: PRICE_SNAPSHOTS.et.source, dataset: PRICE_SNAPSHOTS.et.dataset, date: fmtDate(PRICE_SNAPSHOTS.et.dataDate) });
        const txt = ref.innerText;
        const shown = Array.from(document.querySelectorAll('[data-price-crop]')).filter(function (b) { return !b.hidden; }).map(function (b) { return b.getAttribute('data-price-crop'); }).join(',');
        return {
          country: ref.getAttribute('data-ref-country'), groups: ref.querySelectorAll('.ref-group').length,
          snap: snapLine ? snapLine.textContent.trim() : '', exp: exp,
          dateOk: !!dateLine && dateLine.getAttribute('data-ref-date') === PRICE_SNAPSHOTS.et.dataDate,
          ke: /KSh|Nakuru|Kisumu|wfp-food-prices-for-kenya/.test(txt), br: txt.indexOf('Br ') !== -1, shown: shown
        };
      });
      return { ok: r.country === 'et' && r.groups === 2 && r.snap === r.exp && r.dateOk && !r.ke && r.br && r.shown === 'maize,tomato', why: JSON.stringify(r) };
    });
    await shot('prices-et');
    await audit('prices-et');

    await step('Ethiopia Countdown shows only the honest no-data card (no 105 days, no KALRO)', async function () {
      await gotoView(page, 'countdown');
      const r = await page.evaluate(function () {
        const nd = document.getElementById('countdownNoData');
        const txt = document.getElementById('view-countdown').innerText;
        const ndTxt = nd.innerText.replace(/\s+/g, ' ').trim();
        const title = t('region.noDataHarvestTitle', { country: countryName('et') });
        const body = t('region.noDataHarvest', { country: countryName('et') });
        return {
          vis: !nd.hidden && nd.getBoundingClientRect().height > 10, ndTxt: ndTxt, title: title, body: body,
          formHidden: document.getElementById('plantingForm').hidden, listHidden: document.getElementById('countdownList').hidden,
          titleHidden: document.getElementById('countdownListTitle').hidden, noteHidden: document.getElementById('countdownListNote').hidden,
          cardHidden: document.getElementById('countdownSourcesCard').hidden,
          sourcesEmpty: document.getElementById('countdownSources').innerHTML === '', listEmpty: document.getElementById('countdownList').innerHTML === '',
          bad: /\b105\b|KALRO/.test(txt)
        };
      });
      return { ok: r.vis && r.ndTxt.indexOf(r.title) !== -1 && r.ndTxt.indexOf(r.body) !== -1 && r.formHidden && r.listHidden && r.titleHidden && r.noteHidden && r.cardHidden && r.sourcesEmpty && r.listEmpty && !r.bad, why: JSON.stringify(r) };
    });
    await shot('countdown-et');
    await audit('countdown-et');

    await step('About shows current country and Change country opens the sheet on the current choice', async function () {
      await gotoView(page, 'about');
      const before = await page.evaluate(function () {
        const b = document.getElementById('countryOpen');
        return { cur: document.getElementById('countryCurrent').textContent.trim(), exp: countryName('et'), exp0: b.getAttribute('aria-expanded'), haspop: b.getAttribute('aria-haspopup') };
      });
      if (!(before.cur === before.exp && before.exp0 === 'false' && before.haspop === 'dialog')) return { ok: false, why: 'before open ' + JSON.stringify(before) };
      await shot('about-et');
      await page.click('#countryOpen');
      await page.waitForSelector('#countrySheet:not([hidden])', { timeout: 4000 });
      const r = await page.evaluate(function () {
        const sheet = document.getElementById('countrySheet');
        const act = document.activeElement;
        const btns = Array.from(document.querySelectorAll('#countryList .region-choice'));
        return {
          open: !sheet.hidden, expanded: document.getElementById('countryOpen').getAttribute('aria-expanded'),
          codes: btns.map(function (b) { return b.getAttribute('data-region'); }).join(','),
          small: btns.filter(function (b) { return b.getBoundingClientRect().height < 47.5; }).length,
          focusIn: !!act && sheet.contains(act), focusCode: act ? act.getAttribute('data-region') : '', focusPressed: act ? act.getAttribute('aria-pressed') : ''
        };
      });
      return { ok: r.open && r.expanded === 'true' && r.codes === 'ke,et,mw' && r.small === 0 && r.focusIn && r.focusCode === 'et' && r.focusPressed === 'true', why: JSON.stringify(r) };
    });
    await shot('sheet-et');
    await step('Tab stays inside the country sheet', async function () {
      const inside = [];
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press('Tab');
        inside.push(await page.evaluate(function () { const s = document.getElementById('countrySheet'); return !!document.activeElement && s.contains(document.activeElement); }));
      }
      return { ok: inside.every(Boolean), why: JSON.stringify(inside) };
    });
    await step('Escape closes the country sheet and returns focus to Change country', async function () {
      await page.keyboard.press('Escape');
      const closed = await poll(page, function () { return document.getElementById('countrySheet').hidden; }, null, 3000);
      const r = await page.evaluate(function () { return { id: document.activeElement ? document.activeElement.id : '', expanded: document.getElementById('countryOpen').getAttribute('aria-expanded') }; });
      return { ok: closed && r.id === 'countryOpen' && r.expanded === 'false', why: JSON.stringify(r) };
    });
    await step('choosing Malawi in the sheet saves it and announces it in the live region', async function () {
      await page.click('#countryOpen');
      await page.waitForSelector('#countrySheet:not([hidden])', { timeout: 4000 });
      await page.click('#countryList .region-choice[data-region="mw"]');
      const saved = await poll(page, function () { return localStorage.getItem('mavuno.v1.country') === 'mw' && localStorage.getItem('mavuno.v1.region') === 'mw'; }, null, 3000);
      const announced = await poll(page, function () { const s = document.getElementById('countryStatus'); return s && s.textContent.length > 0; }, null, 3000);
      const r = await page.evaluate(function () {
        return {
          sheetHidden: document.getElementById('countrySheet').hidden, status: document.getElementById('countryStatus').textContent.trim(),
          exp: t('region.saved', { country: countryName('mw') }), current: document.getElementById('countryCurrent').textContent.trim(), expCur: countryName('mw'),
          focus: document.activeElement ? document.activeElement.id : ''
        };
      });
      return { ok: saved && announced && r.sheetHidden && r.status === r.exp && r.current === r.expCur && r.focus === 'countryOpen', why: JSON.stringify(r) };
    });
    await step('Malawi About contacts show only Malawi Government numbers', async function () {
      const r = await page.evaluate(function () {
        const txt = document.getElementById('helpContacts').innerText;
        return { mw: txt.indexOf('+265') !== -1 && txt.indexOf('agriculture.gov.mw') !== -1, bad: /KALRO|0800 724 891|\+251/.test(txt) };
      });
      return { ok: r.mw && !r.bad, why: JSON.stringify(r) };
    });

    await step('Malawi Home, Prices and Countdown follow Malawi with no Kenya or Ethiopia values', async function () {
      await gotoView(page, 'home');
      const home = await page.evaluate(function () {
        const month = document.querySelector('#monthCard [data-month-season="none"]');
        return { ok: !!month && month.textContent.trim() === t('region.noDataSeason', { country: countryName('mw') }) && /MK |kwacha/i.test(activeRegion().symbol + ' ' + activeRegion().currency) && !/KSh|KALRO|Kenya Meteorological/.test(document.getElementById('view-home').innerText) };
      });
      if (!home.ok) return { ok: false, why: 'home ' + JSON.stringify(home) };
      await shot('home-mw');
      await audit('home-mw');
      await gotoView(page, 'prices');
      const prices = await page.evaluate(function () {
        const ref = document.getElementById('priceReference');
        const snapLine = ref.querySelector('.ref-snapshot');
        const exp = t('region.snapshotLine', { source: PRICE_SNAPSHOTS.mw.source, dataset: PRICE_SNAPSHOTS.mw.dataset, date: fmtDate(PRICE_SNAPSHOTS.mw.dataDate) });
        const txt = ref.innerText;
        return { ok: ref.getAttribute('data-ref-country') === 'mw' && ref.querySelectorAll('.ref-group').length === 2 && !!snapLine && snapLine.textContent.trim() === exp && txt.indexOf('MK ') !== -1 && !/KSh|Nakuru|Kisumu|wfp-food-prices-for-kenya|Br /.test(txt) };
      });
      if (!prices.ok) return { ok: false, why: 'prices ' + JSON.stringify(prices) };
      await audit('prices-mw');
      await gotoView(page, 'countdown');
      const cd = await page.evaluate(function () {
        const nd = document.getElementById('countdownNoData');
        const txt = nd.innerText.replace(/\s+/g, ' ');
        return { ok: !nd.hidden && txt.indexOf(t('region.noDataHarvestTitle', { country: countryName('mw') })) !== -1 && document.getElementById('plantingForm').hidden && !/\b105\b|KALRO/.test(document.getElementById('view-countdown').innerText) };
      });
      if (!cd.ok) return { ok: false, why: 'countdown ' + JSON.stringify(cd) };
      await shot('countdown-mw');
      await audit('countdown-mw');
      return { ok: true };
    });

    await step('new backup carries Malawi as settings.country and settings.region', async function () {
      await gotoView(page, 'about');
      await page.click('#backupCreate');
      const txt = await page.inputValue('#backupOut');
      const b = JSON.parse(txt);
      const good = b && b.app === 'Mavuno' && b.data && b.data.settings && b.data.settings.country === 'mw' && b.data.settings.region === 'mw';
      rec._backupNew = txt;
      return { ok: !!good, why: JSON.stringify(b && b.data && b.data.settings) };
    });
    await step('restoring the new backup after switching to Kenya brings Malawi back', async function () {
      await page.click('#countryOpen');
      await page.waitForSelector('#countrySheet:not([hidden])', { timeout: 4000 });
      await page.click('#countryList .region-choice[data-region="ke"]');
      await poll(page, function () { return localStorage.getItem('mavuno.v1.country') === 'ke'; }, null, 3000);
      await page.fill('#backupIn', rec._backupNew || '');
      await page.click('#backupImport');
      await page.waitForSelector('#backupRestore:not([hidden])', { timeout: 4000 });
      await page.check('#backupReplace');
      await page.click('#backupRestoreConfirm');
      const back = await poll(page, function () { return localStorage.getItem('mavuno.v1.country') === 'mw' && localStorage.getItem('mavuno.v1.region') === 'mw'; }, null, 4000);
      const cur = await page.evaluate(function () { return { text: document.getElementById('countryCurrent').textContent.trim(), exp: countryName('mw') }; });
      return { ok: back && cur.text === cur.exp, why: 'restore did not bring Malawi back ' + JSON.stringify(cur) + ' back=' + back };
    });
    await step('an older backup without settings.country still restores its settings.region (Kenya)', async function () {
      const old = JSON.parse(rec._backupNew);
      delete old.data.settings.country;
      old.data.settings.region = 'ke';
      await page.fill('#backupIn', JSON.stringify(old));
      await page.click('#backupImport');
      await page.waitForSelector('#backupRestore:not([hidden])', { timeout: 4000 });
      await page.check('#backupReplace');
      await page.click('#backupRestoreConfirm');
      const back = await poll(page, function () { return localStorage.getItem('mavuno.v1.country') === 'ke' && localStorage.getItem('mavuno.v1.region') === 'ke'; }, null, 4000);
      return { ok: back, why: 'old backup did not restore ke in storage' };
    });
    await step('Kenya after restore keeps the full verified experience', async function () {
      await gotoView(page, 'home');
      const home = await page.evaluate(function () {
        const month = document.getElementById('monthCard').innerText;
        return { ok: !document.querySelector('#monthCard [data-month-season="none"]') && month.indexOf('Kenya Meteorological Department') !== -1 && !document.querySelector('#homeCountdownSummary [data-countdown-nodata]') };
      });
      if (!home.ok) return { ok: false, why: 'home ' + JSON.stringify(home) };
      await gotoView(page, 'prices');
      const prices = await page.evaluate(function () {
        const ref = document.getElementById('priceReference');
        return { ok: ref.getAttribute('data-ref-country') === 'ke' && ref.querySelectorAll('.ref-group').length === 2 && ref.innerText.indexOf('KSh ') !== -1 && !ref.querySelector('[data-ref-nodata]') };
      });
      if (!prices.ok) return { ok: false, why: 'prices ' + JSON.stringify(prices) };
      await gotoView(page, 'countdown');
      const cd = await page.evaluate(function () {
        return { ok: document.getElementById('countdownNoData').hidden && !document.getElementById('plantingForm').hidden && document.getElementById('countdownSources').innerHTML.indexOf('KALRO TIMPs') !== -1 && /\b105\b/.test(document.getElementById('countdownSources').innerHTML) && document.getElementById('countdownSourcesCard').hidden === false };
      });
      if (!cd.ok) return { ok: false, why: 'countdown ' + JSON.stringify(cd) };
      await audit('kenya-countdown');
      return { ok: true };
    });
  } finally {
    try { await ctx.close(); } catch (e) { /* ignore */ }
  }
  rec.country = 'all';
  return rec;
}

async function runDesktop(browser, base, shotDir, makeContext, watchErrors) {
  const rec = { steps: [], screens: { desktop: 0 }, shots: [], pairs: [], headings: [], imgs: [], labels: [], names: [], overflow: [], errors: [] };
  const step = async function (name, fn) {
    let good = true; let detail = name;
    try { const r = await fn(); if (r && r.ok === false) { good = false; detail = name + ': ' + String(r.why || 'failed').slice(0, 220); } }
    catch (e) { good = false; detail = name + ': ' + String(e && e.message ? e.message : e).slice(0, 180); }
    rec.steps.push({ label: name, ok: good, detail: detail });
  };
  const ctx = await makeContext(1280, 900, false, 'en');
  const page = await ctx.newPage();
  watchErrors(page, rec, 'desktop');
  const audit = async function (label) {
    const a = await page.evaluate(inPageAudit, label);
    rec.screens.desktop++;
    rec.pairs = rec.pairs.concat(a.pairs);
    rec.headings = rec.headings.concat(a.headingsIssue.map(function (x) { return label + ': ' + x; }));
    rec.imgs = rec.imgs.concat(a.imgIssues.map(function (x) { return label + ': ' + x; }));
    rec.labels = rec.labels.concat(a.labelIssues.map(function (x) { return label + ': ' + x; }));
    rec.names = rec.names.concat(a.nameIssues.map(function (x) { return label + ': ' + x; }));
    if (a.docW > a.vw + 1) rec.overflow.push(label + ' docW=' + a.docW + ' vw=' + a.vw);
  };
  try {
    await page.goto(base, { waitUntil: 'load' });
    await page.waitForSelector('#view-home:not([hidden])', { timeout: 8000 });
    await page.waitForTimeout(200);
    await step('desktop Home for Ethiopia shows no-data lines', async function () {
      const r = await page.evaluate(function () {
        const month = document.querySelector('#monthCard [data-month-season="none"]');
        const hc = document.querySelector('#homeCountdownSummary [data-countdown-nodata="true"]');
        return { ok: !!month && !!hc && !/KSh|KALRO/.test(document.getElementById('view-home').innerText) };
      });
      if (r.ok) await audit('desktop-home-et');
      return r;
    });
    await step('desktop Prices for Ethiopia shows its own snapshot', async function () {
      await gotoView(page, 'prices');
      const r = await page.evaluate(function () {
        const ref = document.getElementById('priceReference');
        return { ok: ref.getAttribute('data-ref-country') === 'et' && ref.querySelectorAll('.ref-group').length === 2 && ref.innerText.indexOf('Br ') !== -1 && ref.innerText.indexOf('KSh') === -1 && !!ref.querySelector('.ref-snapshot') };
      });
      if (r.ok) await audit('desktop-prices-et');
      return r;
    });
    await step('desktop About country sheet opens, fits the window and closes with Escape', async function () {
      await gotoView(page, 'about');
      await page.click('#countryOpen');
      await page.waitForSelector('#countrySheet:not([hidden])', { timeout: 4000 });
      const r = await page.evaluate(function () {
        const sheet = document.getElementById('countrySheet');
        const box = sheet.querySelector('.modal-sheet').getBoundingClientRect();
        const btns = Array.from(document.querySelectorAll('#countryList .region-choice'));
        return { ok: !sheet.hidden && box.width > 0 && box.width <= window.innerWidth && btns.length === 3 && btns.every(function (b) { return b.getBoundingClientRect().height >= 47.5; }) && sheet.contains(document.activeElement) };
      });
      if (shotDir) { const p = path.join(shotDir, 'desktop-sheet.jpg'); await page.screenshot({ path: p, type: 'jpeg', quality: 70 }); rec.shots.push(path.basename(p)); }
      await audit('desktop-sheet');
      await page.keyboard.press('Escape');
      const closed = await poll(page, function () { return document.getElementById('countrySheet').hidden && document.activeElement && document.activeElement.id === 'countryOpen'; }, null, 3000);
      return { ok: r.ok && closed, why: JSON.stringify(r) + ' closed=' + closed };
    });
  } finally {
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
  if (!audit || audit.round !== 25) audit = { round: 25, date: '2026-12-23', base: '', preview: '', languages: {}, desktop: {} };
  const RUN_LANGS = argv.lang && argv.lang !== 'all' ? String(argv.lang).split(',').map(function (s) { return s.trim(); }).filter(function (c) { return LANGS.indexOf(c) !== -1; }) : LANGS.slice();
  if (!RUN_LANGS.length) { out.skipped.push('browser part skipped: unknown --lang ' + argv.lang); return; }
  const shotDir = argv.shots ? String(argv.shots) : '';
  if (shotDir) fs.mkdirSync(shotDir, { recursive: true });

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
  async function makeContext(width, height, mobile, lang, opts) {
    opts = opts || {};
    const ctx = await browser.newContext({ viewport: { width: width, height: height }, deviceScaleFactor: 1, hasTouch: !!mobile, isMobile: !!mobile, locale: 'en-US', acceptDownloads: true });
    await ctx.addInitScript(function (o) {
      try {
        if (!localStorage.getItem('mavuno.r25.seeded')) {
          localStorage.setItem('mavuno.v1.textSize', 'xlarge');
          if (!o.fresh) {
            localStorage.setItem('mavuno.v1.lang', o.lang);
            localStorage.setItem('mavuno.v1.draftNotice.' + o.lang, '1');
            if (o.welcome) localStorage.setItem('mavuno.v1.welcome', '1');
            if (o.region) {
              localStorage.setItem('mavuno.v1.region', o.region);
              localStorage.setItem('mavuno.v1.country', o.region);
            }
          }
          localStorage.setItem('mavuno.r25.seeded', '1');
        }
      } catch (e) { /* storage still empty */ }
    }, { lang: lang, welcome: !!opts.welcome, region: opts.region || '', fresh: !!opts.fresh });
    return ctx;
  }
  function watchErrors(page, rec, tag) {
    page.on('pageerror', function (e) { rec.errors.push(tag + ' pageerror: ' + String(e.message).slice(0, 140)); });
    page.on('console', function (m) { if (m.type() === 'error') rec.errors.push(tag + ' console: ' + m.text().slice(0, 140)); });
  }
  try {
    for (const lang of RUN_LANGS) {
      const rec = await runLangFlow(browser, base, lang, shotDir,
        function (w, h, m, l, o) { return makeContext(w, h, m, l, o || {}); }, watchErrors);
      audit.languages[lang] = rec;
      if (auditPath) fs.writeFileSync(auditPath, JSON.stringify(audit));
      console.log('  browser ' + lang + ': ' + rec.steps.filter(function (s) { return s.ok; }).length + '/' + rec.steps.length + ' flow steps, ' + rec.screens.mobile + ' screens, ' + rec.pairs.length + ' pairs, ' + rec.errors.length + ' errors');
    }
    if (RUN_LANGS.indexOf('en') !== -1) {
      const d = await runDesktop(browser, base, shotDir,
        function (w, h, m, l) { return makeContext(w, h, m, l, { welcome: true, region: 'et' }); }, watchErrors);
      audit.desktop.en = d;
      if (auditPath) fs.writeFileSync(auditPath, JSON.stringify(audit));
      console.log('  browser desktop(en): ' + d.screens.desktop + ' screens, ' + d.pairs.length + ' pairs, ' + d.errors.length + ' errors');
    }
  } finally {
    try { await browser.close(); } catch (e) { /* ignore */ }
    if (server) await server.stop();
  }
}

/* ---------------- browser checks from the saved audit ---------------- */
function browserChecks(audit) {
  const order = LANGS.filter(function (c) { return audit.languages && audit.languages[c]; });
  const withEn = order.indexOf('en') !== -1;
  order.forEach(function (lang) {
    const rec = audit.languages[lang];
    section('browser-flow');
    rec.steps.forEach(function (s) { ok(s.ok, lang + ': ' + s.detail); });
    section('browser-a11y');
    ok(rec.screens.mobile === MOBILE_AUDITS, lang + ': the run must audit ' + MOBILE_AUDITS + ' screens at 320 px with largest text (welcome, Ethiopia Home/guide/Prices/Countdown, Malawi Home/Prices/Countdown, Kenya countdown); got ' + rec.screens.mobile);
    if (argv.shots) ok(rec.shots.length === SHOTS_PER_LANG, lang + ': the run must save ' + SHOTS_PER_LANG + ' screenshots (got ' + rec.shots.length + ': ' + rec.shots.join(', ') + ')');
    ok(rec.headings.length === 0 && rec.imgs.length === 0 && rec.labels.length === 0 && rec.names.length === 0, lang + ': no heading-order, image-name, form-label or button-name problems on the Round 25 screens (' + JSON.stringify([rec.headings[0] || '', rec.imgs[0] || '', rec.labels[0] || '', rec.names[0] || '']).slice(0, 320) + ')');
    ok(rec.overflow.length === 0, lang + ': no horizontal overflow at 320 px with largest text on the Round 25 screens (' + rec.overflow.slice(0, 2).join('; ') + ')');
    ok(rec.errors.length === 0, lang + ': no page errors or console errors in the Round 25 run (' + rec.errors.slice(0, 3).join('; ') + ')');
  });
  section('browser-desktop');
  if (withEn && audit.desktop && audit.desktop.en) {
    const d = audit.desktop.en;
    d.steps.forEach(function (s) { ok(s.ok, 'desktop: ' + s.detail); });
    ok(d.screens.desktop === DESK_AUDITS, 'English desktop: the run must audit ' + DESK_AUDITS + ' screens at 1280 px (Home, Prices, About country sheet); got ' + d.screens.desktop);
    ok(d.headings.length === 0 && d.imgs.length === 0 && d.labels.length === 0 && d.names.length === 0 && d.overflow.length === 0 && d.errors.length === 0, 'English desktop: no heading, image-name, label, button-name, overflow or page-error problems (' + JSON.stringify([d.headings[0] || '', d.imgs[0] || '', d.labels[0] || '', d.names[0] || '', d.overflow[0] || '', d.errors[0] || '']).slice(0, 320) + ')');
    if (argv.shots) ok(d.shots.length === DESK_SHOTS, 'English desktop: the run must save ' + DESK_SHOTS + ' screenshot (' + d.shots.join(', ') + ')');
  } else ok(!withEn, 'desktop checks are English-only and skipped in this run');

  const allPairs = mergeAuditPairs(order.map(function (l) { return audit.languages[l].pairs; }).concat(withEn && audit.desktop && audit.desktop.en ? [audit.desktop.en.pairs] : []));
  section('browser-contrast');
  const badPairs = allPairs.filter(function (p) { return !p.pass; });
  ok(allPairs.length >= 24 && badPairs.length === 0, 'every measured text/background pair on the Round 25 screens must clear WCAG AA (' + allPairs.length + ' pairs, ' + badPairs.length + ' failing' + (badPairs.length ? ': ' + badPairs.slice(0, 3).map(function (p) { return p.fg + ' on ' + p.bg + ' ' + p.ratio + ' (' + p.samples[0] + ')'; }).join('; ') : '') + ')');
  ok(allPairs.every(function (p) { return p.ratio >= p.need - 0.005; }), 'no contrast pair may be below 4.5:1 (normal text) or 3:1 (large text)');

  section('browser-merged');
  ok(order.length === LANGS.length, 'all seven languages must have real-browser evidence for Round 25 (have: ' + order.join(',') + ')');
  const flowsOk = order.filter(function (l) { return audit.languages[l].steps.length > 0 && audit.languages[l].steps.every(function (s) { return s.ok; }); });
  ok(flowsOk.length === order.length && order.length > 0, 'merged Round 25 flows: ' + flowsOk.length + ' of ' + order.length + ' languages completed the welcome country chooser, Ethiopia no-data screens, About Change country sheet (Tab, Escape focus return, live region), Malawi screens, new backup keeps country, old backup restores region, Kenya keeps its full experience');
  const shotsN = order.reduce(function (a, l) { return a + audit.languages[l].shots.length; }, 0) + (withEn && audit.desktop && audit.desktop.en ? audit.desktop.en.shots.length : 0);
  if (argv.shots) ok(shotsN === SHOTS_PER_LANG * order.length + (withEn ? DESK_SHOTS : 0), 'merged screenshots: ' + shotsN + ' of ' + (SHOTS_PER_LANG * order.length + (withEn ? DESK_SHOTS : 0)) + ' saved (' + SHOTS_PER_LANG + ' per language plus ' + DESK_SHOTS + ' English desktop)');
  const screensM = order.reduce(function (a, l) { return a + audit.languages[l].screens.mobile; }, 0);
  const screensD = withEn && audit.desktop && audit.desktop.en ? audit.desktop.en.screens.desktop : 0;
  ok(screensM === MOBILE_AUDITS * order.length && screensD === (withEn ? DESK_AUDITS : 0), 'merged screens: ' + screensM + ' mobile (320x740, largest text; ' + MOBILE_AUDITS + ' per language) and ' + screensD + ' desktop (1280 px, English)');
  const errs = order.reduce(function (a, l) { return a + audit.languages[l].errors.length; }, 0) + (withEn && audit.desktop && audit.desktop.en ? audit.desktop.en.errors.length : 0);
  ok(errs === 0, 'merged page errors: 0 across ' + order.length + ' language runs (' + errs + ' found)');
  out.info.browser = {
    base: audit.base, preview: audit.preview, languages: order, screens: { mobile: screensM, desktop: screensD },
    contrast: { total: allPairs.length, passing: allPairs.filter(function (p) { return p.pass; }).length, failing: badPairs.length }, screenshots: shotsN,
    langSteps: order.reduce(function (a, l) { return a + audit.languages[l].steps.length; }, 0)
  };
  return allPairs;
}

function writeContrast(audit, pairs) {
  if (!argv.contrast) return;
  const outC = {
    round: 25, date: '2026-12-23',
    method: 'Every visible text node in headless Chromium on the Round 25 screens at 320x740 with largest text in every language (welcome country chooser, Ethiopia Home/guide/Prices/Countdown, About country sheet, Malawi Home/Prices/Countdown, Kenya countdown), plus English at 1280 px. Foreground is the computed text colour (opacity and alpha blended). Background is every background layer behind it, worst case kept. Same CSS colours repeat across languages, so distinct pairs are counted once.',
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
    if (audit && audit.round === 25 && audit.languages && Object.keys(audit.languages).length) {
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
  console.log('r25-check: ' + result.passed + '/' + result.checks + ' passed, ' + result.failures.length + ' failed (' + (argv['no-browser'] ? 'static + sandbox only' : reportOnly ? 'static + sandbox + browser checks from saved audit; no browser launched' : 'static + sandbox + browser') + (langs.length ? '; browser languages: ' + langs.join(',') : '') + ')');
  for (const k of Object.keys(result.sections || {})) console.log('  ' + k + ': ' + result.sections[k].passed + '/' + result.sections[k].checks);
  if (result.skipped && result.skipped.length) console.log('  skipped: ' + result.skipped.join('; '));
  if (result.failures.length) {
    console.log('FAILURES:');
    result.failures.slice(0, 80).forEach(function (f) { console.log('  - ' + f); });
  }
  process.exit(result.failures.length ? 1 : 0);
})();
