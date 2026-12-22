// Round 22 verification for Mavuno: "Back up my data / Restore my data".
//   Part 1 (no browser needed): the backup format (version 2 + version 1 read), the check before
//     writing, merge/replace, the dialog markup in index.html ("Keep my current data" is the safe
//     default), 48 px targets, CSS contrast, 20 new strings in English and Kiswahili plus five
//     unchecked drafts and the review list, cache mavuno-v23, unchanged snapshot/APK, offline
//     one-file build, README Round 22 notes, EXPORT.md and both python --check scripts.
//   Part 2 (Node sandbox, no browser): fake backups - good, wrong app, wrong version, cut off,
//     empty, missing lists, version 1, bad rows dropped, duplicate ids, merge vs replace, merge
//     keeps settings, rollback when storage fails, file name, file save/share path, pick/file
//     input, invalid text changes nothing, dialog default and result line.
//   Part 3 (real Chromium via playwright, skipped cleanly if absent): every language at 320 px
//     with x-largest text - backup file download from About (name + version 2 + items + language),
//     wrong text and cut-off text change nothing, valid backup opens the confirm dialog with
//     count and date, Add-space/Enter/Space keyboard use, Escape closes and returns focus, merge
//     adds nothing twice, replace swaps data and language, result live region; Tab walks, focus
//     rings, contrast, accessibility tree, overflow; English at 768/1280/1440 px.
// Usage: node scripts/r22-check.js [--no-browser] [--lang=en] [--out=path.json] [--audit=file.json] [--contrast=file.json] [--shots=dir] [--port=3022]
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

const out = { round: 22, checks: 0, passed: 0, sections: {}, failures: [], skipped: [], info: {} };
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
const BACKUP_NEW = ['fileBtn', 'fileReady', 'restoreTitle', 'restoreLead', 'pickBtn', 'restoreBtn', 'notBackup', 'fileErr', 'confirmTitle', 'confirmLead', 'noDate', 'modeLegend', 'modeMerge', 'modeMergeHint', 'modeReplace', 'modeReplaceHint', 'keep', 'confirmBtn', 'merged', 'replaced'];
const BACKUP_KEEP = ['title', 'lead', 'privacy', 'copy', 'copied', 'exportLabel', 'importLabel', 'importPh', 'exportPh', 'storageErr'];
const BACKUP_ALL = BACKUP_NEW.concat(BACKUP_KEEP);
const REWRITTEN = ['title', 'lead', 'exportPh'];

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
  const reviewMd = fs.existsSync('reports/draft-review-round22.md') ? fs.readFileSync('reports/draft-review-round22.md', 'utf8') : '';

  /* ---------------- Round 22: backup source in app.js ---------------- */
  section('backup-source');
  ['backupFileName', 'backupCounts', 'buildBackupText', 'parseBackup', 'mergeBackupList', 'applyBackup', 'restoreBackup', 'saveBackupFile', 'handleBackupCreate', 'handleBackupCopy', 'openBackupRestore', 'closeBackupRestore', 'confirmBackupRestore', 'handleBackupImport', 'handleBackupPick', 'handleBackupFileChange'].forEach(function (fn) {
    ok(fnBody(app, fn).length > 0, 'app.js must define ' + fn + '()');
  });
  const bfn = fnBody(app, 'backupFileName');
  ok(bfn.indexOf("'mavuno-backup-' + todayISO() + '.txt'") !== -1, 'backupFileName must build mavuno-backup-YYYY-MM-DD.txt from todayISO()');
  const bbt = fnBody(app, 'buildBackupText');
  ok(/app:\s*'Mavuno'/.test(bbt) && /version:\s*3/.test(bbt) && /exportedAt:\s*new Date\(\)\.toISOString\(\)/.test(bbt), 'buildBackupText must write app Mavuno, version 3 and an exportedAt timestamp');
  ok(/prices:\s*state\.prices/.test(bbt) && /posts:\s*state\.posts/.test(bbt) && /harvests:\s*state\.harvests/.test(bbt) && /sales:\s*state\.sales/.test(bbt) && /plantings:\s*state\.plantings/.test(bbt) && /buyers:\s*state\.buyers/.test(bbt), 'the backup must hold prices, posts, harvests, sales, plantings and buyers');
  ok(/settings:\s*\{\s*lang:\s*state\.lang,\s*textSize:\s*state\.textSize,\s*welcome:/.test(bbt) && /region:\s*state\.region/.test(bbt) && /market:\s*state\.market/.test(bbt), 'the backup settings must hold language, text size, welcome, region and market');
  ok(bbt.indexOf('queue') === -1 && bbt.indexOf('state.queue') === -1, 'the backup must not include the offline queue');
  const pb = fnBody(app, 'parseBackup');
  ok(pb.indexOf('JSON.parse(raw)') !== -1 && pb.indexOf('catch (e) { return null; }') !== -1, 'parseBackup must return null when the text is not JSON');
  ok(/parsed\.app !== 'Mavuno'/.test(pb) && /parsed\.version !== 1 && parsed\.version !== 2 && parsed\.version !== 3/.test(pb), 'parseBackup must accept only app Mavuno and version 1, 2 or 3');
  ok(/Array\.isArray\(d\.prices\)/.test(pb) && /Array\.isArray\(d\.posts\)/.test(pb) && /Array\.isArray\(d\.harvests\)/.test(pb), 'a backup must carry prices, posts and harvests arrays');
  ok(/parsed\.version >= 2 && \(!Array\.isArray\(d\.sales\) \|\| !Array\.isArray\(d\.plantings\)\)/.test(pb), 'version 2 and 3 must also carry sales and plantings arrays');
  ok(/d\.settings/.test(pb) && /typeof d\.settings !== 'object'/.test(pb), 'a backup must carry a settings object');
  ok(/sanitizePrices\(d\.prices\)/.test(pb) && /sanitizePosts\(d\.posts\)/.test(pb) && /sanitizeHarvest\(o\)/.test(pb) && /sanitizeSale\(o\)/.test(pb) && /sanitizePlanting\(o\)/.test(pb), 'parseBackup must run every list through the existing sanitizers');
  ok(/exportedAt\.slice\(0, 10\)/.test(pb) && /parseISODate\(exportedAt\)/.test(pb), 'the backup date must come from exportedAt and be a real ISO date');
  ok(pb.indexOf('localStorage') === -1 && pb.indexOf('setItem') === -1, 'parseBackup must not write anything to storage');
  const mbl = fnBody(app, 'mergeBackupList');
  ok(/seen\[key\]/.test(mbl) && /item\.id/.test(mbl) && /JSON\.stringify\(item\)/.test(mbl), 'mergeBackupList must dedupe by id (falling back to the item JSON)');
  const ab = fnBody(app, 'applyBackup');
  ok(/mode === 'replace'/.test(ab) && /mergeBackupList\(state\.prices, d\.prices\)/.test(ab) && /mergeBackupList\(state\.posts, d\.posts\)/.test(ab) && /mergeBackupList\(state\.plantings, d\.plantings\)/.test(ab), 'applyBackup must merge each list by id unless the mode is replace');
  ok(/replace \? backup\.settings : \{ lang: state\.lang, textSize: state\.textSize/.test(ab), 'merge must keep the phone\'s own settings; replace must use the backup settings');
  ok(/previous\[k\] = window\.localStorage\.getItem\(k\)/.test(ab) && /setItem\(k, previous\[k\]\)/.test(ab) && /removeItem\(k\)/.test(ab) && /status: 'storage'/.test(ab), 'applyBackup must save the old values and roll back when storage throws');
  ok(/applyLanguage\(\)/.test(ab) && /applyTextSize\(\)/.test(ab), 'applyBackup must apply the restored language and text size');
  const hbc = fnBody(app, 'handleBackupCreate');
  ok(/buildBackupText\(\)/.test(hbc) && /backupFileName\(\)/.test(hbc) && /saveBackupFile\(text, name\)/.test(hbc) && /t\('backup\.fileReady', \{ file: name, n:/.test(hbc), 'handleBackupCreate must fill the box, save the file and announce backup.fileReady with {file} and {n}');
  const sbf = fnBody(app, 'saveBackupFile');
  ok(/navigator\.canShare/.test(sbf) && /navigator\.share\(/.test(sbf) && /new File\(\[text\], name/.test(sbf), 'saveBackupFile must try the phone share sheet with a real file first');
  ok(/new Blob\(\[text\]/.test(sbf) && /URL\.createObjectURL\(/.test(sbf) && /a\.download = name/.test(sbf) && /a\.click\(\)/.test(sbf), 'saveBackupFile must fall back to a plain text file download');
  const obr = fnBody(app, 'openBackupRestore');
  ok(/els\.backupMerge\.checked = true/.test(obr) && /els\.backupReplace\.checked = false/.test(obr), 'openBackupRestore must start with Merge checked and Replace unchecked');
  ok(/t\('backup\.confirmLead', \{[\s\S]*?n: String\(backup\.counts\.total\)/.test(obr) && /date: backup\.date \? fmtDate\(backup\.date\) : t\('backup\.noDate'\)/.test(obr), 'the dialog must say how many items and the backup date (or that the date is unknown)');
  ok(/els\.backupRestoreCancel \|\| els\.backupRestoreClose/.test(obr) && /focus\(/.test(obr), 'the dialog must put initial focus on "Keep my current data"');
  ok(obr.indexOf('applyBackup') === -1 && obr.indexOf('setItem') === -1, 'opening the dialog must not change any data');
  const cbr = fnBody(app, 'closeBackupRestore');
  ok(/state\.restoreParsed = null/.test(cbr) && /target\.focus/.test(cbr) && /state\.restoreReturn/.test(cbr), 'closing the dialog must clear the pending backup and return focus');
  const cfr = fnBody(app, 'confirmBackupRestore');
  ok(/els\.backupReplace && els\.backupReplace\.checked\) \? 'replace' : 'merge'/.test(cfr), 'confirmBackupRestore must read the chosen mode, defaulting to merge');
  ok(/t\('backup\.replaced', \{ n: String\(r\.total\) \}\)/.test(cfr) && /t\('backup\.merged', \{ added: String\(r\.added\), kept: String\(r\.kept\) \}\)/.test(cfr), 'confirmBackupRestore must announce backup.merged or backup.replaced with the real counts');
  ok(/els\.backupIn\.value = ''/.test(cfr) && /els\.backupInStatus\.hidden = false/.test(cfr), 'confirmBackupRestore must clear the box and show the polite result line');
  const hbi = fnBody(app, 'handleBackupImport');
  ok(/parseBackup\(text\)/.test(hbi) && /t\('backup\.notBackup'\)/.test(hbi) && /els\.backupInError\.hidden = false/.test(hbi), 'handleBackupImport must say backup.notBackup for anything that is not a Mavuno backup');
  ok(hbi.indexOf('applyBackup') === -1 && hbi.indexOf('restoreBackup') === -1 && hbi.indexOf('setItem') === -1, 'handleBackupImport must never write data before the user confirms');
  const hbp = fnBody(app, 'handleBackupPick');
  ok(/els\.backupFile\.click\(\)/.test(hbp), 'handleBackupPick must open the hidden file input');
  const hbf = fnBody(app, 'handleBackupFileChange');
  ok(/new FileReader\(\)/.test(hbf) && /reader\.readAsText\(file\)/.test(hbf) && /handleBackupImport\(\)/.test(hbf) && /t\('backup\.fileErr'\)/.test(hbf), 'handleBackupFileChange must read the picked file as text and hand it to handleBackupImport');
  const hbcopy = fnBody(app, 'handleBackupCopy');
  ok(/t\('backup\.copied'\)/.test(hbcopy) && /copyText\(text\)/.test(hbcopy), 'handleBackupCopy must copy the backup text and announce backup.copied');
  const ams = fnBody(app, 'activeModalSheet');
  ok(/state\.restoreParsed && els\.backupRestore && !els\.backupRestore\.hidden\).*return els\.backupRestore;/.test(ams), 'activeModalSheet must include the restore dialog so Tab is trapped in it');
  ok(/sheetFocusables\(sheet\)/.test(fnBody(app, 'trapTabInSheet')) && /active === first/.test(fnBody(app, 'trapTabInSheet')), 'trapTabInSheet must keep trapping Tab in the active sheet');
  const keyStart = app.indexOf("document.addEventListener('keydown'");
  const keyH = app.slice(keyStart, app.indexOf("document.addEventListener('click'", keyStart));
  ok(/if \(state\.restoreParsed && els\.backupRestore && !els\.backupRestore\.hidden\) \{\s*\n\s*event\.preventDefault\(\);\s*\n\s*closeBackupRestore\(true\);\s*\n\s*return;\s*\n\s*\}/.test(keyH), 'Escape must close the restore dialog and return focus');
  const bind = fnBody(app, 'bindEvents');
  ['backupPick', 'backupFile', 'backupRestoreCancel', 'backupRestoreClose', 'backupRestoreConfirm'].forEach(function (id) {
    ok(new RegExp("els\\." + id + "\\)?[^\\n]*addEventListener\\('(click|change)'").test(bind), 'bindEvents must wire #' + id);
  });
  const ce = fnBody(app, 'cacheElements');
  ['backupPick', 'backupFile', 'backupRestore', 'backupRestoreBody', 'backupRestoreClose', 'backupRestoreCancel', 'backupRestoreConfirm', 'backupRestoreError', 'backupMerge', 'backupReplace'].forEach(function (id) {
    ok(new RegExp("els\\." + id + " = \\$\\('" + id + "'\\)").test(ce), 'cacheElements must cache #' + id);
  });

  /* ---------------- Round 22: markup in index.html ---------------- */
  section('backup-html');
  const iAbout = html.indexOf('<section id="view-about"'), iHarvest = html.indexOf('<section id="view-harvest"'), iSave = html.indexOf('<section id="view-save"'), iCard = html.indexOf('<section id="backupCard"'), iDraft = html.indexOf('id="draftNotice"');
  ok(iAbout !== -1 && iHarvest !== -1 && iSave !== -1 && iCard > iAbout && iCard < iDraft, 'the backup card must sit inside the About view, before the draft notice (got card at ' + iCard + ', About at ' + iAbout + ', draft notice at ' + iDraft + ')');
  ok(iHarvest < iSave && iSave < iAbout && html.slice(iHarvest, iSave).indexOf('backupCard') === -1, 'the backup card must no longer sit in the Harvest view');
  ok(/<section id="backupCard" class="card backup-card" aria-labelledby="backupTitle">\s*\n\s*<h2 id="backupTitle">/.test(html), 'the backup card must be a section labelled by its h2 #backupTitle');
  ok(/<button id="backupCreate" type="button" class="btn btn-primary">[\s\S]{0,700}?data-i18n="backup\.fileBtn"/.test(html), '#backupCreate must be a real type=button with the backup.fileBtn label');
  ok(/<button id="backupCopy" type="button" class="btn btn-secondary">[\s\S]{0,700}?data-i18n="backup\.copy"/.test(html), '#backupCopy must be a real type=button with the backup.copy label');
  ok(/<p class="success" id="backupOutStatus" role="status" aria-live="polite" hidden><\/p>/.test(html), '#backupOutStatus must be a polite live region, hidden until a file is made');
  ok(/<textarea id="backupOut" rows="4" readonly data-i18n-ph="backup\.exportPh"/.test(html), '#backupOut must be a read-only textarea with the backup.exportPh placeholder');
  ok(/<label for="backupOut" data-i18n="backup\.exportLabel">/.test(html) && /<label for="backupIn" data-i18n="backup\.importLabel">/.test(html), 'both backup boxes must have a real label');
  ok(/<h3 class="backup-subtitle" data-i18n="backup\.restoreTitle">/.test(html), 'the restore part must start with an h3 heading (backup.restoreTitle)');
  ok(/<textarea id="backupIn" rows="4" data-i18n-ph="backup\.importPh"/.test(html), '#backupIn must be a textarea with the backup.importPh placeholder');
  ok(/<input id="backupFile" class="backup-file-input" type="file" accept="\.txt,text\/plain,\.json,application\/json" tabindex="-1" aria-hidden="true">/.test(html), '#backupFile must be a hidden file input kept out of the Tab order');
  ok(/<button id="backupPick" type="button" class="btn btn-secondary btn-block">[\s\S]{0,700}?data-i18n="backup\.pickBtn"/.test(html), '#backupPick must be a real type=button with the backup.pickBtn label');
  ok(/<button id="backupImport" type="button" class="btn btn-secondary btn-block">[\s\S]{0,700}?data-i18n="backup\.restoreBtn"/.test(html), '#backupImport must be a real type=button with the backup.restoreBtn label');
  ok(/<p class="success" id="backupInStatus" role="status" aria-live="polite" hidden><\/p>/.test(html), '#backupInStatus must be a polite live region');
  ok(/<p class="error" id="backupInError" role="alert" hidden><\/p>/.test(html), '#backupInError must be a hidden alert line');
  ['backupCard', 'backupTitle', 'backupCreate', 'backupCopy', 'backupOut', 'backupOutStatus', 'backupIn', 'backupFile', 'backupPick', 'backupImport', 'backupInStatus', 'backupInError', 'backupRestore', 'backupRestoreTitle', 'backupRestoreBody', 'backupRestoreClose', 'backupMerge', 'backupReplace', 'backupRestoreCancel', 'backupRestoreConfirm', 'backupRestoreError'].forEach(function (id) {
    ok((html.match(new RegExp('id="' + id + '"', 'g')) || []).length === 1, 'index.html must contain exactly one #' + id);
  });
  const dlgStart = html.indexOf('<div id="backupRestore"');
  const dlg = dlgStart === -1 ? '' : html.slice(dlgStart, html.indexOf('<div id="priceShare"', dlgStart));
  ok(/<div id="backupRestore" class="easy-backdrop sale-delete-backdrop planting-sheet-backdrop" hidden>/.test(html), '#backupRestore must be a hidden easy-backdrop dialog');
  ok(/<div class="easy-sheet sale-delete-sheet restore-sheet" role="dialog" aria-modal="true" aria-labelledby="backupRestoreTitle" aria-describedby="backupRestoreBody">/.test(dlg), 'the restore sheet must be a modal dialog labelled and described by its title and body');
  ok(/<h2 id="backupRestoreTitle" data-i18n="backup\.confirmTitle">/.test(dlg) && /<p id="backupRestoreBody" class="sale-delete-body"><\/p>/.test(dlg), 'the dialog needs its h2 title and body paragraph');
  ok(/<fieldset class="restore-modes">\s*\n\s*<legend data-i18n="backup\.modeLegend">/.test(dlg), 'the two modes must sit in a fieldset with a legend');
  ok(/<label class="restore-mode-option" for="backupMerge">\s*\n\s*<input id="backupMerge" name="restoreMode" type="radio" value="merge" checked>/.test(dlg), 'Merge (with id backupMerge) must be the checked default radio');
  ok(/<label class="restore-mode-option" for="backupReplace">\s*\n\s*<input id="backupReplace" name="restoreMode" type="radio" value="replace">/.test(dlg), 'Replace must be an unchecked radio in the same group');
  ok(/<strong data-i18n="backup\.modeMerge">/.test(dlg) && /<span class="help" data-i18n="backup\.modeMergeHint">/.test(dlg) && /<strong data-i18n="backup\.modeReplace">/.test(dlg) && /<span class="help" data-i18n="backup\.modeReplaceHint">/.test(dlg), 'each mode needs its label and a plain explanation');
  ok(/<p class="error" id="backupRestoreError" role="alert" hidden><\/p>/.test(dlg), 'the dialog needs a hidden alert line for storage errors');
  ok(/<button type="button" id="backupRestoreCancel" class="btn btn-secondary btn-block" data-i18n="backup\.keep">/.test(dlg), '"Keep my current data" must be a real secondary button in the dialog');
  ok(/<button type="button" id="backupRestoreConfirm" class="btn btn-primary btn-block" data-i18n="backup\.confirmBtn">/.test(dlg), 'the confirm button must be a real primary button in the dialog');
  ok(dlg.indexOf('backupRestoreCancel') < dlg.indexOf('backupRestoreConfirm'), '"Keep my current data" must come before the confirm button');
  ok(!/onclick=|onchange=/i.test(dlg) && !/<button[^>]*id="backup(?:Create|Copy|Pick|Import)"[^>]*onclick/i.test(html), 'the backup controls must not carry inline handlers');

  /* ---------------- Round 22: CSS sizes and contrast ---------------- */
  section('backup-css');
  ok(css.indexOf('/* Round 22: backup and restore */') !== -1, 'styles.css must carry the Round 22 section comment');
  const r22css = css.slice(css.indexOf('/* Round 22: backup and restore */'));
  ok(/\.backup-file-input \{\s*\n\s*position: absolute;\s*\n\s*width: 1px;\s*\n\s*height: 1px;[\s\S]*?clip: rect\(0 0 0 0\);[\s\S]*?white-space: nowrap;/.test(r22css), 'the file input must be visually hidden like .sr-only');
  const modeBlock = (r22css.match(/\.restore-mode-option \{[^}]*\}/) || [''])[0];
  ok(/min-height: 48px;/.test(modeBlock) && /display: flex;/.test(modeBlock) && /cursor: pointer;/.test(modeBlock) && /border: 2px solid var\(--line\);/.test(modeBlock), 'each restore mode row must be a 48 px tall, pointer, bordered row');
  ok(/\.restore-mode-option input \{\s*\n\s*width: 24px;\s*\n\s*height: 24px;/.test(r22css), 'the mode radios must be 24 px');
  ok(/\.restore-mode-option:has\(input:checked\) \{\s*\n\s*border-color: var\(--focus\);\s*\n\}/.test(r22css), 'the checked mode row must show a focus-coloured border');
  const btnBlock = (cssNoComments.match(/(?:^|\n)\.btn \{([^}]*)\}/) || ['', ''])[1];
  const btnMinH = Number((btnBlock.match(/min-height:\s*(\d+)px/) || [])[1] || 0);
  ok(btnMinH >= 48, 'the shared .btn rule must keep a minimum height of at least 48 px (is ' + btnMinH + ' px)');
  ok(/\.btn-block \{[^}]*width: 100%;/.test(css) && /\.backup-card \.btn-block \{\s*\n\s*margin-top: 0\.6rem;\s*\n\}/.test(r22css), 'the block buttons must be full width with breathing room');
  ok(/:focus-visible \{\s*\n\s*outline: 3px solid var\(--focus\);\s*\n\s*outline-offset: 2px;\s*\n\}/.test(css) && /\.easy-sheet :focus-visible \{\s*\n\s*outline-color: var\(--focus\);/.test(css), 'the restore dialog must inherit the 3 px blue focus ring');
  const cPaper = cssVar(css, 'paper'), cInk = cssVar(css, 'ink'), cMuted = cssVar(css, 'muted'), cRed = cssVar(css, 'red'), cRedSoft = cssVar(css, 'red-soft'), cAmberSoft = cssVar(css, 'amber-soft'), cGreen25 = cssVar(css, 'green-25'), cBlueSoft = cssVar(css, 'blue-soft'), cBlueInk = cssVar(css, 'blue-ink'), cLine = cssVar(css, 'line');
  const succ = (css.match(/\.success \{[^}]*color:\s*(#[0-9a-fA-F]{6});/) || [])[1] || '';
  const succBg = (css.match(/\.success \{[^}]*background:\s*(#[0-9a-fA-F]{6});/) || [])[1] || '';
  [['ink on paper', cInk, cPaper, 4.5], ['muted help text on paper', cMuted, cPaper, 4.5], ['muted help text on green-25', cMuted, cGreen25, 4.5], ['error text on red-soft', cRed, cRedSoft, 4.5], ['error text on paper', cRed, cPaper, 4.5],
    ['success text on its background', succ, succBg, 4.5], ['success text on paper', succ, cPaper, 4.5], ['ink on amber-soft (privacy note)', cInk, cAmberSoft, 4.5], ['blue-ink on blue-soft (privacy note)', cBlueInk, cBlueSoft, 4.5],
    ['ink on green-25 mode hover', cInk, cGreen25, 4.5], ['focus ring on paper', FOCUS, cPaper, 3], ['focus ring on green-25', FOCUS, cGreen25, 3], ['focus-on-dark on top bar', FOCUS_DARK, cssVar(css, 'green-800'), 3]
  ].forEach(function (t) {
    const r = ratioHex(t[1], t[2]);
    ok(r >= t[3], 'Round 22 contrast: ' + t[0] + ' ' + t[1] + ' vs ' + t[2] + ' must reach ' + t[3] + ':1 (is ' + round2(r) + ')');
  });
  ok(cLine.length > 0, 'the --line colour must stay defined for the mode row borders');

  /* ---------------- Round 22: strings in all 7 languages ---------------- */
  section('backup-strings');
  ok(!!STR.en.backup && !!STR.sw.backup, 'STRINGS must keep en.backup and sw.backup groups');
  ok(STR.en.backup.fileBtn === 'Back up my data', 'English backup.fileBtn must be "Back up my data" (got ' + JSON.stringify(STR.en.backup.fileBtn) + ')');
  ok(STR.en.backup.notBackup === 'This is not a Mavuno backup. Nothing was changed.', 'English backup.notBackup must say plainly it is not a Mavuno backup (got ' + JSON.stringify(STR.en.backup.notBackup) + ')');
  ok(STR.en.backup.keep === 'Keep my current data', 'English backup.keep must be "Keep my current data" (got ' + JSON.stringify(STR.en.backup.keep) + ')');
  ok(STR.en.backup.modeMerge === 'Merge with my data' && STR.en.backup.modeReplace === 'Replace my data', 'English mode labels must be "Merge with my data" and "Replace my data"');
  ok(STR.en.backup.pickBtn === 'Pick a backup file' && STR.en.backup.restoreBtn === 'Restore my data' && STR.en.backup.confirmBtn === 'Restore backup', 'English pick/restore/confirm labels must use the agreed words');
  ok(STR.sw.backup.fileBtn === 'Hifadhi data yangu' && STR.sw.backup.keep === 'Weka data yangu ya sasa' && STR.sw.backup.restoreBtn === 'Rejesha data yangu', 'Kiswahili labels must be translated');
  LANGS.forEach(function (lang) {
    const pack = packFor(lang);
    BACKUP_ALL.forEach(function (k) {
      const v = lookup(pack, 'backup.' + k);
      ok(typeof v === 'string' && v.trim().length >= 2, lang + ': backup.' + k + ' must be a non-empty string');
      ok(placeholderNames(v) === placeholderNames(lookup(STR.en, 'backup.' + k)), lang + ': backup.' + k + ' must keep the same placeholders as English (' + placeholderNames(lookup(STR.en, 'backup.' + k)) + ')');
    });
    if (lang !== 'en') {
      BACKUP_NEW.concat(REWRITTEN).forEach(function (k) {
        ok(String(lookup(pack, 'backup.' + k)) !== String(lookup(STR.en, 'backup.' + k)), lang + ': backup.' + k + ' must be translated, not left in English');
      });
    }
    if (DRAFT.indexOf(lang) !== -1) {
      BACKUP_NEW.forEach(function (k) {
        ok(String(lookup(pack, 'backup.' + k)) !== String(lookup(STR.sw, 'backup.' + k)), lang + ': draft backup.' + k + ' must differ from Kiswahili');
      });
    }
    BACKUP_ALL.forEach(function (k) {
      const v = String(lookup(pack, 'backup.' + k));
      ok(!/TODO|FIXME|XXX|lorem/i.test(v), lang + ': backup.' + k + ' must not hold a placeholder note');
    });
  });

  /* ---------------- Round 22: draft review list ---------------- */
  section('backup-drafts');
  const man = PACK_CTX.DRAFT_REVIEW_ROUND22;
  ok(!!man && man.group === 'backup', 'lang-packs.js must define DRAFT_REVIEW_ROUND22 for the backup group');
  ok((packsTxt.match(/var DRAFT_REVIEW_ROUND22 = /g) || []).length === 1, 'DRAFT_REVIEW_ROUND22 must be defined exactly once');
  const wantKeys = BACKUP_NEW.map(function (k) { return 'backup.' + k; });
  DRAFT.forEach(function (code) {
    const list = man && man.added && man.added[code];
    ok(Array.isArray(list) && list.length === 20, 'DRAFT_REVIEW_ROUND22.added.' + code + ' must list the 20 new keys');
    ok(Array.isArray(list) && wantKeys.every(function (k) { return list.indexOf(k) !== -1; }), 'DRAFT_REVIEW_ROUND22.added.' + code + ' must name every new backup.* key');
  });
  ok(nativeWord(man && man.note), 'DRAFT_REVIEW_ROUND22.note must say the drafts need a native speaker');
  ok(reviewMd.length > 200, 'reports/draft-review-round22.md must exist');
  BACKUP_NEW.forEach(function (k) {
    ok(reviewMd.indexOf('backup.' + k) !== -1, 'reports/draft-review-round22.md must list backup.' + k);
  });
  DRAFT.concat(['English', 'Kiswahili']).forEach(function (n) {
    ok(reviewMd.indexOf(n) !== -1, 'reports/draft-review-round22.md must mention ' + n);
  });
  ok(/native speaker/i.test(reviewMd) && /\{file\}/.test(reviewMd) && /\{added\}/.test(reviewMd) && /\{kept\}/.test(reviewMd), 'the draft review must ask for a native speaker and list the placeholders');

  /* ---------------- cache, snapshot, APK, offline ---------------- */
  section('offline-build');
  ok(new RegExp("var CACHE_NAME = '" + CACHE + "';").test(sw), 'sw.js CACHE_NAME must be ' + CACHE);
  ok(sw.indexOf('mavuno-v21') === -1, 'sw.js must not keep the old mavuno-v21 cache name');
  const shellM = sw.match(/var APP_SHELL = \[([\s\S]*?)\];/);
  const shellList = shellM ? (shellM[1].match(/'[^']+'/g) || []).map(function (s) { return s.slice(1, -1); }) : [];
  ok(shellList.length === 11 && SHELL.every(function (s) { return shellList.indexOf(s) !== -1; }), 'APP_SHELL must keep the same 11 files');
  ok(snapshot.length === SNAPSHOT_BYTES && sha256(snapshot) === SNAPSHOT_SHA, 'prices-snapshot.js must be unchanged (' + snapshot.length + ' bytes, ' + sha256(snapshot).slice(0, 12) + '...)');
  ok(fs.existsSync('download/Mavuno.apk') && sha256(fs.readFileSync('download/Mavuno.apk')) === APK_SHA, 'download/Mavuno.apk must be the version 1.3 build');
  ok(offlineBuf.length === OFFLINE_BYTES, 'download/mavuno-offline.html must be ' + OFFLINE_BYTES + ' bytes (got ' + offlineBuf.length + ')');
  ok(sha256(offlineBuf) === OFFLINE_SHA, 'download/mavuno-offline.html SHA-256 must be ' + OFFLINE_SHA + ' (got ' + sha256(offlineBuf) + ')');
  ok(offline.indexOf('id="backupRestore"') !== -1 && offline.indexOf('id="backupCard"') !== -1 && offline.indexOf('mavuno-backup-') !== -1 && offline.indexOf('restore-mode-option') !== -1, 'the one-file offline app must contain the new backup card, restore dialog, file name and CSS');
  ok(offline.indexOf('Back up my data') !== -1 && offline.indexOf('Keep my current data') !== -1 && offline.indexOf('This is not a Mavuno backup. Nothing was changed.') !== -1, 'the offline app must contain the new English backup words');
  ok(!/src="(?:app|lang-packs)\.js"|href="styles\.css"/.test(offline), 'the offline file must stay self-contained (no external app.js / lang-packs.js / styles.css links)');
  const chk1 = spawnSync('python3', ['scripts/build_offline.py', '--check'], { encoding: 'utf8', timeout: 30000 });
  ok(chk1.status === 0, 'python3 scripts/build_offline.py --check must pass (' + String(chk1.stdout || chk1.stderr || '').trim().slice(0, 160) + ')');
  const chk2 = spawnSync('python3', ['scripts/update_prices.py', '--check'], { encoding: 'utf8', timeout: 30000 });
  ok(chk2.status === 0, 'python3 scripts/update_prices.py --check must pass (' + String(chk2.stdout || chk2.stderr || '').trim().slice(0, 160) + ')');
  ok(!fs.readdirSync('scripts').some(function (f) { return /^\.?tmp/i.test(f) || /\.tmp$/i.test(f); }), 'scripts/ must hold no temp files');
  ok(!fs.existsSync('tools'), 'no leftover tools/ folder');

  /* ---------------- README and EXPORT ---------------- */
  section('docs');
  ok(/## Round 22 \(22 December 2026\):/.test(readme), 'README must have a "## Round 22 (22 December 2026):" section');
  const r22sec = docSection(readme, 'Round 22');
  [['Back up my data', 'Back up my data'], ['Restore my data', 'Restore my data'], ['Keep my current data', 'Keep my current data'], ['Merge with my data', 'Merge with my data'], ['Replace my data', 'Replace my data'],
    ['mavuno-backup-YYYY-MM-DD.txt', 'the file name'], ['version 2', 'backup version 2'], ['mavuno-v22', 'the Round 22 cache name'], ['757,201', 'the Round 22 offline size'], ['28f01e868b011e2598eb81f57d879e6cf1a1d3674868a954207634743164a52f', 'the Round 22 offline SHA-256'],
    ['r22-check.js', 'the check script'], ['--no-browser', '--no-browser'], ['--lang', '--lang'], ['draft-review-round22.md', 'the draft review doc'], ['Not verified', 'an honest not-verified list'],
    ['320', '320 px'], ['seven languages', 'seven languages'], ['x-largest', 'x-largest text'], ['48 px', '48 px targets'], ['contrast', 'contrast'], ['keyboard', 'keyboard'], ['screen reader', 'screen reader'],
    ['Escape', 'Escape'], ['Enter', 'Enter'], ['Space', 'Space'], ['draft', 'draft languages'], ['20 new', 'the 20 new strings'], ['offline', 'offline use']
  ].forEach(function (pair) {
    ok(r22sec.indexOf(pair[0]) !== -1, 'README Round 22 section must mention ' + pair[1] + ' ("' + pair[0] + '")');
  });
  ok(/r22 \d[\d,]*\/\d[\d,]*/.test(r22sec), 'README Round 22 section must quote the r22 check count as "r22 N/N"');
  ok(readme.indexOf('| `mavuno-offline.html` | 808,242 bytes |') !== -1, 'the README file table must show mavuno-offline.html at 808,242 bytes');
  ok(readme.indexOf('## Checksums (final build, Round 23)') !== -1, 'the README checksum heading must be "## Checksums (final build, Round 23)"');
  ok(readme.indexOf('SHA-256  mavuno-offline.html  ' + OFFLINE_SHA) !== -1, 'the README checksum block must list the new offline SHA-256');
  ok(/APK is now \*\*version 1\.3 \(versionCode 4\)\*\*, 238,449 bytes/.test(readme), 'the APK note must state the APK is now version 1.3 (versionCode 4), 238,449 bytes');
  ok(readme.indexOf('SHA-256  Mavuno.apk            ' + APK_SHA) !== -1, 'the README checksum block must keep the version 1.3 APK SHA-256');
  ok(exportMd.indexOf('Rounds 9–22') !== -1 || exportMd.indexOf('Rounds 9-22') !== -1 || exportMd.indexOf('Rounds 9–23') !== -1 || exportMd.indexOf('Rounds 9-23') !== -1, 'EXPORT.md must cover Rounds 9–22');
  ok(exportMd.indexOf('Round 22') !== -1 && exportMd.indexOf('scripts/r22-check.js') !== -1 && exportMd.indexOf('reports/draft-review-round22.md') !== -1, 'EXPORT.md must list the Round 22 script and draft review');
  ok(exportMd.indexOf('round22') !== -1, 'EXPORT.md must mention the round22 evidence folder/files');
  ok(exportMd.indexOf('808,242') !== -1 && exportMd.indexOf(OFFLINE_SHA) !== -1 && exportMd.indexOf(CACHE) !== -1, 'EXPORT.md must quote the new offline size, SHA-256 and cache name');
  const finalTbl = exportMd.slice(exportMd.indexOf('Final counts for this build'));
  ok(finalTbl.length > 0, 'EXPORT.md must hold the "Final counts for this build" table');
  ['r8', 'r9', 'r10', 'r11', 'r12', 'r14', 'r15', 'r16', 'r17', 'r18', 'r19', 'r20', 'r21', 'r22'].forEach(function (n) {
    ok(new RegExp('\\|\\s*' + n + '\\s*\\|').test(finalTbl), 'the EXPORT final counts table must have a row for ' + n);
  });
  ok(/r22-check\.js/.test(finalTbl) && finalTbl.indexOf('r22') !== -1, 'the EXPORT final counts table must describe r22');
}

function nativeWord(s) {
  return /native speaker/i.test(String(s || ''));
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
      id, hidden: false, textContent: '', innerHTML: '', value: '', className: '', style: {}, dataset: {}, files: null,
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
    'backupRestore', 'backupRestoreTitle', 'backupRestoreBody', 'backupRestoreClose', 'backupRestoreCancel', 'backupRestoreConfirm', 'backupRestoreError', 'backupMerge', 'backupReplace'
  ].forEach(function (id) { registry.set(id, makeEl(id)); });
  ['sellStore', 'easyRead', 'langModal', 'saleDelete', 'priceShare', 'plantingEdit', 'plantingDelete', 'backupRestore'].forEach(function (id) { registry.get(id).hidden = true; });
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
  const K = { prices: 'mavuno.v1.prices', posts: 'mavuno.v1.posts', harvests: 'mavuno.v1.harvests', sales: 'mavuno.v1.sales', plantings: 'mavuno.v1.plantings', lang: 'mavuno.v1.lang', textSize: 'mavuno.v1.textSize', welcome: 'mavuno.v1.welcome', region: 'mavuno.v1.region', market: 'mavuno.v1.market' };
  const today = sb.run('todayISO()');
  const ago = function (n) { return sb.run('addDaysISO(' + JSON.stringify(today) + ', ' + (-n) + ')'); };
  /* isolate the backup rules from the big screen renderers (which the browser part covers) */
  sb.run('var __calls = []; applyLanguage = function () { __calls.push("lang"); }; applyTextSize = function () { __calls.push("size"); }; setTab = function (tab) { __calls.push("tab:" + tab); };');
  const price = function (id, crop, p, day) { return { id: id, crop: crop, unit: 'kg', market: 'Nakuru', price: p, size: '', date: ago(day), enteredAt: 1000 + day, region: 'ke', currency: 'KES' }; };
  const P1 = price('pr-a1', 'maize', 55, 2), P2 = price('pr-b2', 'tomato', 90, 3), P3 = price('pr-c3', 'maize', 60, 1);
  const POST1 = { id: 's-a1', food: 'maize', qty: '2 bags', place: 'Nakuru', phone: '0712345678', contact: '', pickup: '', postedAt: Date.now() - 3600000, shared: false, collected: false };
  const HARV1 = { id: 'h-a1', crop: 'maize', qty: 50, unit: 'kg', date: ago(4), condition: 'dry', checks: {}, createdAt: 1111 };
  const SALE1 = { id: 'sa-a1', crop: 'maize', kg: 100, price: 55, date: ago(5), at: 2222 };
  const PLANT1 = { id: 'pl-a1', crop: 'maize', date: ago(100), customDays: null, at: 1 };
  const D6 = { prices: [P1, P2], posts: [POST1], harvests: [HARV1], sales: [SALE1], plantings: [PLANT1] };
  function reset(lang, extra) {
    sb.run('state.lang = ' + JSON.stringify(lang || 'en') + '; state.textSize = "normal"; state.welcome = true; state.region = "ke"; state.market = "Nakuru"; state.tab = "about"; state.restoreParsed = null; state.restoreReturn = null; state.buyers = []; state.prices = []; state.posts = []; state.harvests = []; state.sales = []; state.plantings = []; __calls = [];');
    sb.run('window.localStorage.setItem("mavuno.v1.lang", ' + JSON.stringify(lang || 'en') + '); window.localStorage.setItem("mavuno.v1.textSize", "normal"); window.localStorage.setItem("mavuno.v1.region", "ke"); window.localStorage.setItem("mavuno.v1.market", "Nakuru"); window.localStorage.setItem("mavuno.v1.welcome", "1"); ["prices","posts","harvests","sales","plantings"].forEach(function (k) { window.localStorage.removeItem("mavuno.v1." + k); });');
    sb.run('window.localStorage.removeItem("mavuno.v1.buyers");');
    sb.el('backupRestore').hidden = true; sb.el('backupRestoreBody').textContent = ''; sb.el('backupMerge').checked = false; sb.el('backupReplace').checked = false;
    sb.el('backupIn').value = ''; sb.el('backupInError').hidden = true; sb.el('backupInError').textContent = ''; sb.el('backupInStatus').hidden = true; sb.el('backupInStatus').textContent = '';
    sb.el('backupOut').value = ''; sb.el('backupOutStatus').hidden = true; sb.el('backupOutStatus').textContent = ''; sb.el('backupFile').files = null;
    sb.el('backupImport')._focusCount = 0; sb.el('backupRestoreCancel').focus(); sb.el('backupRestoreCancel')._focusCount = 0;
    if (extra) Object.keys(extra).forEach(function (k) { sb.run('state.' + k + ' = ' + JSON.stringify(extra[k]) + ';'); });
  }
  function setState(d) {
    ['prices', 'posts', 'harvests', 'sales', 'plantings'].forEach(function (k) {
      sb.run('state.' + k + ' = ' + JSON.stringify(d[k] || []) + ';');
      sb.run('window.localStorage.setItem(' + JSON.stringify(K[k]) + ', JSON.stringify(state.' + k + '));');
    });
  }
  function snap() {
    const o = {};
    [K.prices, K.posts, K.harvests, K.sales, K.plantings, K.lang, K.textSize, K.region, K.market, K.welcome].forEach(function (k) { o[k] = sb.store.has(k) ? sb.store.get(k) : null; });
    return JSON.stringify(o);
  }
  function makeBackup(data, exportedAt, lang, extraSettings) {
    return JSON.stringify({
      app: 'Mavuno', version: 2, exportedAt: exportedAt || (today + 'T09:30:00.000Z'),
      data: Object.assign({ prices: data.prices || [], posts: data.posts || [], harvests: data.harvests || [], sales: data.sales || [], plantings: data.plantings || [] },
        { settings: Object.assign({ lang: lang || 'en', textSize: 'normal', welcome: '1', region: 'ke', market: 'Nakuru' }, extraSettings || {}) })
    });
  }
  const GOOD = makeBackup(D6);
  const DURING = ago(2);

  /* ---- 1. build the backup ---- */
  section('sandbox-build');
  reset('en'); setState(D6);
  const built = sb.run('buildBackupText()');
  let builtObj = null;
  try { builtObj = JSON.parse(built); } catch (e) { builtObj = null; }
  ok(!!builtObj && builtObj.app === 'Mavuno' && builtObj.version === 3 && Array.isArray(builtObj.data.buyers), 'buildBackupText must write JSON with app Mavuno, version 3 and a buyers list');
  ok(!!builtObj && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(String(builtObj.exportedAt)) && String(builtObj.exportedAt).slice(0, 10) === today, 'buildBackupText must write exportedAt as an ISO timestamp for today');
  ok(!!builtObj && builtObj.data.prices.length === 2 && builtObj.data.posts.length === 1 && builtObj.data.harvests.length === 1 && builtObj.data.sales.length === 1 && builtObj.data.plantings.length === 1, 'the built backup must hold every saved item (2 prices, 1 post, 1 harvest, 1 sale, 1 planting)');
  ok(!!builtObj && builtObj.data.settings.lang === 'en' && builtObj.data.settings.textSize === 'normal' && builtObj.data.settings.welcome === '1' && builtObj.data.settings.region === 'ke' && builtObj.data.settings.market === 'Nakuru', 'the built backup settings must carry language, text size, welcome flag, region and market');
  ok(built.indexOf('"queue"') === -1 && built.indexOf('mavuno.v1') === -1, 'the backup must not carry the offline queue or raw storage key names');
  ok(built.indexOf('0712345678') !== -1 && built.indexOf('pr-a1') !== -1, 'the backup must hold the saved records themselves');
  sb.run('state.lang = "sw";');
  const builtSw = JSON.parse(sb.run('buildBackupText()'));
  ok(builtSw.data.settings.lang === 'sw', 'the backup must record the language the phone is using (sw)');
  ok(sb.run('backupFileName()') === 'mavuno-backup-' + today + '.txt', 'backupFileName must be mavuno-backup-<today>.txt (got ' + sb.run('backupFileName()') + ')');
  ok(/^mavuno-backup-\d{4}-\d{2}-\d{2}\.txt$/.test(sb.run('backupFileName()')), 'the backup file name must follow mavuno-backup-YYYY-MM-DD.txt');
  ok(sb.js('backupCounts(' + JSON.stringify(D6) + ')').total === 6, 'backupCounts must add all five lists');

  /* ---- 2. check before writing ---- */
  section('sandbox-check');
  const good = sb.js('parseBackup(' + JSON.stringify(GOOD) + ')');
  ok(!!good && good.counts.prices === 2 && good.counts.posts === 1 && good.counts.harvests === 1 && good.counts.sales === 1 && good.counts.plantings === 1 && good.counts.total === 6, 'a good backup must count 2+1+1+1+1 = 6 items');
  ok(!!good && good.date === today && good.exportedAt === today, 'a good backup must report its date from exportedAt');
  ok(!!good && good.settings.lang === 'en' && good.settings.textSize === 'normal' && good.settings.region === 'ke' && good.settings.market === 'Nakuru', 'parseBackup must read the settings');
  const older = JSON.parse(GOOD); older.exportedAt = '2026-11-30T08:00:00.000Z';
  ok(sb.js('parseBackup(' + JSON.stringify(JSON.stringify(older)) + ')').date === '2026-11-30', 'the date must come from the backup exportedAt, not from today');
  const noDate = JSON.parse(GOOD); delete noDate.exportedAt;
  ok(sb.js('parseBackup(' + JSON.stringify(JSON.stringify(noDate)) + ')').date === '', 'a backup with no exportedAt must report an empty date (shown as unknown)');
  const badDate = JSON.parse(GOOD); badDate.exportedAt = '2026-13-45T08:00:00.000Z';
  ok(sb.js('parseBackup(' + JSON.stringify(JSON.stringify(badDate)) + ')').date === '', 'an impossible exportedAt date must be treated as unknown');
  function bad(text, why) { return ok(sb.run('parseBackup(' + JSON.stringify(text) + ')') === null, why); }
  bad('', 'empty text must not be accepted as a backup');
  bad('   \n  ', 'blank text must not be accepted as a backup');
  bad('hello farmer', 'plain words must not be accepted as a backup');
  bad('[]', 'a JSON array must not be accepted as a backup');
  bad('null', 'JSON null must not be accepted as a backup');
  bad('"Mavuno"', 'a JSON string must not be accepted as a backup');
  bad(JSON.stringify({ app: 'OtherApp', version: 2, exportedAt: today + 'T09:00:00Z', data: D6 }), 'a backup from another app must be refused');
  bad(JSON.stringify({ version: 2, exportedAt: today + 'T09:00:00Z', data: D6 }), 'a backup with no app name must be refused');
  bad(JSON.stringify({ app: 'Mavuno', version: 4, exportedAt: today + 'T09:00:00Z', data: D6 }), 'a backup with an unknown version (4) must be refused');
  bad(JSON.stringify({ app: 'Mavuno', version: 0, exportedAt: today + 'T09:00:00Z', data: D6 }), 'a backup with version 0 must be refused');
  bad(JSON.stringify({ app: 'Mavuno', version: '2', exportedAt: today + 'T09:00:00Z', data: D6 }), 'a backup with version as text ("2") must be refused');
  bad(JSON.stringify({ app: 'Mavuno', version: 2, exportedAt: today + 'T09:00:00Z' }), 'a backup with no data must be refused');
  bad(JSON.stringify({ app: 'Mavuno', version: 2, exportedAt: today + 'T09:00:00Z', data: { prices: [], posts: [], harvests: [], settings: {} } }), 'a version 2 backup with no sales or plantings lists must be refused');
  bad(JSON.stringify({ app: 'Mavuno', version: 2, exportedAt: today + 'T09:00:00Z', data: { prices: [], posts: [], harvests: [], sales: [], plantings: [] } }), 'a backup with no settings must be refused');
  bad(JSON.stringify({ app: 'Mavuno', version: 2, exportedAt: today + 'T09:00:00Z', data: { prices: 'nope', posts: [], harvests: [], sales: [], plantings: [], settings: {} } }), 'a backup whose prices is not a list must be refused');
  bad(JSON.stringify({ app: 'Mavuno', version: 2, exportedAt: today + 'T09:00:00Z', data: { prices: [], posts: {}, harvests: [], sales: [], plantings: [], settings: {} } }), 'a backup whose posts is not a list must be refused');
  bad(JSON.stringify({ app: 'Mavuno', version: 2, exportedAt: today + 'T09:00:00Z', data: { prices: [], posts: [], harvests: [], sales: null, plantings: [], settings: {} } }), 'a backup whose sales is null must be refused');
  bad(GOOD.slice(0, 10), 'a backup cut off after 10 characters must be refused');
  bad(GOOD.slice(0, Math.floor(GOOD.length / 2)), 'a backup cut off in the middle must be refused');
  bad(GOOD.slice(0, GOOD.length - 2), 'a backup missing its closing braces must be refused');
  bad(GOOD.replace('"version":2', '"version":2,,,'), 'a corrupted backup must be refused');
  [
    [GOOD.slice(0, GOOD.indexOf('"posts"')), 'cut before posts'],
    [GOOD.slice(0, GOOD.indexOf('"plantings"')), 'cut before plantings'],
    [GOOD.slice(0, GOOD.length - 30), 'cut near the end']
  ].forEach(function (t) { ok(sb.run('parseBackup(' + JSON.stringify(t[0]) + ')') === null, 'a backup ' + t[1] + ' must be refused (' + t[0].length + ' chars)'); });

  /* ---- 3. version 1 still restores ---- */
  section('sandbox-v1');
  const v1 = JSON.stringify({ app: 'Mavuno', version: 1, exportedAt: '2026-11-01T10:00:00.000Z', data: { prices: [P1], posts: [POST1], harvests: [HARV1], settings: { lang: 'sw', textSize: 'large', region: 'ke', market: 'Kisumu', welcome: '1' } } });
  const p1 = sb.js('parseBackup(' + JSON.stringify(v1) + ')');
  ok(!!p1 && p1.version === 1 && p1.counts.prices === 1 && p1.counts.posts === 1 && p1.counts.harvests === 1 && p1.counts.sales === 0 && p1.counts.plantings === 0 && p1.counts.total === 3, 'a version 1 backup must be read with empty sales and plantings');
  ok(!!p1 && p1.date === '2026-11-01' && p1.settings.lang === 'sw' && p1.settings.textSize === 'large', 'a version 1 backup must keep its date and settings');
  reset('en'); setState(D6);
  let r = sb.js('applyBackup(parseBackup(' + JSON.stringify(v1) + '), "merge")');
  ok(r.status === 'ok' && r.mode === 'merge' && r.added === 0 && r.kept === 3 && r.total === 6, 'merging an old version 1 backup that is already on the phone must add nothing (' + JSON.stringify(r) + ')');
  ok(sb.run('state.lang') === 'en' && sb.run('state.textSize') === 'normal', 'merging a version 1 backup must keep the phone settings');
  r = sb.js('applyBackup(parseBackup(' + JSON.stringify(v1) + '), "replace")');
  ok(r.status === 'ok' && r.total === 3 && sb.run('state.prices.length') === 1 && sb.run('state.sales.length') === 0 && sb.run('state.plantings.length') === 0 && sb.run('state.lang') === 'sw', 'replacing with a version 1 backup must replace the lists, clear sales/plantings and apply its settings');

  /* ---- 4. rows in a backup are checked ---- */
  section('sandbox-rows');
  const messy = makeBackup({
    prices: [P1, { id: 'pr-bad1', crop: 'beans', unit: 'kg', market: 'X', price: 10, date: DURING }, { id: 'pr-bad2', crop: 'maize', unit: 'kg', market: 'X', price: -5, date: DURING }, { id: 'pr-bad3', crop: 'maize', unit: 'kg', market: '', price: 10, date: DURING }, P2],
    posts: [POST1, { id: 's-bad', food: 'maize', qty: '1', place: 'X', phone: 'abc' }],
    harvests: [HARV1, { id: 'h-bad', crop: 'beans', qty: 5, unit: 'kg', date: DURING }],
    sales: [SALE1, { id: 'sa-bad', crop: 'maize', kg: 0, price: 5, date: DURING }, { id: 'sa-future', crop: 'maize', kg: 10, price: 5, date: '2099-01-01' }],
    plantings: [PLANT1, { id: 'pl-bad', crop: 'beans', date: DURING }]
  });
  const messyP = sb.js('parseBackup(' + JSON.stringify(messy) + ')');
  ok(messyP.counts.prices === 2 && messyP.counts.posts === 1 && messyP.counts.harvests === 1 && messyP.counts.sales === 1 && messyP.counts.plantings === 1, 'bad rows in a backup must be dropped by the existing sanitizers (' + JSON.stringify(messyP.counts) + ')');
  ok(messyP.settings.lang === 'en' && messyP.settings.textSize === 'normal', 'unknown language or text size in a backup must fall back safely');
  const weird = JSON.parse(GOOD); weird.data.settings = { lang: 'zz', textSize: 'huge', region: 'zz', market: '  ' + 'M'.repeat(200), welcome: 'yes' };
  reset('sw', { textSize: 'large', region: 'ug', market: 'Kampala' });
  const wp = sb.js('parseBackup(' + JSON.stringify(JSON.stringify(weird)) + ')');
  ok(wp.settings.lang === 'sw' && wp.settings.textSize === 'normal' && wp.settings.region === 'ug' && wp.settings.market.length === 60 && wp.settings.welcome === '', 'bad settings values must fall back to safe values (current language/region, normal text, 60-char market, no welcome flag)');

  /* ---- 5. invalid text or a bad file changes nothing ---- */
  section('sandbox-invalid');
  reset('en'); setState({ prices: [P3], posts: [], harvests: [], sales: [], plantings: [] });
  const before = snap();
  sb.el('backupIn').value = 'not a backup at all';
  sb.el('backupImport').focus();
  const r1 = sb.run('handleBackupImport()');
  ok(r1 === false && sb.el('backupInError').hidden === false && sb.el('backupInError').textContent === STR.en.backup.notBackup, 'junk text must show "This is not a Mavuno backup. Nothing was changed."');
  ok(sb.el('backupRestore').hidden === true && sb.run('state.restoreParsed') === null, 'junk text must not open the restore dialog');
  ok(snap() === before, 'junk text must leave every stored key and the phone state unchanged');
  sb.el('backupIn').value = GOOD.slice(0, Math.floor(GOOD.length / 2));
  sb.run('handleBackupImport()');
  ok(sb.el('backupInError').hidden === false && sb.el('backupRestore').hidden === true && snap() === before, 'a cut-off backup must show the error, open no dialog and change nothing');
  sb.el('backupIn').value = JSON.stringify({ app: 'Mavuno', version: 2, data: { prices: [P1, P2], posts: [], harvests: [], sales: [], plantings: [], settings: { lang: 'en' } } }).slice(0, 60);
  sb.run('handleBackupImport()');
  ok(snap() === before && sb.el('backupRestore').hidden === true, 'a cut-off Mavuno-looking backup must change nothing');
  const beforeCounts = sb.js('({ prices: state.prices.length, posts: state.posts.length, harvests: state.harvests.length, sales: state.sales.length, plantings: state.plantings.length, lang: state.lang })');
  ok(beforeCounts.prices === 1 && beforeCounts.posts === 0 && beforeCounts.sales === 0 && beforeCounts.lang === 'en', 'the phone still holds only its own one price after the bad attempts');
  ok(sb.store.get(K.lang) === 'en' && JSON.parse(sb.store.get(K.prices)).length === 1, 'localStorage still holds only the phone\'s own data after the bad attempts');
  sb.el('backupFile').files = [{ _text: 'this is a picture, not a backup', name: 'notes.txt' }];
  sb.run('handleBackupFileChange({ target: els.backupFile })');
  ok(sb.el('backupInError').hidden === false && sb.el('backupInError').textContent === STR.en.backup.notBackup && sb.el('backupRestore').hidden === true && snap() === before, 'a picked file that is not a backup must show the error and change nothing');
  ok(sb.el('backupIn').value === 'this is a picture, not a backup', 'a picked file\'s text must land in the paste box so the farmer can see it');
  sb.el('backupFile').files = [{ _text: GOOD, name: 'mavuno-backup.txt' }];
  sb.el('backupImport').focus();
  sb.run('handleBackupFileChange({ target: els.backupFile })');
  ok(sb.el('backupRestore').hidden === false && sb.run('state.restoreParsed && state.restoreParsed.counts.total') === 6 && sb.el('backupInError').hidden === true, 'a picked Mavuno backup file must open the confirm dialog and clear the error');
  ok(snap() === before, 'opening the confirm dialog from a file must still not write anything');

  /* ---- 6. the confirm dialog ---- */
  section('sandbox-dialog');
  reset('en'); setState({ prices: [P3], posts: [], harvests: [], sales: [], plantings: [] });
  const before2 = snap();
  sb.el('backupIn').value = GOOD;
  sb.el('backupImport').focus();
  sb.run('handleBackupImport()');
  ok(sb.el('backupRestore').hidden === false, 'a real backup must open the restore dialog');
  ok(sb.el('backupMerge').checked === true && sb.el('backupReplace').checked === false, 'Merge must start checked and Replace unchecked');
  ok(sb.el('backupRestoreCancel')._focusCount === 1, 'initial focus must land on "Keep my current data"');
  ok(sb.el('backupRestoreBody').textContent.indexOf('6') !== -1 && sb.el('backupRestoreBody').textContent.indexOf('22 Dec 2026') !== -1, 'the dialog must say how many items and the date ("6", "22 Dec 2026") (got "' + sb.el('backupRestoreBody').textContent + '")');
  ok(snap() === before2, 'opening the dialog must not write anything yet');
  sb.el('backupRestoreCancel').focus();
  sb.run('closeBackupRestore(true)');
  ok(sb.el('backupRestore').hidden === true && sb.run('state.restoreParsed') === null, '"Keep my current data" must close the dialog and drop the pending backup');
  ok(sb.el('backupImport')._focusCount >= 1, '"Keep my current data" must return focus to the Restore button');
  ok(snap() === before2, '"Keep my current data" must leave the phone exactly as it was');
  /* merge through the dialog */
  sb.el('backupIn').value = GOOD; sb.el('backupImport').focus(); sb.run('handleBackupImport()');
  sb.el('backupMerge').checked = true; sb.el('backupReplace').checked = false;
  sb.run('confirmBackupRestore()');
  let ids = sb.js('state.prices.map(function (p) { return p.id; })');
  ok(ids.length === 3 && ids.indexOf('pr-c3') !== -1 && ids.indexOf('pr-a1') !== -1 && ids.indexOf('pr-b2') !== -1, 'merge must keep the phone\'s price and add the two from the backup');
  ok(sb.el('backupRestore').hidden === true && sb.run('state.restoreParsed') === null && sb.el('backupIn').value === '', 'confirming must close the dialog, clear the pending backup and clear the paste box');
  ok(sb.el('backupInStatus').hidden === false && sb.el('backupInStatus').textContent === fill(STR.en.backup.merged, { added: '6', kept: '0' }), 'merge must announce "6 items added, 0 kept" (got "' + sb.el('backupInStatus').textContent + '")');
  ok(sb.el('backupImport')._focusCount >= 1, 'after confirming, focus must return to the Restore button');
  ok(sb.run('state.lang') === 'en' && sb.run('state.textSize') === 'normal', 'merge must keep the phone\'s language and text size');
  ok(sb.run('__calls').indexOf('lang') !== -1 && sb.run('__calls').indexOf('size') !== -1 && sb.run('__calls').indexOf('tab:about') !== -1, 'applying a backup must re-apply language, text size and the current screen');
  ok(sb.js('JSON.parse(localStorage.getItem("mavuno.v1.prices")).map(function (p) { return p.id; })').sort().join(',') === 'pr-a1,pr-b2,pr-c3', 'the merged prices must be saved to localStorage');
  ok(sb.js('JSON.parse(localStorage.getItem("mavuno.v1.sales")).length') === 1 && sb.js('JSON.parse(localStorage.getItem("mavuno.v1.plantings")).length') === 1 && sb.js('JSON.parse(localStorage.getItem("mavuno.v1.harvests")).length') === 1 && sb.js('JSON.parse(localStorage.getItem("mavuno.v1.posts")).length') === 1, 'merge must also save sales, plantings, harvests and posts');
  /* merging the same backup again: no duplicates */
  sb.el('backupIn').value = GOOD; sb.el('backupImport').focus(); sb.run('handleBackupImport()');
  sb.el('backupMerge').checked = true; sb.el('backupReplace').checked = false;
  sb.run('confirmBackupRestore()');
  ok(sb.el('backupInStatus').textContent === fill(STR.en.backup.merged, { added: '0', kept: '6' }), 'merging the same backup twice must add 0 and keep 6 (got "' + sb.el('backupInStatus').textContent + '")');
  const ids2 = sb.js('state.prices.map(function (p) { return p.id; })');
  ok(ids2.length === 3 && sb.run('state.posts.length') === 1 && sb.run('state.harvests.length') === 1 && sb.run('state.sales.length') === 1 && sb.run('state.plantings.length') === 1, 'restoring the same backup twice must not create duplicates');
  /* replace through the dialog */
  const swB = makeBackup({ prices: [P1], posts: [], harvests: [], sales: [SALE1], plantings: [] }, '2026-12-20T07:00:00.000Z', 'sw', { textSize: 'xlarge', region: 'ug', market: 'Kampala' });
  sb.el('backupIn').value = swB; sb.el('backupImport').focus(); sb.run('handleBackupImport()');
  ok(sb.el('backupMerge').checked === true && sb.el('backupReplace').checked === false, 'the second dialog must again start on the safe Merge default');
  sb.el('backupReplace').checked = true; sb.el('backupMerge').checked = false;
  sb.run('confirmBackupRestore()');
  ok(sb.js('state.prices.map(function (p) { return p.id; })').join(',') === 'pr-a1' && sb.run('state.posts.length') === 0 && sb.run('state.harvests.length') === 0 && sb.run('state.sales.length') === 1 && sb.run('state.plantings.length') === 0, 'replace must use only the backup lists');
  ok(sb.run('state.lang') === 'sw' && sb.run('state.textSize') === 'xlarge' && sb.run('state.region') === 'ug' && sb.run('state.market') === 'Kampala', 'replace must use the backup settings');
  ok(sb.store.get(K.lang) === 'sw' && sb.store.get(K.textSize) === 'xlarge' && sb.store.get(K.region) === 'ug' && sb.store.get(K.market) === 'Kampala' && sb.store.get(K.welcome) === '1', 'replace must save the backup settings to localStorage');
  ok(sb.el('backupInStatus').textContent === fill(STR.sw.backup.replaced, { n: '2' }) && sb.el('backupInStatus').hidden === false, 'replace must announce backup.replaced with the new total in the phone language (got "' + sb.el('backupInStatus').textContent + '")');
  ok(sb.el('backupInStatus').textContent.indexOf('{') === -1, 'the result line must have no unfilled placeholders');

  /* ---- 7. storage full: roll back ---- */
  section('sandbox-storage');
  reset('en'); setState(D6);
  const goodForStorage = makeBackup({ prices: [P1], posts: [POST1], harvests: [HARV1], sales: [SALE1], plantings: [PLANT1] }, today + 'T09:00:00.000Z', 'sw', { textSize: 'large', region: 'ug', market: 'Kampala' });
  const before3 = snap();
  const stateBefore = sb.js('({ prices: state.prices.length, posts: state.posts.length, lang: state.lang, textSize: state.textSize, region: state.region, market: state.market })');
  sb.el('backupIn').value = goodForStorage; sb.el('backupImport').focus(); sb.run('handleBackupImport()');
  sb.el('backupReplace').checked = true;
  sb.run('var __origSet = window.localStorage.setItem; var __setN = 0; window.localStorage.setItem = function (k, v) { if (++__setN === 4) throw new Error("quota full"); return __origSet.call(window.localStorage, k, v); };');
  sb.run('confirmBackupRestore()');
  ok(sb.el('backupRestore').hidden === false && sb.el('backupRestoreError').hidden === false && sb.el('backupRestoreError').textContent === STR.en.backup.storageErr, 'when storage is full the dialog must stay open and show backup.storageErr');
  ok(snap() === before3, 'when storage is full every stored key must be rolled back to its old value');
  ok(sb.js('({ prices: state.prices.length, posts: state.posts.length, lang: state.lang, textSize: state.textSize, region: state.region, market: state.market })').lang === 'en' && sb.run('state.prices.length') === 2 && sb.run('state.textSize') === 'normal', 'when storage is full the phone state must stay unchanged');
  ok(sb.el('backupInStatus').hidden === true && sb.run('state.restoreParsed && state.restoreParsed.counts.total') === 5, 'when storage is full no success line may show and the pending backup stays for another try');
  sb.run('window.localStorage.setItem = __origSet;');
  sb.run('confirmBackupRestore()');
  ok(sb.el('backupRestore').hidden === true && sb.el('backupInStatus').textContent === fill(STR.sw.backup.replaced, { n: '5' }) && sb.store.get(K.lang) === 'sw', 'trying again without the storage fault must restore the backup');
  reset('en'); setState(D6);
  sb.run('window.localStorage.setItem = function () { throw new Error("blocked"); };');
  const rb = sb.run('restoreBackup(' + JSON.stringify(GOOD) + ', "merge")');
  ok(rb === 'storage' && snap() === before3, 'restoreBackup must report storage and leave data unchanged when storage is blocked');
  sb.run('window.localStorage.setItem = __origSet;');
  ok(sb.run('restoreBackup("nope")') === 'invalid', 'restoreBackup must report invalid for junk text');
  ok(sb.run('restoreBackup(' + JSON.stringify(GOOD) + ', "merge")') === 'ok' && sb.run('state.prices.length') === 2, 'restoreBackup(text, "merge") must merge and report ok');

  /* ---- 8. making the file and copying ---- */
  section('sandbox-file');
  reset('en'); setState(D6); sb.el('backupImport').focus();
  const createdBefore = sb.created.length;
  const madeText = sb.run('handleBackupCreate()');
  const madeObj = JSON.parse(madeText);
  ok(madeObj.version === 3 && Array.isArray(madeObj.data.buyers) && madeObj.data.prices.length === 2 && sb.el('backupOut').value === madeText, 'the Back up button must fill the read-only box with the backup text');
  ok(sb.el('backupOutStatus').hidden === false && sb.el('backupOutStatus').textContent === fill(STR.en.backup.fileReady, { file: 'mavuno-backup-' + today + '.txt', n: '6' }), 'the Back up button must announce backup.fileReady with the file name and 6 items (got "' + sb.el('backupOutStatus').textContent + '")');
  const anchor = sb.created.slice(createdBefore).filter(function (a) { return a.download; })[0];
  ok(!!anchor && anchor.download === 'mavuno-backup-' + today + '.txt' && /^blob:/.test(String(anchor.href)) && anchor._clicked === 1, 'without a share sheet it must click a download link named mavuno-backup-<today>.txt');
  ok(sb.run('saveBackupFile("x", "n.txt")') === 'download', 'saveBackupFile must report the download path');
  sb.run('navigator.canShare = function (o) { return !!(o && o.files && o.files.length === 1 && o.files[0].name === "n.txt"); }; var __shared = null; navigator.share = function (o) { __shared = o; return Promise.resolve(); };');
  ok(sb.run('saveBackupFile("hello", "n.txt")') === 'share', 'when the phone can share files, saveBackupFile must use the share sheet');
  ok(sb.js('__shared && __shared.files && __shared.files.length === 1 && __shared.title === "n.txt"') === true, 'the share sheet must receive the backup as one file named n.txt');
  sb.run('delete navigator.canShare; delete navigator.share;');
  sb.run('copyText = function () { return Promise.resolve(true); };');
  sb.el('backupOut').value = madeText;
  sb.run('handleBackupCopy()');
  await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
  ok(sb.el('backupOutStatus').textContent === STR.en.backup.copied && sb.el('backupOutStatus').hidden === false, 'Copy backup text must announce backup.copied');
  let picked = 0; const origClick = sb.el('backupFile').click;
  sb.el('backupFile').click = function () { picked++; };
  sb.run('handleBackupPick()');
  sb.el('backupFile').click = origClick;
  ok(picked === 1, 'the Pick a backup file button must open the hidden file input');
  /* a fresh phone restoring by file */
  reset('en'); setState({});
  sb.el('backupFile').files = [{ _text: built, name: 'mavuno-backup-' + today + '.txt' }];
  sb.el('backupPick').focus();
  sb.run('handleBackupFileChange({ target: els.backupFile })');
  ok(sb.el('backupRestore').hidden === false && sb.run('state.restoreParsed.counts.total') === 6 && sb.el('backupRestoreBody').textContent.indexOf('6') !== -1, 'picking a backup file on a fresh phone must open the dialog with its 6 items');
  sb.run('confirmBackupRestore()');
  ok(sb.run('state.prices.length') === 2 && sb.run('state.posts.length') === 1 && sb.run('state.harvests.length') === 1 && sb.run('state.sales.length') === 1 && sb.run('state.plantings.length') === 1, 'confirming the default merge on a fresh phone must restore all 6 items');
  ok(sb.el('backupInStatus').textContent === fill(STR.en.backup.merged, { added: '6', kept: '0' }), 'on a fresh phone merge must announce 6 added and 0 kept (got "' + sb.el('backupInStatus').textContent + '")');
  /* Kiswahili and a draft language: the result line follows the phone language */
  reset('sw'); setState({});
  sb.el('backupIn').value = GOOD; sb.el('backupImport').focus(); sb.run('handleBackupImport()');
  ok(sb.el('backupRestoreBody').textContent === fill(STR.sw.backup.confirmLead, { n: '6', date: sb.run('fmtDate(' + JSON.stringify(today) + ')') }), 'the confirm line must be in Kiswahili on a Kiswahili phone');
  sb.run('confirmBackupRestore()');
  ok(sb.el('backupInStatus').textContent === fill(STR.sw.backup.merged, { added: '6', kept: '0' }), 'the merge result must be in Kiswahili on a Kiswahili phone');
  reset('ki'); setState({});
  sb.el('backupIn').value = 'not a backup'; sb.run('handleBackupImport()');
  ok(sb.el('backupInError').textContent === tOf('ki', 'backup.notBackup') && sb.el('backupInError').textContent !== STR.en.backup.notBackup, 'a draft-language phone must show the draft notBackup line');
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

/* A backup text built in Node for the browser flows. */
function backupTextFor(data, exportedAt, lang) {
  return JSON.stringify({
    app: 'Mavuno', version: 2, exportedAt: exportedAt,
    data: {
      prices: data.prices || [], posts: data.posts || [], harvests: data.harvests || [], sales: data.sales || [], plantings: data.plantings || [],
      settings: { lang: lang, textSize: 'xlarge', welcome: '1', region: 'ke', market: 'Nakuru' }
    }
  }, null, 2);
}

const BACKUP_SHOTS_PER_LANG = 4;

async function runBrowser() {
  let chromium;
  try { chromium = require(path.join(process.cwd(), '.test-tools', 'node_modules', 'playwright')).chromium; }
  catch (e) { out.skipped.push('browser part skipped: .test-tools/node_modules/playwright not found'); return; }
  const PORT = Number(argv.port || 3022);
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
    errors: [], backup: {}, shots: [], notes: []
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
        if (!localStorage.getItem('mavuno.r22.seeded')) {
          localStorage.setItem('mavuno.v1.lang', o.lang);
          localStorage.setItem('mavuno.v1.welcome', '1');
          localStorage.setItem('mavuno.v1.textSize', 'xlarge');
          localStorage.setItem('mavuno.v1.draftNotice.' + o.lang, '1');
          localStorage.setItem('mavuno.v1.region', 'ke');
          localStorage.setItem('mavuno.v1.market', 'Nakuru');
          var put = function (k, v) { localStorage.setItem('mavuno.v1.' + k, JSON.stringify(v || [])); };
          put('prices', o.seeds.prices); put('posts', o.seeds.posts); put('harvests', o.seeds.harvests); put('sales', o.seeds.sales); put('plantings', o.seeds.plantings);
          localStorage.setItem('mavuno.r22.seeded', '1');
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
  async function storageSnap(page) {
    return await page.evaluate(function () {
      const keys = ['prices', 'posts', 'harvests', 'sales', 'plantings', 'lang', 'textSize', 'welcome', 'region', 'market'];
      const o = {};
      keys.forEach(function (k) { o[k] = localStorage.getItem('mavuno.v1.' + k); });
      return JSON.stringify(o);
    });
  }
  const today = todayISO();
  const ago = function (n) { return addDays(today, -n); };
  const P1 = { id: 'pr-a1', crop: 'maize', unit: 'kg', market: 'Nakuru', price: 55, size: '', date: ago(2), enteredAt: Date.now() - 7200000, region: 'ke', currency: 'KES' };
  const P2 = { id: 'pr-b2', crop: 'tomato', unit: 'kg', market: 'Kisumu', price: 90, size: '', date: ago(3), enteredAt: Date.now() - 5400000, region: 'ke', currency: 'KES' };
  const POST1 = { id: 's-a1', food: 'maize', qty: '2 bags', place: 'Nakuru', phone: '0712345678', contact: '', pickup: '', postedAt: Date.now() - 3600000, shared: false, collected: false };
  const HARV1 = { id: 'h-a1', crop: 'maize', qty: 50, unit: 'kg', date: ago(4), condition: 'dry', checks: {}, createdAt: Date.now() - 5000000 };
  const SALE1 = { id: 'sa-a1', crop: 'maize', kg: 100, price: 55, date: ago(5), at: Date.now() - 4000000 };
  const PLANT1 = { id: 'pl-a1', crop: 'maize', date: ago(100), customDays: null, at: 1 };
  const D6 = { prices: [P1, P2], posts: [POST1], harvests: [HARV1], sales: [SALE1], plantings: [PLANT1] };
  const REPL_DATA = { prices: [{ id: 'pr-z9', crop: 'tomato', unit: 'kg', market: 'Nakuru', price: 77, size: '', date: ago(1), enteredAt: Date.now() - 300000, region: 'ke', currency: 'KES' }], posts: [], harvests: [], sales: [SALE1], plantings: [{ id: 'pl-z9', crop: 'tomato', date: ago(30), customDays: 80, at: 2 }] };

  for (const lang of RUN_LANGS) {
    const f = res.backup[lang] = {};
    const T = function (k) { return tOf(lang, k); };
    const ctx = await newContext(320, 740, true);
    await seedContext(ctx, { lang: lang, seeds: D6 });
    const page = await ctx.newPage();
    page.setDefaultTimeout(8000);
    watchErrors(page, lang);
    await page.goto(BASE, { waitUntil: 'load' });
    await page.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
    await poll(page, function (x) { return document.documentElement.lang === x; }, lang, 8000);
    f.swReady = await waitReady(page);
    await gotoView(page, 'about');
    await page.waitForTimeout(160);

    /* ---- the backup card on About ---- */
    f.about = await page.evaluate(function () {
      function info(id) {
        const el = document.getElementById(id);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { w: Math.round(r.width), h: Math.round(r.height), text: (el.innerText || '').replace(/\s+/g, ' ').trim(), tag: el.tagName.toLowerCase(), type: el.getAttribute('type'), hidden: el.hidden || !!el.closest('[hidden]') };
      }
      function stored(k) { try { return (JSON.parse(localStorage.getItem('mavuno.v1.' + k)) || []).length; } catch (e) { return -1; } }
      const file = document.getElementById('backupFile');
      return {
        inAbout: !!document.querySelector('#view-about #backupCard'), inHarvest: !!document.querySelector('#view-harvest #backupCard'),
        view: !document.getElementById('view-about').hidden, docLang: document.documentElement.lang, textSize: document.documentElement.getAttribute('data-text-size'),
        title: document.getElementById('backupTitle').innerText.replace(/\s+/g, ' ').trim(), titleTag: document.getElementById('backupTitle').tagName.toLowerCase(),
        create: info('backupCreate'), copy: info('backupCopy'), pick: info('backupPick'), importBtn: info('backupImport'),
        out: info('backupOut'), inBox: info('backupIn'), subTitle: (function () { const els = document.querySelectorAll('#backupCard .backup-subtitle'); return els.length ? els[0].innerText.trim() : ''; })(),
        file: { tabindex: file.getAttribute('tabindex'), ariaHidden: file.getAttribute('aria-hidden'), accept: file.getAttribute('accept'), w: Math.round(file.getBoundingClientRect().width), h: Math.round(file.getBoundingClientRect().height) },
        dialogHidden: document.getElementById('backupRestore').hidden,
        outPh: document.getElementById('backupOut').getAttribute('placeholder'), inPh: document.getElementById('backupIn').getAttribute('placeholder'),
        outStatusHidden: document.getElementById('backupOutStatus').hidden,
        stored: { prices: stored('prices'), posts: stored('posts'), harvests: stored('harvests'), sales: stored('sales'), plantings: stored('plantings') }
      };
    });
    await auditPage(page, lang + ' about-backup');
    await shot(page, 'backup-about-' + lang + '.png');
    absorbWalk(lang + ' about-backup', await tabWalk(page, 95));

    /* ---- Back up my data: real download ---- */
    let dl = null;
    const expectedFile = 'mavuno-backup-' + today + '.txt';
    try {
      const pair = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), page.click('#backupCreate')]);
      const download = pair[0];
      const dlPath = await download.path();
      const dlText = dlPath && fs.existsSync(dlPath) ? fs.readFileSync(dlPath, 'utf8') : '';
      let dlObj = null;
      try { dlObj = JSON.parse(dlText); } catch (e) { dlObj = null; }
      dl = {
        name: download.suggestedFilename(), bytes: dlText.length, text: dlText,
        app: dlObj && dlObj.app, version: dlObj && dlObj.version, lang: dlObj && dlObj.data && dlObj.data.settings && dlObj.data.settings.lang,
        counts: dlObj && dlObj.data ? { prices: dlObj.data.prices.length, posts: dlObj.data.posts.length, harvests: dlObj.data.harvests.length, sales: dlObj.data.sales.length, plantings: dlObj.data.plantings.length, buyers: Array.isArray(dlObj.data.buyers) ? dlObj.data.buyers.length : -1 } : null,
        hasExportedAt: !!(dlObj && /^\d{4}-\d{2}-\d{2}T/.test(String(dlObj.exportedAt))), hasQueue: dlText.indexOf('"queue"') !== -1
      };
    } catch (e) { dl = { error: String(e && e.message).slice(0, 140), text: '' }; }
    await page.waitForTimeout(120);
    f.create = {
      name: dl.name || '', error: dl.error || '', bytes: dl.bytes || 0, app: dl.app || '', version: dl.version || 0, lang: dl.lang || '', counts: dl.counts || null,
      hasExportedAt: !!dl.hasExportedAt, hasQueue: !!dl.hasQueue, expectedFile: expectedFile,
      outValue: await page.inputValue('#backupOut'),
      outStatus: await page.evaluate(function () {
        const s = document.getElementById('backupOutStatus');
        return { hidden: s.hidden, text: s.textContent, role: s.getAttribute('role'), live: s.getAttribute('aria-live') };
      })
    };
    const backupText = dl.text || '';

    /* ---- wrong text and cut-off text: nothing changes ---- */
    const snap0 = await storageSnap(page);
    await page.fill('#backupIn', 'hello, this is not a backup');
    await page.click('#backupImport');
    await page.waitForTimeout(120);
    const errInfo = async function () {
      return await page.evaluate(function () {
        const e = document.getElementById('backupInError');
        const s = document.getElementById('backupInStatus');
        return { hidden: e.hidden, text: e.textContent, role: e.getAttribute('role'), dialogHidden: document.getElementById('backupRestore').hidden, statusHidden: s.hidden, statusText: s.textContent };
      });
    };
    f.wrong = { err: await errInfo(), same: (await storageSnap(page)) === snap0 };
    await auditPage(page, lang + ' about-backup-error');
    await shot(page, 'backup-error-' + lang + '.png');
    await page.fill('#backupIn', backupText.slice(0, Math.floor(backupText.length / 2)));
    await page.click('#backupImport');
    await page.waitForTimeout(120);
    f.cut = { err: await errInfo(), same: (await storageSnap(page)) === snap0 };
    await page.fill('#backupIn', JSON.stringify({ app: 'OtherApp', version: 2, data: { prices: [], posts: [], harvests: [], sales: [], plantings: [], settings: {} } }));
    await page.click('#backupImport');
    await page.waitForTimeout(120);
    f.otherApp = { err: await errInfo(), same: (await storageSnap(page)) === snap0 };

    /* ---- a real backup opens the confirm dialog ---- */
    await page.fill('#backupIn', backupText);
    await page.click('#backupImport');
    let opened = true;
    try { await page.waitForSelector('#backupRestore:not([hidden])', { timeout: 4000 }); } catch (e) { opened = false; }
    await page.waitForTimeout(140);
    f.opened = opened;
    f.dialog = await page.evaluate(function () {
      const d = document.getElementById('backupRestore');
      const sheet = d.querySelector('[role="dialog"]');
      const r = sheet.getBoundingClientRect();
      const radios = Array.prototype.slice.call(d.querySelectorAll('input[type="radio"]'));
      const btn = function (id) { const b = document.getElementById(id); const q = b.getBoundingClientRect(); return { text: b.innerText.replace(/\s+/g, ' ').trim(), w: Math.round(q.width), h: Math.round(q.height), tag: b.tagName.toLowerCase(), type: b.getAttribute('type') }; };
      return {
        hidden: d.hidden, body: document.getElementById('backupRestoreBody').textContent.trim(),
        mergeChecked: document.getElementById('backupMerge').checked, replaceChecked: document.getElementById('backupReplace').checked,
        activeId: document.activeElement ? document.activeElement.id : '',
        cancel: btn('backupRestoreCancel'), confirm: btn('backupRestoreConfirm'),
        radios: radios.map(function (x) { const l = x.closest('label'); const q = l.getBoundingClientRect(); return { id: x.id, checked: x.checked, name: x.getAttribute('name'), w: Math.round(x.getBoundingClientRect().width), h: Math.round(x.getBoundingClientRect().height), rowH: Math.round(q.height), rowW: Math.round(q.width), text: (l.innerText || '').replace(/\s+/g, ' ').trim() }; }),
        sheet: { w: Math.round(r.width), h: Math.round(r.height), left: Math.round(r.left), right: Math.round(r.right), vw: window.innerWidth, fits: r.left >= -1 && r.right <= window.innerWidth + 1 },
        role: sheet.getAttribute('role'), ariaModal: sheet.getAttribute('aria-modal'), labelledby: sheet.getAttribute('aria-labelledby'), describedby: sheet.getAttribute('aria-describedby'),
        title: document.getElementById('backupRestoreTitle').textContent.trim()
      };
    });
    f.dialog.same = (await storageSnap(page)) === snap0;
    f.dialog.ax = await axInfo(page);
    await auditPage(page, lang + ' about-backup-dialog');
    await shot(page, 'backup-dialog-' + lang + '.png');

    /* ---- keyboard: Escape closes and returns focus; Enter/Space open and choose ---- */
    await page.keyboard.press('Escape');
    await page.waitForTimeout(140);
    f.esc1 = await page.evaluate(function () {
      return { dialogHidden: document.getElementById('backupRestore').hidden, activeId: document.activeElement ? document.activeElement.id : '', pending: !!state.restoreParsed };
    });
    f.esc1.same = (await storageSnap(page)) === snap0;
    /* Enter on the focused Restore button opens it again */
    await page.keyboard.press('Enter');
    await page.waitForTimeout(160);
    f.enterOpen = await page.evaluate(function () {
      return { dialogHidden: document.getElementById('backupRestore').hidden, activeId: document.activeElement ? document.activeElement.id : '', mergeChecked: document.getElementById('backupMerge').checked, replaceChecked: document.getElementById('backupReplace').checked };
    });
    /* Space on the Replace radio selects it; Space on Merge puts the safe choice back */
    await page.evaluate(function () { document.getElementById('backupReplace').focus(); });
    await page.keyboard.press('Space');
    await page.waitForTimeout(80);
    const spaceReplace = await page.evaluate(function () { return { replaceChecked: document.getElementById('backupReplace').checked, mergeChecked: document.getElementById('backupMerge').checked }; });
    await page.evaluate(function () { document.getElementById('backupMerge').focus(); });
    await page.keyboard.press('Space');
    await page.waitForTimeout(80);
    f.spaceModes = { afterReplace: spaceReplace, afterMerge: await page.evaluate(function () { return { replaceChecked: document.getElementById('backupReplace').checked, mergeChecked: document.getElementById('backupMerge').checked }; }) };
    await page.keyboard.press('Escape');
    await page.waitForTimeout(120);
    /* Space on the focused Restore button opens it again */
    await page.keyboard.press('Space');
    await page.waitForTimeout(180);
    const focusSeq = [];
    focusSeq.push(await page.evaluate(function () { return document.activeElement ? document.activeElement.id : ''; }));
    await page.keyboard.press('Tab');
    focusSeq.push(await page.evaluate(function () { return document.activeElement ? document.activeElement.id : ''; }));
    f.openBySpace = { dialogHidden: await page.evaluate(function () { return document.getElementById('backupRestore').hidden; }), mergeChecked: await page.evaluate(function () { return document.getElementById('backupMerge').checked; }), focusSeq: focusSeq };
    /* Tab from "Keep my current data" lands on the confirm button; Enter on it confirms the default Merge */
    await page.keyboard.press('Enter');
    await page.waitForTimeout(220);
    f.merged = await page.evaluate(function () {
      const s = document.getElementById('backupInStatus');
      const lists = {};
      ['prices', 'posts', 'harvests', 'sales', 'plantings'].forEach(function (k) { try { lists[k] = JSON.parse(localStorage.getItem('mavuno.v1.' + k)) || []; } catch (e) { lists[k] = []; } });
      const ids = lists.prices.map(function (p) { return p.id; });
      return {
        dialogHidden: document.getElementById('backupRestore').hidden, activeId: document.activeElement ? document.activeElement.id : '',
        statusHidden: s.hidden, statusText: s.textContent, statusRole: s.getAttribute('role'), statusLive: s.getAttribute('aria-live'),
        inValue: document.getElementById('backupIn').value,
        counts: { prices: lists.prices.length, posts: lists.posts.length, harvests: lists.harvests.length, sales: lists.sales.length, plantings: lists.plantings.length },
        priceIds: ids, unique: new Set(ids).size === ids.length, lang: localStorage.getItem('mavuno.v1.lang'), textSize: localStorage.getItem('mavuno.v1.textSize'),
        pending: !!state.restoreParsed, cardBtn: !document.getElementById('backupCard').hidden
      };
    });
    await auditPage(page, lang + ' about-backup-merged');
    await shot(page, 'backup-merged-' + lang + '.png');
    absorbWalk(lang + ' about-backup-merged', await tabWalk(page, 95));

    /* ---- Replace my data: uses the backup lists and settings ---- */
    const replText = backupTextFor(REPL_DATA, '2026-12-19T08:00:00.000Z', lang);
    const replDate = await page.evaluate(function (d) { return fmtDate(d); }, '2026-12-19');
    await page.fill('#backupIn', replText);
    await page.click('#backupImport');
    await page.waitForSelector('#backupRestore:not([hidden])', { timeout: 4000 });
    await page.waitForTimeout(120);
    f.dialog2 = await page.evaluate(function () {
      return { body: document.getElementById('backupRestoreBody').textContent.trim(), mergeChecked: document.getElementById('backupMerge').checked, replaceChecked: document.getElementById('backupReplace').checked, activeId: document.activeElement ? document.activeElement.id : '' };
    });
    await page.click('#backupReplace');
    await page.waitForTimeout(80);
    await page.click('#backupRestoreConfirm');
    await page.waitForTimeout(220);
    f.replaced = await page.evaluate(function () {
      const s = document.getElementById('backupInStatus');
      const lists = {};
      ['prices', 'posts', 'harvests', 'sales', 'plantings'].forEach(function (k) { try { lists[k] = JSON.parse(localStorage.getItem('mavuno.v1.' + k)) || []; } catch (e) { lists[k] = []; } });
      return {
        dialogHidden: document.getElementById('backupRestore').hidden, activeId: document.activeElement ? document.activeElement.id : '',
        statusHidden: s.hidden, statusText: s.textContent,
        counts: { prices: lists.prices.length, posts: lists.posts.length, harvests: lists.harvests.length, sales: lists.sales.length, plantings: lists.plantings.length },
        priceIds: lists.prices.map(function (p) { return p.id; }), plantingIds: lists.plantings.map(function (p) { return p.id; }), saleIds: lists.sales.map(function (p) { return p.id; }),
        lang: localStorage.getItem('mavuno.v1.lang'), textSize: localStorage.getItem('mavuno.v1.textSize'), docLang: document.documentElement.lang,
        pending: !!state.restoreParsed, inValue: document.getElementById('backupIn').value
      };
    });
    await auditPage(page, lang + ' about-backup-replaced');
    f.replDate = replDate;
    await ctx.close();
  }

  /* ======================= English desktop: 768, 1280 and 1440 px ======================= */
  if (WITH_EN) {
    res.backupDesktop = {};
    const dText = backupTextFor(D6, today + 'T09:00:00.000Z', 'en');
    for (const cfg of [{ w: 768, h: 900, key: 'w768' }, { w: 1280, h: 900, key: 'w1280' }, { w: 1440, h: 900, key: 'w1440' }]) {
      const dctx = await newContext(cfg.w, cfg.h, false);
      await seedContext(dctx, { lang: 'en', seeds: D6 });
      const dp = await dctx.newPage();
      dp.setDefaultTimeout(8000);
      watchErrors(dp, cfg.key);
      await dp.goto(BASE, { waitUntil: 'load' });
      await dp.waitForSelector('#view-home:not([hidden])', { timeout: 9000 });
      await dp.waitForTimeout(150);
      await gotoView(dp, 'about');
      await dp.waitForTimeout(160);
      res.backupDesktop[cfg.key] = await dp.evaluate(function () {
        function box(id) { const el = document.getElementById(id); const r = el.getBoundingClientRect(); const card = document.getElementById('backupCard').getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), inside: r.left >= card.left - 1 && r.right <= card.right + 1 }; }
        return { card: box('backupCard'), create: box('backupCreate'), copy: box('backupCopy'), pick: box('backupPick'), importBtn: box('backupImport'), inBox: box('backupIn'), title: document.getElementById('backupTitle').innerText.trim() };
      });
      await auditPage(dp, cfg.key + ' about-backup');
      if (cfg.w === 1440) await shot(dp, 'desktop-backup-en-1440.png');
      await dp.fill('#backupIn', dText);
      await dp.click('#backupImport');
      await dp.waitForSelector('#backupRestore:not([hidden])', { timeout: 4000 });
      await dp.waitForTimeout(140);
      res.backupDesktop[cfg.key].dialog = await dp.evaluate(function () {
        const sheet = document.querySelector('#backupRestore [role="dialog"]');
        const r = sheet.getBoundingClientRect();
        const c = document.getElementById('backupRestoreCancel').getBoundingClientRect();
        const k = document.getElementById('backupRestoreConfirm').getBoundingClientRect();
        return { w: Math.round(r.width), h: Math.round(r.height), fits: r.left >= -1 && r.right <= window.innerWidth + 1 && r.top >= -1 && r.bottom <= window.innerHeight + 1, cancelH: Math.round(c.height), confirmH: Math.round(k.height), activeId: document.activeElement ? document.activeElement.id : '' };
      });
      await auditPage(dp, cfg.key + ' about-backup-dialog');
      if (cfg.w === 1440) await shot(dp, 'desktop-backup-dialog-en-1440.png');
      await dp.keyboard.press('Escape');
      await dp.waitForTimeout(100);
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
  browserChecks(res, RUN_LANGS, audit);
}

function readJson(p) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return null; } }

function freshAudit() {
  return {
    round: 22, date: '2026-12-22', browser: 'Chromium (headless) via playwright-core',
    viewports: ['320x740 mobile, x-largest text (all 7 languages)', '768x900, 1280x900 and 1440x900 desktop (en)'],
    /* Two real Tab walks per language at 320 px (About before and after a merge), including the backup card. */
    langs: [], runs: {}, screensAudited: { mobile: 0, desktop: 0 }, contrast: { total: 0, passing: 0, failing: 0 },
    pairs: [], walks: [], focusRingFailures: [], tabOrderFailures: [], headingFailures: [], imageFailures: [], labelFailures: [], nameFailures: [], overflowFailures: [],
    backup: {}, backupDesktop: {}, screenshots: [], pageErrors: [], notes: []
  };
}

function mergeAudit(prev, res, runLangs, singleLang) {
  const single = !!singleLang;
  const a = (single && prev && prev.round === 22 && Array.isArray(prev.walks) && prev.runs) ? prev : freshAudit();
  const isEn = runLangs.indexOf('en') !== -1;
  const mine = function (label) {
    const s = String(label || '');
    return runLangs.some(function (c) { return s.indexOf(c + ' ') === 0; }) || (isEn && /^(w768|w1280|w1440) /.test(s));
  };
  const notMine = function (x) { return !mine(x && x.label); };
  const sum = function (list) { return list.reduce(function (s, w) { return s + w.count; }, 0); };
  if (!single) { a.runs = {}; a.backup = {}; a.backupDesktop = {}; }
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
  a.backup = a.backup || {};
  runLangs.forEach(function (c) { delete a.backup[c]; });
  Object.assign(a.backup, res.backup || {});
  if (res.backupDesktop && Object.keys(res.backupDesktop).length) a.backupDesktop = res.backupDesktop;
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
function goodDateShown(s) {
  return typeof s === 'string' && /\d/.test(s) && s.indexOf('2026') !== -1 && !/^\d{4}-\d{2}-\d{2}$/.test(s);
}

/* The twelve backup flow steps for one language, judged from what the real browser measured.
   Returns [{ step, ok, detail }]. The same list feeds the per-language checks and the merged ones. */
function flowSteps(x, c) {
  const T = function (k) { return tOf(c, k); };
  const steps = [];
  function add(step, cond, detail) { steps.push({ step: step, ok: !!cond, detail: detail || step }); }
  if (!x) {
    ['file', 'announce', 'wrong', 'cut', 'otherapp', 'dialog', 'escape', 'enter', 'space', 'tabtrap', 'merge', 'replace'].forEach(function (s) { add(s, false, s + ': the backup flow did not run'); });
    return steps;
  }
  const cr = x.create || {}, od = cr.outStatus || {};
  let outObj = null;
  try { outObj = JSON.parse(cr.outValue || ''); } catch (e) { outObj = null; }
  const outCounts = outObj && outObj.data ? [outObj.data.prices, outObj.data.posts, outObj.data.harvests, outObj.data.sales, outObj.data.plantings, outObj.data.buyers].map(function (l) { return Array.isArray(l) ? l.length : -1; }) : [];
  add('file', !cr.error && cr.name === cr.expectedFile && /^mavuno-backup-\d{4}-\d{2}-\d{2}\.txt$/.test(cr.name) && cr.app === 'Mavuno' && cr.version === 3 && cr.lang === c && cr.hasExportedAt && !cr.hasQueue &&
    !!cr.counts && cr.counts.prices === 2 && cr.counts.posts === 1 && cr.counts.harvests === 1 && cr.counts.sales === 1 && cr.counts.plantings === 1 && cr.counts.buyers === 0 &&
    !!outObj && outObj.app === 'Mavuno' && outObj.version === 3 && outCounts.join(',') === '2,1,1,1,1,0' && outObj.data.settings.lang === c && (cr.bytes || 0) > 200,
    c + ': the download must be ' + cr.expectedFile + ', a Mavuno version 3 backup with 6 items and no buyers in ' + c + ' and no queue (got ' + JSON.stringify({ error: cr.error, name: cr.name, version: cr.version, lang: cr.lang, counts: cr.counts }) + ')');
  add('announce', od.hidden === false && od.role === 'status' && od.live === 'polite' && od.text === fill(T('backup.fileReady'), { file: cr.expectedFile, n: '6' }),
    c + ': the file ready line must be a polite status saying "' + fill(T('backup.fileReady'), { file: cr.expectedFile, n: '6' }) + '" (got "' + od.text + '")');
  const cleanErr = function (e) { return !!e && e.err.hidden === false && e.err.text === T('backup.notBackup') && e.err.role === 'alert' && e.err.dialogHidden === true && e.err.statusHidden === true && e.same === true; };
  add('wrong', cleanErr(x.wrong), c + ': pasting words must show "' + T('backup.notBackup') + '" in an alert, open no dialog and change nothing (got ' + JSON.stringify(x.wrong && x.wrong.err) + ', same=' + (x.wrong && x.wrong.same) + ')');
  add('cut', cleanErr(x.cut), c + ': a cut-off backup must show the same alert, open no dialog and change nothing');
  add('otherapp', cleanErr(x.otherApp), c + ': another app\'s JSON must show the same alert, open no dialog and change nothing');
  const d = x.dialog || {};
  const body1 = (x.opened === true && d.hidden === false) ? fillCheck(T('backup.confirmLead'), d.body) : null;
  const radiosOk = Array.isArray(d.radios) && d.radios.length === 2 && d.radios.every(function (r) { return r.w === 24 && r.h === 24 && r.rowH >= 48; }) && d.radios.every(function (r) { return r.name === 'restoreMode'; });
  const cancel = d.cancel || {}, confirm = d.confirm || {};
  add('dialog', x.opened === true && d.hidden === false && !!body1 && body1.n === '6' && goodDateShown(body1.date) && d.mergeChecked === true && d.replaceChecked === false && d.activeId === 'backupRestoreCancel' &&
    (d.title || '') === T('backup.confirmTitle') && d.role === 'dialog' && d.ariaModal === 'true' && d.labelledby === 'backupRestoreTitle' && d.describedby === 'backupRestoreBody' &&
    cancel.text === T('backup.keep') && cancel.w >= 48 && cancel.h >= 48 && cancel.type === 'button' && confirm.text === T('backup.confirmBtn') && confirm.w >= 48 && confirm.h >= 48 && confirm.type === 'button' &&
    radiosOk && d.sheet && d.sheet.fits === true && d.same === true,
    c + ': a real backup must open a modal dialog saying "' + fill(T('backup.confirmLead'), { n: '6', date: '<date>' }) + '" with Merge checked, focus on "' + T('backup.keep') + '", 48 px buttons and 24 px mode rows, and write nothing yet (got ' + JSON.stringify({ opened: x.opened, body: d.body, merge: d.mergeChecked, replace: d.replaceChecked, active: d.activeId, radios: d.radios, sheet: d.sheet, same: d.same }) + ')');
  const e1 = x.esc1 || {};
  add('escape', e1.dialogHidden === true && e1.activeId === 'backupImport' && e1.pending === false && e1.same === true, c + ': Escape must close the dialog, return focus to Restore my data and change nothing (got ' + JSON.stringify(e1) + ')');
  const eo = x.enterOpen || {};
  add('enter', eo.dialogHidden === false && eo.activeId === 'backupRestoreCancel' && eo.mergeChecked === true && eo.replaceChecked === false, c + ': Enter on the Restore button must open the dialog again with the safe defaults (got ' + JSON.stringify(eo) + ')');
  const sm = x.spaceModes || {};
  const ob = x.openBySpace || {};
  add('space', !!(sm.afterReplace && sm.afterReplace.replaceChecked === true && sm.afterReplace.mergeChecked === false) && !!(sm.afterMerge && sm.afterMerge.mergeChecked === true && sm.afterMerge.replaceChecked === false) &&
    ob.dialogHidden === false && ob.mergeChecked === true, c + ': Space must switch the mode radios and reopen the dialog (got ' + JSON.stringify(sm) + ' / ' + JSON.stringify({ hidden: ob.dialogHidden, merge: ob.mergeChecked }) + ')');
  add('tabtrap', Array.isArray(ob.focusSeq) && ob.focusSeq[0] === 'backupRestoreCancel' && ob.focusSeq[1] === 'backupRestoreConfirm', c + ': Tab from "Keep my current data" must land on the confirm button (got ' + JSON.stringify(ob.focusSeq) + ')');
  const m = x.merged || {};
  const mc = m.counts || {};
  add('merge', m.dialogHidden === true && m.activeId === 'backupImport' && m.statusHidden === false && m.statusRole === 'status' && m.statusLive === 'polite' &&
    m.statusText === fill(T('backup.merged'), { added: '0', kept: '6' }) && m.inValue === '' && m.pending === false &&
    mc.prices === 2 && mc.posts === 1 && mc.harvests === 1 && mc.sales === 1 && mc.plantings === 1 &&
    Array.isArray(m.priceIds) && m.priceIds.slice().sort().join(',') === 'pr-a1,pr-b2' && m.unique === true && m.lang === c && m.textSize === 'xlarge',
    c + ': merging the phone\'s own backup must say "' + fill(T('backup.merged'), { added: '0', kept: '6' }) + '" in a polite status, add nothing, create no duplicates and return focus (got "' + m.statusText + '" ' + JSON.stringify(mc) + ' ids=' + JSON.stringify(m.priceIds) + ')');
  const d2 = x.dialog2 || {}, rp = x.replaced || {};
  const body2 = fillCheck(T('backup.confirmLead'), d2.body);
  const rc = rp.counts || {};
  add('replace', !!body2 && body2.n === '3' && goodDateShown(body2.date) && d2.mergeChecked === true && d2.replaceChecked === false && d2.activeId === 'backupRestoreCancel' &&
    rp.dialogHidden === true && rp.activeId === 'backupImport' && rp.statusHidden === false && rp.statusText === fill(T('backup.replaced'), { n: '3' }) &&
    rc.prices === 1 && rc.posts === 0 && rc.harvests === 0 && rc.sales === 1 && rc.plantings === 1 &&
    Array.isArray(rp.priceIds) && rp.priceIds.join(',') === 'pr-z9' && Array.isArray(rp.plantingIds) && rp.plantingIds.join(',') === 'pl-z9' && Array.isArray(rp.saleIds) && rp.saleIds.join(',') === 'sa-a1' &&
    rp.lang === c && rp.textSize === 'xlarge' && rp.docLang === c && rp.pending === false && rp.inValue === '',
    c + ': Replace must use only the backup lists and settings, say "' + fill(T('backup.replaced'), { n: '3' }) + '" and return focus (got "' + rp.statusText + '" ' + JSON.stringify(rc) + ' lang=' + rp.lang + ')');
  return steps;
}

function contrastFromAudit(a) {
  return {
    round: 22, date: '2026-12-22',
    method: 'Every visible text node in headless Chromium at 320x740 with x-largest text, in all 7 languages (About with the backup card, the error line, the restore dialog and the result lines), plus English at 768, 1280 and 1440 px. Foreground is the computed text colour (opacity and alpha blended). Background is every background layer behind it, worst case kept.',
    total: a.contrast.total, passing: a.contrast.passing, failing: a.contrast.failing,
    pairs: a.pairs.map(function (p) { return { fg: p.fg, bg: p.bg, ratio: p.ratio, need: p.need, large: p.large, pass: p.pass, samples: p.samples, where: p.where }; })
  };
}

function browserChecks(res, runLangs, audit) {
  const withEn = runLangs.indexOf('en') !== -1;
  section('browser-screens');
  ok(res.screens.mobile === 5 * runLangs.length, 'this browser run must audit 5 mobile screens per language (got ' + res.screens.mobile + ' for ' + runLangs.join(',') + ')');
  ok(res.screens.desktop === (withEn ? 6 : 0), 'this browser run must audit 6 desktop screens (768/1280/1440 px, English only) (got ' + res.screens.desktop + ')');
  if (argv.shots) ok(res.shots.length === 4 * runLangs.length + (withEn ? 2 : 0), 'this browser run must save 4 screenshots per language plus two English desktop screenshots (got ' + res.shots.length + ')');
  section('browser-contrast');
  const badPairs = res.pairs.filter(function (p) { return !p.pass; });
  ok(res.pairs.length > 0 && badPairs.length === 0, 'every measured text/background pair in this run must clear its WCAG AA level (' + res.pairs.length + ' pairs, ' + badPairs.length + ' failing' + (badPairs.length ? ': ' + badPairs.slice(0, 3).map(function (p) { return p.fg + ' on ' + p.bg + ' ' + p.ratio + ' (' + p.samples[0] + ')'; }).join('; ') : '') + ')');
  ok(res.pairs.every(function (p) { return p.ratio >= p.need - 0.005; }), 'no contrast pair may be below 4.5:1 (normal text) or 3:1 (large text)');
  section('browser-keyboard');
  ok(res.walks.length === 2 * runLangs.length, 'this browser run must make 2 real Tab walks per language (got ' + res.walks.length + ')');
  const stops = res.walks.reduce(function (a, w) { return a + w.count; }, 0);
  ok(stops >= 30 * runLangs.length, 'Tab walks must reach real controls across the About page and the backup card (' + stops + ' focused stops)');
  ok(res.focusBad.length === 0, 'every focused control must draw a visible focus ring (problems: ' + JSON.stringify(res.focusBad.slice(0, 2)).slice(0, 240) + ')');
  ok(res.orderBad.length === 0, 'Tab order must follow the page (problems: ' + JSON.stringify(res.orderBad.slice(0, 2)).slice(0, 240) + ')');
  section('browser-a11y');
  ok(res.headings.length === 0 && res.imgs.length === 0 && res.labels.length === 0 && res.names.length === 0, 'no heading-order, image-name, form-label or button-name problems in this run (' + JSON.stringify([res.headings[0] || '', res.imgs[0] || '', res.labels[0] || '', res.names[0] || '']).slice(0, 300) + ')');
  ok(res.overflow.length === 0, 'no horizontal overflow at 320 px with x-largest text or on desktop in this run (' + res.overflow.slice(0, 2).join('; ') + ')');
  ok(res.errors.length === 0, 'no page errors or console errors in this run (' + res.errors.slice(0, 3).join('; ') + ')');

  section('browser-backup');
  runLangs.forEach(function (lang) {
    const f = res.backup[lang];
    if (!f) { ok(false, lang + ': the backup flow did not run'); return; }
    const T = function (k) { return tOf(lang, k); };
    const a = f.about || {};
    const box = function (b) { return !!b && b.tag === 'button' && b.type === 'button' && b.w >= 48 && b.h >= 48; };
    ok(f.swReady === true && a.view === true && a.docLang === lang && a.textSize === 'xlarge', lang + ': the backup flow must run on About with the service worker ready, in ' + lang + ' at x-largest text');
    ok(a.inAbout === true && a.inHarvest === false, lang + ': the backup card must be in the About view only (inAbout=' + a.inAbout + ', inHarvest=' + a.inHarvest + ')');
    ok(a.title === T('backup.title') && a.titleTag === 'h2' && a.subTitle === T('backup.restoreTitle'), lang + ': the card must show the translated heading "' + T('backup.title') + '" and the restore subtitle "' + T('backup.restoreTitle') + '" (got "' + a.title + '" / "' + a.subTitle + '")');
    ok(box(a.create) && a.create.text === T('backup.fileBtn') && box(a.copy) && a.copy.text === T('backup.copy') && box(a.pick) && a.pick.text === T('backup.pickBtn') && box(a.importBtn) && a.importBtn.text === T('backup.restoreBtn'),
      lang + ': Back up, Copy, Pick and Restore must be 48 px real buttons with their translated labels (got ' + JSON.stringify([a.create, a.copy, a.pick, a.importBtn].map(function (b) { return b && (b.text + ' ' + b.w + 'x' + b.h); })) + ')');
    ok(a.out && a.inBox && a.out.h >= 48 && a.inBox.h >= 48 && a.out.text === '' && a.inBox.text === '' && a.outPh === T('backup.exportPh') && a.inPh === T('backup.importPh') && a.outStatusHidden === true && a.dialogHidden === true,
      lang + ': the two backup boxes must be empty with translated placeholders and no status or dialog showing at first (ph "' + a.outPh + '" / "' + a.inPh + '")');
    ok(a.file && a.file.tabindex === '-1' && a.file.ariaHidden === 'true' && /\.txt/.test(String(a.file.accept)) && a.file.w <= 2 && a.file.h <= 2, lang + ': the file input must be hidden and out of the Tab order');
    ok(a.stored && a.stored.prices === 2 && a.stored.posts === 1 && a.stored.harvests === 1 && a.stored.sales === 1 && a.stored.plantings === 1, lang + ': the phone must start with the 6 seeded items (' + JSON.stringify(a.stored) + ')');
    const steps = flowSteps(f, lang);
    steps.forEach(function (st) { ok(st.ok, st.detail); });
  });

  section('browser-desktop');
  if (withEn) {
    const dsk = res.backupDesktop || {};
    ['w768', 'w1280', 'w1440'].forEach(function (k) {
      const d = dsk[k] || {};
      const inside = function (b) { return !!b && b.inside === true; };
      ok(d.card && d.card.w >= 600 && inside(d.create) && inside(d.copy) && inside(d.pick) && inside(d.importBtn) && inside(d.inBox) && d.create.h >= 48 && d.copy.h >= 48 && d.pick.h >= 48 && d.importBtn.h >= 48,
        k + ': the backup card controls must stay inside the card and at least 48 px tall on desktop (got ' + JSON.stringify([d.create, d.copy, d.pick, d.importBtn, d.card]) + ')');
      ok(d.dialog && d.dialog.fits === true && d.dialog.cancelH >= 48 && d.dialog.confirmH >= 48 && d.dialog.activeId === 'backupRestoreCancel', k + ': the restore dialog must fit the window with 48 px buttons and focus on Keep my current data (got ' + JSON.stringify(d.dialog) + ')');
    });
    ok(dsk.w1440 && dsk.w1440.title === tOf('en', 'backup.title'), 'w1440: the desktop backup card must keep the English heading');
  } else {
    ok(true, 'desktop checks are English-only and skipped in this run');
  }
}

function mergeCheck(prev, cur, lang, audit) {
  const m = (prev && prev.round === 22 && prev.mode === 'per-language' && prev.languages) ? prev : { round: 22, mode: 'per-language', languages: {} };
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
    /* Every language uses the same CSS colours, so the distinct pairs do not grow with languages; 30+ is the whole backup/restore UI. */
    mk(audit.contrast.total >= 30 && audit.contrast.failing === 0, 'merged contrast: ' + audit.contrast.passing + '/' + audit.contrast.total + ' measured colour pairs pass across ' + order.join(',') + ' (' + audit.contrast.failing + ' failing)');
    mk(audit.screensAudited.mobile === 5 * order.length, 'merged screens: ' + audit.screensAudited.mobile + ' mobile screens audited for ' + order.join(',') + ' (5 per language, 320x740 x-largest)');
    mk(audit.screensAudited.desktop === (hasEn ? 6 : 0), 'merged screens: ' + audit.screensAudited.desktop + ' desktop screens audited (768/1280/1440 px, English)');
    mk(audit.walks.length === 2 * order.length && stops >= 30 * order.length, 'merged keyboard: ' + audit.walks.length + ' real Tab walks, ' + stops + ' focused stops (' + (2 * order.length) + ' walks expected)');
    mk(audit.focusRingFailures.length === 0 && audit.tabOrderFailures.length === 0, 'merged keyboard: 0 focus-ring failures and 0 tab-order failures');
    mk(audit.headingFailures.length === 0 && audit.imageFailures.length === 0 && audit.labelFailures.length === 0 && audit.nameFailures.length === 0 && audit.overflowFailures.length === 0, 'merged semantics: 0 heading, image-name, label, button-name or overflow failures');
    let okLangs = 0; const bad = [];
    order.forEach(function (c) {
      const steps = flowSteps(audit.backup && audit.backup[c], c);
      const failed = steps.filter(function (s) { return !s.ok; });
      if (failed.length === 0) okLangs++; else bad.push(c + ':' + failed.map(function (s) { return s.step; }).join('+'));
    });
    mk(okLangs === order.length, 'merged backup flows: ' + okLangs + ' of ' + order.length + ' languages completed back up (file) -> wrong/cut-off/other-app refused -> dialog -> Escape/Enter/Space -> merge with nothing added twice -> replace' + (bad.length ? ' (' + bad.join(', ') + ')' : ''));
    mk(audit.pageErrors.length === 0, 'merged page errors: 0 across all runs (' + audit.pageErrors.length + ' found)');
    const expShots = 4 * order.length + (hasEn ? 2 : 0);
    if (audit.screenshots.length || argv.shots) mk(audit.screenshots.length === expShots, 'merged screenshots: ' + audit.screenshots.length + ' of ' + expShots + ' saved (4 per language plus two English desktop screenshots)');
  }
  sections.merged = { checks: merged.length, passed: merged.filter(function (x) { return x.cond; }).length };
  merged.forEach(function (x) { if (!x.cond) failures.push('[merged] ' + x.msg); });
  let checks = 0, passed = 0;
  Object.keys(sections).forEach(function (k) { checks += sections[k].checks; passed += sections[k].passed; });
  /* The README must quote this exact final count; checked once every browser language has run. */
  if (audit && LANGS.every(function (c) { return order.indexOf(c) !== -1; })) {
    const readmeNow = fs.existsSync('download/README.md') ? fs.readFileSync('download/README.md', 'utf8') : '';
    const rm = readmeNow.match(/r22 (\d[\d,]*\/\d[\d,]*)/);
    const want = fmtCount(passed + 1) + '/' + fmtCount(checks + 1);
    const cond = !!rm && rm[1] === want;
    sections.merged.checks++; checks++;
    if (cond) { sections.merged.passed++; passed++; } else failures.push('[merged] download/README.md must quote the final r22 count ' + want + ' (found ' + (rm ? rm[1] : 'none') + ')');
  }
  m.sections = sections; m.checks = checks; m.passed = passed; m.failures = failures;
  m.skipped = Array.from(skipped);
  m.runs = order;
  m.info = { languages: order, mergedSoFar: audit ? { contrast: audit.contrast, screens: audit.screensAudited, walks: audit.walks.length, walkStops: audit.walks.reduce(function (a, w) { return a + w.count; }, 0), screenshots: audit.screenshots.length, langsWithBackup: Object.keys(audit.backup || {}) } : null };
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
  console.log('r22-check: ' + result.passed + '/' + result.checks + ' passed, ' + result.failures.length + ' failed' + (result.mode === 'per-language' ? ' (merged runs: ' + result.runs.join(',') + ')' : argv['no-browser'] ? ' (static + sandbox only)' : ''));
  for (const k of Object.keys(result.sections)) console.log('  ' + k + ': ' + result.sections[k].passed + '/' + result.sections[k].checks);
  if (result.skipped && result.skipped.length) console.log('  skipped: ' + result.skipped.join('; '));
  if (!argv.out) console.log('info: ' + JSON.stringify(result.info));
  if (result.failures.length) {
    console.log('FAILURES:');
    result.failures.slice(0, 80).forEach(function (f) { console.log('  - ' + f); });
  }
  process.exit(result.failures.length ? 1 : 0);
})();
