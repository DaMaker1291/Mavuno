// Round 23 verification for Mavuno: "My buyers".
//   Part 1 (no browser needed): the buyer rules in app.js (name required up to 60, optional phone
//     digits/spaces/+/- up to 20, optional crop maize/tomato, optional note up to 120, duplicate
//     refusal, no invented numbers, alphabetical list, tel:/sms: links or "No phone number saved",
//     edit/delete with "Keep buyer" first, focus return, live region, sale buyer optional),
//     the buyer markup in index.html, 48 px targets, CSS contrast, 47 new buyers.* strings plus
//     sales.colBuyer/sales.shareLineBuyer in 7 languages and 5 unchecked drafts with a review
//     list, backup version 3 with buyers, cache mavuno-v23, unchanged snapshot/APK, offline
//     one-file build, README Round 23 notes, EXPORT.md and both python --check scripts.
//   Part 2 (Node sandbox, no browser): add, validation (empty/long name, bad phone, bad crop,
//     long note, duplicate name case-insensitive), phone cleaning and hrefs, alphabetical sort,
//     rows with and without a phone, edit, delete, keep/close focus return, last buyer empty
//     state, storage failure on add/edit/delete writes nothing, sale with and without a buyer,
//     old sales unchanged, buyer count, backup v3 with buyers, restore of v1 and v2 backups
//     without buyers, merge and replace with buyers, rollback.
//   Part 3 (real Chromium via playwright, skipped cleanly if absent): every language at 320 px
//     with x-largest text - add buyers with and without a phone (48 px Call/Text tel:/sms:
//     links, no invented number), invalid input shows an inline message and saves nothing,
//     alphabetical order, buyer count, sale with a chosen buyer, edit sheet (Escape and Close
//     return focus), delete dialog ("Keep buyer" focused first, Escape and Close return focus,
//     confirm deletes), live region words, last-buyer empty state, Tab walks, focus rings,
//     contrast, accessibility tree, overflow; English at 768/1280/1440 px.
// Usage: node scripts/r23-check.js [--no-browser] [--lang=en] [--out=path.json] [--audit=file.json] [--contrast=file.json] [--shots=dir] [--port=3023]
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

const out = { round: 23, checks: 0, passed: 0, sections: {}, failures: [], skipped: [], info: {} };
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
const FOCUS = '#0b63ce';
const FOCUS_DARK = '#ffd166';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const BUYER_KEYS = ['title', 'lead', 'countZero', 'countOne', 'count', 'listAria', 'emptyTitle', 'emptyBody', 'formTitle', 'nameLabel', 'namePh', 'phoneLabel', 'phonePh', 'phoneHelp', 'cropLabel', 'cropNone', 'noteLabel', 'notePh', 'save', 'saved', 'updated', 'deleted', 'errName', 'errNameDup', 'errPhone', 'errCrop', 'errNote', 'call', 'text', 'callAria', 'textAria', 'noPhone', 'edit', 'editAria', 'delete', 'deleteAria', 'cropLine', 'editTitle', 'editCancel', 'editSave', 'confirmTitle', 'confirmBody', 'confirmNo', 'confirmYes', 'saleLabel', 'saleNone', 'saleHelp'];
const NEW_KEYS = BUYER_KEYS.map(function (k) { return 'buyers.' + k; }).concat(['sales.colBuyer', 'sales.shareLineBuyer']);
const REWRITTEN = ['backup.lead', 'sales.shareNote'];
const BUYER_FNS = ['cleanBuyerName', 'buyerNameKey', 'cleanBuyerPhone', 'cleanBuyerCrop', 'cleanBuyerNote', 'sanitizeBuyer', 'loadBuyers', 'buyersSorted', 'findBuyer', 'findBuyerByName', 'buyerPhoneHref', 'buyerRowHtml', 'renderBuyers', 'renderSaleBuyerOptions', 'announceBuyer', 'clearBuyerErrors', 'validateBuyerFields', 'addBuyerFields', 'editBuyerFields', 'handleBuyerSubmit', 'openBuyerEdit', 'closeBuyerEdit', 'handleBuyerEditSubmit', 'openBuyerDelete', 'closeBuyerDelete', 'confirmBuyerDelete', 'handleBuyersClick'];
const BUYER_IDS = ['buyersTitle', 'buyersCount', 'buyersList', 'buyersStatus', 'buyerStatus', 'buyerForm', 'buyerName', 'buyerNameError', 'buyerPhone', 'buyerPhoneHelp', 'buyerPhoneError', 'buyerCrop', 'buyerCropError', 'buyerNote', 'buyerNoteError', 'buyerFormError', 'saleBuyer', 'saleBuyerHelp', 'buyerEdit', 'buyerEditTitle', 'buyerEditForm', 'buyerEditClose', 'buyerEditCancel', 'buyerEditSave', 'buyerEditName', 'buyerEditNameError', 'buyerEditPhone', 'buyerEditPhoneHelp', 'buyerEditPhoneError', 'buyerEditCrop', 'buyerEditCropError', 'buyerEditNote', 'buyerEditNoteError', 'buyerEditError', 'buyerDelete', 'buyerDeleteTitle', 'buyerDeleteBody', 'buyerDeleteError', 'buyerDeleteClose', 'buyerDeleteCancel', 'buyerDeleteConfirm'];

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
function fnBody(app, name) {
  const s = app.indexOf('function ' + name + '(');
  if (s === -1) return '';
  let depth = 0; let i = app.indexOf('{', s);
  const start = i;
  for (; i < app.length; i++) {
    if (app[i] === '{') depth++;
    else if (app[i] === '}') { depth--; if (depth === 0) return app.slice(s, i + 1); }
  }
  return app.slice(s, start + 1);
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
  const reviewMd = fs.existsSync('reports/draft-review-round23.md') ? fs.readFileSync('reports/draft-review-round23.md', 'utf8') : '';

  /* ---------------- Round 23: buyers in app.js ---------------- */
  section('buyers-source');
  const bStart = app.indexOf('/* ---------------------------- Round 23: My buyers');
  const bEnd = app.indexOf('/* ---------------------------- Round 20: Harvest countdown');
  const buyerBlock = (bStart !== -1 && bEnd > bStart) ? app.slice(bStart, bEnd) : '';
  ok(buyerBlock.length > 3000, 'app.js must hold the Round 23 My buyers block');
  BUYER_FNS.forEach(function (fn) {
    ok(fnBody(app, fn).length > 0, 'app.js must define ' + fn + '()');
  });
  ok(/buyers:\s*'mavuno\.v1\.buyers'/.test(app), "STORE_KEYS must map buyers to 'mavuno.v1.buyers'");
  ok(/var MAX_BUYERS = 500;/.test(app) && /var MAX_BUYER_NAME = 60;/.test(app) && /var MAX_BUYER_PHONE = 20;/.test(app) && /var MAX_BUYER_NOTE = 120;/.test(app), 'buyer limits must be 500 buyers, 60 name, 20 phone, 120 note');
  ok(!/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|navigator\.share|geolocation|getUserMedia|Notification/.test(buyerBlock), 'the buyers code must make no network calls and ask for no permission');
  ok(!/254/.test(buyerBlock), 'the buyers code must never hard-code a country code or invent a phone number');
  const vbf = fnBody(app, 'validateBuyerFields');
  ok(/t\('buyers\.errName'\)/.test(vbf) && /name\.length > MAX_BUYER_NAME/.test(vbf), 'validateBuyerFields must refuse an empty name or a name over 60 characters with buyers.errName');
  ok(/findBuyerByName\(name, exceptId\)/.test(vbf) && /t\('buyers\.errNameDup'\)/.test(vbf), 'validateBuyerFields must refuse a duplicate name (except the buyer being edited) with buyers.errNameDup');
  ok(/rawPhone\.length > MAX_BUYER_PHONE/.test(vbf) && /\^\\\+\?\[0-9\]\[0-9 -\]\*\$/.test(vbf) && /t\('buyers\.errPhone'\)/.test(vbf), 'validateBuyerFields must allow only digits, spaces, + and - up to 20 characters with buyers.errPhone');
  ok(/t\('buyers\.errCrop'\)/.test(vbf) && /CROPS\.indexOf\(rawCrop\)/.test(vbf), 'validateBuyerFields must allow only maize, tomato or no crop with buyers.errCrop');
  ok(/note\.length > MAX_BUYER_NOTE/.test(vbf) && /t\('buyers\.errNote'\)/.test(vbf), 'validateBuyerFields must refuse a note over 120 characters with buyers.errNote');
  ok(/if \(firstInvalid\) \{\s*\n\s*try \{ firstInvalid\.focus\(\); \}[\s\S]*?return null;\s*\n\s*\}/.test(vbf), 'validateBuyerFields must focus the first invalid field and return null so nothing is saved');
  ok(/return \{ name: name, phone: phone, crop: crop, note: note \};/.test(vbf), 'validateBuyerFields must return the four clean fields');
  const hbs = fnBody(app, 'handleBuyerSubmit');
  ok(hbs.indexOf('validateBuyerFields(addBuyerFields(), null)') !== -1 && hbs.indexOf('if (!clean) return;') !== -1 && hbs.indexOf('if (!clean) return;') < hbs.indexOf('saveJSON(STORE_KEYS.buyers'), 'handleBuyerSubmit must validate before writing anything');
  ok(/t\('common\.storageError'\)/.test(hbs) && /buyerFormError/.test(hbs), 'handleBuyerSubmit must show common.storageError when storage fails');
  ok(/state\.buyers = next;/.test(hbs) && /t\('buyers\.saved'\)/.test(hbs) && /announceBuyer\('buyers\.saved'\)/.test(hbs) && /renderSales\(\)/.test(hbs), 'handleBuyerSubmit must save, show and announce buyers.saved, and re-render');
  ok(/els\.buyerName\.value = ''/.test(hbs) && /els\.buyerPhone\.value = ''/.test(hbs) && /els\.buyerCrop\.value = ''/.test(hbs) && /els\.buyerNote\.value = ''/.test(hbs), 'handleBuyerSubmit must clear the form fields after saving');
  const cbp = fnBody(app, 'cleanBuyerPhone');
  ok(/raw\.length > MAX_BUYER_PHONE/.test(cbp) && /\^\\\+\?\[0-9\]\[0-9 -\]\*\$/.test(cbp) && /!\/\[0-9\]\/\.test\(raw\)/.test(cbp), 'cleanBuyerPhone must keep only valid numbers (digits, spaces, + and -, up to 20, with a digit) and return empty otherwise');
  const bph = fnBody(app, 'buyerPhoneHref');
  ok(/replace\(\/\[\\s-\]\/g, ''\)/.test(bph) && /\^\\\+\?\[0-9\]\+\$/.test(bph) && !/254/.test(bph), 'buyerPhoneHref must only drop spaces and dashes and add nothing (no country code, no digits)');
  ok(/var raw = loadJSON\(STORE_KEYS\.buyers, \[\]\)/.test(fnBody(app, 'loadBuyers')) && /seenName\[nk\]/.test(fnBody(app, 'loadBuyers')), 'loadBuyers must read the buyers key and drop duplicate ids and names');
  const bsort = fnBody(app, 'buyersSorted');
  ok(/toLowerCase\(\)/.test(bsort) && /if \(na < nb\) return -1;/.test(bsort) && /if \(na > nb\) return 1;/.test(bsort), 'buyersSorted must sort alphabetically by name, ignoring capital letters');
  const row = fnBody(app, 'buyerRowHtml');
  ok(/href="tel:' \+ esc\(href\)/.test(row) && /href="sms:' \+ esc\(href\)/.test(row), 'buyerRowHtml must build tel: and sms: links from the saved number');
  ok(/t\('buyers\.callAria', \{ name: b\.name \}\)/.test(row) && /t\('buyers\.textAria', \{ name: b\.name \}\)/.test(row), 'the Call and Text links must carry aria-labels with the buyer name');
  ok(/if \(href\) \{/.test(row) && /buyers\.noPhone/.test(row) && row.indexOf('buyers.noPhone') > row.indexOf('if (href) {'), 'buyerRowHtml must show buyers.noPhone (and no links) when there is no saved number');
  ok(/b\.crop \?/.test(row) && /b\.note \?/.test(row), 'buyerRowHtml must show the crop and note only when they were saved');
  ok(/data-edit-buyer=/.test(row) && /data-delete-buyer=/.test(row) && /t\('buyers\.editAria', \{ name: b\.name \}\)/.test(row) && /t\('buyers\.deleteAria', \{ name: b\.name \}\)/.test(row), 'each buyer row needs labelled Edit and Delete buttons');
  const rb = fnBody(app, 'renderBuyers');
  ok(/buyersSorted\(state\.buyers\)/.test(rb) && /buyers\.emptyTitle/.test(rb) && /buyers\.emptyBody/.test(rb), 'renderBuyers must sort the buyers and show the honest empty state when there are none');
  ok(/buyers\.countZero/.test(rb) && /buyers\.countOne/.test(rb) && /buyers\.count', \{ n: fmtNum\(n\) \}/.test(rb), 'renderBuyers must show the buyer count (zero, one, {n})');
  const rsbo = fnBody(app, 'renderSaleBuyerOptions');
  ok(/<option value="">' \+ esc\(t\('buyers\.saleNone'\)\)/.test(rsbo) && /buyersSorted\(state\.buyers\)/.test(rsbo) && /<option value="' \+ esc\(b\.name\)/.test(rsbo), 'renderSaleBuyerOptions must list No buyer first and then the saved buyers alphabetically');
  ok(/els\.saleBuyer\.value = keep \? current : '';/.test(rsbo), 'renderSaleBuyerOptions must keep a still-valid choice and otherwise reset to No buyer');
  const obe = fnBody(app, 'openBuyerEdit');
  ok(/state\.buyerEditReturn = trigger \|\| document\.activeElement/.test(obe) && /els\.buyerEdit\.hidden = false/.test(obe) && /focusEl\.focus/.test(obe), 'openBuyerEdit must remember the opener, show the sheet and move focus into it');
  const cbe = fnBody(app, 'closeBuyerEdit');
  ok(/target\.focus/.test(cbe) && /state\.buyerEditReturn = null/.test(cbe) && /els\.buyerEdit\.hidden = true/.test(cbe), 'closeBuyerEdit must close the sheet and return focus to the opener');
  const hbes = fnBody(app, 'handleBuyerEditSubmit');
  ok(/validateBuyerFields\(editBuyerFields\(\), id\)/.test(hbes) && /if \(!clean\) return;/.test(hbes), 'handleBuyerEditSubmit must validate before writing (allowing the same buyer)');
  ok(/at: item\.at/.test(hbes) && /t\('buyers\.updated'\)/.test(hbes) && /announceBuyer\('buyers\.updated'\)/.test(hbes), 'handleBuyerEditSubmit must keep the original id and at, show and announce buyers.updated');
  ok(/t\('common\.storageError'\)/.test(hbes) && /buyerEditError/.test(hbes), 'handleBuyerEditSubmit must show common.storageError when storage fails');
  const obd = fnBody(app, 'openBuyerDelete');
  ok(/t\('buyers\.confirmBody', \{ name: b\.name \}\)/.test(obd), 'openBuyerDelete must name the buyer in buyers.confirmBody');
  const obdFocus = obd.slice(obd.indexOf('var focusEl'));
  ok(/var focusEl = els\.buyerDeleteCancel \|\| els\.buyerDeleteClose;/.test(obdFocus), '"Keep buyer" (#buyerDeleteCancel) must be the first focus target of the delete sheet');
  const cbd = fnBody(app, 'closeBuyerDelete');
  ok(/target\.focus/.test(cbd) && /state\.buyerDeleteReturn = null/.test(cbd) && /els\.buyerDelete\.hidden = true/.test(cbd), 'closeBuyerDelete must close the sheet and return focus to the opener');
  const cbdDel = fnBody(app, 'confirmBuyerDelete');
  ok(/saveJSON\(STORE_KEYS\.buyers, next\)/.test(cbdDel) && /t\('common\.storageError'\)/.test(cbdDel) && /buyerDeleteError/.test(cbdDel), 'confirmBuyerDelete must write the remaining buyers and show common.storageError on failure');
  ok(/state\.buyers = next;/.test(cbdDel) && /t\('buyers\.deleted'\)/.test(cbdDel) && /announceBuyer\('buyers\.deleted'\)/.test(cbdDel) && /renderSales\(\)/.test(cbdDel), 'confirmBuyerDelete must save, show and announce buyers.deleted, and re-render');
  const hbclk = fnBody(app, 'handleBuyersClick');
  ['#buyerEditCancel', '#buyerEditClose', '#buyerDeleteCancel', '#buyerDeleteClose', '#buyerDeleteConfirm'].forEach(function (sel) {
    ok(hbclk.indexOf("target.closest('" + sel + "')") !== -1, 'handleBuyersClick must handle ' + sel);
  });
  ok(/\[data-edit-buyer\]/.test(hbclk) && /\[data-delete-buyer\]/.test(hbclk) && /if \(handleBuyersClick\(event\)\) return;/.test(app), 'handleBuyersClick must handle the Edit and Delete buttons and be wired into the click handler');
  const ams = fnBody(app, 'activeModalSheet');
  ok(/state\.buyerEditId && els\.buyerEdit && !els\.buyerEdit\.hidden\) return els\.buyerEdit;/.test(ams) && /state\.buyerDeleteId && els\.buyerDelete && !els\.buyerDelete\.hidden\) return els\.buyerDelete;/.test(ams), 'activeModalSheet must include the edit and delete buyer sheets so Tab is trapped in them');
  const keyStart = app.indexOf("document.addEventListener('keydown'");
  const keyH = app.slice(keyStart, app.indexOf("document.addEventListener('click'", keyStart));
  ok(/if \(state\.buyerEditId\) \{\s*\n\s*event\.preventDefault\(\);\s*\n\s*closeBuyerEdit\(true\);\s*\n\s*return;\s*\n\s*\}/.test(keyH), 'Escape must close the edit buyer sheet and return focus');
  ok(/if \(state\.buyerDeleteId\) \{\s*\n\s*event\.preventDefault\(\);\s*\n\s*closeBuyerDelete\(true\);\s*\n\s*return;\s*\n\s*\}/.test(keyH), 'Escape must close the delete buyer sheet and return focus');
  const bind = fnBody(app, 'bindEvents');
  ok(/els\.buyerForm[^\n]*addEventListener\('submit', handleBuyerSubmit\)/.test(bind) && /els\.buyerEditForm[^\n]*addEventListener\('submit', handleBuyerEditSubmit\)/.test(bind), 'bindEvents must wire the add and edit buyer forms');
  ['buyerName', 'buyerPhone', 'buyerNote', 'buyerEditName', 'buyerEditPhone', 'buyerEditNote'].forEach(function (id) {
    ok(new RegExp('\\[els\\.' + id + ', els\\.' + id + 'Error\\]').test(bind), 'bindEvents must clear the error for #' + id + ' while typing');
  });
  const ce = fnBody(app, 'cacheElements');
  /* The static help lines and sheet titles are translated in place by applyLanguage and never read through els.*; every other buyer id is cached. */
  const STATIC_BUYER_IDS = ['buyerPhoneHelp', 'saleBuyerHelp', 'buyerEditTitle', 'buyerEditPhoneHelp', 'buyerDeleteTitle'];
  BUYER_IDS.forEach(function (id) {
    if (STATIC_BUYER_IDS.indexOf(id) !== -1) return;
    ok(new RegExp("els\\." + id + " = \\$\\('" + id + "'\\)").test(ce), 'cacheElements must cache #' + id);
  });
  ok(STATIC_BUYER_IDS.every(function (id) { return app.indexOf('els.' + id) === -1; }), 'the static buyer help lines and sheet titles must not be read through els.* (they are translated in place)');
  ok(/state\.buyers = loadBuyers\(\);/.test(app), 'init must load the saved buyers');
  ok(hbs.indexOf('if (!saveJSON(STORE_KEYS.buyers, next))') !== -1 && hbs.indexOf('if (!saveJSON(STORE_KEYS.buyers, next))') < hbs.indexOf('state.buyers = next;'), 'handleBuyerSubmit must not change state when saving fails');

  /* sales integration */
  const ss = fnBody(app, 'sanitizeSale');
  ok(/var buyer = cleanText\(o\.buyer, MAX_BUYER_NAME\);/.test(ss) && /if \(buyer\) sale\.buyer = buyer;/.test(ss), 'sanitizeSale must keep an optional buyer name and leave old sales without one unchanged');
  const slt = fnBody(app, 'salesLogText');
  ok(/t\(s\.buyer \? 'sales\.shareLineBuyer' : 'sales\.shareLine', \{/.test(slt) && /buyer: s\.buyer \|\| ''/.test(slt), 'salesLogText must add the buyer name only when a sale has one');
  const hss = fnBody(app, 'handleSalesSubmit');
  ok(/var buyerName = els\.saleBuyer \? cleanText\(els\.saleBuyer\.value, MAX_BUYER_NAME\) : '';/.test(hss), 'the sale buyer picker must be optional');
  ok(/var chosenBuyer = buyerName \? findBuyerByName\(buyerName, null\) : null;/.test(hss) && /if \(!chosenBuyer \|\| chosenBuyer\.name !== buyerName\) buyerName = '';/.test(hss) && /if \(buyerName\) entry\.buyer = buyerName;/.test(hss), 'a sale buyer must be an exact name from the saved buyer list');
  const afterBuyer = hss.slice(hss.indexOf('var buyerName'));
  ok(!/firstInvalid = input/.test(afterBuyer) && !/return;/.test(afterBuyer.slice(0, afterBuyer.indexOf('var entry'))), 'a missing buyer must never block saving a sale');
  ok(/els\.saleBuyer\.value = ''/.test(hss), 'the sale buyer picker must reset to No buyer after saving');
  ok(/renderBuyers\(\);\s*\n\s*renderSaleBuyerOptions\(\);/.test(fnBody(app, 'renderSales')), 'renderSales must refresh the buyers list, count and sale picker');

  /* backup version 3 with buyers */
  const bct = fnBody(app, 'buildBackupText');
  ok(/version:\s*3,/.test(bct) && /buyers:\s*state\.buyers,/.test(bct), 'buildBackupText must write version 3 and include buyers');
  const bcnt = fnBody(app, 'backupCounts');
  ok(/data\.buyers/.test(bcnt) && /buyers: buyers, total: total/.test(bcnt), 'backupCounts must count buyers in the total');
  const pb = fnBody(app, 'parseBackup');
  ok(/parsed\.version !== 1 && parsed\.version !== 2 && parsed\.version !== 3/.test(pb), 'parseBackup must accept backup versions 1, 2 and 3 and refuse unknown versions');
  ok(/parsed\.version >= 2 && \(!Array\.isArray\(d\.sales\) \|\| !Array\.isArray\(d\.plantings\)\)/.test(pb), 'parseBackup must still require sales and plantings for version 2 and 3');
  ok(/if \(Array\.isArray\(d\.buyers\)\) \{/.test(pb) && /sanitizeBuyer\(o\)/.test(pb) && /seenBuyerNames\[nk\]/.test(pb) && /buyers = buyers\.slice\(-MAX_BUYERS\)/.test(pb), 'parseBackup must read buyers when present, drop bad ones and ignore duplicate names');
  ok(/var data = \{ prices: prices, posts: posts, harvests: harvests, sales: sales, plantings: plantings, buyers: buyers \};/.test(pb), 'parseBackup must return a buyers list even when the backup had none');
  const ab = fnBody(app, 'applyBackup');
  ok(/nextBuyers = replace \? \(d\.buyers \|\| \[\]\)\.slice\(\) : mergeBackupList\(state\.buyers, d\.buyers \|\| \[\]\)\.slice\(-MAX_BUYERS\)/.test(ab), 'applyBackup must replace or merge buyers');
  ok(/keys = \[[^\]]*STORE_KEYS\.buyers/.test(ab) && /setItem\(STORE_KEYS\.buyers, JSON\.stringify\(nextBuyers\)\)/.test(ab) && /state\.buyers = nextBuyers;/.test(ab), 'applyBackup must save and restore the buyers key (and roll it back on failure)');
  ok(/afterTotal = [^;]*nextBuyers\.length/.test(ab) && /beforeTotal = [^;]*state\.buyers\.length/.test(ab), 'applyBackup counts must include buyers');
  ok(typeof STR.en.backup.lead === 'string' && /\bbuyers\b/.test(STR.en.backup.lead) && /\bwateja\b/.test(STR.sw.backup.lead), 'backup.lead must mention buyers in English (buyers) and Kiswahili (wateja)');
  ok(/buyer name/.test(STR.en.sales.shareNote) && /mteja/.test(STR.sw.sales.shareNote), 'sales.shareNote must say the buyer name is included in English and Kiswahili');

  /* ---------------- Round 23: markup in index.html ---------------- */
  section('buyers-markup');
  const iSales = html.indexOf('<section id="view-sales"'), iCount = html.indexOf('<section id="view-countdown"');
  const salesHtml = (iSales !== -1 && iCount > iSales) ? html.slice(iSales, iCount) : '';
  const iBuyers = html.indexOf('<section class="card buyers-card"');
  const iSummary = html.indexOf('<section class="card sales-summary-card"');
  ok(iBuyers > iSales && iBuyers < iSummary && iSummary < iCount, 'the My buyers card must sit inside the Sales view, before the summary');
  ok(/<section class="card buyers-card" aria-labelledby="buyersTitle">\s*\n\s*<h2 id="buyersTitle" tabindex="-1" data-i18n="buyers\.title">My buyers<\/h2>/.test(salesHtml), 'the My buyers card must be a section labelled by its h2 #buyersTitle');
  ok(/<p class="help" data-i18n="buyers\.lead">/.test(salesHtml), 'the My buyers card needs its lead line');
  ok(/<p class="buyers-count" id="buyersCount" role="status" aria-live="polite" aria-atomic="true"><\/p>/.test(salesHtml), '#buyersCount must be a polite, atomic status line');
  ok(/<ul id="buyersList" class="buyer-list" aria-label="Saved buyers" data-i18n-aria="buyers\.listAria"><\/ul>/.test(salesHtml), '#buyersList must be a list with a translatable aria-label');
  const formStart = salesHtml.indexOf('<form id="buyerForm"');
  const formEnd = salesHtml.indexOf('</form>', formStart);
  const buyerFormHtml = formStart === -1 ? '' : salesHtml.slice(formStart, formEnd + 7);
  ok(/<form id="buyerForm" class="buyer-form" novalidate>/.test(buyerFormHtml), 'the add buyer form must be a novalidate form');
  ok(!/<input[^>]*\brequired\b/.test(buyerFormHtml), 'no buyer input may rely on the browser required attribute');
  ok(/<label for="buyerName" data-i18n="buyers\.nameLabel">Name<\/label>\s*\n\s*<input id="buyerName" name="buyerName" type="text" maxlength="60"/.test(buyerFormHtml), 'name needs a real label, maxlength 60 and aria-describedby');
  ok(/<label for="buyerPhone" data-i18n="buyers\.phoneLabel">/.test(buyerFormHtml) && /<input id="buyerPhone" name="buyerPhone" type="tel" inputmode="tel" maxlength="20"/.test(buyerFormHtml) && /aria-describedby="buyerPhoneHelp buyerPhoneError"/.test(buyerFormHtml) && /<p class="help" id="buyerPhoneHelp" data-i18n="buyers\.phoneHelp">/.test(buyerFormHtml), 'phone needs a tel label, inputmode tel, maxlength 20 and a help line');
  ok(/<label for="buyerCrop" data-i18n="buyers\.cropLabel">/.test(buyerFormHtml) && /<select id="buyerCrop" name="buyerCrop" aria-describedby="buyerCropError">\s*\n\s*<option value="" data-i18n="buyers\.cropNone">No crop chosen<\/option>\s*\n\s*<option value="maize" data-i18n="crops\.maize">Maize<\/option>\s*\n\s*<option value="tomato" data-i18n="crops\.tomato">Tomatoes<\/option>\s*\n\s*<\/select>/.test(buyerFormHtml), 'crop must be a select with No crop, maize and tomato only');
  ok(/<label for="buyerNote" data-i18n="buyers\.noteLabel">/.test(buyerFormHtml) && /<input id="buyerNote" name="buyerNote" type="text" maxlength="120"/.test(buyerFormHtml) && /aria-describedby="buyerNoteError"/.test(buyerFormHtml), 'note needs a real label and maxlength 120');
  ['buyerNameError', 'buyerPhoneError', 'buyerCropError', 'buyerNoteError', 'buyerFormError'].forEach(function (id) {
    ok(new RegExp('<p class="error" id="' + id + '" role="alert" hidden></p>').test(buyerFormHtml), '#' + id + ' must be a hidden alert line');
  });
  ok(/<button type="submit" class="btn btn-primary btn-block">[\s\S]{0,700}?data-i18n="buyers\.save"/.test(buyerFormHtml), 'the add buyer form needs a real submit button labelled buyers.save');
  ok(/<p class="success" id="buyersStatus" hidden><\/p>/.test(buyerFormHtml), '#buyersStatus must be a hidden success line inside the buyers card');
  const sbStart = salesHtml.indexOf('<div class="field">\n          <label for="saleBuyer"');
  const saleBuyerHtml = sbStart === -1 ? '' : salesHtml.slice(sbStart, sbStart + 700);
  ok(/<label for="saleBuyer" data-i18n="buyers\.saleLabel">/.test(saleBuyerHtml) && /<select id="saleBuyer" name="buyer" aria-describedby="saleBuyerHelp"><\/select>/.test(saleBuyerHtml) && /<p class="help" id="saleBuyerHelp" data-i18n="buyers\.saleHelp">/.test(saleBuyerHtml), 'the sale form needs a labelled optional buyer select with a help line');
  ok(!/\brequired\b/.test(saleBuyerHtml), 'the sale buyer select must never be required');
  ok(sbStart > salesHtml.indexOf('<form id="salesForm"'), 'the sale buyer select must sit inside the sales form');

  const iEdit = html.indexOf('<div id="buyerEdit"'), iDel = html.indexOf('<div id="buyerDelete"'), iRestore = html.indexOf('<div id="backupRestore"');
  ok(iEdit !== -1 && iDel > iEdit && iRestore > iDel, 'the edit and delete buyer dialogs must sit before the restore dialog');
  const editHtml = iEdit === -1 ? '' : html.slice(iEdit, iDel);
  const delHtml = iDel === -1 ? '' : html.slice(iDel, iRestore);
  ok(/<div id="buyerEdit" class="easy-backdrop sale-delete-backdrop planting-sheet-backdrop" hidden>/.test(editHtml), '#buyerEdit must be a hidden easy-backdrop dialog');
  ok(/<div class="easy-sheet sale-delete-sheet buyer-sheet" role="dialog" aria-modal="true" aria-labelledby="buyerEditTitle">/.test(editHtml), 'the edit sheet must be a modal dialog labelled by its title');
  ok(/<h2 id="buyerEditTitle" data-i18n="buyers\.editTitle">Edit buyer<\/h2>/.test(editHtml) && /<form id="buyerEditForm" novalidate>/.test(editHtml), 'the edit sheet needs its h2 and form');
  ok(/<button type="button" id="buyerEditClose" class="icon-btn icon-btn-with-label" aria-label="Close" data-i18n-aria="common\.close">/.test(editHtml), 'the edit sheet needs a labelled Close button');
  [['Name', 'buyerEditName', 'nameLabel', '60'], ['Phone', 'buyerEditPhone', 'phoneLabel', '20'], ['Note', 'buyerEditNote', 'noteLabel', '120']].forEach(function (p) {
    ok(new RegExp('<label for="' + p[1] + '" data-i18n="buyers\\.' + p[2] + '">').test(editHtml) && new RegExp('<input id="' + p[1] + '"[^>]*maxlength="' + p[3] + '"').test(editHtml), 'the edit sheet needs a labelled ' + p[0].toLowerCase() + ' field with maxlength ' + p[3]);
  });
  ok(/<label for="buyerEditCrop" data-i18n="buyers\.cropLabel">/.test(editHtml) && /<select id="buyerEditCrop" name="buyerEditCrop"/.test(editHtml) && /<option value="" data-i18n="buyers\.cropNone">/.test(editHtml) && /<option value="maize"/.test(editHtml) && /<option value="tomato"/.test(editHtml), 'the edit sheet needs a labelled crop select with the same three choices');
  ['buyerEditNameError', 'buyerEditPhoneError', 'buyerEditCropError', 'buyerEditNoteError', 'buyerEditError'].forEach(function (id) {
    ok(new RegExp('<p class="error" id="' + id + '" role="alert" hidden></p>').test(editHtml), '#' + id + ' must be a hidden alert line in the edit sheet');
  });
  ok(/<button type="button" id="buyerEditCancel" class="btn btn-secondary btn-block" data-i18n="buyers\.editCancel">/.test(editHtml) && /<button type="submit" id="buyerEditSave" class="btn btn-primary btn-block" data-i18n="buyers\.editSave">/.test(editHtml) && editHtml.indexOf('buyerEditCancel') < editHtml.indexOf('buyerEditSave'), 'the edit sheet needs Cancel before Save changes');
  ok(/<div id="buyerDelete" class="easy-backdrop sale-delete-backdrop planting-sheet-backdrop" hidden>/.test(delHtml), '#buyerDelete must be a hidden easy-backdrop dialog');
  ok(/<div class="easy-sheet sale-delete-sheet buyer-sheet" role="dialog" aria-modal="true" aria-labelledby="buyerDeleteTitle" aria-describedby="buyerDeleteBody">/.test(delHtml), 'the delete sheet must be a modal dialog labelled and described by its title and body');
  ok(/<h2 id="buyerDeleteTitle" data-i18n="buyers\.confirmTitle">Delete this buyer\?<\/h2>/.test(delHtml) && /<p id="buyerDeleteBody" class="sale-delete-body"><\/p>/.test(delHtml), 'the delete sheet needs its question heading and body paragraph');
  ok(/<button type="button" id="buyerDeleteClose" class="icon-btn icon-btn-with-label" aria-label="Close" data-i18n-aria="common\.close">/.test(delHtml), 'the delete sheet needs a labelled Close button');
  ok(/<p class="error" id="buyerDeleteError" role="alert" hidden><\/p>/.test(delHtml), 'the delete sheet needs a hidden alert line');
  ok(/<button type="button" id="buyerDeleteCancel" class="btn btn-secondary btn-block" data-i18n="buyers\.confirmNo">Keep buyer<\/button>/.test(delHtml), '"Keep buyer" must be a real secondary button in the delete sheet');
  ok(/<button type="button" id="buyerDeleteConfirm" class="btn btn-primary btn-block btn-danger" data-i18n="buyers\.confirmYes">/.test(delHtml), 'the confirm delete button must be a real primary danger button');
  ok(delHtml.indexOf('buyerDeleteCancel') < delHtml.indexOf('buyerDeleteConfirm'), '"Keep buyer" must come before the delete button');
  ok(!/onclick=|onchange=/i.test(buyerFormHtml + editHtml + delHtml), 'the buyer controls must not carry inline handlers');
  ok(/<div id="buyerStatus" class="sr-only" role="status" aria-live="polite" aria-atomic="true"><\/div>/.test(html), 'a polite, atomic screen-reader live region #buyerStatus must exist');
  BUYER_IDS.forEach(function (id) {
    ok((html.match(new RegExp('id="' + id + '"', 'g')) || []).length === 1, 'index.html must contain exactly one #' + id);
  });
  const i18nSlice = html.slice(iBuyers, iSummary) + salesHtml.slice(sbStart, sbStart + 700) + editHtml + delHtml;
  const usedKeys = [];
  (i18nSlice.match(/data-i18n(?:-ph|-aria)?="([A-Za-z0-9.]+)"/g) || []).forEach(function (s) {
    const k = s.slice(s.indexOf('"') + 1, -1);
    if (usedKeys.indexOf(k) === -1) usedKeys.push(k);
  });
  const EXPECTED_BUYER_KEYS = [
    'buyers.title', 'buyers.lead', 'buyers.listAria', 'buyers.formTitle', 'buyers.nameLabel', 'buyers.namePh',
    'buyers.phoneLabel', 'buyers.phonePh', 'buyers.phoneHelp', 'buyers.cropLabel', 'buyers.cropNone', 'crops.maize',
    'crops.tomato', 'buyers.noteLabel', 'buyers.notePh', 'buyers.save', 'buyers.saleLabel', 'buyers.saleHelp',
    'buyers.editTitle', 'common.close', 'buyers.editCancel', 'buyers.editSave', 'buyers.confirmTitle',
    'buyers.confirmNo', 'buyers.confirmYes'
  ];
  ok(EXPECTED_BUYER_KEYS.every(function (k) { return usedKeys.indexOf(k) !== -1; }) && usedKeys.length === EXPECTED_BUYER_KEYS.length, 'the buyers markup must use exactly the expected translation keys (missing: ' + EXPECTED_BUYER_KEYS.filter(function (k) { return usedKeys.indexOf(k) === -1; }).join(', ') + '; extra: ' + usedKeys.filter(function (k) { return EXPECTED_BUYER_KEYS.indexOf(k) === -1; }).join(', ') + ')');
  LANGS.forEach(function (lang) {
    const missing = usedKeys.filter(function (k) { return typeof tOf(lang, k) !== 'string' || !tOf(lang, k).trim(); });
    ok(missing.length === 0, lang + ': every key used in the buyers markup must be translated (missing: ' + missing.join(', ') + ')');
  });

  /* ---------------- Round 23: CSS sizes and contrast ---------------- */
  section('buyers-css');
  const marker = '/* Round 23: my buyers */';
  ok(css.indexOf(marker) !== -1, 'styles.css must carry the Round 23 section comment');
  const r23css = css.indexOf(marker) === -1 ? '' : css.slice(css.indexOf(marker));
  const rowBlock = (r23css.match(/\.buyer-row \{[^}]*\}/) || [''])[0];
  ok(/border: 2px solid var\(--green-700\);/.test(rowBlock) && /background: #ffffff;/.test(rowBlock) && /color: var\(--green-950\);/.test(rowBlock), 'each buyer row must be a white card with a green border and dark green text');
  const actionBlock = (r23css.match(/\.buyer-action \{[^}]*\}/) || [''])[0];
  ok(/min-height: 48px;/.test(actionBlock) && /min-width: 48px;/.test(actionBlock), 'every buyer action button (Call, Text, Edit, Delete) must be at least 48 px in both directions');
  ok(/\.buyer-sheet \.btn,\s*\n\.buyer-form \.btn \{\s*\n\s*min-height: 48px;/.test(r23css), 'every button in the buyer forms and sheets must be at least 48 px tall');
  ok(/\.buyer-sheet \.field input,\s*\n\.buyer-sheet \.field select,\s*\n\.buyer-form \.field input,\s*\n\.buyer-form \.field select \{\s*\n\s*min-height: 48px;/.test(r23css), 'buyer inputs and selects must be at least 48 px tall');
  const noteBlock = (r23css.match(/\.buyer-note \{[^}]*\}/) || [''])[0];
  ok(/border-left: 4px solid var\(--green-700\);/.test(noteBlock) && /background: var\(--green-25\);/.test(noteBlock), 'the buyer note must sit on green-25 with a green left border');
  const noPhoneBlock = (r23css.match(/\.buyer-nophone \{[^}]*\}/g) || []).join('\n');
  ok(/border: 2px dashed var\(--green-700\);/.test(noPhoneBlock), '"No phone number saved" must be shown as a plain dashed note, not a button');
  ok(/\.buyer-contact,\s*\n\.buyer-foot \{\s*\n\s*display: flex;\s*\n\s*flex-wrap: wrap;/.test(r23css), 'Call/Text and Edit/Delete must wrap on narrow screens');
  ok(/\.buyer-name \{[^}]*overflow-wrap: anywhere;/.test(r23css) && /\.buyer-crop,\s*\n\.buyer-note,\s*\n\.buyer-nophone \{[^}]*overflow-wrap: anywhere;/.test(r23css), 'long names and notes must wrap at 320 px');
  const btnBlock = (cssNoComments.match(/(?:^|\n)\.btn \{([^}]*)\}/) || ['', ''])[1];
  const btnMinH = Number((btnBlock.match(/min-height:\s*(\d+)px/) || [])[1] || 0);
  ok(btnMinH >= 48, 'the shared .btn rule must keep a minimum height of at least 48 px (is ' + btnMinH + ' px)');
  ok(/:focus-visible \{\s*\n\s*outline: 3px solid var\(--focus\);\s*\n\s*outline-offset: 2px;\s*\n\}/.test(css) && /\.easy-sheet :focus-visible \{\s*\n\s*outline-color: var\(--focus\);/.test(css), 'the buyer sheets must inherit the 3 px blue focus ring');
  const cPaper = cssVar(css, 'paper'), cGreen950 = cssVar(css, 'green-950'), cGreen700 = cssVar(css, 'green-700'), cGreen25 = cssVar(css, 'green-25'), cLine = cssVar(css, 'line');
  [['buyer text (green-950) on the white row', cGreen950, '#ffffff', 4.5], ['buyer count text (green-950) on paper', cGreen950, cPaper, 4.5], ['buyer note text (green-950) on green-25', cGreen950, cGreen25, 4.5],
    ['buyer row border (green-700) on paper', cGreen700, cPaper, 3], ['focus ring on paper', FOCUS, cPaper, 3], ['focus ring on green-25', FOCUS, cGreen25, 3], ['focus ring inside the white buyer row', FOCUS, '#ffffff', 3],
    ['focus-on-dark on top bar', FOCUS_DARK, cssVar(css, 'green-800'), 3]
  ].forEach(function (t) {
    const r = ratioHex(t[1], t[2]);
    ok(r >= t[3], 'Round 23 contrast: ' + t[0] + ' ' + t[1] + ' vs ' + t[2] + ' must reach ' + t[3] + ':1 (is ' + round2(r) + ')');
  });
  ok(cLine.length > 0 && cGreen25.length > 0 && cGreen950.length > 0, 'the green and line colours must stay defined');

  /* ---------------- Round 23: strings in all 7 languages ---------------- */
  section('buyers-strings');
  ok(!!STR.en.buyers && !!STR.sw.buyers, 'STRINGS must have an en.buyers and sw.buyers group');
  ok(STR.en.buyers.title === 'My buyers', 'English buyers.title must be "My buyers"');
  ok(STR.en.buyers.confirmNo === 'Keep buyer', 'English buyers.confirmNo must be "Keep buyer"');
  ok(STR.en.buyers.noPhone === 'No phone number saved', 'English buyers.noPhone must be "No phone number saved"');
  ok(STR.en.buyers.call === 'Call' && STR.en.buyers.text === 'Text', 'English buyers.call and buyers.text must be "Call" and "Text"');
  ok(STR.en.buyers.saved === 'Buyer saved' && STR.en.buyers.deleted === 'Buyer deleted', 'English buyers.saved/deleted must be "Buyer saved" and "Buyer deleted"');
  ok(String(STR.en.sales.shareLineBuyer).indexOf('{buyer}') !== -1 && STR.en.sales.colBuyer === 'Buyer', 'English sales.shareLineBuyer must name the buyer and sales.colBuyer must be "Buyer"');
  ok(/^Keep a backup file of your buyers/.test(STR.en.backup.lead), 'English backup.lead must mention buyers');
  LANGS.forEach(function (lang) {
    const pack = packFor(lang);
    NEW_KEYS.concat(REWRITTEN).forEach(function (key) {
      const v = lookup(pack, key);
      ok(typeof v === 'string' && v.trim().length >= 2, lang + ': ' + key + ' must be a non-empty string');
      ok(placeholderNames(v) === placeholderNames(lookup(STR.en, key)), lang + ': ' + key + ' must keep the same placeholders as English (' + placeholderNames(lookup(STR.en, key)) + ')');
      ok(!/TODO|FIXME|XXX|lorem/i.test(String(v)), lang + ': ' + key + ' must not hold a placeholder note');
    });
    if (lang !== 'en') {
      NEW_KEYS.concat(REWRITTEN).forEach(function (key) {
        ok(String(lookup(pack, key)) !== String(lookup(STR.en, key)), lang + ': ' + key + ' must be translated, not left in English');
      });
    }
    if (DRAFT.indexOf(lang) !== -1) {
      NEW_KEYS.forEach(function (key) {
        ok(String(lookup(pack, key)) !== String(lookup(STR.sw, key)), lang + ': draft ' + key + ' must differ from Kiswahili');
      });
    }
  });
  LANGS.forEach(function (lang) {
    ok(String(tOf(lang, 'buyers.count')).indexOf('{n}') !== -1, lang + ': buyers.count must keep {n}');
    ok(String(tOf(lang, 'buyers.callAria')).indexOf('{name}') !== -1 && String(tOf(lang, 'buyers.textAria')).indexOf('{name}') !== -1, lang + ': callAria and textAria must keep {name}');
    ok(String(tOf(lang, 'buyers.confirmBody')).indexOf('{name}') !== -1 && String(tOf(lang, 'buyers.cropLine')).indexOf('{crop}') !== -1, lang + ': confirmBody must keep {name} and cropLine must keep {crop}');
    ok(String(tOf(lang, 'sales.shareLineBuyer')).indexOf('{buyer}') !== -1, lang + ': shareLineBuyer must keep {buyer}');
  });

  /* ---------------- Round 23: draft review list ---------------- */
  section('buyers-drafts');
  const man = PACK_CTX.DRAFT_REVIEW_ROUND23;
  ok(!!man && man.group === 'buyers', 'lang-packs.js must define DRAFT_REVIEW_ROUND23 for the buyers group');
  ok((packsTxt.match(/var DRAFT_REVIEW_ROUND23 = /g) || []).length === 1, 'DRAFT_REVIEW_ROUND23 must be defined exactly once');
  DRAFT.forEach(function (code) {
    const list = man && man.added && man.added[code];
    ok(Array.isArray(list) && list.length === 49, 'DRAFT_REVIEW_ROUND23.added.' + code + ' must list the 49 new keys (got ' + (Array.isArray(list) ? list.length : 'none') + ')');
    ok(Array.isArray(list) && NEW_KEYS.every(function (k) { return list.indexOf(k) !== -1; }), 'DRAFT_REVIEW_ROUND23.added.' + code + ' must name every new buyers.* and sales.* key');
    const rw = man && man.rewritten && man.rewritten[code];
    ok(Array.isArray(rw) && rw.indexOf('backup.lead') !== -1 && rw.indexOf('sales.shareNote') !== -1, 'DRAFT_REVIEW_ROUND23.rewritten.' + code + ' must list backup.lead and sales.shareNote');
  });
  ok(nativeWord(man && man.note), 'DRAFT_REVIEW_ROUND23.note must say the drafts need a native speaker');
  ok(reviewMd.length > 200, 'reports/draft-review-round23.md must exist');
  NEW_KEYS.forEach(function (key) {
    ok(reviewMd.indexOf('`' + key + '`') !== -1, 'reports/draft-review-round23.md must list ' + key);
  });
  ['Kikuyu', 'Dholuo', 'Kamba', 'Bukusu', 'Somali', 'English', 'Kiswahili'].forEach(function (n) {
    ok(reviewMd.indexOf(n) !== -1, 'reports/draft-review-round23.md must mention ' + n);
  });
  DRAFT.forEach(function (code) {
    ok(reviewMd.indexOf('`' + code + '`') !== -1, 'reports/draft-review-round23.md must mention the code ' + code);
  });
  ok(/native speaker/i.test(reviewMd) && /\{n\}/.test(reviewMd) && /\{name\}/.test(reviewMd) && /\{crop\}/.test(reviewMd) && /\{buyer\}/.test(reviewMd), 'the draft review must ask for a native speaker and list the placeholders');
  ok(/backup\.lead/.test(reviewMd) && /sales\.shareNote/.test(reviewMd), 'the draft review must list the rewritten keys');

  /* ---------------- cache, snapshot, APK, offline ---------------- */
  section('offline-build');
  ok(new RegExp("var CACHE_NAME = '" + CACHE + "';").test(sw), 'sw.js CACHE_NAME must be ' + CACHE);
  ok(sw.indexOf('mavuno-v22') === -1, 'sw.js must not keep the old mavuno-v22 cache name');
  const shellM = sw.match(/var APP_SHELL = \[([\s\S]*?)\];/);
  const shellList = shellM ? (shellM[1].match(/'[^']+'/g) || []).map(function (s) { return s.slice(1, -1); }) : [];
  ok(shellList.length === 11 && SHELL.every(function (s) { return shellList.indexOf(s) !== -1; }), 'APP_SHELL must keep the same 11 files');
  ok(snapshot.length === SNAPSHOT_BYTES && sha256(snapshot) === SNAPSHOT_SHA, 'prices-snapshot.js must be unchanged (' + snapshot.length + ' bytes, ' + sha256(snapshot).slice(0, 12) + '...)');
  ok(fs.existsSync('download/Mavuno.apk') && sha256(fs.readFileSync('download/Mavuno.apk')) === APK_SHA, 'download/Mavuno.apk must be the version 1.3 build');
  ok(offlineBuf.length === OFFLINE_BYTES, 'download/mavuno-offline.html must be ' + OFFLINE_BYTES + ' bytes (got ' + offlineBuf.length + ')');
  ok(sha256(offlineBuf) === OFFLINE_SHA, 'download/mavuno-offline.html SHA-256 must be ' + OFFLINE_SHA + ' (got ' + sha256(offlineBuf) + ')');
  ok(offline.indexOf('id="buyersTitle"') !== -1 && offline.indexOf('id="buyerEdit"') !== -1 && offline.indexOf('id="buyerDelete"') !== -1 && offline.indexOf('id="saleBuyer"') !== -1, 'the one-file offline app must contain the buyers card, the two buyer sheets and the sale buyer select');
  ok(offline.indexOf('No phone number saved') !== -1 && offline.indexOf('Keep buyer') !== -1 && offline.indexOf('Buyer saved') !== -1 && offline.indexOf('Buyer deleted') !== -1, 'the offline app must contain the new English buyer words');
  ok(offline.indexOf('mavuno.v1.buyers') !== -1 && offline.indexOf('version: 3') !== -1, 'the offline app must contain the buyers store key and backup version 3');
  ok(!/src="(?:app|lang-packs)\.js"|href="styles\.css"/.test(offline), 'the offline file must stay self-contained (no external app.js / lang-packs.js / styles.css links)');
  const chk1 = spawnSync('python3', ['scripts/build_offline.py', '--check'], { encoding: 'utf8', timeout: 30000 });
  ok(chk1.status === 0, 'python3 scripts/build_offline.py --check must pass (' + String(chk1.stdout || chk1.stderr || '').trim().slice(0, 160) + ')');
  const chk2 = spawnSync('python3', ['scripts/update_prices.py', '--check'], { encoding: 'utf8', timeout: 30000 });
  ok(chk2.status === 0, 'python3 scripts/update_prices.py --check must pass (' + String(chk2.stdout || chk2.stderr || '').trim().slice(0, 160) + ')');
  ok(!fs.readdirSync('scripts').some(function (f) { return /^\.?tmp/i.test(f) || /\.tmp$/i.test(f); }), 'scripts/ must hold no temp files');
  ok(!fs.existsSync('tools'), 'no leftover tools/ folder');

  /* ---------------- README and EXPORT ---------------- */
  section('docs');
  ok(/## Round 23 \(22 December 2026\):/.test(readme), 'README must have a "## Round 23 (22 December 2026):" section');
  const r23sec = docSection(readme, 'Round 23');
  [['My buyers', 'My buyers'], ['Buyer saved', 'Buyer saved'], ['Buyer deleted', 'Buyer deleted'], ['Keep buyer', 'Keep buyer'], ['No phone number saved', 'No phone number saved'],
    ['tel:', 'tel: links'], ['sms:', 'sms: links'], ['mavuno-v23', 'cache mavuno-v23'], ['808,242', 'offline size'], [OFFLINE_SHA, 'offline SHA-256'],
    ['r23-check.js', 'the check script'], ['--no-browser', '--no-browser'], ['--lang', '--lang'], ['--out', '--out'], ['draft-review-round23.md', 'the draft review doc'], ['Not verified', 'an honest not-verified list'],
    ['320', '320 px'], ['seven languages', 'seven languages'], ['x-largest', 'x-largest text'], ['48 px', '48 px targets'], ['contrast', 'contrast'], ['keyboard', 'keyboard'], ['screen reader', 'screen reader'],
    ['Escape', 'Escape'], ['Enter', 'Enter'], ['Space', 'Space'], ['draft', 'draft languages'], ['47 new', 'the 47 new strings'], ['version 3', 'backup version 3'], ['buyers', 'buyers in backup'], ['offline', 'offline use']
  ].forEach(function (pair) {
    ok(r23sec.indexOf(pair[0]) !== -1, 'README Round 23 section must mention ' + pair[1] + ' ("' + pair[0] + '")');
  });
  ok(/r23 \d[\d,]*\/\d[\d,]*/.test(r23sec), 'README Round 23 section must quote the r23 check count as "r23 N/N"');
  ok(readme.indexOf('| `mavuno-offline.html` | 808,242 bytes |') !== -1, 'the README file table must show mavuno-offline.html at 808,242 bytes');
  ok(readme.indexOf('## Checksums (final build, Round 23)') !== -1, 'the README checksum heading must be "## Checksums (final build, Round 23)"');
  ok(readme.indexOf('SHA-256  mavuno-offline.html  ' + OFFLINE_SHA) !== -1, 'the README checksum block must list the new offline SHA-256');
  ok(/APK is now \*\*version 1\.3 \(versionCode 4\)\*\*, 238,449 bytes/.test(readme), 'the APK note must state the APK is now version 1.3 (versionCode 4), 238,449 bytes');
  ok(readme.indexOf('SHA-256  Mavuno.apk            ' + APK_SHA) !== -1, 'the README checksum block must keep the version 1.3 APK SHA-256');
  ok(exportMd.indexOf('Rounds 9–23') !== -1 || exportMd.indexOf('Rounds 9-23') !== -1, 'EXPORT.md must cover Rounds 9–23');
  ok(exportMd.indexOf('Round 23') !== -1 && exportMd.indexOf('scripts/r23-check.js') !== -1 && exportMd.indexOf('reports/draft-review-round23.md') !== -1, 'EXPORT.md must list the Round 23 script and draft review');
  ok(exportMd.indexOf('round23') !== -1, 'EXPORT.md must mention the round23 evidence folder/files');
  ok(exportMd.indexOf('808,242') !== -1 && exportMd.indexOf(OFFLINE_SHA) !== -1 && exportMd.indexOf(CACHE) !== -1, 'EXPORT.md must quote the new offline size, SHA-256 and cache name');
  const finalTbl = exportMd.slice(exportMd.indexOf('Final counts for this build'));
  ok(finalTbl.length > 0, 'EXPORT.md must hold the "Final counts for this build" table');
  ['r8', 'r9', 'r10', 'r11', 'r12', 'r14', 'r15', 'r16', 'r17', 'r18', 'r19', 'r20', 'r21', 'r22', 'r23'].forEach(function (n) {
    ok(new RegExp('\\|\\s*' + n + '\\s*\\|').test(finalTbl), 'the EXPORT final counts table must have a row for ' + n);
  });
  ok(/r23-check\.js/.test(finalTbl) && finalTbl.indexOf('r23') !== -1, 'the EXPORT final counts table must describe r23');
}

/* ------------------------------------------------------------------ */
/* Part 2: Node sandbox (no browser)                                   */
/* ------------------------------------------------------------------ */

function makeSandbox() {
  const registry = new Map();
  const store = new Map();
  let activeDoc = null;
  const created = [];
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
  ['sellStore', 'sellStoreBody', 'sellStoreClose', 'easyRead', 'easyReadNote', 'easyReadList', 'easyReadClose', 'toast', 'queueStatus', 'readStatus', 'langToggle', 'langModal', 'langList',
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
    'buyerDelete', 'buyerDeleteTitle', 'buyerDeleteBody', 'buyerDeleteError', 'buyerDeleteClose', 'buyerDeleteCancel', 'buyerDeleteConfirm'
  ].forEach(function (id) { registry.set(id, makeEl(id)); });
  ['sellStore', 'easyRead', 'langModal', 'saleDelete', 'priceShare', 'plantingEdit', 'plantingDelete', 'backupRestore', 'buyerEdit', 'buyerDelete'].forEach(function (id) { registry.get(id).hidden = true; });
  registry.get('plantingDaysField').hidden = true;
  const sandbox = {
    console,
    document: {
      readyState: 'loading', hidden: false, activeElement: null, title: '',
      addEventListener() {},
      getElementById(id) { return registry.get(id) || null; },
      querySelector() { return null; }, querySelectorAll() { return []; },
      createElement(tag) { const el = makeEl('__' + tag); created.push(el); return el; },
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
  sandbox.File = function (parts, name, opts) { this.name = name; this.parts = parts; this.type = opts && opts.type; this.size = String(parts && parts[0] || '').length; };
  sandbox.Blob = function (parts, opts) { this.parts = parts; this.type = opts && opts.type; this.size = String(parts && parts[0] || '').length; };
  sandbox.URL = { createObjectURL: function (blob) { return 'blob:mavuno-test/' + String(blob && blob.size || 0); }, revokeObjectURL: function () {} };
  sandbox.FileReader = function () { this.result = ''; this.onload = null; this.onerror = null; };
  sandbox.FileReader.prototype.readAsText = function (file) {
    this.result = file && typeof file._text === 'string' ? file._text : '';
    if (this.onload) this.onload();
  };
  activeDoc = sandbox.document;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('prices-snapshot.js', 'utf8'), sandbox, { filename: 'prices-snapshot.js' });
  vm.runInContext(fs.readFileSync('app.js', 'utf8'), sandbox, { filename: 'app.js' });
  vm.runInContext(fs.readFileSync('lang-packs.js', 'utf8'), sandbox, { filename: 'lang-packs.js' });
  vm.runInContext('cacheElements();', sandbox, { filename: 'cacheElements' });
  sandbox.window.setTimeout = function (fn) { try { fn(); } catch (e) { /* ignore timer work in sandbox */ } return 1; };
  sandbox.window.clearTimeout = function () {};
  return {
    sandbox, store, created, el: function (id) { return registry.get(id); },
    run: function (code) { return vm.runInContext(code, sandbox); },
    js: function (expr) { return JSON.parse(vm.runInContext('JSON.stringify(' + expr + ')', sandbox)); }
  };
}

async function sandboxChecks() {
  const sb = makeSandbox();
  const K = { prices: 'mavuno.v1.prices', posts: 'mavuno.v1.posts', harvests: 'mavuno.v1.harvests', sales: 'mavuno.v1.sales', plantings: 'mavuno.v1.plantings', buyers: 'mavuno.v1.buyers', lang: 'mavuno.v1.lang', textSize: 'mavuno.v1.textSize', welcome: 'mavuno.v1.welcome', region: 'mavuno.v1.region', market: 'mavuno.v1.market' };
  const today = sb.run('todayISO()');
  const ago = function (n) { return sb.run('addDaysISO(' + JSON.stringify(today) + ', ' + (-n) + ')'); };
  sb.run('var __calls = []; applyLanguage = function () { __calls.push("lang"); }; applyTextSize = function () { __calls.push("size"); }; setTab = function (tab) { __calls.push("tab:" + tab); };');
  sb.run('function __buyerBtn(attr, id) { var b = {}; b.getAttribute = function (k) { return k === attr ? id : null; }; b.closest = function (sel) { return sel === "[" + attr + "]" ? b : null; }; return handleBuyersClick({ target: b, preventDefault: function () {} }); }');
  sb.run('function __buyerClickId(id) { var t = { closest: function (sel) { return sel === "#" + id ? els[id] : null; } }; return handleBuyersClick({ target: t, preventDefault: function () {} }); }');

  const ELS = ['buyerName', 'buyerNameError', 'buyerPhone', 'buyerPhoneError', 'buyerCrop', 'buyerCropError', 'buyerNote', 'buyerNoteError', 'buyerFormError', 'buyersStatus', 'buyersList', 'buyersCount', 'buyerStatus', 'saleBuyer', 'salesList', 'saleKg', 'saleKgError', 'salePrice', 'salePriceError', 'saleDate', 'saleDateError', 'saleFormError', 'salesStatus', 'salesSummary30', 'salesSummaryAll',
    'buyerEdit', 'buyerEditName', 'buyerEditNameError', 'buyerEditPhone', 'buyerEditPhoneError', 'buyerEditCrop', 'buyerEditCropError', 'buyerEditNote', 'buyerEditNoteError', 'buyerEditError',
    'buyerDelete', 'buyerDeleteBody', 'buyerDeleteError', 'backupIn', 'backupInError', 'backupInStatus', 'backupOut', 'backupOutStatus', 'backupRestore', 'backupRestoreBody', 'backupRestoreError', 'backupRestoreConfirm', 'backupRestoreCancel', 'backupMerge', 'backupReplace'];
  const ERRORS = ['buyerNameError', 'buyerPhoneError', 'buyerCropError', 'buyerNoteError', 'buyerFormError', 'buyerEditNameError', 'buyerEditPhoneError', 'buyerEditCropError', 'buyerEditNoteError', 'buyerEditError', 'buyerDeleteError', 'backupInError', 'backupRestoreError', 'saleKgError', 'salePriceError', 'saleDateError', 'saleFormError'];
  function reset(lang, extra) {
    sb.store.clear();
    ELS.forEach(function (id) {
      const el = sb.el(id); if (!el) return;
      el.hidden = false; el.textContent = ''; el.innerHTML = ''; el.value = ''; el.className = ''; el.checked = false; el._focusCount = 0; el._clicked = 0;
    });
    ERRORS.concat(['buyersStatus', 'salesStatus', 'backupInStatus', 'backupOutStatus', 'buyersCount', 'buyerStatus', 'buyerPhoneHelp', 'buyerEditPhoneHelp', 'saleBuyerHelp']).forEach(function (id) { const el = sb.el(id); if (el) el.hidden = true; });
    ['buyerEdit', 'buyerDelete', 'backupRestore', 'saleDelete'].forEach(function (id) { sb.el(id).hidden = true; });
    sb.run('state.prices = []; state.posts = []; state.harvests = []; state.sales = []; state.plantings = []; state.buyers = []; state.buyerEditId = null; state.buyerDeleteId = null; state.buyerEditReturn = null; state.buyerDeleteReturn = null; state.saleCrop = "maize"; state.lang = ' + JSON.stringify(lang || 'en') + '; state.textSize = "normal"; state.region = "ke"; state.market = "Nakuru"; state.welcome = false; state.restoreParsed = null; state.restoreReturn = null; state.tab = "sales"; __calls.length = 0;');
    if (extra) sb.run(extra);
    sb.sandbox.document.activeElement = null;
  }
  function submitBuyer(v) {
    if (v.name !== undefined) sb.el('buyerName').value = v.name;
    if (v.phone !== undefined) sb.el('buyerPhone').value = v.phone;
    if (v.crop !== undefined) sb.el('buyerCrop').value = v.crop;
    if (v.note !== undefined) sb.el('buyerNote').value = v.note;
    sb.run('handleBuyerSubmit({ preventDefault: function () {} })');
  }
  function stored() { return sb.js('state.buyers'); }
  function submitSale(kg, price, buyer) {
    sb.el('saleKg').value = String(kg);
    sb.el('salePrice').value = String(price);
    sb.el('saleDate').value = today;
    sb.el('saleBuyer').value = buyer === undefined ? '' : buyer;
    sb.run('handleSalesSubmit({ preventDefault: function () {} })');
  }
  function makeBackupText(version, data, settings) {
    const s = settings || { lang: 'en', textSize: 'normal', welcome: '1', region: 'ke', market: 'Nakuru' };
    const d = { prices: data.prices || [], posts: data.posts || [], harvests: data.harvests || [] };
    if (version >= 2) { d.sales = data.sales || []; d.plantings = data.plantings || []; }
    if (data.buyers !== undefined) d.buyers = data.buyers;
    d.settings = s;
    return JSON.stringify({ app: 'Mavuno', version: version, exportedAt: today + 'T09:00:00.000Z', data: d }, null, 2);
  }
  function tryRestore(text, mode) {
    sb.el('backupIn').value = text;
    return sb.run('handleBackupImport()');
  }
  const SALE1 = { id: 's-s1', crop: 'maize', kg: 10, price: 50, date: ago(1), at: 1000 };
  const PLANT1 = { id: 'p-p1', crop: 'maize', date: ago(6), at: 1000 };
  const PRICE1 = { id: 'pr-a1', crop: 'maize', unit: 'kg', market: 'Nakuru', price: 55, size: '', date: ago(2), enteredAt: 1000, region: 'ke', currency: 'KES' };

  /* ---- 1. add ---- */
  section('sandbox-add');
  reset('en');
  submitBuyer({ name: '  Zawadi   Achieng  ', phone: '0712 345 678', crop: 'tomato', note: '  Buys 2 bags  ' });
  let b = stored();
  ok(b.length === 1, 'submitting a valid buyer must save one buyer');
  ok(b[0].name === 'Zawadi Achieng', 'the saved name must be cleaned (trimmed, spaces collapsed) — got ' + JSON.stringify(b[0].name));
  ok(b[0].phone === '0712 345 678' && b[0].crop === 'tomato' && b[0].note === 'Buys 2 bags', 'the phone, crop and note must be saved as typed');
  ok(/^b-[a-zA-Z0-9-]+$/.test(b[0].id) && b[0].at > 0, 'the buyer must have a b- prefixed id and a timestamp');
  const savedRaw = JSON.parse(sb.store.get(K.buyers));
  ok(savedRaw.length === 1 && savedRaw[0].name === 'Zawadi Achieng', 'the buyer must be written to localStorage key mavuno.v1.buyers');
  ok(sb.el('buyerName').value === '' && sb.el('buyerPhone').value === '' && sb.el('buyerCrop').value === '' && sb.el('buyerNote').value === '', 'the form fields must be cleared after saving');
  ok(sb.el('buyersStatus').textContent === STR.en.buyers.saved && sb.el('buyersStatus').hidden === false, 'the form must show "Buyer saved"');
  ok(sb.el('buyerStatus').textContent === STR.en.buyers.saved, 'the live region #buyerStatus must be given "Buyer saved"');
  ok(sb.el('buyersList').innerHTML.indexOf('Zawadi Achieng') !== -1 && sb.el('buyersList').innerHTML.indexOf('data-buyer-id="' + b[0].id + '"') !== -1, 'the list must show the new buyer row');
  ok(sb.el('buyersCount').textContent === STR.en.buyers.countOne, 'the count must say "1 buyer saved" after the first buyer');
  ok(sb.el('saleBuyer').innerHTML.indexOf('<option value="">' + STR.en.buyers.saleNone + '</option>') === 0 && sb.el('saleBuyer').innerHTML.indexOf('<option value="Zawadi Achieng">') !== -1, 'the sale buyer picker must offer No buyer and the saved buyer');
  ok(sb.el('buyerNameError').hidden === true && sb.el('buyerPhoneError').hidden === true, 'no error may be shown after a good save');
  submitBuyer({ name: 'Akinyi Otieno' });
  ok(stored().length === 2 && stored()[1].phone === '' && stored()[1].crop === '' && stored()[1].note === '', 'only the name is required; phone, crop and note may be left empty');
  ok(sb.el('buyersCount').textContent === fill(STR.en.buyers.count, { n: '2' }), 'the count must say "2 buyers saved"');
  ok(sb.el('buyersList').innerHTML.indexOf('Akinyi Otieno') < sb.el('buyersList').innerHTML.indexOf('Zawadi Achieng'), 'the list must put Akinyi before Zawadi (alphabetical)');

  /* ---- 2. validation ---- */
  section('sandbox-validation');
  reset('en');
  submitBuyer({ name: '   ' });
  ok(stored().length === 0 && !sb.store.has(K.buyers), 'an empty name must save nothing');
  ok(sb.el('buyerNameError').textContent === STR.en.buyers.errName && sb.el('buyerNameError').hidden === false, 'an empty name must show buyers.errName inline');
  ok(sb.el('buyerName')._focusCount === 1 && sb.el('buyerName').getAttribute('aria-invalid') === 'true', 'the invalid name field must be marked and focused');
  submitBuyer({ name: 'A'.repeat(61) });
  ok(stored().length === 0 && sb.el('buyerNameError').textContent === STR.en.buyers.errName, 'a 61-character name must be refused with buyers.errName and save nothing');
  reset('en');
  submitBuyer({ name: 'B'.repeat(60) });
  ok(stored().length === 1 && stored()[0].name.length === 60, 'a 60-character name must be accepted');
  reset('en');
  ['abc', '0712abc', '0712+345', '++254712345678', '-0712345678', '+ 712345678', '0712 345 678 90123 45', '0712/345', '0712.345.678'].forEach(function (bad) {
    reset('en');
    submitBuyer({ name: 'Test Buyer', phone: bad });
    ok(stored().length === 0 && sb.el('buyerPhoneError').textContent === STR.en.buyers.errPhone && sb.el('buyerPhoneError').hidden === false, 'bad phone ' + JSON.stringify(bad) + ' must be refused with buyers.errPhone and save nothing');
  });
  reset('en');
  submitBuyer({ name: 'Phone One', phone: '+254 712-345-678' });
  ok(stored().length === 1 && stored()[0].phone === '+254 712-345-678', 'a phone with +, spaces and dashes up to 20 characters must be accepted');
  reset('en');
  submitBuyer({ name: 'Phone Two', phone: '07123456789012345678' });
  ok(stored().length === 1 && stored()[0].phone.length === 20, 'a 20-character phone must be accepted');
  reset('en');
  submitBuyer({ name: 'Phone Three', phone: '071234567890123456789' });
  ok(stored().length === 0 && sb.el('buyerPhoneError').hidden === false, 'a 21-character phone must be refused');
  reset('en');
  submitBuyer({ name: 'Bad Crop', crop: 'beans' });
  ok(stored().length === 0 && sb.el('buyerCropError').textContent === STR.en.buyers.errCrop, 'a crop other than maize, tomato or none must be refused with buyers.errCrop');
  reset('en');
  submitBuyer({ name: 'Long Note', note: 'N'.repeat(121) });
  ok(stored().length === 0 && sb.el('buyerNoteError').textContent === STR.en.buyers.errNote, 'a 121-character note must be refused with buyers.errNote and save nothing');
  submitBuyer({ name: 'Long Note', note: 'N'.repeat(120) });
  ok(stored().length === 1 && stored()[0].note.length === 120, 'a 120-character note must be accepted');
  reset('en');
  submitBuyer({ name: 'Mama Njeri', phone: '0712345678' });
  const before = sb.store.get(K.buyers);
  submitBuyer({ name: 'mama  njeri', phone: '0799999999' });
  ok(stored().length === 1 && sb.store.get(K.buyers) === before, 'a duplicate name in different capitals/spaces must be refused and save nothing');
  ok(sb.el('buyerNameError').textContent === STR.en.buyers.errNameDup, 'a duplicate name must show buyers.errNameDup');
  reset('en');
  submitBuyer({ name: '', phone: 'abc', note: 'N'.repeat(121) });
  ok(stored().length === 0 && sb.el('buyerNameError').hidden === false && sb.el('buyerPhoneError').hidden === false && sb.el('buyerNoteError').hidden === false, 'every wrong field must get its own inline message');
  ok(sb.el('buyerName')._focusCount === 1 && sb.el('buyerPhone')._focusCount === 0 && sb.el('buyerNote')._focusCount === 0, 'focus must go to the first invalid field only');
  ok(sb.el('buyersStatus').hidden === true, 'no "Buyer saved" line may appear after a refused save');

  /* ---- 3. cleaning, hrefs, sorting ---- */
  section('sandbox-clean');
  ok(sb.run('cleanBuyerPhone("  0712   345   678  ")') === '0712 345 678', 'cleanBuyerPhone must collapse spaces');
  ok(sb.run('cleanBuyerPhone("+254-712-345-678")') === '+254-712-345-678', 'cleanBuyerPhone must keep + and dashes');
  ok(sb.run('cleanBuyerPhone("call me")') === '' && sb.run('cleanBuyerPhone("+")') === '' && sb.run('cleanBuyerPhone("-")') === '', 'cleanBuyerPhone must reject letters and signs with no digit');
  ok(sb.run('buyerPhoneHref("0712 345 678")') === '0712345678', 'buyerPhoneHref must drop spaces for the tel:/sms: link');
  ok(sb.run('buyerPhoneHref("+254-712-345-678")') === '+254712345678', 'buyerPhoneHref must drop dashes and keep the leading +');
  ok(sb.run('buyerPhoneHref("")') === '' && sb.run('buyerPhoneHref("abc")') === '', 'buyerPhoneHref must return empty for no valid number');
  ok(sb.run('buyerPhoneHref("0712345678")') === '0712345678', 'buyerPhoneHref must never add digits or a country code');
  ok(sb.run('sanitizeBuyer({ name: "", phone: "0712345678" })') === null, 'sanitizeBuyer must drop a record without a name');
  const sb1 = sb.js('sanitizeBuyer({ id: "b-x1", name: "  Ann  ", phone: "07 12", crop: "beans", note: "n", at: 5 })');
  ok(sb1 && sb1.name === 'Ann' && sb1.phone === '07 12' && sb1.crop === '' && sb1.id === 'b-x1' && sb1.at === 5, 'sanitizeBuyer must clean the fields and drop an unknown crop');
  sb.run('window.localStorage.setItem("mavuno.v1.buyers", JSON.stringify([{ name: "Ann", phone: "0712345678" }, { name: "ann", phone: "" }, { name: "Bob", phone: "bad number" }, { phone: "0712345678" }, "junk"]))');
  const loaded = sb.js('loadBuyers()');
  ok(loaded.length === 2 && loaded[0].name === 'Ann' && loaded[1].name === 'Bob' && loaded[1].phone === '', 'loadBuyers must drop bad rows and duplicate names (ignoring capitals) and clean the phone');
  const sorted = sb.js('buyersSorted([{ name: "zawadi", at: 1 }, { name: "Akinyi", at: 2 }, { name: "baba", at: 3 }, { name: "Akinyi", at: 4 }]).map(function (x) { return x.name + ":" + x.at; })');
  ok(sorted.join(',') === 'Akinyi:2,Akinyi:4,baba:3,zawadi:1', 'buyersSorted must sort alphabetically ignoring capitals and keep ties in time order — got ' + sorted.join(','));

  /* ---- 4. rows ---- */
  section('sandbox-rows');
  reset('en');
  sb.run('state.buyers = [{ id: "b-1", name: "Zawadi", phone: "+254 712-345-678", crop: "tomato", note: "Buys 2 bags", at: 1 }, { id: "b-2", name: "Akinyi", phone: "", crop: "", note: "", at: 2 }]; renderSales();');
  const listHtml = sb.el('buyersList').innerHTML;
  const rowOf = function (id) { const start = listHtml.indexOf('data-buyer-id="' + id + '"'); const next = listHtml.indexOf('<li class="card buyer-row"', start + 10); return listHtml.slice(start, next === -1 ? listHtml.length : next); };
  const row1 = rowOf('b-1'), row2 = rowOf('b-2');
  ok(row1.indexOf('<h3 class="buyer-name">Zawadi</h3>') !== -1 && row1.indexOf('Buys: Tomatoes') !== -1 && row1.indexOf('Buys 2 bags') !== -1, 'a buyer row must show the name, the crop line and the note');
  ok(row1.indexOf('href="tel:+254712345678"') !== -1 && row1.indexOf('href="sms:+254712345678"') !== -1, 'a buyer with a phone must get tel: and sms: links from the saved number only');
  ok(row1.indexOf('aria-label="' + fill(STR.en.buyers.callAria, { name: 'Zawadi' }) + '"') !== -1 && row1.indexOf('aria-label="' + fill(STR.en.buyers.textAria, { name: 'Zawadi' }) + '"') !== -1, 'Call and Text links must have aria-labels naming the buyer');
  ok(row1.indexOf('>' + STR.en.buyers.call + '<') !== -1 && row1.indexOf('>' + STR.en.buyers.text + '<') !== -1, 'the links must be labelled Call and Text');
  ok(row1.indexOf('No phone number saved') === -1, 'a buyer with a phone must not show "No phone number saved"');
  ok(row2.indexOf('href="tel:') === -1 && row2.indexOf('href="sms:') === -1 && row2.indexOf('<p class="buyer-nophone">' + STR.en.buyers.noPhone + '</p>') !== -1, 'a buyer without a phone must have no Call/Text links and show "No phone number saved"');
  ok(row2.indexOf('buys:') === -1 && row2.indexOf('class="buyer-crop"') === -1 && row2.indexOf('class="buyer-note"') === -1, 'no crop or note line may be invented for a buyer who has none');
  ok(row1.indexOf('data-edit-buyer="b-1"') !== -1 && row1.indexOf('data-delete-buyer="b-1"') !== -1 && row1.indexOf('aria-label="' + fill(STR.en.buyers.editAria, { name: 'Zawadi' }) + '"') !== -1 && row1.indexOf('aria-label="' + fill(STR.en.buyers.deleteAria, { name: 'Zawadi' }) + '"') !== -1, 'each row must have labelled Edit and Delete buttons');
  ok(listHtml.indexOf('data-buyer-id="b-2"') < listHtml.indexOf('data-buyer-id="b-1"'), 'rows must be listed alphabetically');
  ok(sb.el('buyersCount').textContent === fill(STR.en.buyers.count, { n: '2' }), 'the buyer count must be shown');
  ok(sb.el('saleBuyer').innerHTML.indexOf('<option value="Akinyi">Akinyi</option><option value="Zawadi">Zawadi</option>') !== -1, 'the sale picker must list the saved buyers alphabetically after No buyer');
  ok(sb.el('saleBuyer').innerHTML.indexOf('value=""') < sb.el('saleBuyer').innerHTML.indexOf('value="Akinyi"'), '"No buyer" must be the first choice');
  sb.el('saleBuyer').value = 'Zawadi';
  sb.run('renderSaleBuyerOptions()');
  ok(sb.el('saleBuyer').value === 'Zawadi', 'a still-saved choice must stay selected when the picker is rebuilt');
  sb.run('state.buyers = []; renderSales();');
  ok(sb.el('buyersList').innerHTML.indexOf(STR.en.buyers.emptyTitle) !== -1 && sb.el('buyersList').innerHTML.indexOf(STR.en.buyers.emptyBody) !== -1, 'with no buyers the list must show the honest empty state');
  ok(sb.el('buyersCount').textContent === STR.en.buyers.countZero, 'with no buyers the count must say so');
  ok(sb.el('saleBuyer').value === '' && sb.el('saleBuyer').innerHTML === '<option value="">' + STR.en.buyers.saleNone + '</option>', 'a removed choice must reset to No buyer and the picker must list only No buyer');
  ok(sb.el('buyersList').innerHTML.indexOf('tel:') === -1 && sb.el('buyersList').innerHTML.indexOf('sms:') === -1, 'no phone link may ever be invented in the empty state');

  /* ---- 5. edit ---- */
  section('sandbox-edit');
  reset('en');
  sb.run('state.buyers = [{ id: "b-1", name: "Zawadi", phone: "0712345678", crop: "maize", note: "old", at: 123 }, { id: "b-2", name: "Akinyi", phone: "", crop: "", note: "", at: 456 }]; renderSales();');
  sb.run('var __t1 = { _fc: 0, focus: function () { this._fc++; } }; __buyerBtn("data-edit-buyer", "b-1");');
  ok(sb.el('buyerEdit').hidden === false && sb.js('state.buyerEditId') === 'b-1', 'pressing Edit must open the edit sheet for that buyer');
  ok(sb.el('buyerEditName').value === 'Zawadi' && sb.el('buyerEditPhone').value === '0712345678' && sb.el('buyerEditCrop').value === 'maize' && sb.el('buyerEditNote').value === 'old', 'the edit sheet must be filled with the saved values');
  ok(sb.sandbox.document.activeElement === sb.el('buyerEditName'), 'focus must move into the edit sheet');
  ok(sb.run('__buyerClickId("buyerEditCancel")') === true && sb.el('buyerEdit').hidden === true && sb.js('state.buyerEditId') === null, 'Cancel must close the edit sheet');
  sb.run('openBuyerEdit("b-1", __t1); __buyerClickId("buyerEditClose");');
  ok(sb.el('buyerEdit').hidden === true, 'the Close button must close the edit sheet');
  sb.run('openBuyerEdit("b-1", __t1);');
  sb.el('buyerEditName').value = '';
  sb.run('handleBuyerEditSubmit({ preventDefault: function () {} })');
  ok(stored()[0].name === 'Zawadi' && sb.el('buyerEditNameError').textContent === STR.en.buyers.errName && sb.el('buyerEdit').hidden === false, 'an invalid edit must show the error, keep the sheet open and save nothing');
  sb.el('buyerEditName').value = 'akinyi';
  sb.el('buyerEditPhone').value = '0712345678';
  sb.el('buyerEditCrop').value = '';
  sb.el('buyerEditNote').value = '';
  sb.run('handleBuyerEditSubmit({ preventDefault: function () {} })');
  ok(sb.el('buyerEditNameError').textContent === STR.en.buyers.errNameDup, 'renaming to another saved buyer must be refused with buyers.errNameDup');
  sb.el('buyerEditName').value = 'Zawadi A.';
  sb.el('buyerEditPhone').value = '+254 700 000 000';
  sb.el('buyerEditCrop').value = 'tomato';
  sb.el('buyerEditNote').value = 'new note';
  sb.run('handleBuyerEditSubmit({ preventDefault: function () {} })');
  const e1 = stored();
  ok(e1.length === 2 && e1[0].id === 'b-1' && e1[0].at === 123 && e1[0].name === 'Zawadi A.' && e1[0].phone === '+254 700 000 000' && e1[0].crop === 'tomato' && e1[0].note === 'new note', 'a valid edit must replace the buyer in place, keeping id and at');
  ok(e1[1].name === 'Akinyi' && e1[1].at === 456, 'editing one buyer must leave the others untouched');
  ok(JSON.parse(sb.store.get(K.buyers))[0].name === 'Zawadi A.', 'the edit must be written to localStorage');
  ok(sb.el('buyerEdit').hidden === true && sb.js('state.buyerEditId') === null, 'a valid edit must close the sheet');
  ok(sb.el('buyersStatus').textContent === STR.en.buyers.updated && sb.el('buyerStatus').textContent === STR.en.buyers.updated, 'the edit must show and announce "Buyer updated"');
  ok(sb.sandbox.document.activeElement === sb.el('buyersTitle'), 'after saving an edit focus must go to the My buyers heading');
  ok(sb.el('buyersList').innerHTML.indexOf('Zawadi A.') !== -1 && sb.el('buyersList').innerHTML.indexOf('href="tel:+254700000000"') !== -1 && sb.el('buyersList').innerHTML.indexOf('old') === -1, 'the list must show the edited values');
  sb.run('openBuyerEdit("b-2", __t1); handleBuyerEditSubmit({ preventDefault: function () {} })');
  ok(stored()[1].name === 'Akinyi' && sb.el('buyerEdit').hidden === true && sb.el('buyersStatus').textContent === STR.en.buyers.updated, 'saving a buyer under the same name must be allowed (only the duplicate check against others refuses)');
  ok(sb.run('openBuyerEdit("b-1", __t1); closeBuyerEdit(true); __t1._fc') >= 1, 'closing the edit sheet must return focus to the button that opened it');

  /* ---- 6. delete ---- */
  section('sandbox-delete');
  reset('en');
  sb.run('state.buyers = [{ id: "b-1", name: "Zawadi", phone: "0712345678", crop: "", note: "", at: 1 }, { id: "b-2", name: "Akinyi", phone: "", crop: "", note: "", at: 2 }]; renderSales();');
  sb.run('var __t2 = { _fc: 0, focus: function () { this._fc++; } }; __buyerBtn("data-delete-buyer", "b-1");');
  ok(sb.el('buyerDelete').hidden === false && sb.js('state.buyerDeleteId') === 'b-1', 'pressing Delete must open the delete sheet for that buyer');
  ok(sb.el('buyerDeleteBody').textContent === fill(STR.en.buyers.confirmBody, { name: 'Zawadi' }), 'the delete sheet must ask about that buyer by name');
  ok(sb.sandbox.document.activeElement === sb.el('buyerDeleteCancel') && sb.el('buyerDeleteCancel')._focusCount === 1 && sb.el('buyerDeleteConfirm')._focusCount === 0, '"Keep buyer" must be focused first when the delete sheet opens');
  ok(sb.run('__buyerClickId("buyerDeleteCancel")') === true && sb.el('buyerDelete').hidden === true && sb.js('state.buyerDeleteId') === null, '"Keep buyer" must close the sheet');
  ok(stored().length === 2 && sb.el('buyerStatus').textContent !== STR.en.buyers.deleted, '"Keep buyer" must delete nothing and announce nothing');
  sb.run('__buyerBtn("data-delete-buyer", "b-1"); __buyerClickId("buyerDeleteClose");');
  ok(sb.el('buyerDelete').hidden === true && stored().length === 2, 'Close must close the delete sheet and keep the buyer');
  sb.run('openBuyerDelete("b-1", __t2); closeBuyerDelete(true);');
  ok(sb.run('__t2._fc') === 1, 'closing the delete sheet must return focus to the button that opened it');
  sb.run('openBuyerDelete("b-1", __t2); closeBuyerDelete(true);');
  ok(sb.run('__t2._fc') === 2, 'Escape closing (the same close path) must return focus to the opener');
  sb.run('openBuyerDelete("b-1", __t2); __buyerClickId("buyerDeleteConfirm");');
  ok(stored().length === 1 && stored()[0].id === 'b-2' && JSON.parse(sb.store.get(K.buyers)).length === 1, 'confirming must delete only that buyer from state and storage');
  ok(sb.el('buyerDelete').hidden === true && sb.js('state.buyerDeleteId') === null, 'confirming must close the delete sheet');
  ok(sb.el('buyersStatus').textContent === STR.en.buyers.deleted && sb.el('buyerStatus').textContent === STR.en.buyers.deleted, 'deleting must show and announce "Buyer deleted"');
  ok(sb.sandbox.document.activeElement === sb.el('buyersTitle'), 'after deleting focus must go to the My buyers heading');
  ok(sb.el('buyersList').innerHTML.indexOf('Zawadi') === -1 && sb.el('buyersList').innerHTML.indexOf('Akinyi') !== -1, 'the deleted buyer must disappear from the list');
  ok(sb.el('saleBuyer').innerHTML.indexOf('Zawadi') === -1 && sb.el('saleBuyer').innerHTML.indexOf('Akinyi') !== -1, 'the deleted buyer must disappear from the sale picker');
  ok(sb.el('buyersCount').textContent === STR.en.buyers.countOne, 'the count must drop to "1 buyer saved"');
  sb.run('openBuyerDelete("b-2", __t2); __buyerClickId("buyerDeleteConfirm");');
  ok(stored().length === 0 && JSON.parse(sb.store.get(K.buyers)).length === 0, 'deleting the last buyer must leave an empty saved list');
  ok(sb.el('buyersList').innerHTML.indexOf(STR.en.buyers.emptyTitle) !== -1 && sb.el('buyersCount').textContent === STR.en.buyers.countZero, 'deleting the last buyer must restore the honest empty state and zero count');
  ok(sb.el('saleBuyer').innerHTML === '<option value="">' + STR.en.buyers.saleNone + '</option>', 'deleting the last buyer must leave only No buyer in the sale picker');

  /* ---- 7. storage full: nothing written, nothing changed ---- */
  section('sandbox-storage');
  reset('en');
  sb.run('state.buyers = [{ id: "b-1", name: "Zawadi", phone: "0712345678", crop: "", note: "", at: 1 }]; renderSales();');
  const origSet = sb.sandbox.window.localStorage.setItem;
  sb.sandbox.window.localStorage.setItem = function () { throw new Error('quota'); };
  submitBuyer({ name: 'New Buyer', phone: '0700000000' });
  ok(stored().length === 1 && sb.el('buyerFormError').textContent === STR.en.common.storageError && sb.el('buyerFormError').hidden === false, 'a failed save on add must show common.storageError and add nothing');
  ok(sb.el('buyerName').value === 'New Buyer' && sb.el('buyersStatus').hidden === true && sb.el('buyerStatus').textContent === '', 'a failed save must keep the typed name, show no success line and announce nothing');
  ok(sb.el('buyersList').innerHTML.indexOf('New Buyer') === -1 && sb.el('buyersCount').textContent === STR.en.buyers.countOne, 'a failed save must not change the list or the count');
  sb.run('openBuyerEdit("b-1", __t2 || null);');
  sb.el('buyerEditName').value = 'Changed';
  sb.run('handleBuyerEditSubmit({ preventDefault: function () {} })');
  ok(stored()[0].name === 'Zawadi' && sb.el('buyerEditError').textContent === STR.en.common.storageError && sb.el('buyerEditError').hidden === false && sb.el('buyerEdit').hidden === false, 'a failed save on edit must show common.storageError, keep the sheet open and change nothing');
  sb.run('closeBuyerEdit(false); openBuyerDelete("b-1", null); __buyerClickId("buyerDeleteConfirm");');
  ok(stored().length === 1 && sb.el('buyerDeleteError').textContent === STR.en.common.storageError && sb.el('buyerDeleteError').hidden === false && sb.el('buyerDelete').hidden === false, 'a failed save on delete must show common.storageError, keep the sheet open and delete nothing');
  ok(sb.el('buyersList').innerHTML.indexOf('Zawadi') !== -1 && sb.el('buyerStatus').textContent !== STR.en.buyers.deleted, 'a failed delete must leave the row and announce nothing');
  sb.sandbox.window.localStorage.setItem = origSet;
  sb.run('closeBuyerDelete(false);');

  /* ---- 8. sales with and without a buyer ---- */
  section('sandbox-sales');
  reset('en');
  submitBuyer({ name: 'Zawadi', phone: '0712345678' });
  submitSale(10, 50, '');
  let sales = sb.js('state.sales');
  ok(sales.length === 1 && !('buyer' in sales[0]), 'a sale saved with No buyer must have no buyer field (same shape as old sales)');
  ok(JSON.parse(sb.store.get(K.sales))[0].buyer === undefined, 'an old-style sale must be stored exactly as before');
  submitSale(20, 60, 'Zawadi');
  sales = sb.js('state.sales');
  ok(sales.length === 2 && sales[1].buyer === 'Zawadi', 'a sale saved with a chosen buyer must keep that buyer name');
  ok(JSON.parse(sb.store.get(K.sales))[1].buyer === 'Zawadi', 'the buyer name must be written with the sale');
  ok(sb.el('saleBuyer').value === '', 'the sale buyer picker must go back to No buyer after saving');
  ok(sb.el('salesList').innerHTML.indexOf('Zawadi') !== -1, 'the saved sale row must show the buyer name');
  const log = sb.run('salesLogText(state.sales, ' + JSON.stringify(today) + ')');
  ok(log.indexOf(fill(STR.en.sales.shareLineBuyer, { date: sb.run('fmtDate(' + JSON.stringify(today) + ')'), crop: STR.en.crops.maize, kg: '20', price: '60', total: '1,200', buyer: 'Zawadi' })) !== -1, 'the shared sales log must include the buyer name for the sale that has one');
  ok(log.indexOf(fill(STR.en.sales.shareLine, { date: sb.run('fmtDate(' + JSON.stringify(today) + ')'), crop: STR.en.crops.maize, kg: '10', price: '50', total: '500' })) !== -1, 'a sale without a buyer must still use the old share line');
  ok(log.split('\n').filter(function (l) { return l.indexOf('Buyer:') !== -1; }).length === 1, 'only the sale with a buyer may mention a buyer');
  submitSale(5, 40, 'Not A Saved Buyer');
  sales = sb.js('state.sales');
  ok(sales.length === 3 && !('buyer' in sales[2]), 'a buyer name that is not in the saved list must be ignored, never stored');
  ok(!/Not A Saved Buyer/.test(sb.store.get(K.sales)), 'an unsaved buyer name must never reach storage');
  submitSale(7, 40, 'zawadi');
  ok(!('buyer' in sb.js('state.sales')[3]), 'only the exact saved buyer name is accepted from the picker');
  reset('en');
  sb.run('state.sales = [{ id: "s-old1", crop: "maize", kg: 5, price: 30, date: ' + JSON.stringify(ago(3)) + ', at: 10 }, { id: "s-new1", crop: "tomato", kg: 2, price: 80, date: ' + JSON.stringify(ago(2)) + ', at: 20, buyer: "Mama Njeri" }]; renderSales();');
  const oldLog = sb.run('salesLogText(state.sales, ' + JSON.stringify(today) + ')');
  ok(oldLog.indexOf('Mama Njeri') !== -1 && oldLog.split('\n').filter(function (l) { return l.indexOf('Buyer:') !== -1; }).length === 1, 'old sales without a buyer must be unchanged beside a newer sale that has one');
  ok(new RegExp('data-sale-id="s-old1"[\\s\\S]*?'.replace(/\\/g, '\\')).test(sb.el('salesList').innerHTML) || sb.el('salesList').innerHTML.indexOf('s-old1') !== -1, 'the old sale must still be listed');
  const ss0 = sb.js('sanitizeSale({ crop: "maize", kg: 5, price: 30, date: ' + JSON.stringify(ago(3)) + ' })');
  ok(!('buyer' in ss0), 'sanitizeSale must not add an empty buyer field to an old sale');
  const ss1 = sb.js('sanitizeSale({ crop: "maize", kg: 5, price: 30, date: ' + JSON.stringify(ago(3)) + ', buyer: "  Mama   Njeri " })');
  ok(ss1.buyer === 'Mama Njeri', 'sanitizeSale must clean a buyer name that is present');

  /* ---- 9. backup version 3 with buyers ---- */
  section('sandbox-backup');
  reset('en');
  sb.run('state.prices = ' + JSON.stringify([PRICE1]) + '; state.sales = ' + JSON.stringify([SALE1]) + '; state.plantings = ' + JSON.stringify([PLANT1]) + '; state.buyers = [{ id: "b-1", name: "Zawadi", phone: "0712345678", crop: "tomato", note: "Buys 2 bags", at: 123 }, { id: "b-2", name: "Akinyi", phone: "", crop: "", note: "", at: 456 }]; state.lang = "sw"; state.textSize = "large"; state.region = "ke"; state.market = "Nakuru"; __calls.length = 0;');
  const built = JSON.parse(sb.run('buildBackupText()'));
  ok(built.app === 'Mavuno' && built.version === 3, 'the backup must be version 3');
  ok(Array.isArray(built.data.buyers) && built.data.buyers.length === 2 && built.data.buyers[0].name === 'Zawadi' && built.data.buyers[0].phone === '0712345678' && built.data.buyers[1].id === 'b-2', 'the backup must include the buyers with their saved fields');
  ok(built.data.prices.length === 1 && built.data.sales.length === 1 && built.data.plantings.length === 1, 'the backup must still include prices, sales and plantings');
  ok(built.exportedAt && /^\d{4}-\d{2}-\d{2}T/.test(built.exportedAt), 'the backup must carry an export time');
  const cnt = sb.js('backupCounts(' + JSON.stringify(built.data) + ')');
  ok(cnt.buyers === 2 && cnt.total === 5, 'backupCounts must count buyers in the total (got total ' + cnt.total + ')');
  const parsed = sb.js('parseBackup(' + JSON.stringify(JSON.stringify(built)) + ')');
  ok(parsed && parsed.version === 3 && parsed.counts.buyers === 2 && parsed.counts.total === 5 && parsed.data.buyers.length === 2, 'parseBackup must read a version 3 backup with its buyers');
  ok(!/254/.test(JSON.stringify(built.data.buyers)), 'the backup must not invent or add any digits to a saved number');
  const v2text = makeBackupText(2, { prices: [PRICE1], sales: [SALE1], plantings: [PLANT1] }, { lang: 'sw', textSize: 'normal', welcome: '1', region: 'ke', market: 'Nakuru' });
  const pv2 = sb.js('parseBackup(' + JSON.stringify(v2text) + ')');
  ok(!!pv2 && pv2.version === 2 && Array.isArray(pv2.data.buyers) && pv2.data.buyers.length === 0 && pv2.counts.buyers === 0 && pv2.counts.total === 3, 'a version 2 backup without buyers must parse cleanly with no buyers');
  const v1text = makeBackupText(1, { prices: [PRICE1] }, { lang: 'en', textSize: 'normal', welcome: '', region: 'ke', market: 'Nakuru' });
  const pv1 = sb.js('parseBackup(' + JSON.stringify(v1text) + ')');
  ok(!!pv1 && pv1.version === 1 && Array.isArray(pv1.data.buyers) && pv1.data.buyers.length === 0 && pv1.counts.total === 1, 'a version 1 backup without buyers must parse cleanly with no buyers');
  ok(sb.run('parseBackup(' + JSON.stringify(makeBackupText(4, { prices: [], sales: [], plantings: [], buyers: [] })) + ')') === null, 'an unknown backup version (4) must be refused');
  const missPlant = JSON.parse(makeBackupText(3, { prices: [], sales: [SALE1] })); delete missPlant.data.plantings;
  ok(sb.run('parseBackup(' + JSON.stringify(JSON.stringify(missPlant)) + ')') === null, 'a version 3 backup missing plantings must be refused');
  const badB = makeBackupText(3, { prices: [], sales: [], plantings: [], buyers: [{ id: 'b-1', name: 'Ann', phone: '0712345678', crop: 'beans', note: 'x', at: 1 }, { id: 'b-2', name: 'ann', phone: '0700000000', at: 2 }, { id: 'b-3', name: '', phone: '0700000000' }, { id: 'b-4', name: 'Bob', phone: 'call me', at: 4 }, 'junk'] });
  const pb3 = sb.js('parseBackup(' + JSON.stringify(badB) + ')');
  ok(pb3 && pb3.data.buyers.length === 2 && pb3.data.buyers[0].name === 'Ann' && pb3.data.buyers[0].crop === '' && pb3.data.buyers[1].name === 'Bob' && pb3.data.buyers[1].phone === '', 'parseBackup must drop nameless and duplicate buyers and clean bad phones and crops');
  /* replace restores buyers and clears a backup without buyers */
  reset('en');
  sb.run('state.buyers = [{ id: "b-old", name: "Old Buyer", phone: "0700000000", crop: "", note: "", at: 1 }]; state.prices = []; state.sales = []; state.plantings = []; renderSales();');
  ok(tryRestore(v2text, 'replace') === true && sb.el('backupRestore').hidden === false, 'a version 2 backup must open the restore dialog');
  ok(sb.el('backupRestoreBody').textContent.indexOf('3') !== -1, 'the dialog must state the number of items in the backup (buyers excluded when the backup has none)');
  sb.el('backupReplace').checked = true; sb.el('backupMerge').checked = false;
  sb.run('confirmBackupRestore(); renderSales();');
  ok(sb.el('backupRestore').hidden === true && stored().length === 0, 'replacing with a version 2 backup without buyers must restore cleanly and leave no buyers');
  ok(sb.el('buyersList').innerHTML.indexOf(tOf('sw', 'buyers.emptyTitle')) !== -1 && sb.el('buyersCount').textContent === tOf('sw', 'buyers.countZero'), 'the buyers list must show the empty state after a backup without buyers');
  ok(sb.js('state.prices.length') === 1 && sb.js('state.sales.length') === 1 && sb.js('state.plantings.length') === 1 && sb.js('state.lang') === 'sw', 'the version 2 backup must restore its prices, sales, plantings and language');
  ok(JSON.parse(sb.store.get(K.buyers)).length === 0, 'the empty buyers list must be written so the old buyer is gone');
  ok(sb.el('backupInStatus').textContent === fill(STR.sw.backup.replaced, { n: '3' }) && sb.el('backupInStatus').hidden === false, 'the result line must state the replaced total in the restored language (got "' + sb.el('backupInStatus').textContent + '")');
  /* replace with v3 names buyers first */
  reset('en');
  sb.run('state.buyers = [{ id: "b-old", name: "Old Buyer", phone: "0700000000", crop: "", note: "", at: 1 }]; state.prices = []; state.sales = []; state.plantings = []; renderSales();');
  tryRestore(JSON.stringify(built), 'replace');
  ok(sb.el('backupRestoreBody').textContent === fill(STR.en.backup.confirmLead, { n: '5', date: sb.run('fmtDate(' + JSON.stringify(today) + ')') }), 'the dialog must count the buyers in the backup total (5 items) in the phone\'s current language (got "' + sb.el('backupRestoreBody').textContent + '")');
  sb.el('backupReplace').checked = true; sb.el('backupMerge').checked = false;
  sb.run('confirmBackupRestore(); renderSales();');
  ok(stored().length === 2 && stored()[0].name === 'Zawadi' && stored()[0].phone === '0712345678' && stored()[0].crop === 'tomato' && stored()[0].note === 'Buys 2 bags' && stored()[1].name === 'Akinyi', 'replacing with a version 3 backup must restore the buyers exactly');
  ok(stored().every(function (x) { return x.id !== 'b-old'; }), 'replacing must remove the old buyer');
  ok(JSON.parse(sb.store.get(K.buyers)).length === 2, 'the restored buyers must be written to localStorage');
  ok(sb.el('buyersList').innerHTML.indexOf('Zawadi') !== -1 && sb.el('saleBuyer').innerHTML.indexOf('Akinyi') !== -1, 'the restored buyers must show in the list and the sale picker');
  ok(sb.el('buyersCount').textContent === fill(tOf('sw', 'buyers.count'), { n: '2' }), 'the buyer count must use the restored language after a replace');
  ok(sb.el('backupInStatus').textContent === fill(STR.sw.backup.replaced, { n: '5' }), 'the result line must state the new total in the restored language (got "' + sb.el('backupInStatus').textContent + '")');
  /* merge: buyers added once, current buyer kept, settings kept */
  reset('en');
  sb.run('state.buyers = [{ id: "b-mine", name: "My Buyer", phone: "0711111111", crop: "", note: "", at: 1 }]; state.lang = "en"; state.textSize = "normal"; state.region = "ke"; state.market = "Nakuru"; state.prices = []; state.sales = []; state.plantings = []; renderSales();');
  tryRestore(JSON.stringify(built), 'merge');
  ok(sb.el('backupMerge').checked === true && sb.el('backupReplace').checked === false, 'Merge must be the safe default in the dialog');
  sb.run('confirmBackupRestore()');
  ok(stored().length === 3 && stored().map(function (x) { return x.name; }).join(',') === 'My Buyer,Zawadi,Akinyi', 'merging must keep the current buyer and add the backup buyers (got ' + stored().map(function (x) { return x.name; }).join(',') + ')');
  ok(sb.el('backupInStatus').textContent === fill(STR.en.backup.merged, { added: '5', kept: '0' }), 'the merge result line must report the newly added and kept counts (got "' + sb.el('backupInStatus').textContent + '")');
  ok(sb.js('state.lang') === 'en' && sb.js('state.textSize') === 'normal', 'merging must keep the phone language and text size');
  tryRestore(JSON.stringify(built), 'merge');
  sb.run('confirmBackupRestore()');
  ok(stored().length === 3 && sb.el('backupInStatus').textContent === fill(STR.en.backup.merged, { added: '0', kept: '5' }), 'merging the same backup twice must not add any buyer twice (got ' + stored().length + ' buyers, "' + sb.el('backupInStatus').textContent + '")');
  /* merge keeps buyers when the backup has none */
  tryRestore(v2text, 'merge');
  sb.run('confirmBackupRestore()');
  ok(stored().length === 3 && stored().map(function (x) { return x.name; }).indexOf('My Buyer') !== -1, 'merging a backup without buyers must keep the current buyers');
  /* storage failure rolls buyers back */
  reset('en');
  sb.run('state.buyers = [{ id: "b-mine", name: "My Buyer", phone: "0711111111", crop: "", note: "", at: 1 }]; state.prices = []; state.sales = []; state.plantings = []; renderSales();');
  tryRestore(JSON.stringify(built), 'replace');
  const beforeStore = sb.store.get(K.buyers), beforePrices = sb.store.get(K.prices);
  sb.sandbox.window.localStorage.setItem = function () { throw new Error('quota'); };
  sb.el('backupReplace').checked = true; sb.el('backupMerge').checked = false;
  sb.run('confirmBackupRestore()');
  ok(sb.el('backupRestoreError').textContent === STR.en.backup.storageErr && sb.el('backupRestoreError').hidden === false && sb.el('backupRestore').hidden === false, 'a failed restore must show backup.storageErr and keep the dialog open');
  ok(stored().length === 1 && stored()[0].name === 'My Buyer' && sb.store.get(K.buyers) === beforeStore && sb.store.get(K.prices) === beforePrices, 'a failed restore must roll back the buyers and the other lists');
  ok(sb.el('buyerEdit').hidden === true && sb.el('buyerDelete').hidden === true, 'the buyer sheets must stay closed during a restore');
  sb.sandbox.window.localStorage.setItem = origSet;
  /* a fresh phone with no buyers key still loads */
  reset('en');
  ok(sb.js('loadBuyers()').length === 0, 'loadBuyers must return an empty list when nothing is saved yet');
}

/* ------------------------------------------------------------------ */
/* Part 3: real browser (Chromium via playwright), audits and merging   */
/* ------------------------------------------------------------------ */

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
  /* Layers from nearest (top) to farthest (bottom). Each layer is a list of possible colours.
     Gradients are kept as layers so every stop is composited over what is really beneath it. */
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

/* The real accessibility tree Chromium builds (roles and accessible names). */
async function axInfo(page) {
  const client = await page.context().newCDPSession(page);
  const tree = await client.send('Accessibility.getFullAXTree');
  try { await client.detach(); } catch (e) { /* already gone */ }
  const roles = { region: [], heading: [], button: [], link: [], dialog: [] };
  (tree.nodes || []).forEach(function (n) {
    if (n.ignored) return;
    const role = n.role && n.role.value;
    const name = (n.name && n.name.value) || '';
    if (roles[role]) roles[role].push(name);
  });
  return roles;
}

/* ---------------- small readers evaluated inside the page ---------------- */
function readFocusInPage() {
  const a = document.activeElement;
  return {
    id: a && a.id ? a.id : '', edit: a && a.getAttribute ? a.getAttribute('data-edit-buyer') : null,
    del: a && a.getAttribute ? a.getAttribute('data-delete-buyer') : null,
    editHidden: document.getElementById('buyerEdit').hidden, delHidden: document.getElementById('buyerDelete').hidden
  };
}

function readBuyerRowsInPage() {
  function box(el) { if (!el) return null; const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; }
  return Array.prototype.map.call(document.querySelectorAll('#buyersList li.buyer-row'), function (li) {
    function q(s) { return li.querySelector(s); }
    function inf(el) {
      if (!el) return null;
      return { tag: el.tagName.toLowerCase(), text: (el.innerText || '').replace(/\s+/g, ' ').trim(), aria: el.getAttribute('aria-label') || '', href: el.getAttribute('href') || '', box: box(el) };
    }
    const call = q('a[href^="tel:"]'), txt = q('a[href^="sms:"]');
    return {
      id: li.getAttribute('data-buyer-id') || '', name: q('.buyer-name') ? q('.buyer-name').textContent : '',
      crop: q('.buyer-crop') ? q('.buyer-crop').textContent : '', note: q('.buyer-note') ? q('.buyer-note').textContent : '',
      call: inf(call), text: inf(txt), links: li.querySelectorAll('a[href^="tel:"],a[href^="sms:"]').length,
      nophone: q('.buyer-nophone') ? q('.buyer-nophone').textContent.trim() : '',
      edit: inf(q('[data-edit-buyer]')), del: inf(q('[data-delete-buyer]')),
      htmlTel: li.innerHTML.indexOf('tel:') !== -1, htmlSms: li.innerHTML.indexOf('sms:') !== -1
    };
  });
}

function readBuyerStateInPage() {
  function txt(id) { const e = document.getElementById(id); return e ? e.textContent.trim() : ''; }
  function err(id) { const e = document.getElementById(id); return { hidden: e ? e.hidden : null, text: e ? e.textContent.trim() : '' }; }
  const act = document.activeElement;
  let stored = [], sales = [];
  try { stored = JSON.parse(localStorage.getItem('mavuno.v1.buyers') || '[]'); } catch (e) { stored = []; }
  try { sales = JSON.parse(localStorage.getItem('mavuno.v1.sales') || '[]'); } catch (e) { sales = []; }
  const sms = document.querySelector('#salesShareLinks a[href^="sms:"]');
  let shareText = '';
  if (sms) {
    const h = sms.getAttribute('href') || '';
    const i = h.indexOf('body=');
    try { shareText = i === -1 ? '' : decodeURIComponent(h.slice(i + 5)); } catch (e) { shareText = ''; }
  }
  return {
    stored: stored, buyersKey: localStorage.getItem('mavuno.v1.buyers'), sales: sales, rows: (function () {
      /* page.evaluate runs this function alone in the page, so the row reader must live inside it */
      function box(el) { if (!el) return null; const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; }
      return Array.prototype.map.call(document.querySelectorAll('#buyersList li.buyer-row'), function (li) {
        function q(s) { return li.querySelector(s); }
        function visText(el) {
          /* decorative aria-hidden icons (☎, ✉, trash svg) are not part of the visible label */
          const c = el.cloneNode(true);
          Array.prototype.forEach.call(c.querySelectorAll('[aria-hidden="true"]'), function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
          return (c.textContent || '').replace(/\s+/g, ' ').trim();
        }
        function inf(el) { if (!el) return null; return { tag: el.tagName.toLowerCase(), text: visText(el), aria: el.getAttribute('aria-label') || '', href: el.getAttribute('href') || '', box: box(el) }; }
        const call = q('a[href^="tel:"]'), txt = q('a[href^="sms:"]');
        return {
          id: li.getAttribute('data-buyer-id') || '', name: q('.buyer-name') ? q('.buyer-name').textContent : '',
          crop: q('.buyer-crop') ? q('.buyer-crop').textContent : '', note: q('.buyer-note') ? q('.buyer-note').textContent : '',
          call: inf(call), text: inf(txt), links: li.querySelectorAll('a[href^="tel:"],a[href^="sms:"]').length,
          nophone: q('.buyer-nophone') ? q('.buyer-nophone').textContent.trim() : '',
          edit: inf(q('[data-edit-buyer]')), del: inf(q('[data-delete-buyer]')),
          htmlTel: li.innerHTML.indexOf('tel:') !== -1, htmlSms: li.innerHTML.indexOf('sms:') !== -1
        };
      });
    })(),
    count: txt('buyersCount'),
    links: document.querySelectorAll('#buyersList a[href^="tel:"], #buyersList a[href^="sms:"]').length,
    picker: Array.prototype.map.call(document.querySelectorAll('#saleBuyer option'), function (o) { return { v: o.value, t: o.textContent }; }),
    pickerValue: document.getElementById('saleBuyer').value,
    fields: { name: document.getElementById('buyerName').value, phone: document.getElementById('buyerPhone').value, crop: document.getElementById('buyerCrop').value, note: document.getElementById('buyerNote').value },
    errors: {
      name: err('buyerNameError'), phone: err('buyerPhoneError'), crop: err('buyerCropError'), note: err('buyerNoteError'), form: err('buyerFormError'),
      editName: err('buyerEditNameError'), editForm: err('buyerEditError'), del: err('buyerDeleteError')
    },
    buyersStatus: err('buyersStatus'), buyerStatus: txt('buyerStatus'), buyerStatusLive: document.getElementById('buyerStatus').getAttribute('aria-live'), buyerStatusRole: document.getElementById('buyerStatus').getAttribute('role'),
    listText: (document.getElementById('buyersList').innerText || '').replace(/\s+/g, ' ').trim(), listHtml: document.getElementById('buyersList').innerHTML,
    salesListText: (document.getElementById('salesList').innerText || '').replace(/\s+/g, ' ').trim(), shareText: shareText,
    activeId: act && act.id ? act.id : '', activeEdit: act && act.getAttribute ? act.getAttribute('data-edit-buyer') : null, activeDel: act && act.getAttribute ? act.getAttribute('data-delete-buyer') : null,
    editHidden: document.getElementById('buyerEdit').hidden, delHidden: document.getElementById('buyerDelete').hidden
  };
}

function readBuyerSheetInPage(which) {
  const root = document.getElementById(which);
  const sheet = root.querySelector('[role="dialog"]');
  const r = sheet.getBoundingClientRect();
  const act = document.activeElement;
  function btn(id) {
    const e = document.getElementById(id);
    if (!e) return null;
    const b = e.getBoundingClientRect();
    return { tag: e.tagName.toLowerCase(), text: (e.innerText || '').replace(/\s+/g, ' ').trim(), w: Math.round(b.width), h: Math.round(b.height), type: e.getAttribute('type') || '', aria: e.getAttribute('aria-label') || '' };
  }
  function val(id) { const e = document.getElementById(id); return e ? e.value : ''; }
  function err(id) { const e = document.getElementById(id); return { hidden: e ? e.hidden : null, text: e ? e.textContent.trim() : '' }; }
  return {
    hidden: root.hidden, title: document.getElementById(which + 'Title').textContent.trim(), titleTag: document.getElementById(which + 'Title').tagName.toLowerCase(),
    role: sheet.getAttribute('role'), ariaModal: sheet.getAttribute('aria-modal'), labelledby: sheet.getAttribute('aria-labelledby'), describedby: sheet.getAttribute('aria-describedby') || '',
    top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), fits: r.top >= -1 && r.left >= -1 && r.right <= window.innerWidth + 1 && r.bottom <= window.innerHeight + 1,
    activeId: act && act.id ? act.id : '', activeInSheet: !!(act && root.contains(act)),
    body: which === 'buyerDelete' ? document.getElementById('buyerDeleteBody').textContent.trim() : '',
    close: btn(which + 'Close'), cancel: btn(which + 'Cancel'), main: btn(which === 'buyerEdit' ? 'buyerEditSave' : 'buyerDeleteConfirm'),
    nameVal: which === 'buyerEdit' ? val('buyerEditName') : '', phoneVal: which === 'buyerEdit' ? val('buyerEditPhone') : '', cropVal: which === 'buyerEdit' ? val('buyerEditCrop') : '', noteVal: which === 'buyerEdit' ? val('buyerEditNote') : '',
    error: which === 'buyerEdit' ? err('buyerEditNameError') : err('buyerDeleteError'), stored: JSON.parse(localStorage.getItem('mavuno.v1.buyers') || '[]').length
  };
}

function readDesktopBuyersInPage() {
  const card = document.querySelector('.buyers-card');
  if (!card) return { missing: true };
  const cr = card.getBoundingClientRect();
  function rect(el) { if (!el) return null; const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; }
  const controls = Array.prototype.slice.call(card.querySelectorAll('button, a[href], input, select')).filter(function (el) { return !el.closest('[hidden]') && el.getClientRects().length > 0; });
  const rows = Array.prototype.slice.call(card.querySelectorAll('li.buyer-row')).map(function (li) {
    const call = li.querySelector('a[href^="tel:"]'), txt = li.querySelector('a[href^="sms:"]'), ed = li.querySelector('[data-edit-buyer]'), dl = li.querySelector('[data-delete-buyer]');
    return {
      name: li.querySelector('.buyer-name') ? li.querySelector('.buyer-name').textContent : '', call: rect(call), text: rect(txt), edit: rect(ed), del: rect(dl),
      callHref: call ? call.getAttribute('href') : '', textHref: txt ? txt.getAttribute('href') : '',
      callAria: call ? call.getAttribute('aria-label') : '', textAria: txt ? txt.getAttribute('aria-label') : '',
      links: li.querySelectorAll('a[href^="tel:"],a[href^="sms:"]').length, nophone: li.querySelector('.buyer-nophone') ? li.querySelector('.buyer-nophone').textContent.trim() : ''
    };
  });
  return {
    cardW: Math.round(cr.width), docW: document.documentElement.scrollWidth, vw: window.innerWidth, title: document.getElementById('buyersTitle').textContent.trim(),
    controls: controls.length, allInside: controls.every(function (el) { const r = el.getBoundingClientRect(); return r.left >= cr.left - 1 && r.right <= cr.right + 1 && r.top >= cr.top - 1 && r.bottom <= cr.bottom + 1; }),
    small: controls.filter(function (el) { const r = el.getBoundingClientRect(); return r.height < 47.5 || r.width < 47.5; }).map(function (el) { return el.id || String(el.className).slice(0, 24); }),
    rows: rows, count: document.getElementById('buyersCount').textContent.trim()
  };
}

const SHOTS_PER_LANG = 3;   /* list, delete sheet, empty state */
const DESK_SHOTS = 1;       /* English desktop 1440 px */

async function runBrowser() {
  let chromium;
  try { chromium = require(path.join(process.cwd(), '.test-tools', 'node_modules', 'playwright')).chromium; }
  catch (e) { out.skipped.push('browser part skipped: .test-tools/node_modules/playwright not found'); return; }
  const PORT = Number(argv.port || 3023);
  const BASE = 'http://127.0.0.1:' + PORT + '/';
  const server = makeServer(PORT);
  await server.start();
  let browser;
  try { browser = await chromium.launch(); } catch (e) { await server.stop(); throw e; }
  const shotDir = argv.shots ? String(argv.shots) : '';
  if (shotDir) fs.mkdirSync(shotDir, { recursive: true });
  const RUN_LANGS = argv.lang && argv.lang !== 'all' ? String(argv.lang).split(',').map(function (s) { return s.trim(); }).filter(function (c) { return LANGS.indexOf(c) !== -1; }) : LANGS.slice();
  if (!RUN_LANGS.length) { out.skipped.push('browser part skipped: unknown --lang ' + argv.lang); await server.stop(); await browser.close(); return; }
  const WITH_EN = RUN_LANGS.indexOf('en') !== -1;
  const res = {
    pairs: [], screens: { mobile: 0, desktop: 0 }, walks: [], focusBad: [], orderBad: [], headings: [], imgs: [], labels: [], names: [], overflow: [],
    errors: [], buyers: {}, buyersDesktop: {}, shots: [], notes: []
  };
  async function shot(page, name, quality) {
    if (!shotDir) return;
    await page.screenshot({ path: path.join(shotDir, name), type: 'jpeg', quality: quality || 22 });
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
    res.walks.push({ label: label, count: seq.length });
  }
  function newContext(width, height, mobile) {
    const opts = { viewport: { width: width, height: height }, deviceScaleFactor: 1, hasTouch: !!mobile, isMobile: !!mobile, locale: 'en-US', acceptDownloads: true };
    return browser.newContext(opts);
  }
  function watchErrors(page, tag) {
    page.on('pageerror', function (e) { res.errors.push(tag + ' pageerror: ' + String(e.message).slice(0, 140)); });
    page.on('console', function (m) { if (m.type() === 'error') res.errors.push(tag + ' console: ' + m.text().slice(0, 140)); });
  }
  async function seedContext(ctx, opts) {
    await ctx.addInitScript(function (o) {
      try {
        if (!localStorage.getItem('mavuno.r23.seeded')) {
          localStorage.setItem('mavuno.v1.lang', o.lang);
          localStorage.setItem('mavuno.v1.welcome', '1');
          localStorage.setItem('mavuno.v1.textSize', o.textSize || 'xlarge');
          localStorage.setItem('mavuno.v1.draftNotice.' + o.lang, '1');
          localStorage.setItem('mavuno.v1.region', 'ke');
          localStorage.setItem('mavuno.v1.market', 'Nakuru');
          var put = function (k, v) { localStorage.setItem('mavuno.v1.' + k, JSON.stringify(v || [])); };
          put('prices', o.seeds.prices); put('posts', o.seeds.posts); put('harvests', o.seeds.harvests); put('sales', o.seeds.sales); put('plantings', o.seeds.plantings);
          /* leave the buyers key absent on a fresh phone so a rejected save can prove it wrote nothing */
          if (o.seeds.buyers && o.seeds.buyers.length) put('buyers', o.seeds.buyers);
          localStorage.setItem('mavuno.r23.seeded', '1');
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
  async function activeId(page) {
    return await page.evaluate(function () { const a = document.activeElement; return a && a.id ? a.id : (a ? a.tagName.toLowerCase() : ''); });
  }
  async function centerOn(page, sel) {
    await page.evaluate(function (s) { const el = document.querySelector(s); if (el) el.scrollIntoView({ block: 'center' }); }, sel);
    await page.waitForTimeout(120);
  }

  const today = todayISO();
  const ago = function (n) { return addDays(today, -n); };
  const P1 = { id: 'pr-b1', crop: 'maize', unit: 'kg', market: 'Nakuru', price: 55, size: '', date: ago(2), enteredAt: Date.now() - 7200000, region: 'ke', currency: 'KES' };
  const PLANT1 = { id: 'pl-b1', crop: 'maize', date: ago(100), customDays: null, at: 1 };
  const SEED = { prices: [P1], posts: [], harvests: [], sales: [], plantings: [PLANT1], buyers: [] };

  for (const lang of RUN_LANGS) {
    const f = res.buyers[lang] = {};
    const ctx = await newContext(320, 740, true);
    await seedContext(ctx, { lang: lang, seeds: SEED });
    const page = await ctx.newPage();
    page.setDefaultTimeout(8000);
    watchErrors(page, lang);
    try {
      await page.goto(BASE, { waitUntil: 'load' });
      await page.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
      await poll(page, function (x) { return document.documentElement.lang === x; }, lang, 8000);
      f.swReady = await waitReady(page);
      await gotoView(page, 'sales');
      await page.waitForTimeout(160);

      /* 1. empty state at first */
      const initBase = await page.evaluate(function () {
        const title = document.getElementById('buyersTitle'), count = document.getElementById('buyersCount');
        return {
          view: !document.getElementById('view-sales').hidden, docLang: document.documentElement.lang, textSize: document.documentElement.getAttribute('data-text-size'),
          title: title.textContent.trim(), titleTag: title.tagName.toLowerCase(), titleTab: title.getAttribute('tabindex'), titleInCard: !!title.closest('.buyers-card'),
          countRole: count.getAttribute('role'), countLive: count.getAttribute('aria-live'), statusRole: document.getElementById('buyerStatus').getAttribute('role'), statusLive: document.getElementById('buyerStatus').getAttribute('aria-live'),
          docW: document.documentElement.scrollWidth, vw: window.innerWidth
        };
      });
      f.init = Object.assign(initBase, await page.evaluate(readBuyerStateInPage));
      await auditPage(page, lang + ' sales-empty');
      const w1 = await tabWalk(page, 150);
      f.walk1 = w1.length;
      absorbWalk(lang + ' sales-empty', w1);

      /* 2. bad input shows inline messages and saves nothing */
      await page.fill('#buyerName', '   ');
      await page.click('#buyerForm button[type="submit"]');
      await page.waitForTimeout(100);
      f.badName = await page.evaluate(readBuyerStateInPage);
      await page.fill('#buyerName', 'Test Buyer');
      await page.fill('#buyerPhone', 'abc');
      await page.click('#buyerForm button[type="submit"]');
      await page.waitForTimeout(100);
      f.badPhone = await page.evaluate(readBuyerStateInPage);
      await auditPage(page, lang + ' buyers-error');
      await page.fill('#buyerName', '');
      await page.fill('#buyerPhone', '');

      /* 3. add two buyers: one with a phone, one without */
      await page.fill('#buyerName', 'Zawadi');
      await page.fill('#buyerPhone', '0712 345 678');
      await page.selectOption('#buyerCrop', 'tomato');
      await page.fill('#buyerNote', 'Buys 2 bags');
      await page.click('#buyerForm button[type="submit"]');
      await page.waitForTimeout(120);
      await page.fill('#buyerName', 'Akinyi Otieno');
      await page.click('#buyerForm button[type="submit"]');
      await page.waitForTimeout(120);
      f.added = await page.evaluate(readBuyerStateInPage);
      f.axList = await axInfo(page);
      const z = (f.added.stored || []).find(function (b) { return b.name === 'Zawadi'; }) || {};
      const a = (f.added.stored || []).find(function (b) { return b.name === 'Akinyi Otieno'; }) || {};
      const zId = z.id || '', aId = a.id || '';
      f.ids = { z: zId, a: aId };
      await auditPage(page, lang + ' buyers-list');
      await centerOn(page, '#buyersList');
      await shot(page, 'buyers-list-' + lang + '.jpg');

      /* 4. duplicate name is refused, nothing written */
      await page.fill('#buyerName', '  zawadi ');
      await page.fill('#buyerPhone', '0700000000');
      await page.click('#buyerForm button[type="submit"]');
      await page.waitForTimeout(100);
      f.dup = await page.evaluate(readBuyerStateInPage);
      await page.fill('#buyerName', '');
      await page.fill('#buyerPhone', '');

      /* 5. sale with a chosen buyer, then one without */
      await page.fill('#saleKg', '20');
      await page.fill('#salePrice', '60');
      await page.fill('#saleDate', today);
      await page.selectOption('#saleBuyer', 'Zawadi');
      await page.click('#salesForm button[type="submit"]');
      await page.waitForTimeout(140);
      f.sale1 = await page.evaluate(readBuyerStateInPage);
      await page.fill('#saleKg', '5');
      await page.fill('#salePrice', '40');
      await page.fill('#saleDate', today);
      await page.click('#salesForm button[type="submit"]');
      await page.waitForTimeout(140);
      f.sale2 = await page.evaluate(readBuyerStateInPage);
      const w2 = await tabWalk(page, 170);
      f.walk2 = w2.length;
      absorbWalk(lang + ' sales-filled', w2);

      /* 6. edit sheet: focus, Tab trap, Escape, Close, backdrop, invalid edit, valid edit */
      await page.click('[data-edit-buyer="' + zId + '"]');
      await page.waitForTimeout(140);
      f.editOpen = await page.evaluate(readBuyerSheetInPage, 'buyerEdit');
      f.axEdit = await axInfo(page);
      await auditPage(page, lang + ' buyer-edit');
      const editKeys = [];
      for (let i = 0; i < 7; i++) { await page.keyboard.press('Tab'); editKeys.push(await activeId(page)); }
      f.editKeys = editKeys;
      await page.keyboard.press('Escape');
      await page.waitForTimeout(120);
      f.editEsc = await page.evaluate(readFocusInPage);
      await page.click('[data-edit-buyer="' + zId + '"]');
      await page.waitForTimeout(120);
      await page.click('#buyerEditClose');
      await page.waitForTimeout(120);
      f.editClose = await page.evaluate(readFocusInPage);
      await page.click('[data-edit-buyer="' + zId + '"]');
      await page.waitForTimeout(120);
      await page.mouse.click(6, 6);
      await page.waitForTimeout(140);
      f.editBackdrop = await page.evaluate(readFocusInPage);
      await page.click('[data-edit-buyer="' + zId + '"]');
      await page.waitForTimeout(120);
      await page.fill('#buyerEditName', '');
      await page.click('#buyerEditSave');
      await page.waitForTimeout(120);
      f.badEdit = await page.evaluate(readBuyerStateInPage);
      await page.fill('#buyerEditName', 'Zawadi A.');
      await page.fill('#buyerEditPhone', '+254 700 000 000');
      await page.selectOption('#buyerEditCrop', 'maize');
      await page.fill('#buyerEditNote', 'New note');
      await page.click('#buyerEditSave');
      await page.waitForTimeout(140);
      f.goodEdit = await page.evaluate(readBuyerStateInPage);

      /* 7. delete sheet: "Keep buyer" focused first, Escape/Close/Keep return focus, confirm deletes */
      await page.click('[data-delete-buyer="' + aId + '"]');
      await page.waitForTimeout(140);
      f.delOpen = await page.evaluate(readBuyerSheetInPage, 'buyerDelete');
      await auditPage(page, lang + ' buyer-delete');
      await shot(page, 'buyers-delete-' + lang + '.jpg');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(120);
      f.delEsc = await page.evaluate(readFocusInPage);
      await page.click('[data-delete-buyer="' + aId + '"]');
      await page.waitForTimeout(120);
      await page.click('#buyerDeleteClose');
      await page.waitForTimeout(120);
      f.delClose = await page.evaluate(readFocusInPage);
      await page.click('[data-delete-buyer="' + aId + '"]');
      await page.waitForTimeout(120);
      await page.click('#buyerDeleteCancel');
      await page.waitForTimeout(120);
      f.delKeep = await page.evaluate(readFocusInPage);
      await page.click('[data-delete-buyer="' + aId + '"]');
      await page.waitForTimeout(120);
      const delKeys = [];
      for (let i = 0; i < 3; i++) { await page.keyboard.press('Tab'); delKeys.push(await activeId(page)); }
      f.delKeys = delKeys;
      await page.click('#buyerDeleteConfirm');
      await page.waitForTimeout(140);
      f.delDone = await page.evaluate(readBuyerStateInPage);

      /* 8. deleting the last buyer restores the empty state */
      await page.click('[data-delete-buyer="' + zId + '"]');
      await page.waitForTimeout(120);
      await page.click('#buyerDeleteConfirm');
      await page.waitForTimeout(140);
      f.lastDone = await page.evaluate(readBuyerStateInPage);
      await centerOn(page, '#buyersList');
      await auditPage(page, lang + ' buyers-empty');
      await shot(page, 'buyers-empty-' + lang + '.jpg');
    } catch (e) {
      res.errors.push(lang + ' flow: ' + String(e && e.message ? e.message : e).slice(0, 180));
    } finally {
      await ctx.close();
    }
  }

  /* English desktop at 768, 1280 and 1440 px with two seeded buyers. */
  if (WITH_EN) {
    const dsk = res.buyersDesktop = {};
    const dBuyers = [{ id: 'b-z1', name: 'Zawadi', phone: '0712 345 678', crop: 'tomato', note: 'Buys 2 bags', at: 1 }, { id: 'b-a1', name: 'Akinyi Otieno', phone: '', crop: '', note: '', at: 2 }];
    const dSeed = { prices: [P1], posts: [], harvests: [], sales: [], plantings: [PLANT1], buyers: dBuyers };
    const ctx = await newContext(1440, 900, false);
    await seedContext(ctx, { lang: 'en', seeds: dSeed });
    const page = await ctx.newPage();
    page.setDefaultTimeout(8000);
    watchErrors(page, 'desktop');
    try {
      await page.goto(BASE, { waitUntil: 'load' });
      await page.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
      await poll(page, function () { return document.documentElement.lang === 'en'; }, null, 8000);
      dsk.swReady = await waitReady(page);
      await gotoView(page, 'sales');
      await page.waitForTimeout(160);
      for (const width of [768, 1280, 1440]) {
        const key = 'w' + width;
        await page.setViewportSize({ width: width, height: 900 });
        await page.waitForTimeout(140);
        await centerOn(page, '.buyers-card');
        await auditPage(page, key + ' buyers');
        const d = await page.evaluate(readDesktopBuyersInPage);
        await page.click('[data-edit-buyer="b-z1"]');
        await page.waitForTimeout(140);
        d.editSheet = await page.evaluate(readBuyerSheetInPage, 'buyerEdit');
        await page.keyboard.press('Escape');
        await page.waitForTimeout(120);
        d.editEscFocus = await page.evaluate(readFocusInPage);
        await page.click('[data-delete-buyer="b-a1"]');
        await page.waitForTimeout(140);
        d.delSheet = await page.evaluate(readBuyerSheetInPage, 'buyerDelete');
        if (width === 1440) await shot(page, 'desktop-buyers-en-1440.jpg', 32);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(120);
        d.delEscFocus = await page.evaluate(readFocusInPage);
        dsk[key] = d;
      }
    } catch (e) {
      res.errors.push('desktop flow: ' + String(e && e.message ? e.message : e).slice(0, 180));
    } finally {
      await ctx.close();
    }
  }

  res.browser = 'Chromium (headless) via playwright-core';
  res.runLangs = RUN_LANGS;
  await server.stop();
  await browser.close();
  const single = argv.lang && argv.lang !== 'all' ? String(argv.lang) : '';
  const prevAudit = argv.audit && fs.existsSync(String(argv.audit)) ? readJson(String(argv.audit)) : null;
  const merged = mergeAudit(prevAudit, res, RUN_LANGS, single);
  if (argv.audit) { try { fs.writeFileSync(String(argv.audit), JSON.stringify(merged)); } catch (e) { /* ignore */ } }
  if (argv.contrast) { try { fs.writeFileSync(String(argv.contrast), JSON.stringify(contrastFromAudit(merged))); } catch (e) { /* ignore */ } }
  browserChecks(res, RUN_LANGS, merged);
}

function freshAudit() {
  return {
    round: 23, date: '2026-12-22', browser: 'Chromium (headless) via playwright-core',
    viewports: ['320x740 mobile, x-largest text (all 7 languages)', '768x900, 1280x900 and 1440x900 desktop (en)'],
    langs: [], runs: {}, screensAudited: { mobile: 0, desktop: 0 }, contrast: { total: 0, passing: 0, failing: 0 },
    pairs: [], walks: [], focusRingFailures: [], tabOrderFailures: [], headingFailures: [], imageFailures: [], labelFailures: [], nameFailures: [], overflowFailures: [],
    buyers: {}, buyersDesktop: {}, screenshots: [], pageErrors: [], notes: []
  };
}

function mergeAudit(prev, res, runLangs, singleLang) {
  const single = !!singleLang;
  const a = (single && prev && prev.round === 23 && Array.isArray(prev.walks) && prev.runs) ? prev : freshAudit();
  const isEn = runLangs.indexOf('en') !== -1;
  const mine = function (label) {
    const s = String(label || '');
    return runLangs.some(function (c) { return s.indexOf(c + ' ') === 0; }) || (isEn && /^(w768|w1280|w1440) /.test(s));
  };
  const notMine = function (x) { return !mine(x && x.label); };
  const sum = function (list) { return list.reduce(function (s, w) { return s + w.count; }, 0); };
  if (!single) { a.runs = {}; a.buyers = {}; a.buyersDesktop = {}; }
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
  a.buyers = a.buyers || {};
  runLangs.forEach(function (c) { delete a.buyers[c]; });
  Object.assign(a.buyers, res.buyers || {});
  if (res.buyersDesktop && Object.keys(res.buyersDesktop).length) a.buyersDesktop = res.buyersDesktop;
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
  return a;
}

function fillCheck(template, text) {
  const tpl = String(template);
  const names = [];
  const re = new RegExp('^' + tpl.split(/(\{[a-z]+\})/i).map(function (p) {
    const m = p.match(/^\{([a-z]+)\}$/i);
    if (m) { names.push(m[1]); return '(.+?)'; }
    return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }).join('') + '$');
  const mm = String(text == null ? '' : text).match(re);
  if (!mm) return null;
  const o = {};
  names.forEach(function (n, i) { o[n] = mm[i + 1]; });
  return o;
}

/* The buyer flow steps for one language, judged from what the real browser measured.
   Returns [{ step, ok, detail }]. The same list feeds the per-language checks and the merged ones. */
function flowSteps(x, c) {
  const T = function (k) { return tOf(c, k); };
  const steps = [];
  function add(step, cond, detail) { steps.push({ step: step, ok: !!cond, detail: detail || step }); }
  if (!x || !x.init) {
    ['empty', 'bad', 'add', 'dup', 'sale', 'edit', 'delete', 'last'].forEach(function (s) { add(s, false, s + ': the buyer flow did not run'); });
    return steps;
  }
  const I = x.init;
  const rowNamed = function (st, nm) { return (st.rows || []).find(function (r) { return r.name === nm; }) || null; };
  const big = function (b) { return !!b && b.w >= 48 && b.h >= 48; };
  const btnOk = function (b, text) { const box = b && b.box ? b.box : b; return !!b && b.tag === 'button' && b.text === text && big(box); };

  add('empty', x.swReady === true && I.view === true && I.docLang === c && I.textSize === 'xlarge' && I.title === T('buyers.title') && I.titleTag === 'h2' && I.titleTab === '-1' && I.titleInCard === true &&
    I.count === T('buyers.countZero') && I.countRole === 'status' && I.countLive === 'polite' && I.statusRole === 'status' && I.statusLive === 'polite' &&
    I.listText.indexOf(T('buyers.emptyTitle')) !== -1 && I.listText.indexOf(T('buyers.emptyBody')) !== -1 && I.rows.length === 0 && I.links === 0 && I.listHtml.indexOf('tel:') === -1 && I.listHtml.indexOf('sms:') === -1 &&
    I.picker.length === 1 && I.picker[0].v === '' && I.picker[0].t === T('buyers.saleNone') && I.stored.length === 0 && I.docW <= I.vw + 1,
    c + ': the sales screen must open in ' + c + ' at x-largest text with the My buyers heading, zero count, honest empty state, no phone links, only "No buyer" in the picker and no overflow (got ' + JSON.stringify({ title: I.title, count: I.count, rows: I.rows.length, picker: I.picker, stored: I.stored.length, docW: I.docW }) + ')');

  const bn = x.badName || {}, bp = x.badPhone || {};
  add('bad', bn.errors && bn.errors.name.hidden === false && bn.errors.name.text === T('buyers.errName') && bn.activeId === 'buyerName' && (bn.stored || []).length === 0 && bn.buyersKey === null && bn.count === T('buyers.countZero') && bn.links === 0 &&
    bp.errors && bp.errors.phone.hidden === false && bp.errors.phone.text === T('buyers.errPhone') && bp.activeId === 'buyerPhone' && (bp.stored || []).length === 0 && bp.buyersKey === null && (bp.rows || []).length === 0 && bp.buyerStatus === '',
    c + ': an empty name must show "' + T('buyers.errName') + '" on the name field and a bad phone "' + T('buyers.errPhone') + '" on the phone field, focus each bad field, save nothing and show no empty state (got ' + JSON.stringify({ badName: bn.errors && bn.errors.name, badPhone: bp.errors && bp.errors.phone, active: [bn.activeId, bp.activeId], stored: (bp.stored || []).length }) + ')');

  const A = x.added || {};
  const rz = rowNamed(A, 'Zawadi'), ra = rowNamed(A, 'Akinyi Otieno');
  const sz = (A.stored || []).find(function (b) { return b.name === 'Zawadi'; }) || {};
  const sa = (A.stored || []).find(function (b) { return b.name === 'Akinyi Otieno'; }) || {};
  const axL = x.axList || {};
  const zCallAria = fill(T('buyers.callAria'), { name: 'Zawadi' }), zTextAria = fill(T('buyers.textAria'), { name: 'Zawadi' });
  add('add', A.rows && A.rows.length === 2 && A.stored.length === 2 && sz.phone === '0712 345 678' && sz.crop === 'tomato' && sz.note === 'Buys 2 bags' && /^b-[a-zA-Z0-9-]+$/.test(String(sz.id)) && sz.at > 0 &&
    sa.phone === '' && sa.crop === '' && sa.note === '' && A.rows[0].name === 'Akinyi Otieno' && A.rows[1].name === 'Zawadi' && A.count === fill(T('buyers.count'), { n: '2' }) &&
    A.fields.name === '' && A.fields.phone === '' && A.fields.crop === '' && A.fields.note === '' && A.buyersStatus.hidden === false && A.buyersStatus.text === T('buyers.saved') && A.buyerStatus === T('buyers.saved') &&
    !!rz && rz.call && rz.call.href === 'tel:0712345678' && rz.text && rz.text.href === 'sms:0712345678' && rz.call.text === T('buyers.call') && rz.text.text === T('buyers.text') &&
    rz.call.aria === zCallAria && rz.text.aria === zTextAria && rz.call.tag === 'a' && rz.text.tag === 'a' && big(rz.call.box) && big(rz.text.box) && rz.links === 2 && rz.nophone === '' &&
    rz.crop === fill(T('buyers.cropLine'), { crop: T('crops.tomato') }) && rz.note === 'Buys 2 bags' &&
    rz.edit && rz.edit.aria === fill(T('buyers.editAria'), { name: 'Zawadi' }) && rz.edit.text === T('buyers.edit') && btnOk(rz.edit, T('buyers.edit')) && rz.edit.tag === 'button' &&
    rz.del && rz.del.aria === fill(T('buyers.deleteAria'), { name: 'Zawadi' }) && rz.del.text === T('buyers.delete') && btnOk(rz.del, T('buyers.delete')) && rz.del.tag === 'button' &&
    !!ra && ra.links === 0 && ra.htmlTel === false && ra.htmlSms === false && ra.nophone === T('buyers.noPhone') && !ra.call && !ra.text && ra.crop === '' && ra.note === '' &&
    ra.edit && big(ra.edit.box) && ra.del && big(ra.del.box) &&
    A.picker.length === 3 && A.picker[0].v === '' && A.picker[0].t === T('buyers.saleNone') && A.picker[1].v === 'Akinyi Otieno' && A.picker[2].v === 'Zawadi' &&
    Array.isArray(axL.link) && axL.link.indexOf(zCallAria) !== -1 && axL.link.indexOf(zTextAria) !== -1 && Array.isArray(axL.button) && axL.button.indexOf(fill(T('buyers.deleteAria'), { name: 'Zawadi' })) !== -1,
    c + ': adding Zawadi (phone 0712 345 678, tomatoes, note) and Akinyi (no phone) must save both, list Akinyi first, show "2 buyers saved", clear the form, show "Buyer saved", give Zawadi 48 px Call/Text tel:/sms: links (0712345678 only) with named aria-labels, show "No phone number saved" and no links for Akinyi, list both in the picker, and expose the names in the accessibility tree (got ' + JSON.stringify({ rows: (A.rows || []).map(function (r) { return r.name + ':' + r.links + ':' + r.nophone; }), count: A.count, status: A.buyersStatus, stored: (A.stored || []).length, picker: A.picker, ax: axL.link }) + ')');

  const D = x.dup || {};
  add('dup', D.errors && D.errors.name.hidden === false && D.errors.name.text === T('buyers.errNameDup') && D.activeId === 'buyerName' && (D.stored || []).length === 2 && D.buyersKey === A.buyersKey && D.count === fill(T('buyers.count'), { n: '2' }),
    c + ': a duplicate name in different capitals and spaces must show "' + T('buyers.errNameDup') + '", focus the name field and leave storage byte-for-byte unchanged (got ' + JSON.stringify(D.errors && D.errors.name) + ', stored=' + (D.stored || []).length + ')');

  const S1 = x.sale1 || {}, S2 = x.sale2 || {};
  const line1 = (S2.shareText || S1.shareText || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
  const buyerHits = line1.map(function (l) { return fillCheck(T('sales.shareLineBuyer'), l); });
  const withBuyer = buyerHits.filter(Boolean);
  /* a language may put the currency before the total, letting the plain pattern swallow a buyer suffix; a buyer line never counts as a plain line */
  const withoutBuyer = line1.map(function (l, i) { return buyerHits[i] ? null : fillCheck(T('sales.shareLine'), l); }).filter(Boolean);
  const s1 = (S1.sales || [])[0] || {}, s2 = (S2.sales || [])[1] || {};
  add('sale', (S1.sales || []).length === 1 && s1.buyer === 'Zawadi' && s1.kg === 20 && s1.price === 60 && S1.pickerValue === '' && S1.salesListText.indexOf('Zawadi') !== -1 &&
    (S2.sales || []).length === 2 && !Object.prototype.hasOwnProperty.call(s2, 'buyer') && s2.kg === 5 && s2.price === 40 && S2.pickerValue === '' &&
    withBuyer.length === 1 && withBuyer[0].buyer === 'Zawadi' && withBuyer[0].kg === '20' && withBuyer[0].price === '60' && withBuyer[0].total === '1,200' && withBuyer[0].crop === T('crops.maize') && /\d/.test(withBuyer[0].date || '') &&
    withoutBuyer.length === 1 && withoutBuyer[0].kg === '5' && withoutBuyer[0].price === '40' && withoutBuyer[0].total === '200' && withoutBuyer[0].crop === T('crops.maize') &&
    S2.salesListText.indexOf('Zawadi') !== -1,
    c + ': a sale with Zawadi must store the buyer name, put the picker back to No buyer, show the name in the saved list and use the buyer share line; a sale with No buyer must keep the old sale shape and old share line (got sales ' + JSON.stringify((S2.sales || []).map(function (s) { return { kg: s.kg, buyer: s.buyer }; })) + ', buyer lines ' + withBuyer.length + ', plain lines ' + withoutBuyer.length + ')');

  const E = x.editOpen || {}, eEsc = x.editEsc || {}, eCl = x.editClose || {}, eBd = x.editBackdrop || {}, eBad = x.badEdit || {}, eGood = x.goodEdit || {};
  const gRow = rowNamed(eGood, 'Zawadi A.');
  const gOriginal = (eGood.stored || []).find(function (b) { return b.id === x.ids.z; }) || {};
  const gA = (eGood.stored || []).find(function (b) { return b.id === x.ids.a; }) || {};
  const axE = x.axEdit || {};
  const keysOk = Array.isArray(x.editKeys) && x.editKeys.length === 7 && x.editKeys[6] === 'buyerEditName' &&
    ['buyerEditPhone', 'buyerEditCrop', 'buyerEditNote', 'buyerEditCancel', 'buyerEditSave', 'buyerEditClose'].every(function (id) { return x.editKeys.indexOf(id) !== -1; });
  add('edit', E.hidden === false && E.role === 'dialog' && E.ariaModal === 'true' && E.labelledby === 'buyerEditTitle' && E.title === T('buyers.editTitle') && E.titleTag === 'h2' && E.activeId === 'buyerEditName' && E.activeInSheet === true &&
    E.nameVal === 'Zawadi' && E.phoneVal === '0712 345 678' && E.cropVal === 'tomato' && E.noteVal === 'Buys 2 bags' && E.fits === true &&
    btnOk(E.close, T('common.close')) && E.close.aria === T('common.close') && btnOk(E.cancel, T('buyers.editCancel')) && btnOk(E.main, T('buyers.editSave')) &&
    Array.isArray(axE.dialog) && axE.dialog.indexOf(T('buyers.editTitle')) !== -1 && keysOk &&
    eEsc.editHidden === true && eEsc.edit === x.ids.z && eCl.editHidden === true && eCl.edit === x.ids.z && eBd.editHidden === true && eBd.edit === x.ids.z &&
    eBad.editHidden === false && eBad.errors && eBad.errors.editName.hidden === false && eBad.errors.editName.text === T('buyers.errName') && eBad.activeId === 'buyerEditName' && (eBad.stored || []).length === 2 && (eBad.stored || [])[0].name !== '' &&
    eGood.editHidden === true && (eGood.stored || []).length === 2 && gOriginal.id === x.ids.z && gOriginal.name === 'Zawadi A.' && gOriginal.phone === '+254 700 000 000' && gOriginal.crop === 'maize' && gOriginal.note === 'New note' && gOriginal.at > 0 && gOriginal.id === (A.stored.find(function (b) { return b.name === 'Zawadi'; }) || {}).id &&
    gA.name === 'Akinyi Otieno' && gA.id === x.ids.a && eGood.activeId === 'buyersTitle' && eGood.buyersStatus.text === T('buyers.updated') && eGood.buyerStatus === T('buyers.updated') &&
    !!gRow && gRow.call && gRow.call.href === 'tel:+254700000000' && gRow.text && gRow.text.href === 'sms:+254700000000' && gRow.note === 'New note' && gRow.crop === fill(T('buyers.cropLine'), { crop: T('crops.maize') }),
    c + ': Edit must open a named dialog filled with the saved buyer and focus Name, keep Tab inside, close on Escape, Close and backdrop with focus back on the Edit button, refuse an empty name, then save "Zawadi A." in place with the same id, new tel:/sms: links, "Buyer updated" and focus on the My buyers heading (got open ' + JSON.stringify({ hidden: E.hidden, active: E.activeId, fits: E.fits, keys: x.editKeys, ax: axE.dialog }) + '; focus ' + JSON.stringify({ esc: eEsc.edit, close: eCl.edit, backdrop: eBd.edit }) + '; bad ' + JSON.stringify(eBad.errors && eBad.errors.editName) + '; good ' + JSON.stringify({ n: (eGood.stored || []).length, name: gOriginal.name, active: eGood.activeId, status: eGood.buyersStatus }) + ')');

  const DO = x.delOpen || {}, dEsc = x.delEsc || {}, dCl = x.delClose || {}, dKp = x.delKeep || {}, dDone = x.delDone || {};
  const dKeysOk = Array.isArray(x.delKeys) && x.delKeys.join(',') === 'buyerDeleteConfirm,buyerDeleteClose,buyerDeleteCancel';
  const keepBack = function (f) { return f.delHidden === true && f.del === x.ids.a; };
  add('delete', DO.hidden === false && DO.role === 'dialog' && DO.ariaModal === 'true' && DO.labelledby === 'buyerDeleteTitle' && DO.describedby === 'buyerDeleteBody' && DO.title === T('buyers.confirmTitle') && DO.titleTag === 'h2' &&
    DO.body === fill(T('buyers.confirmBody'), { name: 'Akinyi Otieno' }) && DO.activeId === 'buyerDeleteCancel' && DO.activeInSheet === true && DO.fits === true &&
    btnOk(DO.close, T('common.close')) && btnOk(DO.cancel, T('buyers.confirmNo')) && btnOk(DO.main, T('buyers.confirmYes')) && dKeysOk && DO.stored === 2 &&
    keepBack(dEsc) && keepBack(dCl) && keepBack(dKp) && (dDone.stored || []).length === 1 && dDone.stored[0].name === 'Zawadi A.' && dDone.delHidden === true &&
    dDone.activeId === 'buyersTitle' && dDone.buyersStatus.text === T('buyers.deleted') && dDone.buyerStatus === T('buyers.deleted') &&
    !rowNamed(dDone, 'Akinyi Otieno') && dDone.rows.length === 1 && dDone.picker.length === 2 && dDone.picker[1].v === 'Zawadi A.' && dDone.count === T('buyers.countOne'),
    c + ': Delete must open a dialog naming Akinyi Otieno with "' + T('buyers.confirmNo') + '" focused first, keep Tab inside, close on Escape, Close and "' + T('buyers.confirmNo') + '" with focus back on the delete button and nothing deleted, then delete only Akinyi, show "Buyer deleted", focus the My buyers heading and drop the count to one (got open ' + JSON.stringify({ hidden: DO.hidden, active: DO.activeId, body: DO.body, buttons: [DO.close, DO.cancel, DO.main] }) + '; keys ' + JSON.stringify(x.delKeys) + '; back ' + JSON.stringify([dEsc.del, dCl.del, dKp.del]) + '; done ' + JSON.stringify({ n: (dDone.stored || []).length, active: dDone.activeId, status: dDone.buyersStatus }) + ')');

  const L = x.lastDone || {};
  add('last', (L.stored || []).length === 0 && L.buyersKey === '[]' && L.rows.length === 0 && L.listText.indexOf(T('buyers.emptyTitle')) !== -1 && L.listText.indexOf(T('buyers.emptyBody')) !== -1 &&
    L.count === T('buyers.countZero') && L.picker.length === 1 && L.picker[0].v === '' && L.picker[0].t === T('buyers.saleNone') && L.delHidden === true && L.activeId === 'buyersTitle' &&
    L.buyersStatus.text === T('buyers.deleted') && L.buyerStatus === T('buyers.deleted') && L.listHtml.indexOf('tel:') === -1 && L.listHtml.indexOf('sms:') === -1 &&
    (L.sales || []).length === 2 && (L.sales || [])[0].buyer === 'Zawadi' && !Object.prototype.hasOwnProperty.call((L.sales || [])[1] || {}, 'buyer'),
    c + ': deleting the last buyer must restore the honest empty state and zero count, leave only "No buyer" in the picker, invent no links, announce "Buyer deleted" and leave both old sales exactly as saved (got ' + JSON.stringify({ stored: (L.stored || []).length, count: L.count, empty: L.listText.slice(0, 80), picker: L.picker, sales: (L.sales || []).map(function (s) { return s.buyer; }) }) + ')');
  return steps;
}

function contrastFromAudit(a) {
  return {
    round: 23, date: '2026-12-22',
    method: 'Every visible text node in headless Chromium at 320x740 with x-largest text in all 7 languages (sales screen empty, buyer form errors, buyer list with Call/Text links, Edit sheet, Delete sheet, empty state after deleting the last buyer), plus English at 768, 1280 and 1440 px. Foreground is the computed text colour (opacity and alpha blended). Background is every background layer behind it, worst case kept.',
    total: a.contrast.total, passing: a.contrast.passing, failing: a.contrast.failing,
    pairs: a.pairs.map(function (p) { return { fg: p.fg, bg: p.bg, ratio: p.ratio, need: p.need, large: p.large, pass: p.pass, samples: p.samples, where: p.where }; })
  };
}

function browserChecks(res, runLangs, audit) {
  const withEn = runLangs.indexOf('en') !== -1;
  section('browser-screens');
  ok(res.screens.mobile === 6 * runLangs.length, 'this browser run must audit 6 mobile screens per language (got ' + res.screens.mobile + ' for ' + runLangs.join(',') + ')');
  ok(res.screens.desktop === (withEn ? 3 : 0), 'this browser run must audit 3 desktop screens 768/1280/1440 px, English only (got ' + res.screens.desktop + ')');
  if (argv.shots) ok(res.shots.length === SHOTS_PER_LANG * runLangs.length + (withEn ? DESK_SHOTS : 0), 'this browser run must save ' + SHOTS_PER_LANG + ' screenshots per language plus ' + DESK_SHOTS + ' English desktop screenshot(s) (got ' + res.shots.length + ')');
  section('browser-contrast');
  const badPairs = res.pairs.filter(function (p) { return !p.pass; });
  ok(res.pairs.length > 0 && badPairs.length === 0, 'every measured text/background pair in this run must clear its WCAG AA level (' + res.pairs.length + ' pairs, ' + badPairs.length + ' failing' + (badPairs.length ? ': ' + badPairs.slice(0, 3).map(function (p) { return p.fg + ' on ' + p.bg + ' ' + p.ratio + ' (' + p.samples[0] + ')'; }).join('; ') : '') + ')');
  ok(res.pairs.every(function (p) { return p.ratio >= p.need - 0.005; }), 'no contrast pair may be below 4.5:1 (normal text) or 3:1 (large text)');
  section('browser-keyboard');
  ok(res.walks.length === 2 * runLangs.length, 'this browser run must make 2 real Tab walks per language (got ' + res.walks.length + ')');
  const stops = res.walks.reduce(function (a, w) { return a + w.count; }, 0);
  ok(stops >= 25 * runLangs.length, 'Tab walks must reach real controls across the sales screen and buyer list (' + stops + ' focused stops)');
  ok(res.focusBad.length === 0, 'every focused control must draw a visible focus ring (problems: ' + JSON.stringify(res.focusBad.slice(0, 2)).slice(0, 260) + ')');
  ok(res.orderBad.length === 0, 'Tab order must follow the page (problems: ' + JSON.stringify(res.orderBad.slice(0, 2)).slice(0, 260) + ')');
  section('browser-a11y');
  ok(res.headings.length === 0 && res.imgs.length === 0 && res.labels.length === 0 && res.names.length === 0, 'no heading-order, image-name, form-label or button-name problems in this run (' + JSON.stringify([res.headings[0] || '', res.imgs[0] || '', res.labels[0] || '', res.names[0] || '']).slice(0, 320) + ')');
  ok(res.overflow.length === 0, 'no horizontal overflow at 320 px with x-largest text or on desktop in this run (' + res.overflow.slice(0, 2).join('; ') + ')');
  ok(res.errors.length === 0, 'no page errors, console errors or failed flow steps in this run (' + res.errors.slice(0, 3).join('; ') + ')');

  section('browser-buyers');
  runLangs.forEach(function (lang) {
    const f = res.buyers[lang];
    if (!f) { ok(false, lang + ': the buyer flow did not run'); return; }
    const steps = flowSteps(f, lang);
    steps.forEach(function (st) { ok(st.ok, st.detail); });
  });

  section('browser-desktop');
  if (withEn) {
    const dsk = res.buyersDesktop || {};
    ['w768', 'w1280', 'w1440'].forEach(function (k) {
      const d = dsk[k] || {};
      const rows = d.rows || [];
      const rz = rows.find(function (r) { return r.name === 'Zawadi'; }), ra = rows.find(function (r) { return r.name === 'Akinyi Otieno'; });
      const big = function (b) { return !!b && b.w >= 48 && b.h >= 48; };
      ok(d.title === tOf('en', 'buyers.title') && d.rows && d.rows.length === 2 && d.controls > 0 && d.allInside === true && d.small.length === 0 && d.docW <= d.vw + 1,
        k + ': the buyers card must fit inside itself on desktop with no control under 48 px and no horizontal overflow (got ' + JSON.stringify({ cardW: d.cardW, controls: d.controls, allInside: d.allInside, small: d.small, docW: d.docW, vw: d.vw }) + ')');
      ok(!!rz && rz.call && big(rz.call) && rz.text && big(rz.text) && big(rz.edit) && big(rz.del) && rz.callHref === 'tel:0712345678' && rz.textHref === 'sms:0712345678' && rz.callAria === fill(tOf('en', 'buyers.callAria'), { name: 'Zawadi' }) && !!ra && ra.links === 0 && ra.nophone === tOf('en', 'buyers.noPhone'),
        k + ': desktop rows must keep 48 px Call/Text/Edit/Delete targets for Zawadi and show "No phone number saved" for Akinyi with no links (got ' + JSON.stringify(rows) + ')');
      const es = d.editSheet || {}, ds = d.delSheet || {};
      ok(es.hidden === false && es.fits === true && es.activeId === 'buyerEditName' && es.cancel && es.cancel.h >= 48 && es.main && es.main.h >= 48 && d.editEscFocus && d.editEscFocus.edit === 'b-z1',
        k + ': the Edit sheet must fit the desktop window, focus Name, keep 48 px buttons and return focus to its opener on Escape (got ' + JSON.stringify({ hidden: es.hidden, fits: es.fits, active: es.activeId, cancel: es.cancel, main: es.main, back: d.editEscFocus }) + ')');
      ok(ds.hidden === false && ds.fits === true && ds.activeId === 'buyerDeleteCancel' && ds.cancel && ds.cancel.h >= 48 && ds.main && ds.main.h >= 48 && d.delEscFocus && d.delEscFocus.del === 'b-a1',
        k + ': the Delete sheet must fit the desktop window, focus "Keep buyer", keep 48 px buttons and return focus to its opener on Escape (got ' + JSON.stringify({ hidden: ds.hidden, fits: ds.fits, active: ds.activeId, cancel: ds.cancel, main: ds.main, back: d.delEscFocus }) + ')');
    });
  } else {
    ok(true, 'desktop checks are English-only and skipped in this run');
  }
}

function mergeCheck(prev, cur, lang, audit) {
  const m = (prev && prev.round === 23 && prev.mode === 'per-language' && prev.languages) ? prev : { round: 23, mode: 'per-language', languages: {} };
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
    /* Same CSS colours in every language, so distinct pairs stay close to the number of buyer UI roles; 24+ is the whole buyer UI. */
    mk(audit.contrast.total >= 24 && audit.contrast.failing === 0, 'merged contrast: ' + audit.contrast.passing + '/' + audit.contrast.total + ' measured colour pairs pass across ' + order.join(',') + ' (' + audit.contrast.failing + ' failing)');
    mk(audit.screensAudited.mobile === 6 * order.length, 'merged screens: ' + audit.screensAudited.mobile + ' mobile screens audited for ' + order.join(',') + ' (6 per language, 320x740 x-largest)');
    mk(audit.screensAudited.desktop === (hasEn ? 3 : 0), 'merged screens: ' + audit.screensAudited.desktop + ' desktop screens audited (768/1280/1440 px, English)');
    mk(audit.walks.length === 2 * order.length && stops >= 25 * order.length, 'merged keyboard: ' + audit.walks.length + ' real Tab walks, ' + stops + ' focused stops (' + (2 * order.length) + ' walks expected)');
    mk(audit.focusRingFailures.length === 0 && audit.tabOrderFailures.length === 0, 'merged keyboard: 0 focus-ring failures and 0 tab-order failures');
    mk(audit.headingFailures.length === 0 && audit.imageFailures.length === 0 && audit.labelFailures.length === 0 && audit.nameFailures.length === 0 && audit.overflowFailures.length === 0, 'merged semantics: 0 heading, image-name, label, button-name or overflow failures');
    let okLangs = 0; const bad = [];
    order.forEach(function (c) {
      const steps = flowSteps(audit.buyers && audit.buyers[c], c);
      const failed = steps.filter(function (s) { return !s.ok; });
      if (failed.length === 0) okLangs++; else bad.push(c + ':' + failed.map(function (s) { return s.step; }).join('+'));
    });
    mk(okLangs === order.length, 'merged buyer flows: ' + okLangs + ' of ' + order.length + ' languages completed add -> bad input saves nothing -> duplicate refused -> sale with and without a buyer -> edit/delete with Escape, Close, Keep buyer and focus return -> last-buyer empty state' + (bad.length ? ' (' + bad.join(', ') + ')' : ''));
    mk(audit.pageErrors.length === 0, 'merged page errors: 0 across all runs (' + audit.pageErrors.length + ' found)');
    const expShots = SHOTS_PER_LANG * order.length + (hasEn ? DESK_SHOTS : 0);
    if (audit.screenshots.length || argv.shots) mk(audit.screenshots.length === expShots, 'merged screenshots: ' + audit.screenshots.length + ' of ' + expShots + ' saved (' + SHOTS_PER_LANG + ' per language plus ' + DESK_SHOTS + ' English desktop)');
  }
  sections.merged = { checks: merged.length, passed: merged.filter(function (x) { return x.cond; }).length };
  merged.forEach(function (x) { if (!x.cond) failures.push('[merged] ' + x.msg); });
  let checks = 0, passed = 0;
  Object.keys(sections).forEach(function (k) { checks += sections[k].checks; passed += sections[k].passed; });
  /* The README must quote this exact final count; checked once every browser language has run. */
  if (audit && LANGS.every(function (c) { return order.indexOf(c) !== -1; })) {
    const readmeNow = fs.existsSync('download/README.md') ? fs.readFileSync('download/README.md', 'utf8') : '';
    const rm = readmeNow.match(/r23 (\d[\d,]*\/\d[\d,]*)/);
    const want = fmtCount(passed + 1) + '/' + fmtCount(checks + 1);
    const cond = !!rm && rm[1] === want;
    sections.merged.checks++; checks++;
    if (cond) { sections.merged.passed++; passed++; } else failures.push('[merged] download/README.md must quote the final r23 count ' + want + ' (found ' + (rm ? rm[1] : 'none') + ')');
  }
  m.sections = sections; m.checks = checks; m.passed = passed; m.failures = failures;
  m.skipped = Array.from(skipped);
  m.runs = order;
  m.info = { languages: order, mergedSoFar: audit ? { contrast: audit.contrast, screens: audit.screensAudited, walks: audit.walks.length, walkStops: audit.walks.reduce(function (a, w) { return a + w.count; }, 0), screenshots: audit.screenshots.length, langsWithBuyers: Object.keys(audit.buyers || {}) } : null };
  return m;
}

(async function main() {
  try {
    staticChecks();
    await sandboxChecks();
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
  console.log('r23-check: ' + result.passed + '/' + result.checks + ' passed, ' + result.failures.length + ' failed' + (result.mode === 'per-language' ? ' (merged runs: ' + result.runs.join(',') + ')' : argv['no-browser'] ? ' (static + sandbox only)' : ''));
  for (const k of Object.keys(result.sections)) console.log('  ' + k + ': ' + result.sections[k].passed + '/' + result.sections[k].checks);
  if (result.skipped && result.skipped.length) console.log('  skipped: ' + result.skipped.join('; '));
  if (!argv.out) console.log('info: ' + JSON.stringify(result.info));
  if (result.failures.length) {
    console.log('FAILURES:');
    result.failures.slice(0, 80).forEach(function (f) { console.log('  - ' + f); });
  }
  process.exit(result.failures.length ? 1 : 0);
})();


