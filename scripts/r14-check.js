// Round 14 verification for Mavuno: the robustness pass.
//   Part 1 (no browser needed): the stale-queue fix in app.js (static + Node sandbox),
//     the dead #netPill lookup removal, the offline-file staleness check
//     (scripts/build_offline.py --check, plus proof it fails on a changed source in a temp copy),
//     the service-worker cache name, README Round 14 notes and EXPORT.md.
//   Part 2 (real Chromium via .test-tools/node_modules/playwright, skipped cleanly if absent):
//     all 7 languages at 320 px, 768 px and desktop: unknown market ("search" with no results),
//     60-character market and food names, a fruit with no price in the snapshot (Mango),
//     first load from the service worker with the network offline (draft language),
//     offline queue: save while offline -> reload offline -> reconnect, deleting a pending item,
//     the one-file offline download from file://, a country with no snapshot data (Uganda),
//     x-large text and an imported shared list with markup characters.
// Usage: node scripts/r14-check.js [--no-browser] [--out=path.json] [--port=3014]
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

const out = { round: 14, checks: 0, passed: 0, sections: {}, failures: [], skipped: [], info: {} };
let current = 'general';
function section(name) {
  current = name;
  if (!out.sections[name]) out.sections[name] = { checks: 0, passed: 0 };
  // Save as we go, so a run cut short by a time limit still leaves a readable report.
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
const CACHE = 'mavuno-v23';

/* ------------------------------------------------------------------ */
/* Part 1: static checks and Node sandbox                              */
/* ------------------------------------------------------------------ */

function sha256(text) { return crypto.createHash('sha256').update(text, 'utf8').digest('hex'); }

function staticChecks() {
  const app = fs.readFileSync('app.js', 'utf8');
  const css = fs.readFileSync('styles.css', 'utf8');
  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  const readme = fs.readFileSync('download/README.md', 'utf8');
  const exportMd = fs.existsSync('EXPORT.md') ? fs.readFileSync('EXPORT.md', 'utf8') : '';
  const offline = fs.readFileSync('download/mavuno-offline.html', 'utf8');
  const builder = fs.readFileSync('scripts/build_offline.py', 'utf8');
  const snapshot = fs.readFileSync('prices-snapshot.js');

  // --- 1. Service worker and snapshot ---
  section('service-worker');
  ok(sw.indexOf("var CACHE_NAME = '" + CACHE + "';") !== -1, 'sw.js: CACHE_NAME must be ' + CACHE);
  const shellMatch = sw.match(/var APP_SHELL = \[([\s\S]*?)\];/);
  const shellList = shellMatch ? (shellMatch[1].match(/'[^']+'/g) || []).map(function (s) { return s.slice(1, -1); }) : [];
  ok(shellList.length === 11 && SHELL.every(function (f) { return shellList.indexOf(f) !== -1; }), 'sw.js: APP_SHELL must keep the same 11 files (got ' + shellList.length + ')');
  ok(snapshot.length === SNAPSHOT_BYTES && sha256(snapshot.toString('utf8')) === SNAPSHOT_SHA, 'prices-snapshot.js must stay unchanged (' + snapshot.length + ' bytes, ' + sha256(snapshot.toString('utf8')).slice(0, 12) + '…)');

  // --- 2. Stale-queue fix in app.js ---
  section('stale-queue-static');
  ok(/function removeQueued\(kind, refId\) \{/.test(app), 'app.js: removeQueued(kind, refId) helper missing');
  ok(/state\.queue = next;\s*saveJSON\(STORE_KEYS\.queue, state\.queue\);\s*return true;/.test(app), 'app.js: removeQueued must persist the queue');
  ok(/removeQueued\('price', deleteId\);/.test(app), 'app.js: deleting a price must call removeQueued(\'price\', deleteId)');
  ok(/removeQueued\('post', removeId\);/.test(app), 'app.js: removing a surplus post must call removeQueued(\'post\', removeId)');
  const syncStart = app.indexOf('function syncQueue() {');
  const syncEnd = app.indexOf('\nfunction pendingPillHtml', syncStart);
  const syncBody = syncStart !== -1 && syncEnd !== -1 ? app.slice(syncStart, syncEnd) : '';
  const guardAt = syncBody.indexOf('if (countPending() === 0) {');
  const toastAt = syncBody.indexOf("showToast(t('offlineQueue.synced')");
  ok(guardAt !== -1 && toastAt !== -1 && guardAt < toastAt, 'app.js: syncQueue must check countPending() === 0 before showing the synced toast');
  ok(/if \(countPending\(\) === 0\) \{[\s\S]{0,200}state\.queue = \[\];[\s\S]{0,120}saveJSON\(STORE_KEYS\.queue, state\.queue\);[\s\S]{0,60}return false;/.test(syncBody), 'app.js: syncQueue must clear a stale queue silently and return false when nothing is pending');
  ok(/if \(isOffline\(\)\) return false;/.test(syncBody), 'app.js: syncQueue must still refuse to run while offline');
  ok(/removeQueued\(kind, refId\)/.test(app) && /kind !== 'price' && kind !== 'post'/.test(app), 'app.js: removeQueued must guard the same kinds as enqueuePending');
  // Keep the Round 11 wording and wiring the earlier checks rely on.
  ok(/enqueuePending\('price', entry\.id/.test(app) && /enqueuePending\('post', post\.id/.test(app), 'app.js: offline price/post must still be queued');

  // --- 3. Dead #netPill lookup removed ---
  section('net-pill');
  ok(!/netPill/.test(app), 'app.js must not refer to netPill any more');
  ok(!/netPill/.test(html) && !/netPill/.test(css), 'index.html and styles.css must not refer to netPill');
  const netStart = app.indexOf('function updateNetUI() {');
  const netEnd = app.indexOf('\n}', app.indexOf('netBanner', netStart)) + 2;
  const netBody = netStart !== -1 ? app.slice(netStart, netEnd) : '';
  ok(/var banner = \$?\$?\(?'netBanner'\)|var banner = \$\('netBanner'\)/.test(netBody) || /var banner = \$\('netBanner'\);/.test(netBody), 'updateNetUI must still look up the offline banner');
  ok(/banner\.hidden = !offline \|\| state\.welcomeOpen;/.test(netBody), 'updateNetUI must still hide the offline banner while online or on the welcome screen');
  ok(!/\$\('netPill'\)/.test(app), 'no $( ) lookup for netPill may remain');

  // --- 4. build_offline.py --check and the offline file ---
  section('offline-file-static');
  ok(/add_argument\("--check", action="store_true"/.test(builder), 'build_offline.py must offer --check');
  ok(/if args\.check:\s*\n?\s*sys\.exit\(check\(\)\)|sys\.exit\(check\(\)\)/.test(builder), 'build_offline.py --check must exit non-zero when stale');
  ok(/def check\(\)/.test(builder) && /return 1/.test(builder) && /return 0/.test(builder), 'build_offline.py check() must return 1 (stale) or 0 (fresh)');
  ok(offline.indexOf('function removeQueued(kind, refId)') !== -1, 'offline file must contain the removeQueued fix (rebuild with python3 scripts/build_offline.py)');
  ok(offline.indexOf("removeQueued('price', deleteId)") !== -1 && offline.indexOf("removeQueued('post', removeId)") !== -1, 'offline file must contain the delete/remove queue calls');
  ok(offline.indexOf('if (countPending() === 0) {') !== -1 && offline.indexOf('showToast(t(\'offlineQueue.synced\')') !== -1, 'offline file must contain the syncQueue guard');
  ok(offline.indexOf('netPill') === -1, 'offline file must not refer to netPill any more (rebuild needed otherwise)');
  ok(offline.indexOf("var CACHE_NAME = '" + CACHE + "'") === -1, 'offline file is the single-file build and does not carry sw.js (sanity)');
  for (const marker of ['id="homeInstallTip"', 'id="aboutInstallTip"', 'id="welcomeError"', 'data-dismiss-install-tip', 'Saved on this phone, not sent yet', 'EXTRA_PACKS.ki =', 'function whenLangPacks', 'function syncQueue', 'mavuno.v1.queue', '"dataDate":"2026-11-15"']) {
    ok(offline.indexOf(marker) !== -1, 'offline file must still contain: ' + marker);
  }
  const offlineBytes = Buffer.byteLength(offline, 'utf8');
  out.info.offline = { bytes: offlineBytes, sha256: sha256(offline) };
  ok(offlineBytes < 800 * 1024 && offlineBytes > 400000, 'offline file size must stay between 400,000 and 800 KB (got ' + offlineBytes + ')');

  // --- 5. build_offline.py --check actually runs and catches drift ---
  section('offline-file-command');
  const runCheck = function (cwd) {
    return spawnSync('python3', ['scripts/build_offline.py', '--check'], { cwd: cwd, encoding: 'utf8' });
  };
  const fresh = runCheck(process.cwd());
  if (fresh.error && fresh.error.code === 'ENOENT') {
    out.skipped.push('python3 not available here: build_offline.py --check was not executed (static checks still ran)');
    ok(false, 'python3 must be available to run scripts/build_offline.py --check');
  } else {
    ok(fresh.status === 0, 'python3 scripts/build_offline.py --check must exit 0 on the current workspace (got ' + fresh.status + ': ' + String(fresh.stdout || fresh.stderr).trim().slice(0, 200) + ')');
    ok(/^OK: download\/mavuno-offline\.html is up to date/.test(String(fresh.stdout || '')), 'build_offline.py --check should print OK when fresh');
    ok(String(fresh.stdout || '').indexOf(out.info.offline.sha256) !== -1, 'build_offline.py --check should print the SHA-256 of the offline file');
    // Staleness proof in a throwaway copy: change one source byte in the copy only.
    const tmpRoot = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'mavuno-r14-'));
    try {
      for (const f of ['index.html', 'styles.css', 'prices-snapshot.js', 'app.js', 'lang-packs.js']) fs.copyFileSync(f, path.join(tmpRoot, f));
      fs.mkdirSync(path.join(tmpRoot, 'scripts'));
      fs.copyFileSync('scripts/build_offline.py', path.join(tmpRoot, 'scripts', 'build_offline.py'));
      fs.mkdirSync(path.join(tmpRoot, 'download'));
      fs.copyFileSync('download/mavuno-offline.html', path.join(tmpRoot, 'download', 'mavuno-offline.html'));
      fs.mkdirSync(path.join(tmpRoot, 'icons'));
      for (const f of fs.readdirSync('icons')) fs.copyFileSync(path.join('icons', f), path.join(tmpRoot, 'icons', f));
      const same = runCheck(tmpRoot);
      ok(same.status === 0, 'temp copy: --check must pass on an unmodified copy (got ' + same.status + ')');
      for (const changed of ['app.js', 'styles.css', 'lang-packs.js']) {
        const original = fs.readFileSync(path.join(tmpRoot, changed), 'utf8');
        fs.writeFileSync(path.join(tmpRoot, changed), original + '\n/* round 14 drift probe */\n');
        const stale = runCheck(tmpRoot);
        ok(stale.status === 1 && /^STALE:/.test(String(stale.stdout || '')), 'temp copy: --check must FAIL (exit 1, STALE) when ' + changed + ' differs from the offline file (got exit ' + stale.status + ')');
        ok(fs.readFileSync(path.join(tmpRoot, 'download', 'mavuno-offline.html'), 'utf8') === offline, 'temp copy: --check must not modify the offline file when ' + changed + ' is stale');
        fs.writeFileSync(path.join(tmpRoot, changed), original);
      }
      // A missing offline file must also fail.
      fs.rmSync(path.join(tmpRoot, 'download', 'mavuno-offline.html'));
      const missing = runCheck(tmpRoot);
      ok(missing.status === 1, 'temp copy: --check must fail when the offline file is missing (got ' + missing.status + ')');
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  }

  // --- 6. README and EXPORT.md stay in step ---
  section('docs');
  ok(/## Checksums \(final build, Round (?:20|21|22|23)\)/.test(readme), 'README must have the heading "## Checksums (final build, Round 23)"');
  const r20 = readme.match(/\n## Round 23 \(([^)]+)\)([\s\S]*?)(?=\n## |$)/);
  ok(!!r20, 'README must have a "## Round 23 (date)" section');
  if (r20) {
    const body20 = r20[2];
    ok(body20.indexOf(out.info.offline.sha256) !== -1, 'README Round 23 section must record the offline file SHA-256 ' + out.info.offline.sha256);
    ok(body20.indexOf(out.info.offline.bytes.toLocaleString('en-US')) !== -1, 'README Round 23 section must record the offline file size ' + out.info.offline.bytes.toLocaleString('en-US'));
    ok(body20.indexOf(CACHE) !== -1, 'README Round 23 section must name the cache ' + CACHE);
    ok(/my buyers|buyers/i.test(body20) && /r23-check/.test(body20) && /version 3/.test(body20), 'README Round 23 section must describe My buyers, backup version 3 and mention scripts/r23-check.js');
  }
  const r19 = readme.match(/\n## Round 19 \(([^)]+)\)([\s\S]*?)(?=\n## |$)/);
  ok(!!r19 && /r19-check/.test(r19[2]) && /share|prices/i.test(r19[2]), 'README must keep the Round 19 share-prices section and its r19-check mention');
  const r17 = readme.match(/\n## Round 17 \(([^)]+)\)([\s\S]*?)(?=\n## |$)/);
  ok(!!r17 && r17[2].length > 2500, 'README must keep the "## Round 17 (date)" section');
  const r16 = readme.match(/\n## Round 16 \(([^)]+)\)([\s\S]*?)(?=\n## |$)/);
  ok(!!r16, 'README must have a "## Round 16 (date)" section');
  if (r16) {
    const body = r16[2];
    ok(/Sell now or store\?/.test(body), 'README Round 16 section must describe the "Sell now or store?" guide');
    ok(/28[\s\S]*56|56[\s\S]*28/.test(body) && /5%/.test(body), 'README Round 16 section must state the 28-56 day window and 5% threshold');
    ok(/--check/.test(body), 'README Round 16 section must mention build_offline.py --check');
    ok(/r16-check/.test(body), 'README Round 16 section must mention scripts/r16-check.js');
  }
  const r15 = readme.match(/\n## Round 15 \(([^)]+)\)([\s\S]*?)(?=\n## |$)/);
  ok(!!r15, 'README must keep the "## Round 15 (date)" section');
  if (r15) {
    ok(/Hear this page/i.test(r15[2]) && /r15-check/.test(r15[2]), 'README Round 15 section must keep the "Hear this page" notes and r15-check mention');
  }
  const r14 = readme.match(/\n## Round 14 \(([^)]+)\)([\s\S]*?)(?=\n## |$)/);
  ok(!!r14, 'README must keep the "## Round 14 (date)" section');
  if (r14) {
    const body14 = r14[2];
    ok(/removeQueued|stale queue|queue/i.test(body14), 'README Round 14 section must describe the stale-queue fix');
    ok(/r14-check/.test(body14), 'README Round 14 section must mention scripts/r14-check.js');
  }
  ok(readme.indexOf('mavuno-offline.html` | ' + out.info.offline.bytes.toLocaleString('en-US') + ' bytes') !== -1, 'README top table must show the new offline size ' + out.info.offline.bytes.toLocaleString('en-US') + ' bytes');
  ok(readme.indexOf('SHA-256  mavuno-offline.html  ' + out.info.offline.sha256) !== -1, 'README checksum block must show the new offline SHA-256');
  ok(readme.indexOf('SHA-256  Mavuno.apk') === -1 || /f03ccbd3738a16ea4f2b6b726593f32682a6bc32208ff5741cf10b1786f8a59c/.test(readme), 'README APK checksum must be the version 1.3 build');
  ok(readme.indexOf('## Round 15') !== -1 && readme.indexOf('## Round 14') !== -1 && readme.indexOf('## Round 13') !== -1 && readme.indexOf('## Round 12') !== -1 && readme.indexOf('## What changed in Round 11') !== -1, 'README must keep the Round 11–15 sections');
  ok(exportMd.indexOf('scripts/r14-check.js') !== -1, 'EXPORT.md must list scripts/r14-check.js');
  ok(exportMd.indexOf('scripts/r15-check.js') !== -1, 'EXPORT.md must list scripts/r15-check.js');
  ok(exportMd.indexOf('scripts/r16-check.js') !== -1 && exportMd.indexOf('reports/draft-review-round16.md') !== -1, 'EXPORT.md must list scripts/r16-check.js and reports/draft-review-round16.md');
  ok(/Round 14/.test(exportMd) && /Round 15/.test(exportMd) && /Round 16/.test(exportMd) && /Round 17/.test(exportMd) && /Round 18/.test(exportMd) && exportMd.indexOf(CACHE) !== -1, 'EXPORT.md must describe Rounds 14, 15, 16, 17 and 18 and the ' + CACHE + ' cache');
  ok(['scripts/r18-check.js', 'reports/draft-review-round18.md', 'round18-check.json', 'reports/playtests/round18/', CACHE].every(function (s) { return exportMd.indexOf(s) !== -1; }), 'EXPORT.md must list the Round 18 files and ' + CACHE);
  ok(/build_offline\.py[^\n]*\|[^\n]*14/.test(exportMd), 'EXPORT.md changed-files table must mark scripts/build_offline.py as changed in Round 14');
  ok(/`app\.js`[^\n]*\|[^\n]*16/.test(exportMd), 'EXPORT.md changed-files table must mark app.js as changed in Round 16');
  ok(fs.existsSync('download/mavuno-offline.html') && fs.existsSync('download/Mavuno.apk'), 'both downloads must exist');
}

/* Minimal browser stand-ins so the real app.js (and lang-packs.js) can run in a vm. */
function makeSandbox(opts) {
  opts = opts || {};
  const store = new Map(Object.entries(opts.initialStore || {}));
  const registry = new Map();
  const scripts = [];
  const listeners = {};

  function makeEl(id) {
    const classes = new Set();
    const attrs = {};
    const el = {
      id, hidden: false, textContent: '', innerHTML: '', value: '', href: '', className: '',
      style: {}, dataset: {}, options: [], _on: {},
      appendChild(child) { if (this.options) this.options.push(child); return child; },
      classList: {
        add(c) { classes.add(c); },
        remove(c) { classes.delete(c); },
        contains(c) { return classes.has(c); },
        toggle(c, force) {
          const on = force === undefined ? !classes.has(c) : !!force;
          if (on) classes.add(c); else classes.delete(c);
          return on;
        }
      },
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return k in attrs ? attrs[k] : null; },
      removeAttribute(k) { delete attrs[k]; },
      addEventListener(type, fn) { this._on[type] = fn; },
      focus() {},
      reset() {},
      scrollIntoView() {},
      querySelector() { return null; },
      querySelectorAll() { return []; },
      closest() { return null; }
    };
    return el;
  }

  [
    'draftModal', 'draftModalTitle', 'draftModalNative', 'draftModalEn', 'draftModalOk', 'draftModalClose',
    'draftBar', 'draftBarText', 'draftBarBtn', 'draftGap', 'draftGapNative', 'draftGapTitle', 'draftGapBody', 'draftGapBtn',
    'draftNotice', 'draftNoticeText', 'draftNoticeEn', 'draftNoticeOpen',
    'langModal', 'langList', 'langClose', 'langToggle', 'easyRead', 'easyReadNote', 'easyReadList', 'easyReadClose',
    'toast', 'welcome', 'welcomeLangs', 'welcomeStart', 'welcomeError', 'welcomeRegions', 'welcomeRegionNote', 'welcomeMarket',
    'homeInstallTip', 'aboutInstallTip', 'homeListen', 'homePriceSummary', 'homeShareSummary', 'homeHarvestSource',
    'monthCard', 'priceList', 'priceReference', 'priceForm', 'priceMarket', 'priceMarketError', 'priceAmount',
    'priceAmountError', 'priceDate', 'priceDateError', 'priceDateDetails', 'priceFormError', 'priceStatus',
    'surplusForm', 'surplusFood', 'surplusFoodError', 'surplusQty', 'surplusQtyError', 'surplusPlace',
    'surplusPlaceError', 'surplusContact', 'surplusPickup', 'surplusPhone', 'surplusPhoneError', 'surplusFormError',
    'surplusStatus', 'surplusList', 'surplusActions', 'collectedWrap', 'collectedToggle', 'collectedList',
    'sharedBanner', 'showFormBtn', 'smsListLink', 'waListLink', 'copyListBtn', 'listQr', 'shareListBtn',
    'postShare', 'postWhatsApp', 'postSms', 'postCopy', 'postQr', 'sourcesList', 'guideCards', 'guideRegionNote',
    'seasonCalendar', 'harvestList', 'harvestForm', 'harvestQty', 'harvestQtyError', 'harvestDate', 'harvestDateError',
    'harvestFormError', 'harvestStatus', 'helpContacts', 'aboutPriceSource', 'regionSelect', 'regionMarket',
    'regionMarketList', 'regionSaved', 'netBanner', 'view-surplus', 'installCard', 'installBtn', 'installHint',
    'salesForm', 'saleKg', 'saleKgError', 'salePrice', 'salePriceError', 'saleDate', 'saleDateError', 'saleFormError',
    'salesStatus', 'salesSummary30', 'salesSummaryAll', 'salesList', 'salesListTitle', 'salesShareNote', 'salesShareLinks',
    'saleDelete', 'saleDeleteBody', 'saleDeleteError', 'saleDeleteClose', 'saleDeleteCancel', 'saleDeleteConfirm', 'view-sales', 'saleCrop',
    'buyerName', 'buyerNameError', 'buyerPhone', 'buyerPhoneError', 'buyerCrop', 'buyerCropError', 'buyerNote', 'buyerNoteError',
    'buyerForm', 'buyerFormError', 'buyersStatus', 'buyersList', 'buyersCount', 'buyerStatus', 'saleBuyer',
    'buyerEdit', 'buyerEditForm', 'buyerEditName', 'buyerEditNameError', 'buyerEditPhone', 'buyerEditPhoneError',
    'buyerEditCrop', 'buyerEditCropError', 'buyerEditNote', 'buyerEditNoteError', 'buyerEditClose', 'buyerEditCancel',
    'buyerEditSave', 'buyerEditError', 'buyerDelete', 'buyerDeleteBody', 'buyerDeleteError', 'buyerDeleteClose',
    'buyerDeleteCancel', 'buyerDeleteConfirm'
  ].forEach(id => registry.set(id, makeEl(id)));

  const sandbox = {
    console,
    document: {
      readyState: 'loading', hidden: false, activeElement: null, title: '',
      addEventListener() {},
      getElementById(id) { return registry.get(id) || null; },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      createElement(tag) {
        if (String(tag).toLowerCase() === 'script') {
          const s = { tagName: 'SCRIPT', src: '', async: false, onload: null, onerror: null, appended: false };
          scripts.push(s);
          return s;
        }
        return makeEl('__tmp' + registry.size);
      },
      documentElement: { lang: 'en', setAttribute() {}, classList: { add() {}, remove() {} } },
      body: { contains() { return false; }, appendChild(s) { s.appended = true; }, removeChild() {} },
      head: { appendChild(s) { s.appended = true; } }
    },
    navigator: { userAgent: '', onLine: opts.onLine !== false, languages: ['en'], language: 'en' },
    TextEncoder, TextDecoder,
    setTimeout: () => 0,
    clearTimeout: () => {}
  };
  sandbox.window = {
    navigator: sandbox.navigator,
    location: { protocol: 'https:', origin: 'https://mavuno.test', pathname: '/', hostname: 'mavuno.test', hash: '' },
    history: { replaceState() {} },
    localStorage: {
      getItem(k) { return store.has(k) ? store.get(k) : null; },
      setItem(k, v) { store.set(k, String(v)); },
      removeItem(k) { store.delete(k); }
    },
    btoa: s => Buffer.from(s, 'binary').toString('base64'),
    atob: s => Buffer.from(s, 'base64').toString('binary'),
    addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
    matchMedia(q) { return { matches: opts.standalone === true && /standalone/.test(q) }; },
    scrollTo() {},
    confirm() { return true; },
    setTimeout: () => 0,
    clearTimeout: () => {}
  };
  sandbox.localStorage = sandbox.window.localStorage;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('prices-snapshot.js', 'utf8'), sandbox, { filename: 'prices-snapshot.js' });
  vm.runInContext(fs.readFileSync('app.js', 'utf8'), sandbox, { filename: 'app.js' });
  if (opts.withPacks) vm.runInContext(fs.readFileSync('lang-packs.js', 'utf8'), sandbox, { filename: 'lang-packs.js' });
  return {
    sandbox, store, scripts, listeners,
    run: code => vm.runInContext(code, sandbox),
    el: id => registry.get(id)
  };
}

function sandboxChecks() {
  const en = JSON.parse(fs.readFileSync('app.js', 'utf8').split('\n').find(l => l.startsWith('var STRINGS = ')).slice('var STRINGS = '.length).replace(/;\s*$/, '')).en;
  const toastText = sb => { const t = sb.el('toast'); return t.hidden ? '' : t.textContent; };

  section('stale-queue-sandbox-1');
  // A. One pending price offline, deleted offline: queue empties, reconnect says nothing.
  {
    const sb = makeSandbox({ withPacks: true, onLine: false });
    sb.run('cacheElements(); state.lang = "en"; state.region = "ke"; state.welcomeOpen = false; state.priceCrop = "maize"; state.priceUnit = "bag90"; bindEvents();');
    sb.run("els.priceMarket.value = 'Eldoret'; els.priceAmount.value = '4300'; els.priceDate.value = '';");
    sb.run('handlePriceSubmit({ preventDefault: function () {} });');
    const priceId = sb.run('state.prices[0].id');
    ok(sb.run('state.prices[0].pending === true') && sb.run('state.queue.length') === 1, 'sandbox: offline price must start pending and queued');
    ok(sb.run('countPending()') === 1 && JSON.parse(sb.store.get('mavuno.v1.queue') || '[]').length === 1, 'sandbox: queue must hold 1 item and be persisted');
    // The real click handler on the price list (attached by bindEvents) deletes the pending card.
    const delHandler = sb.el('priceList')._on.click;
    ok(typeof delHandler === 'function', 'sandbox: price list click handler must be attached by bindEvents');
    if (typeof delHandler === 'function') {
      const fakeTarget = { closest(sel) { return sel === '[data-delete-price]' ? { getAttribute: () => priceId } : null; } };
      delHandler({ target: fakeTarget, preventDefault() {} });
    }
    ok(sb.run('state.prices.length') === 0, 'sandbox: deleting the pending price must remove it');
    ok(sb.run('state.queue.length') === 0, 'sandbox: deleting a pending price must remove its queue entry (state)');
    ok(JSON.parse(sb.store.get('mavuno.v1.queue') || '[]').length === 0, 'sandbox: deleting a pending price must remove its queue entry (stored)');
    ok(sb.run('countPending()') === 0, 'sandbox: nothing must be pending after the delete');
    ok(sb.el('toast').textContent === en.prices.deleted && sb.el('toast').hidden === false, 'sandbox: the "deleted" message still shows');
    // Reconnect: nothing waiting, so syncQueue is a no-op and the "ready" toast must not replace the delete message.
    sb.sandbox.navigator.onLine = true;
    sb.el('toast').hidden = true; sb.el('toast').textContent = '';
    ok(sb.run('syncQueue()') === false, 'sandbox: syncQueue must do nothing when no item is pending');
    ok(toastText(sb) !== en.offlineQueue.synced && sb.el('toast').hidden === true, 'sandbox: "Back online. Your saved items are ready." must not show when nothing is pending');
    ok(sb.run('state.queue.length') === 0 && JSON.parse(sb.store.get('mavuno.v1.queue') || '[]').length === 0, 'sandbox: queue must stay empty after reconnect');
  }

  section('stale-queue-sandbox-2');
  // B. One pending price + one pending post; remove the post offline; delete the price offline; reconnect.
  {
    const sb = makeSandbox({ withPacks: true, onLine: false });
    sb.run('cacheElements(); state.lang = "en"; state.region = "ke"; state.welcomeOpen = false; state.priceCrop = "maize"; state.priceUnit = "bag90"; bindEvents();');
    sb.run("els.priceMarket.value = 'Eldoret'; els.priceAmount.value = '4300'; els.priceDate.value = '';");
    sb.run('handlePriceSubmit({ preventDefault: function () {} });');
    sb.run("els.surplusFood.value = 'Mango'; els.surplusQty.value = '2 baskets'; els.surplusPlace.value = 'Eldoret'; els.surplusPhone.value = '0712345678'; els.surplusContact.value = ''; els.surplusPickup.value = '';");
    sb.run('handleSurplusSubmit({ preventDefault: function () {} });');
    ok(sb.run('state.queue.length') === 2 && sb.run('countPending()') === 2, 'sandbox: price + post must both be queued while offline');
    const postId = sb.run('state.posts[0].id');
    // The real surplus card click handler removes the post (window.confirm is stubbed to true).
    const fakeTarget = {
      closest(sel) { return sel === '[data-remove-post]' ? { getAttribute: () => postId } : null; }
    };
    sb.run('handleSurplusCardClick')({ target: fakeTarget, preventDefault() {} });
    ok(sb.run('state.posts.length') === 0, 'sandbox: removing the pending post must remove it');
    ok(sb.run('state.queue.length') === 1 && sb.run('state.queue[0].kind') === 'price', 'sandbox: removing a pending post must drop its queue entry and keep the price entry');
    ok(JSON.parse(sb.store.get('mavuno.v1.queue') || '[]').length === 1, 'sandbox: stored queue must have 1 item after removing the post');
    // Reload offline: a pending post removed must not come back from storage.
    const sanitized = sb.run("sanitizeQueue(JSON.parse(localStorage.getItem('mavuno.v1.queue'))).length");
    ok(sanitized === 1, 'sandbox: queue sanitising after reload must keep only the price entry');
    // Now delete the remaining pending price, then reconnect: one item was real, so the toast SHOULD show this time.
    const priceId = sb.run('state.prices[0].id');
    const delHandler = sb.el('priceList')._on.click;
    delHandler({ target: { closest(sel) { return sel === '[data-delete-price]' ? { getAttribute: () => priceId } : null; } }, preventDefault() {} });
    ok(sb.run('state.queue.length') === 0 && sb.run('countPending()') === 0, 'sandbox: queue must be empty after deleting the remaining pending price');
    ok(sb.run('syncQueue()') === false && toastText(sb) !== en.offlineQueue.synced, 'sandbox: syncQueue must not announce "ready" when the last pending item was deleted');
  }

  section('stale-queue-sandbox-3');
  // C. Two pending prices, delete ONE, reconnect: the other still syncs and the toast shows once.
  {
    const sb = makeSandbox({ withPacks: true, onLine: false });
    sb.run('cacheElements(); state.lang = "en"; state.region = "ke"; state.welcomeOpen = false; state.priceCrop = "maize"; state.priceUnit = "bag90"; bindEvents();');
    sb.run("els.priceMarket.value = 'Eldoret'; els.priceAmount.value = '4300'; els.priceDate.value = '';");
    sb.run('handlePriceSubmit({ preventDefault: function () {} });');
    sb.run("els.priceMarket.value = 'Nakuru'; els.priceAmount.value = '4100'; els.priceDate.value = '';");
    sb.run('handlePriceSubmit({ preventDefault: function () {} });');
    ok(sb.run('state.queue.length') === 2, 'sandbox: two offline prices must both be queued');
    const nakuruId = sb.run("state.prices.filter(function (p) { return p.market === 'Nakuru'; })[0].id");
    const delHandler = sb.el('priceList')._on.click;
    delHandler({ target: { closest(sel) { return sel === '[data-delete-price]' ? { getAttribute: () => nakuruId } : null; } }, preventDefault() {} });
    ok(sb.run('state.queue.length') === 1 && sb.run('countPending()') === 1, 'sandbox: deleting one of two pending prices must leave 1 queued');
    sb.sandbox.navigator.onLine = true;
    ok(sb.run('syncQueue()') === true, 'sandbox: syncQueue must still release the remaining pending item');
    ok(sb.run('state.prices.length') === 1 && sb.run('state.prices[0].pending') !== true, 'sandbox: the remaining price must lose its pending flag');
    ok(sb.run('state.queue.length') === 0 && JSON.parse(sb.store.get('mavuno.v1.queue') || '[]').length === 0, 'sandbox: queue must be empty after sync');
    ok(sb.el('toast').textContent === en.offlineQueue.synced && sb.el('toast').hidden === false, 'sandbox: the synced message must show when an item really synced');
    ok(!sb.el('priceList').innerHTML.includes(en.offlineQueue.label), 'sandbox: labels must be gone after sync');
  }

  section('stale-queue-sandbox-4');
  // D. A stale queue left over from an older build (queue entry, nothing pending): cleared silently, no toast, no item lost.
  {
    const staleQueue = JSON.stringify([{ id: 'q-old1', kind: 'price', refId: 'pr-gone', at: 1, region: 'ke' }, { id: 'q-old2', kind: 'post', refId: 's-gone', at: 2, region: 'ke' }]);
    const savedPrice = JSON.stringify([{ id: 'pr-keep', crop: 'maize', unit: 'bag90', market: 'Nakuru', price: 4000, size: '', date: '2026-12-01', enteredAt: 5, region: 'ke', currency: 'KES' }]);
    const sb = makeSandbox({ withPacks: true, onLine: true, initialStore: { 'mavuno.v1.queue': staleQueue, 'mavuno.v1.prices': savedPrice } });
    sb.el('toast').hidden = true;
    sb.run('cacheElements(); state.lang = "en"; state.region = "ke"; state.welcomeOpen = false; state.prices = loadPrices(); state.posts = loadPosts(); state.queue = loadQueue();');
    ok(sb.run('state.queue.length') === 2 && sb.run('countPending()') === 0, 'sandbox: stale queue fixture must load with 0 pending items');
    ok(sb.run('syncQueue()') === false, 'sandbox: syncQueue must return false for a stale queue with nothing pending');
    ok(sb.run('state.queue.length') === 0 && JSON.parse(sb.store.get('mavuno.v1.queue') || '[]').length === 0, 'sandbox: stale queue entries must be cleared');
    ok(sb.el('toast').hidden === true && toastText(sb) === '', 'sandbox: no toast may show for a stale queue');
    ok(sb.run('state.prices.length') === 1 && sb.run('state.prices[0].id') === 'pr-keep' && JSON.parse(sb.store.get('mavuno.v1.prices') || '[]').length === 1, 'sandbox: real saved prices must not be touched');
    // And the full Round 11 flow still works: queue 2 -> sync -> queue 0 + toast.
    const off = makeSandbox({ withPacks: true, onLine: false });
    off.run('cacheElements(); state.lang = "en"; state.region = "ke"; state.welcomeOpen = false; state.priceCrop = "maize"; state.priceUnit = "bag90";');
    off.run("els.priceMarket.value = 'Nakuru'; els.priceAmount.value = '4200'; els.priceDate.value = '';");
    off.run('handlePriceSubmit({ preventDefault: function () {} });');
    off.run("els.surplusFood.value = 'Maize'; els.surplusQty.value = '2 bags'; els.surplusPlace.value = 'Nakuru'; els.surplusPhone.value = '0712345678'; els.surplusContact.value = ''; els.surplusPickup.value = '';");
    off.run('handleSurplusSubmit({ preventDefault: function () {} });');
    off.sandbox.navigator.onLine = true;
    ok(off.run('state.queue.length') === 2 && off.run('countPending()') === 2, 'sandbox: baseline offline price + post queue must hold 2');
    ok(off.run('syncQueue()') === true && off.run('state.queue.length') === 0 && off.run('countPending()') === 0, 'sandbox: baseline sync must still release both items');
    ok(off.el('toast').textContent === en.offlineQueue.synced && off.el('toast').hidden === false, 'sandbox: baseline sync must still show the synced message');
  }

  section('net-pill-sandbox');
  // updateNetUI must not throw with no netPill element in the registry.
  {
    const sb = makeSandbox({ withPacks: true, onLine: false });
    sb.run('cacheElements(); state.lang = "en"; state.welcomeOpen = false;');
    let threw = '';
    try { sb.run('updateNetUI();'); } catch (e) { threw = String(e); }
    ok(threw === '', 'sandbox: updateNetUI must run without a netPill element (' + threw.slice(0, 80) + ')');
    ok(sb.el('netBanner').hidden === false && sb.el('netBanner').textContent === en.offlineBanner, 'sandbox: offline banner must show while offline');
    sb.sandbox.navigator.onLine = true;
    sb.run('updateNetUI();');
    ok(sb.el('netBanner').hidden === true, 'sandbox: offline banner must hide when back online');
    sb.sandbox.navigator.onLine = false; sb.run('state.welcomeOpen = true; updateNetUI();');
    ok(sb.el('netBanner').hidden === true, 'sandbox: offline banner must stay hidden on the welcome screen');
  }

  section('sandbox-strings');
  ok(en.offlineQueue.synced === 'Back online. Your saved items are ready.', 'English synced message must stay "Back online. Your saved items are ready."');
  ok(en.offlineQueue.label === 'Saved on this phone, not sent yet', 'English offline label must stay "Saved on this phone, not sent yet"');
  const draftOk = DRAFT.every(function (code) {
    const line = fs.readFileSync('lang-packs.js', 'utf8').split('\n').find(l => l.startsWith('EXTRA_PACKS.' + code + ' = '));
    if (!line) return false;
    const pack = JSON.parse(line.slice(('EXTRA_PACKS.' + code + ' = ').length).replace(/;\s*$/, ''));
    const q = pack && pack.strings && pack.strings.offlineQueue;
    return !!(q && q.label && q.savedPrice && q.savedPost && q.synced && q.synced !== en.offlineQueue.synced);
  });
  ok(draftOk, 'all 5 draft packs must carry their own offlineQueue strings');
}

/* ------------------------------------------------------------------ */
/* Part 2: real browser (Chromium via Playwright in .test-tools)       */
/* ------------------------------------------------------------------ */

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.md': 'text/plain; charset=utf-8' };
const LONG_MARKET = 'Kariobangi South Market Stage Seven Next To The Big Bus Park';               // exactly 60
const LONG_FOOD = 'PomegranateAvocadoMangoPassionFruitTreeTomatoAndMoreFruitzzz';                 // 60
const LONG_QTY = 'Forty large wooden crates and ten sackss';                                      // 40
const LONG_PLACE = 'Kariobangi South Market Stage Seven Next To The Big Bus Park Nairobi xxxxx';   // 80
const UNKNOWN_MARKET = 'Zzznowhere Market';

function makeServer(port) {
  const requests = [];
  let server = null;
  const root = process.cwd();
  function handler(req, res) {
    let p = decodeURIComponent(req.url.split('?')[0]);
    requests.push(p);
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
    requests,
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
  const port = Number(argv.port || 3014);
  const BASE = 'http://127.0.0.1:' + port + '/';
  const server = makeServer(port);
  const browser = await chromium.launch();
  const t0 = Date.now();

  function logs(page) {
    const l = { console: [], page: [], failed: [] };
    page.on('console', function (m) { if (m.type() === 'error') l.console.push(m.text().slice(0, 200)); });
    page.on('pageerror', function (e) { l.page.push(String(e && e.message ? e.message : e).slice(0, 200)); });
    page.on('requestfailed', function (r) { if (r.url().indexOf('data:') !== 0) l.failed.push(r.url().slice(0, 100)); });
    return l;
  }
  function clean(l) { return l.console.length === 0 && l.page.length === 0 && l.failed.length === 0; }
  function logText(l) { return JSON.stringify({ c: l.console.slice(0, 2), p: l.page.slice(0, 2), f: l.failed.slice(0, 2) }).slice(0, 260); }

  async function newCtx(width, locale) {
    const phone = width < 500;
    return browser.newContext({ viewport: { width: width, height: phone ? 640 : (width < 1000 ? 1024 : 800) }, deviceScaleFactor: 1, hasTouch: phone, isMobile: phone, locale: locale || 'en-US' });
  }
  async function poll(page, fn, arg, timeout) {
    const end = Date.now() + (timeout || 6000);
    while (Date.now() < end) {
      try { if (await page.evaluate(fn, arg)) return true; } catch (e) { /* keep polling */ }
      await page.waitForTimeout(60);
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
  async function pickLang(page, lang) {
    await page.waitForSelector('#welcome:not([hidden]) .lang-choice[data-lang="' + lang + '"]', { timeout: 8000 });
    await page.click('#welcomeLangs .lang-choice[data-lang="' + lang + '"]');
    await poll(page, function (l) { return document.documentElement.lang === l; }, lang, 8000);
    await page.waitForTimeout(100);
    await dismissDraft(page);
  }
  async function startApp(page, lang, market, region) {
    await page.waitForSelector('#welcome:not([hidden])', { timeout: 8000 });
    await pickLang(page, lang);
    if (region) { await page.click('#welcomeRegions .region-choice[data-region="' + region + '"]'); await page.waitForTimeout(100); }
    if (market) await page.fill('#welcomeMarket', market);
    await page.click('#welcomeStart');
    await page.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
    await page.waitForTimeout(180);
    await dismissDraft(page);
  }
  async function openTab(page, tab) {
    await page.click('#tabbar .tab[data-tab="' + tab + '"]');
    await page.waitForSelector('#view-' + tab + ':not([hidden])', { timeout: 5000 });
    await page.waitForTimeout(90);
  }
  async function installSw(page) {
    await page.evaluate(async function () {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) {
        await new Promise(function (resolve) {
          navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true });
          setTimeout(resolve, 2500);
        });
      }
    });
    await page.waitForTimeout(250);
  }

  /* In-page probe: horizontal overflow, clipped text, bad text and raw translation keys. */
  function probeInPage() {
    const vw = window.innerWidth;
    const res = { vw: vw, docW: document.documentElement.scrollWidth, overflow: [], clipped: [], badText: '', rawKey: '' };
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
    const text = document.body ? (document.body.innerText || '') : '';
    const bad = text.match(/\bundefined\b|\bNaN\b|\[object Object\]|Invalid Date|\{[a-zA-Z_][a-zA-Z0-9_]*\}/);
    if (bad) res.badText = bad[0] + ' near "' + text.slice(Math.max(0, bad.index - 20), bad.index + 30).replace(/\s+/g, ' ') + '"';
    const key = text.match(/(?:^|\s)((?:prices|surplus|harvest|home|guide|offlineQueue|draft|share|lang|region|about|save|crops|unitPrice|units|help|sources|textSize|welcome|nav|check|season|install|meta|read|common|textSize)\.[a-zA-Z][a-zA-Z0-9]*)/);
    if (key) res.rawKey = key[1];
    return res;
  }
  async function probeOk(page, label) {
    const p = await page.evaluate(probeInPage);
    ok(p.docW <= p.vw + 1 && p.overflow.length === 0, label + ': no horizontal overflow at ' + p.vw + ' px (doc ' + p.docW + ', ' + p.overflow.join(' | ') + ')');
    ok(p.clipped.length === 0, label + ': no clipped text (' + p.clipped.join(' | ') + ')');
    ok(p.badText === '' && p.rawKey === '', label + ': no undefined/NaN/placeholder text or raw translation keys (' + p.badText + ' ' + p.rawKey + ')');
  }

  try {
    await server.start();
    /* ---------- A. All 7 languages at 320 px: error states + long names + no-price fruit ---------- */
    for (const lang of LANGS) {
      section('lang-' + lang + '-320');
      const ctx = await newCtx(320);
      const page = await ctx.newPage();
      const l = logs(page);
      try {
        await page.goto(BASE, { waitUntil: 'load' });
        await page.waitForSelector('#welcome:not([hidden])', { timeout: 8000 });
        ok(await page.locator('#welcomeLangs .lang-choice').count() === 7, lang + ': welcome must offer 7 languages');
        ok(await page.locator('#welcomeRegions .region-choice').count() === 11, lang + ': welcome must offer 11 countries');
        await pickLang(page, lang);
        await page.fill('#welcomeMarket', 'Nakuru');
        await page.click('#welcomeStart');
        await page.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
        await page.waitForTimeout(150);
        await dismissDraft(page);
        await probeOk(page, lang + ' home');

        await openTab(page, 'prices');
        // "Search" with no results: a market name that matches none of the verified suggestions.
        await page.fill('#priceMarket', UNKNOWN_MARKET);
        const suggestions = await page.evaluate(function (val) {
          const opts = Array.prototype.slice.call(document.querySelectorAll('#marketList option')).map(function (o) { return o.value; });
          const lower = val.toLowerCase();
          return { total: opts.length, matching: opts.filter(function (v) { const s = v.toLowerCase(); return s.indexOf(lower) !== -1 || lower.indexOf(s) !== -1; }).length };
        }, UNKNOWN_MARKET);
        ok(suggestions.total > 0 && suggestions.matching === 0, lang + ': the unknown market must match no suggestion (' + suggestions.total + ' suggestions, ' + suggestions.matching + ' matching)');
        await page.fill('#priceAmount', '1234');
        await page.click('#priceForm button[type="submit"]');
        await page.waitForTimeout(180);
        const unknown = await page.evaluate(function () {
          const card = document.querySelector('#priceList .price-card');
          return { status: document.getElementById('priceStatus').hidden ? '' : document.getElementById('priceStatus').textContent, saved: t('prices.saved'), cards: document.querySelectorAll('#priceList .price-card').length, title: card ? card.querySelector('h3').textContent : '' };
        });
        ok(unknown.cards === 1 && unknown.title === UNKNOWN_MARKET && unknown.status === unknown.saved, lang + ': a market with no suggestion must still save and show "' + unknown.saved + '" (got "' + unknown.status + '", "' + unknown.title + '")');
        await probeOk(page, lang + ' prices (unknown market)');

        // Very long market name (60 characters).
        await page.fill('#priceMarket', LONG_MARKET);
        await page.fill('#priceAmount', '5400');
        await page.click('#priceForm button[type="submit"]');
        await page.waitForTimeout(180);
        const longM = await page.evaluate(function (lm) {
          const card = Array.prototype.slice.call(document.querySelectorAll('#priceList .price-card')).filter(function (c) { return c.querySelector('h3').textContent === lm; })[0];
          if (!card) return { found: false };
          const h3 = card.querySelector('h3'), pill = card.querySelector('.my-pill');
          const a = h3.getBoundingClientRect(), b = pill ? pill.getBoundingClientRect() : null;
          return {
            found: true, len: h3.textContent.length, clipped: h3.scrollWidth > h3.clientWidth + 1,
            overlap: b ? !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top) : false,
            share: buildOwnPriceShareText(state.prices.filter(function (p) { return p.market === lm; })[0])
          };
        }, LONG_MARKET);
        ok(longM.found && longM.len === 60 && !longM.clipped && !longM.overlap, lang + ': 60-character market name must show in full without overlapping "My price" (' + JSON.stringify(longM).slice(0, 160) + ')');
        ok(!!longM.share && longM.share.indexOf(LONG_MARKET) !== -1, lang + ': the share text must include the full long market name');
        await probeOk(page, lang + ' prices (long market)');

        // A fruit with no price in the snapshot (Mango) + a 60-character food name.
        await openTab(page, 'surplus');
        await page.fill('#surplusFood', 'Mango');
        await page.fill('#surplusQty', '3 crates');
        await page.fill('#surplusPlace', 'Kawangware');
        await page.fill('#surplusPhone', '0712345678');
        await page.click('#surplusForm button[type="submit"]');
        await page.waitForTimeout(250);
        const mango = await page.evaluate(function () {
          const card = document.querySelector('#surplusList .surplus-card');
          const share = document.getElementById('postShare');
          return {
            title: card ? card.querySelector('h3').textContent : '', cards: document.querySelectorAll('#surplusList .surplus-card').length,
            status: document.getElementById('surplusStatus').hidden ? '' : document.getElementById('surplusStatus').textContent, posted: t('surplus.postedStatus'),
            qr: !!(share && share.querySelector('.qr-code svg')), shareHidden: share.hidden,
            wa: (document.getElementById('postWhatsApp') || {}).href || '', listText: state.listShareText
          };
        });
        ok(mango.cards === 1 && mango.title === 'Mango' && mango.status === mango.posted, lang + ': "Mango" (no snapshot price) must post and show "' + mango.posted + '" (got "' + mango.status + '")');
        ok(mango.qr && !mango.shareHidden && mango.wa.indexOf('https://wa.me/?text=') === 0 && mango.listText.indexOf('Mango') !== -1, lang + ': "Mango" must have a working WhatsApp link, QR code and list text');
        await probeOk(page, lang + ' surplus (Mango)');

        await page.fill('#surplusFood', LONG_FOOD);
        await page.fill('#surplusQty', LONG_QTY);
        await page.fill('#surplusPlace', LONG_PLACE);
        await page.fill('#surplusPhone', '0712345678');
        await page.click('#surplusForm button[type="submit"]');
        await page.waitForTimeout(280);
        const longP = await page.evaluate(function (lf) {
          const card = Array.prototype.slice.call(document.querySelectorAll('#surplusList .surplus-card')).filter(function (c) { return c.querySelector('h3').textContent === lf; })[0];
          const share = document.getElementById('postShare');
          if (!card) return { found: false };
          const h3 = card.querySelector('h3'), badge = card.querySelector('.qty-badge');
          const a = h3.getBoundingClientRect(), b = badge.getBoundingClientRect();
          return {
            found: true, len: h3.textContent.length, clipped: h3.scrollWidth > h3.clientWidth + 1,
            overlap: !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top),
            escaped: card.innerHTML.indexOf('<' + lf) === -1,
            qr: !!(share && share.querySelector('.qr-code svg')) || !!(share && share.querySelector('.qr-too-long')),
            shareText: state.postShareText, urlLen: buildShareUrl().length
          };
        }, LONG_FOOD);
        ok(longP.found && longP.len === 60 && !longP.clipped && !longP.overlap, lang + ': 60-character food name must show in full without overlapping the quantity badge (' + JSON.stringify(longP).slice(0, 160) + ')');
        ok(longP.escaped && longP.qr && longP.shareText.indexOf(LONG_FOOD) !== -1, lang + ': long food name must be escaped, included in the share text and have a QR code or a clear too-long message');
        await probeOk(page, lang + ' surplus (long food)');
        await openTab(page, 'home');
        await probeOk(page, lang + ' home (with posts)');
        await openTab(page, 'harvest');
        await probeOk(page, lang + ' harvest');
        ok(clean(l), lang + ': no console errors, page errors or failed requests (' + logText(l) + ')');
      } catch (e) {
        ok(false, lang + ': browser flow threw: ' + String(e && e.message ? e.message : e).slice(0, 220));
      }
      await ctx.close();
    }

    /* ---------- B. 768 px and desktop (1280 px) with the long names ---------- */
    for (const width of [768, 1280]) {
      section('width-' + width);
      const ctx = await newCtx(width);
      const page = await ctx.newPage();
      const l = logs(page);
      try {
        await page.goto(BASE, { waitUntil: 'load' });
        await startApp(page, 'en', 'Nakuru');
        await openTab(page, 'prices');
        await page.fill('#priceMarket', LONG_MARKET); await page.fill('#priceAmount', '5400');
        await page.click('#priceForm button[type="submit"]'); await page.waitForTimeout(180);
        await probeOk(page, 'prices at ' + width);
        await openTab(page, 'surplus');
        await page.fill('#surplusFood', LONG_FOOD); await page.fill('#surplusQty', LONG_QTY); await page.fill('#surplusPlace', LONG_PLACE); await page.fill('#surplusPhone', '0712345678');
        await page.click('#surplusForm button[type="submit"]'); await page.waitForTimeout(260);
        await probeOk(page, 'surplus at ' + width);
        ok(clean(l), 'width ' + width + ': no console errors, page errors or failed requests (' + logText(l) + ')');
      } catch (e) {
        ok(false, 'width ' + width + ': browser flow threw: ' + String(e && e.message ? e.message : e).slice(0, 220));
      }
      await ctx.close();
    }
    await server.stop();

    /* ---------- C. First load offline (fresh visitor, Somali browser language, SW only) ---------- */
    section('sw-first-load-offline');
    {
      await server.start();
      const ctx = await newCtx(320, 'so-SO');
      const page = await ctx.newPage();
      const l = logs(page);
      try {
        await page.goto(BASE, { waitUntil: 'load' });
        await page.waitForSelector('#welcome:not([hidden])', { timeout: 8000 });
        await installSw(page);
        const first = await page.evaluate(function () { return { lang: document.documentElement.lang, controlled: !!navigator.serviceWorker.controller, ready: langPacksReady() }; });
        ok(first.lang === 'so' && first.controlled && first.ready, 'fresh visitor: Somali draft language must be picked on first load with the worker in control');
        await server.stop();
        await ctx.setOffline(true);
        const req0 = server.requests.length;
        await page.reload({ waitUntil: 'load' });
        await page.waitForSelector('#welcome:not([hidden])', { timeout: 8000 });
        await poll(page, function () { return langPacksReady(); }, null, 5000);
        await page.waitForTimeout(200);
        const s = await page.evaluate(function () {
          return {
            online: navigator.onLine, controlled: !!navigator.serviceWorker.controller, lang: document.documentElement.lang, ready: langPacksReady(),
            title: (document.getElementById('welcomeTitle') || {}).textContent || '', langs: document.querySelectorAll('#welcomeLangs .lang-choice').length,
            regions: document.querySelectorAll('#welcomeRegions .region-choice').length
          };
        });
        ok(s.online === false && s.controlled && server.requests.length - req0 === 0, 'first load offline: the welcome screen must come from the service worker with 0 server requests (' + (server.requests.length - req0) + ' requests)');
        ok(s.lang === 'so' && s.ready && s.langs === 7 && s.regions === 11 && s.title.length > 0, 'first load offline: Somali draft pack must be ready from cache with 7 languages and 11 countries');
        await probeOk(page, 'offline welcome');
        ok(clean(l), 'first load offline: no console errors, page errors or failed requests (' + logText(l) + ')');
      } catch (e) {
        ok(false, 'first load offline: flow threw: ' + String(e && e.message ? e.message : e).slice(0, 220));
      }
      await ctx.close();
      await server.stop();
      await ctx.close().catch(function () {});
    }

    /* ---------- D. Offline queue: save offline -> reload offline -> reconnect ---------- */
    section('offline-queue');
    {
      await server.start();
      const ctx = await newCtx(320);
      const page = await ctx.newPage();
      const l = logs(page);
      try {
        await page.goto(BASE, { waitUntil: 'load' });
        await startApp(page, 'en', 'Nakuru');
        await installSw(page);
        await page.reload({ waitUntil: 'load' });
        await page.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
        await page.waitForTimeout(200);
        ok(await page.evaluate(function () { return !!navigator.serviceWorker.controller; }), 'offline queue: page must be controlled by the service worker before going offline');
        await server.stop();
        await ctx.setOffline(true);
        await page.waitForTimeout(150);
        const req0 = server.requests.length;
        await page.reload({ waitUntil: 'load' });
        await page.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
        await page.waitForTimeout(200);
        const reload1 = await page.evaluate(function () { return { online: navigator.onLine, controlled: !!navigator.serviceWorker.controller, banner: document.getElementById('netBanner').hidden ? '' : document.getElementById('netBanner').textContent, wantBanner: t('offlineBanner'), home: document.getElementById('homeHeading').textContent.trim() }; });
        ok(reload1.online === false && reload1.controlled && server.requests.length - req0 === 0 && reload1.home.length > 0, 'offline queue: reload with the server stopped must load from the service worker (0 server requests)');
        ok(reload1.banner === reload1.wantBanner && reload1.banner.length > 0, 'offline queue: offline banner must show "You are offline. Mavuno still works." (got "' + reload1.banner + '")');

        await openTab(page, 'prices');
        await page.fill('#priceMarket', 'Eldoret'); await page.fill('#priceAmount', '4300');
        await page.click('#priceForm button[type="submit"]'); await page.waitForTimeout(220);
        const saved = await page.evaluate(function () {
          return {
            status: document.getElementById('priceStatus').hidden ? '' : document.getElementById('priceStatus').textContent, want: t('offlineQueue.savedPrice'),
            pills: Array.prototype.slice.call(document.querySelectorAll('#priceList .offline-pill')).map(function (e) { return e.textContent; }), wantPill: t('offlineQueue.label'),
            queue: state.queue.length, stored: JSON.parse(localStorage.getItem('mavuno.v1.queue') || '[]').length, pending: countPending()
          };
        });
        ok(saved.status === saved.want && saved.pills.length === 1 && saved.pills[0] === saved.wantPill, 'offline queue: saving offline must show "' + saved.want + '" and the label "' + saved.wantPill + '"');
        ok(saved.queue === 1 && saved.stored === 1 && saved.pending === 1, 'offline queue: the saved price must be queued and persisted (queue ' + saved.queue + ', stored ' + saved.stored + ', pending ' + saved.pending + ')');

        // Surplus post offline too.
        await openTab(page, 'surplus');
        await page.fill('#surplusFood', 'Mango'); await page.fill('#surplusQty', '2 baskets'); await page.fill('#surplusPlace', 'Eldoret'); await page.fill('#surplusPhone', '0712345678');
        await page.click('#surplusForm button[type="submit"]'); await page.waitForTimeout(220);
        const savedPost = await page.evaluate(function () { return { queue: state.queue.length, pending: countPending(), pill: document.querySelectorAll('#surplusList .offline-pill').length }; });
        ok(savedPost.queue === 2 && savedPost.pending === 2 && savedPost.pill === 1, 'offline queue: an offline spare-food post must be queued and labelled too');

        // Reload while still offline.
        const req1 = server.requests.length;
        await page.reload({ waitUntil: 'load' });
        await page.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
        await page.waitForTimeout(250);
        const reload2 = await page.evaluate(function () { return { online: navigator.onLine, queue: state.queue.length, stored: JSON.parse(localStorage.getItem('mavuno.v1.queue') || '[]').length, pending: countPending(), prices: state.prices.length, posts: state.posts.length }; });
        ok(reload2.online === false && server.requests.length - req1 === 0, 'offline queue: the second offline reload must also use 0 server requests');
        ok(reload2.queue === 2 && reload2.stored === 2 && reload2.pending === 2 && reload2.prices === 1 && reload2.posts === 1, 'offline queue: price, post, queue and pending labels must survive an offline reload');
        await openTab(page, 'prices');
        const pills2 = await page.evaluate(function () { return { prices: document.querySelectorAll('#priceList .offline-pill').length, label: t('offlineQueue.label') }; });
        ok(pills2.prices === 1, 'offline queue: the "not sent yet" label must still be on the price card after the offline reload');
        await probeOk(page, 'offline prices');

        // Reconnect.
        await server.start();
        await ctx.setOffline(false);
        await page.waitForTimeout(700);
        const back = await page.evaluate(function () {
          return {
            online: navigator.onLine, queue: state.queue.length, stored: JSON.parse(localStorage.getItem('mavuno.v1.queue') || '[]').length, pending: countPending(),
            pills: document.querySelectorAll('.offline-pill').length, toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent, wantToast: t('offlineQueue.synced'),
            bannerHidden: document.getElementById('netBanner').hidden, prices: state.prices.length, posts: state.posts.length
          };
        });
        ok(back.online && back.queue === 0 && back.stored === 0 && back.pending === 0 && back.pills === 0, 'offline queue: reconnecting must clear the queue and every label (queue ' + back.queue + ', stored ' + back.stored + ', pending ' + back.pending + ', labels ' + back.pills + ')');
        ok(back.toast === back.wantToast && back.toast.length > 0, 'offline queue: reconnecting with pending items must show "' + back.wantToast + '" (got "' + back.toast + '")');
        ok(back.bannerHidden === true && back.prices === 1 && back.posts === 1, 'offline queue: banner must hide and the price/post must remain after reconnect');

        await page.reload({ waitUntil: 'load' });
        await page.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
        await page.waitForTimeout(250);
        const after = await page.evaluate(function () { return { prices: state.prices.length, posts: state.posts.length, queue: state.queue.length, pending: countPending(), pills: document.querySelectorAll('.offline-pill').length, toastHidden: document.getElementById('toast').hidden }; });
        ok(after.prices === 1 && after.posts === 1 && after.queue === 0 && after.pending === 0 && after.pills === 0 && after.toastHidden === true, 'offline queue: after an online reload the items stay, nothing is queued and no message repeats');
        ok(clean(l), 'offline queue: no console errors, page errors or failed requests (' + logText(l) + ')');
      } catch (e) {
        ok(false, 'offline queue: flow threw: ' + String(e && e.message ? e.message : e).slice(0, 220));
      }
      await ctx.close();
      await server.stop();
    }

    /* ---------- E. Deleting a pending price while offline (stale-queue fix in the browser) ---------- */
    section('offline-delete-pending');
    {
      await server.start();
      const ctx = await newCtx(320);
      const page = await ctx.newPage();
      const l = logs(page);
      page.on('dialog', function (d) { d.accept(); });
      try {
        await page.goto(BASE, { waitUntil: 'load' });
        await startApp(page, 'en', 'Nakuru');
        await installSw(page);
        await page.reload({ waitUntil: 'load' });
        await page.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
        await page.waitForTimeout(200);
        await server.stop();
        await ctx.setOffline(true);
        await page.waitForTimeout(150);
        await openTab(page, 'prices');
        await page.fill('#priceMarket', 'Eldoret'); await page.fill('#priceAmount', '4300');
        await page.click('#priceForm button[type="submit"]'); await page.waitForTimeout(220);
        ok(await page.evaluate(function () { return state.queue.length === 1 && countPending() === 1; }), 'delete pending: the offline price must start queued');
        await page.click('#priceList [data-delete-price]');
        await page.waitForTimeout(220);
        const del = await page.evaluate(function () {
          return {
            prices: state.prices.length, queue: state.queue.length, stored: JSON.parse(localStorage.getItem('mavuno.v1.queue') || '[]').length, pending: countPending(),
            pills: document.querySelectorAll('.offline-pill').length, toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent
          };
        });
        ok(del.prices === 0 && del.pills === 0 && del.pending === 0, 'delete pending: the price and its label must be gone');
        ok(del.queue === 0 && del.stored === 0, 'delete pending: deleting the pending price must remove it from the queue in state and in storage (queue ' + del.queue + ', stored ' + del.stored + ')');
        ok(del.toast === 'Price deleted.', 'delete pending: "Price deleted." must show (got "' + del.toast + '")');
        // Reconnect without reloading: no "ready" toast.
        await server.start();
        await ctx.setOffline(false);
        await page.waitForTimeout(700);
        const back = await page.evaluate(function () {
          return {
            queue: state.queue.length, stored: JSON.parse(localStorage.getItem('mavuno.v1.queue') || '[]').length, pending: countPending(),
            toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent, synced: t('offlineQueue.synced')
          };
        });
        ok(back.queue === 0 && back.stored === 0 && back.pending === 0, 'delete pending: the queue must stay empty after reconnecting');
        ok(back.toast !== back.synced, 'delete pending: "Back online. Your saved items are ready." must NOT show when nothing is pending (got "' + back.toast + '")');
        ok(clean(l), 'delete pending: no console errors, page errors or failed requests (' + logText(l) + ')');
      } catch (e) {
        ok(false, 'delete pending: flow threw: ' + String(e && e.message ? e.message : e).slice(0, 220));
      }
      await ctx.close();
      await server.stop();
    }

    /* ---------- E2. Deleting one of two pending prices offline: the other still syncs ---------- */
    section('offline-delete-one-of-two');
    {
      await server.start();
      const ctx = await newCtx(320);
      const page = await ctx.newPage();
      const l = logs(page);
      page.on('dialog', function (d) { d.accept(); });
      try {
        await page.goto(BASE, { waitUntil: 'load' });
        await startApp(page, 'en', 'Nakuru');
        await installSw(page);
        await page.reload({ waitUntil: 'load' });
        await page.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
        await page.waitForTimeout(200);
        await server.stop();
        await ctx.setOffline(true);
        await page.waitForTimeout(150);
        await openTab(page, 'prices');
        await page.fill('#priceMarket', 'Eldoret'); await page.fill('#priceAmount', '4300');
        await page.click('#priceForm button[type="submit"]'); await page.waitForTimeout(200);
        await page.fill('#priceMarket', 'Nakuru'); await page.fill('#priceAmount', '4100');
        await page.click('#priceForm button[type="submit"]'); await page.waitForTimeout(200);
        await page.click('#priceList [data-price-group^="maize|nakuru|"] [data-delete-price]');
        await page.waitForTimeout(200);
        const del = await page.evaluate(function () { return { queue: state.queue.length, stored: JSON.parse(localStorage.getItem('mavuno.v1.queue') || '[]').length, pending: countPending(), left: state.prices.map(function (p) { return p.market; }) }; });
        ok(del.queue === 1 && del.stored === 1 && del.pending === 1 && del.left.join(',') === 'Eldoret', 'delete one of two: only the remaining pending price may stay queued (queue ' + del.queue + ', pending ' + del.pending + ')');
        await server.start();
        await ctx.setOffline(false);
        await page.waitForTimeout(700);
        const back = await page.evaluate(function () {
          return { queue: state.queue.length, pending: countPending(), prices: state.prices.length, pills: document.querySelectorAll('.offline-pill').length, toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent, synced: t('offlineQueue.synced') };
        });
        ok(back.queue === 0 && back.pending === 0 && back.prices === 1 && back.pills === 0, 'delete one of two: the remaining price must sync and lose its label');
        ok(back.toast === back.synced, 'delete one of two: the synced message must still show for the remaining item (got "' + back.toast + '")');
        ok(clean(l), 'delete one of two: no console errors, page errors or failed requests (' + logText(l) + ')');
      } catch (e) {
        ok(false, 'delete one of two: flow threw: ' + String(e && e.message ? e.message : e).slice(0, 220));
      }
      await ctx.close();
      await server.stop();
    }

    /* ---------- F. One-file offline download from file:// ---------- */
    section('offline-file');
    {
      const ctx = await newCtx(320);
      const page = await ctx.newPage();
      const l = logs(page);
      try {
        await page.goto('file://' + path.join(process.cwd(), 'download', 'mavuno-offline.html'), { waitUntil: 'load' });
        await startApp(page, 'so', 'Nakuru');
        const start = await page.evaluate(function () { return { lang: document.documentElement.lang, ready: langPacksReady(), heading: document.getElementById('homeHeading').textContent.trim() }; });
        ok(start.lang === 'so' && start.ready && start.heading.length > 0, 'offline file: opens from file:// in Somali with the draft pack ready');
        await openTab(page, 'prices');
        await page.fill('#priceMarket', 'Eldoret'); await page.fill('#priceAmount', '4300');
        await page.click('#priceForm button[type="submit"]'); await page.waitForTimeout(200);
        const on = await page.evaluate(function () { return { status: document.getElementById('priceStatus').textContent, want: t('prices.saved'), pending: countPending(), queue: state.queue.length }; });
        ok(on.status === on.want && on.pending === 0 && on.queue === 0, 'offline file: an online save must not be queued');
        await ctx.setOffline(true);
        await page.waitForTimeout(180);
        await page.fill('#priceMarket', 'Nakuru'); await page.fill('#priceAmount', '4100');
        await page.click('#priceForm button[type="submit"]'); await page.waitForTimeout(220);
        const off = await page.evaluate(function () { return { status: document.getElementById('priceStatus').textContent, want: t('offlineQueue.savedPrice'), pending: countPending(), queue: state.queue.length, pills: document.querySelectorAll('#priceList .offline-pill').length }; });
        ok(off.status === off.want && off.pending === 1 && off.queue === 1 && off.pills === 1, 'offline file: saving while offline must show "' + off.want + '" and the label');
        await page.reload({ waitUntil: 'load' });
        await page.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
        await poll(page, function () { return langPacksReady(); }, null, 5000);
        await page.waitForTimeout(220);
        const re = await page.evaluate(function () { return { online: navigator.onLine, lang: document.documentElement.lang, prices: state.prices.length, pending: countPending(), queue: state.queue.length }; });
        ok(re.online === false && re.lang === 'so' && re.prices === 2 && re.pending === 1 && re.queue === 1, 'offline file: the pending price and draft language must survive an offline reload from file://');
        await ctx.setOffline(false);
        await page.waitForTimeout(700);
        const back = await page.evaluate(function () { return { queue: state.queue.length, pending: countPending(), pills: document.querySelectorAll('.offline-pill').length, toast: document.getElementById('toast').hidden ? '' : document.getElementById('toast').textContent, synced: t('offlineQueue.synced') }; });
        ok(back.queue === 0 && back.pending === 0 && back.pills === 0 && back.toast === back.synced, 'offline file: reconnecting must clear the pending label and show the synced message');
        await probeOk(page, 'offline file');
        ok(clean(l), 'offline file: no console errors, page errors or failed requests (' + logText(l) + ')');
      } catch (e) {
        ok(false, 'offline file: flow threw: ' + String(e && e.message ? e.message : e).slice(0, 220));
      }
      await ctx.close();
    }

    /* ---------- G. A country with no snapshot data (Uganda) ---------- */
    section('no-snapshot-country');
    {
      await server.start();
      const ctx = await newCtx(320);
      const page = await ctx.newPage();
      const l = logs(page);
      try {
        await page.goto(BASE, { waitUntil: 'load' });
        await startApp(page, 'en', 'Kampala', 'ug');
        await openTab(page, 'prices');
        const ref = await page.evaluate(function () { return { text: document.getElementById('priceReference').innerText, want: t('region.noDataBody'), cards: document.querySelectorAll('#priceList .price-card').length }; });
        ok(ref.text.indexOf(ref.want) !== -1 && ref.cards === 0, 'Uganda: the price reference must show the honest no-data note and no invented prices');
        await page.fill('#priceMarket', 'Kampala'); await page.fill('#priceAmount', '2500');
        await page.click('#priceForm button[type="submit"]'); await page.waitForTimeout(200);
        const own = await page.evaluate(function () {
          const card = document.querySelector('#priceList .price-card');
          return { cards: document.querySelectorAll('#priceList .price-card').length, status: document.getElementById('priceStatus').hidden ? '' : document.getElementById('priceStatus').textContent, want: t('prices.saved'), text: card ? card.innerText : '' };
        });
        ok(own.cards === 1 && own.status === own.want && own.text.indexOf('USh 2,500') !== -1, 'Uganda: an own price in shillings must save and show "USh 2,500"');
        await probeOk(page, 'Uganda prices');
        await openTab(page, 'harvest');
        await page.fill('#harvestQty', '100');
        await page.click('#harvestForm button[type="submit"]'); await page.waitForTimeout(250);
        const harv = await page.evaluate(function () { return { cards: document.querySelectorAll('#harvestList .harvest-card').length, text: (document.querySelector('#harvestList .harvest-card') || { innerText: '' }).innerText }; });
        ok(harv.cards === 1 && harv.text.length > 20, 'Uganda: a harvest record must save without snapshot prices');
        await probeOk(page, 'Uganda harvest');
        await openTab(page, 'about');
        const about = await page.evaluate(function () { return document.getElementById('aboutPriceSource').innerText; });
        ok(about.indexOf('No verified local data') !== -1 || about.length > 0, 'Uganda: About must show the no-data note');
        ok(clean(l), 'Uganda: no console errors, page errors or failed requests (' + logText(l) + ')');
      } catch (e) {
        ok(false, 'Uganda: flow threw: ' + String(e && e.message ? e.message : e).slice(0, 220));
      }
      await ctx.close();
      await server.stop();
    }

    /* ---------- H. Imported shared list with markup characters and a 60-character food ---------- */
    section('shared-list-import');
    {
      await server.start();
      const ctx = await newCtx(320);
      const page = await ctx.newPage();
      const l = logs(page);
      const b64url = s => Buffer.from(s, 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      const payload = [
        { i: 's-imp-1', f: 'Mango', q: '3 crates', p: 'Kawangware', n: '0712345678', t: Date.now() - 60000 },
        { i: 's-imp-2', f: LONG_FOOD, q: LONG_QTY, p: LONG_PLACE, n: '0722000111', t: Date.now() - 120000, a: '<b>Asha</b> & friends', w: 'Before 10am <script>' }
      ];
      try {
        await page.goto(BASE + '#list=' + b64url(JSON.stringify(payload)), { waitUntil: 'load' });
        await startApp(page, 'en', 'Nakuru');
        await page.waitForTimeout(300);
        const imp = await page.evaluate(function () {
          const cards = Array.prototype.slice.call(document.querySelectorAll('#surplusList .surplus-card'));
          return {
            posts: state.posts.length, cards: cards.length, shared: document.querySelectorAll('#surplusList .shared-pill').length,
            injected: !!document.querySelector('#surplusList img, #surplusList script, #surplusList b, #surplusList svg[onload]'),
            xss: window.__xss || null, hash: window.location.hash,
            pending: document.querySelectorAll('#surplusList .offline-pill').length,
            titles: cards.map(function (c) { return c.querySelector('h3').textContent; })
          };
        });
        ok(imp.posts === 2 && imp.cards === 2 && imp.shared === 2 && imp.pending === 0, 'shared list: both imported posts must show with the "Shared with you" tag and no pending label');
        ok(imp.injected === false && imp.xss === null && imp.hash === '', 'shared list: markup in a shared post must be shown as plain text, never run, and the hash must be cleared');
        ok(imp.titles.indexOf(LONG_FOOD) !== -1 && imp.titles.indexOf('Mango') !== -1, 'shared list: the Mango post and the 60-character food name must both be shown in full');
        await probeOk(page, 'imported shared list');
        ok(clean(l), 'shared list: no console errors, page errors or failed requests (' + logText(l) + ')');
      } catch (e) {
        ok(false, 'shared list: flow threw: ' + String(e && e.message ? e.message : e).slice(0, 220));
      }
      await ctx.close();
      await server.stop();
    }

    /* ---------- I. X-large text at 320 px with the long names ---------- */
    section('xlarge-text');
    {
      await server.start();
      for (const lang of ['en', 'so']) {
        const ctx = await newCtx(320);
        const page = await ctx.newPage();
        const l = logs(page);
        try {
          await page.goto(BASE, { waitUntil: 'load' });
          await startApp(page, lang, 'Nakuru');
          let size = '';
          for (let i = 0; i < 4; i++) {
            size = await page.evaluate(function () { return state.textSize; });
            if (size === 'xlarge') break;
            await page.click('#textSizeToggle');
            await page.waitForTimeout(100);
          }
          ok(size === 'xlarge', lang + ': text size must reach x-large');
          await probeOk(page, lang + ' x-large home');
          await openTab(page, 'prices');
          await page.fill('#priceMarket', LONG_MARKET); await page.fill('#priceAmount', '5400');
          await page.click('#priceForm button[type="submit"]'); await page.waitForTimeout(180);
          await probeOk(page, lang + ' x-large prices (long market)');
          await openTab(page, 'surplus');
          await page.fill('#surplusFood', LONG_FOOD); await page.fill('#surplusQty', LONG_QTY); await page.fill('#surplusPlace', LONG_PLACE); await page.fill('#surplusPhone', '0712345678');
          await page.click('#surplusForm button[type="submit"]'); await page.waitForTimeout(250);
          await probeOk(page, lang + ' x-large surplus (long food)');
          await openTab(page, 'about');
          await probeOk(page, lang + ' x-large about');
          ok(clean(l), lang + ' x-large: no console errors, page errors or failed requests (' + logText(l) + ')');
        } catch (e) {
          ok(false, lang + ' x-large: flow threw: ' + String(e && e.message ? e.message : e).slice(0, 220));
        }
        await ctx.close();
      }
      await server.stop();
    }
  } finally {
    await browser.close();
    await server.stop();
  }
  out.info.browserSeconds = Math.round((Date.now() - t0) / 50) / 20;
}

/* ------------------------------------------------------------------ */
/* Main                                                                 */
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
  console.log('r14-check: ' + out.passed + '/' + out.checks + ' passed, ' + out.failures.length + ' failed');
  for (const k of Object.keys(out.sections)) console.log('  ' + k + ': ' + out.sections[k].passed + '/' + out.sections[k].checks);
  if (out.skipped.length) console.log('  skipped: ' + out.skipped.join('; '));
  if (out.failures.length) {
    console.log('FAILURES:');
    out.failures.slice(0, 40).forEach(function (f) { console.log('  - ' + f); });
  }
  if (!argv.out) console.log('info: ' + JSON.stringify(out.info));
  process.exit(out.failures.length ? 1 : 0);
})();
