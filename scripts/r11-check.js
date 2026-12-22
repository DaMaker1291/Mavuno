// Round 11 verification for Mavuno: PWA install metadata and icons, service worker shell,
// lazy draft-language packs, home-screen install tip, offline queue and "saved on this
// phone" label, APK rebuild notes, offline file under 800 KB, unchanged WFP data.
// No dependencies or browser needed.
// Usage: node scripts/r11-check.js   (from the project root)
'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');

const out = { checks: 0, passed: 0, failures: [] };
function ok(cond, msg) {
  out.checks++;
  if (cond) { out.passed++; return true; }
  out.failures.push(msg);
  return false;
}

const DRAFTS = ['ki', 'luo', 'kam', 'bxk', 'so'];
const CHECKED = ['en', 'sw'];
const NEW_KEYS = [
  'installTip.title', 'installTip.body', 'installTip.dismiss',
  'offlineQueue.label', 'offlineQueue.savedPrice', 'offlineQueue.savedPost', 'offlineQueue.synced',
  'lang.loadError'
];
const SHELL = [
  './', './index.html', './styles.css', './prices-snapshot.js', './app.js', './lang-packs.js',
  './manifest.webmanifest', './icons/favicon.svg', './icons/icon-192.png', './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

function readSnapshots() {
  const txt = fs.readFileSync('prices-snapshot.js', 'utf8');
  const start = txt.indexOf('{');
  const end = txt.indexOf('};', start);
  return JSON.parse(txt.slice(start, end + 1));
}

function parseStrings() {
  const line = fs.readFileSync('app.js', 'utf8').split('\n').find(l => l.startsWith('var STRINGS = '));
  if (!line) throw new Error('STRINGS line not found in app.js');
  return JSON.parse(line.slice('var STRINGS = '.length).replace(/;\s*$/, ''));
}

function parsePack(code) {
  const line = fs.readFileSync('lang-packs.js', 'utf8').split('\n').find(l => l.startsWith('EXTRA_PACKS.' + code + ' = '));
  if (!line) throw new Error('EXTRA_PACKS.' + code + ' not found in lang-packs.js');
  return JSON.parse(line.slice(('EXTRA_PACKS.' + code + ' = ').length).replace(/;\s*$/, ''));
}

function lookup(dict, key) {
  return key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), dict);
}

function pngSize(buf) {
  if (buf.length < 24 || buf.slice(1, 4).toString('latin1') !== 'PNG') return null;
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

// Minimal browser stand-ins so the real app.js (and optionally lang-packs.js) can run in a vm.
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
      style: {}, dataset: {}, options: [],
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
      addEventListener() {},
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
    'regionMarketList', 'regionSaved', 'netPill', 'netBanner', 'view-surplus', 'installCard', 'installBtn', 'installHint'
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
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('prices-snapshot.js', 'utf8'), sandbox, { filename: 'prices-snapshot.js' });
  vm.runInContext(fs.readFileSync('app.js', 'utf8'), sandbox, { filename: 'app.js' });
  if (opts.withPacks) {
    vm.runInContext(fs.readFileSync('lang-packs.js', 'utf8'), sandbox, { filename: 'lang-packs.js' });
  }
  return {
    sandbox, store, scripts, listeners,
    run: code => vm.runInContext(code, sandbox),
    el: id => registry.get(id)
  };
}

(function main() {
  // ---------- 1. WFP snapshot stays dated and unchanged ----------
  const snap = readSnapshots();
  ok(Object.keys(snap).sort().join(',') === 'et,ke,mw', 'snapshot must hold exactly et, ke, mw');
  const expectedCounts = { ke: 76, et: 132, mw: 92 };
  for (const code of ['ke', 'et', 'mw']) {
    const s = snap[code];
    ok(!!s, `${code}: missing snapshot`);
    if (!s) continue;
    ok(s.dataDate === '2026-11-15', `${code}: dataDate must stay 2026-11-15`);
    ok(s.retrieved === '2026-12-20', `${code}: retrieved date must stay 2026-12-20`);
    ok(s.licence === 'CC BY-IGO', `${code}: licence must stay CC BY-IGO`);
    ok(/^https:\/\//.test(s.datasetPage || ''), `${code}: dataset page must be https`);
    const count = s.series.reduce((n, x) => n + x.markets.reduce((k, m) => k + m.points.length, 0), 0);
    ok(count === expectedCounts[code], `${code}: ${count} price points, expected ${expectedCounts[code]}`);
    for (const series of s.series) {
      const latest = series.markets.flatMap(m => m.points.map(p => p[0])).sort().pop();
      ok(latest === '2026-11-15', `${code}/${series.crop}: latest point must be 2026-11-15 (got ${latest})`);
    }
  }
  const latestOf = (crop, market) => {
    const series = snap.ke.series.find(x => x.crop === crop);
    const m = series.markets.find(x => x.market.indexOf(market) === 0);
    return m ? m.points[m.points.length - 1][1] : null;
  };
  ok(latestOf('maize', 'Kibuye') === 4940, 'Kenya maize Kibuye latest must stay KSh 4,940');
  ok(latestOf('tomato', 'Kibuye') === 8448, 'Kenya tomato Kibuye latest must stay KSh 8,448');

  // ---------- 2. PWA manifest, icons and index.html wiring ----------
  const html = fs.readFileSync('index.html', 'utf8');
  const manifestHref = (html.match(/<link\s+rel="manifest"\s+href="([^"]+)"/) || [])[1] || '';
  ok(/^(\.\/)?(manifest\.webmanifest|manifest\.json)$/.test(manifestHref), `index.html must link the web manifest (found "${manifestHref}")`);
  const manifestPath = manifestHref.replace(/^\.\//, '') || 'manifest.webmanifest';
  ok(fs.existsSync(manifestPath), `manifest file missing: ${manifestPath}`);
  let manifest = null;
  try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch (e) { manifest = null; }
  ok(!!manifest, 'manifest must be valid JSON');
  if (manifest) {
    ok(typeof manifest.name === 'string' && /Mavuno/.test(manifest.name), 'manifest name must name Mavuno');
    ok(manifest.short_name === 'Mavuno' && manifest.short_name.length <= 12, 'manifest short_name must be "Mavuno"');
    ok(manifest.start_url === './' || manifest.start_url === '/', 'manifest start_url must be ./');
    ok(manifest.scope === './' || manifest.scope === '/', 'manifest scope must be ./');
    ok(manifest.display === 'standalone', 'manifest display must be standalone');
    ok(/^#[0-9a-fA-F]{6}$/.test(manifest.theme_color || ''), 'manifest theme_color must be a hex colour');
    ok(/^#[0-9a-fA-F]{6}$/.test(manifest.background_color || ''), 'manifest background_color must be a hex colour');
    const icons = Array.isArray(manifest.icons) ? manifest.icons : [];
    const findIcon = (size, purpose) => icons.find(ic => ic && ic.sizes === size && String(ic.purpose || 'any').split(/\s+/).includes(purpose));
    const i192 = findIcon('192x192', 'any');
    const i512 = findIcon('512x512', 'any');
    const iMask = findIcon('512x512', 'maskable');
    ok(!!i192, 'manifest needs a 192x192 any icon');
    ok(!!i512, 'manifest needs a 512x512 any icon');
    ok(!!iMask, 'manifest needs a 512x512 maskable icon');
    for (const [label, ic, size] of [['192 any', i192, 192], ['512 any', i512, 512], ['512 maskable', iMask, 512]]) {
      if (!ic) continue;
      const rel = String(ic.src || '').replace(/^\.\//, '');
      ok(!!rel && fs.existsSync(rel), `manifest icon missing on disk: ${label} (${ic.src})`);
      if (!rel || !fs.existsSync(rel)) continue;
      ok(ic.type === 'image/png', `${label}: icon type must be image/png`);
      const buf = fs.readFileSync(rel);
      const sz = pngSize(buf);
      ok(!!sz && sz.w === size && sz.h === size, `${label}: PNG must be ${size}x${size} (found ${sz ? sz.w + 'x' + sz.h : 'not PNG'})`);
      ok(buf.length < 50000, `${label}: icon should stay small (found ${buf.length} bytes)`);
    }
  }
  ok(/<meta\s+name="theme-color"\s+content="#14532d"/i.test(html), 'index.html must set theme-color #14532d');
  ok(/<meta\s+name="apple-mobile-web-app-capable"\s+content="yes"/i.test(html), 'index.html must keep apple-mobile-web-app-capable');
  const touchHref = (html.match(/<link\s+rel="apple-touch-icon"\s+href="([^"]+)"/) || [])[1] || '';
  const touchRel = touchHref.replace(/^\.\//, '');
  ok(!!touchRel && fs.existsSync(touchRel), 'apple-touch-icon file missing');
  if (touchRel && fs.existsSync(touchRel)) {
    const sz = pngSize(fs.readFileSync(touchRel));
    ok(!!sz && sz.w === sz.h, 'apple-touch-icon must be a square PNG');
  }
  const csp = (html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/) || [])[1] || '';
  ok(/manifest-src 'self'/.test(csp), 'CSP must allow manifest-src self');
  ok(/worker-src 'self'/.test(csp), 'CSP must allow worker-src self for the service worker');
  ok(/script-src 'self'/.test(csp) && !/script-src[^;]*unsafe-inline/.test(csp), 'web CSP must keep script-src self without unsafe-inline');
  ok(/connect-src 'self'/.test(csp), 'CSP connect-src must stay self');

  // Script loading: only the two critical local scripts, both deferred; draft packs are not loaded up front.
  const scriptTags = html.match(/<script\b[^>]*>/g) || [];
  ok(scriptTags.length === 2, `index.html should load exactly two scripts up front (found ${scriptTags.length})`);
  const srcOf = tag => (tag.match(/src="([^"]+)"/) || [])[1] || '';
  const srcs = scriptTags.map(srcOf);
  ok(srcs.includes('./prices-snapshot.js') && srcs.includes('./app.js'), 'index.html must load prices-snapshot.js and app.js');
  ok(!srcs.some(s => /lang-packs/.test(s)), 'lang-packs.js must not be loaded up front');
  ok(scriptTags.every(t => /\bdefer\b/.test(t)), 'first-load scripts must be deferred');
  ok(!scriptTags.some(t => /^https?:|^\/\//i.test(srcOf(t))), 'first-load scripts must be local (no external scripts)');
  ok(!/<link\b[^>]*rel="stylesheet"[^>]*href="(https?:)?\/\//i.test(html), 'no external stylesheet may be loaded');
  ok(!/<img\b/i.test(html), 'index.html should not embed image tags (icons are inline SVG)');
  ok(/<link\s+rel="icon"\s+href="\.\/icons\/favicon\.svg"/.test(html), 'index.html favicon link missing');

  // ---------- 3. Service worker: cache bump and full offline shell ----------
  const sw = fs.readFileSync('sw.js', 'utf8');
  ok(sw.includes("var CACHE_NAME = 'mavuno-v24';"), 'service worker cache must be mavuno-v24');
  const shellBlock = (sw.match(/var APP_SHELL = \[([\s\S]*?)\];/) || [])[1] || '';
  const shellFiles = (shellBlock.match(/'\.\/[^']*'/g) || []).map(s => s.slice(1, -1));
  ok(shellFiles.length === 11, `service worker must list the 11 app-shell files (found ${shellFiles.length})`);
  for (const f of SHELL) ok(shellFiles.includes(f), `service worker shell must include ${f}`);
  for (const f of shellFiles) {
    if (f === './') continue;
    ok(fs.existsSync(f.slice(2)), `service worker shell file missing: ${f}`);
  }
  ok(/cache\.addAll\(APP_SHELL\)/.test(sw), 'service worker must cache the whole shell on install');
  ok(/self\.skipWaiting\(\)/.test(sw), 'service worker must activate the new cache promptly');
  ok(/self\.clients\.claim\(\)/.test(sw), 'service worker must claim open pages');
  ok(/request\.mode === 'navigate'/.test(sw) && /caches\.match\('\.\/index\.html'\)/.test(sw), 'service worker must serve the cached shell for offline navigations');
  ok(/caches\.keys\(\)[\s\S]*caches\.delete/.test(sw), 'service worker must delete old caches on activate');

  // ---------- 4. Lazy draft-language packs ----------
  const appSrc = fs.readFileSync('app.js', 'utf8');
  const langPacksSrc = fs.readFileSync('lang-packs.js', 'utf8');
  ok(fs.existsSync('lang-packs.js'), 'lang-packs.js must exist');
  ok(/var EXTRA_PACKS = \{\};/.test(appSrc), 'app.js must still declare EXTRA_PACKS');
  ok(!/^EXTRA_PACKS\.(ki|luo|kam|bxk|so) = /m.test(appSrc), 'draft packs must no longer sit inside app.js');
  for (const code of DRAFTS) {
    ok(new RegExp('^EXTRA_PACKS\\.' + code + ' = \\{', 'm').test(langPacksSrc), `lang-packs.js must define EXTRA_PACKS.${code}`);
  }
  ok(langPacksSrc.includes('var DRAFT_REVIEW_ROUND11 = '), 'lang-packs.js must carry DRAFT_REVIEW_ROUND11');
  ok(/var LANG_PACKS_FILE = '\.\/lang-packs\.js';/.test(appSrc), 'app.js must know ./lang-packs.js');
  ok(/function whenLangPacks\(/.test(appSrc) && /function langPacksReady\(/.test(appSrc), 'app.js must have lazy language pack helpers');
  ok(/createElement\('script'\)/.test(appSrc) && /script\.src = LANG_PACKS_FILE/.test(appSrc), 'app.js must load lang-packs.js with a script element on demand');
  ok(/script\.async = true/.test(appSrc), 'lang-packs.js must load asynchronously');
  ok(/if \(isDraftLanguage\(lang\) && !langPacksReady\(\)\)/.test(appSrc), 'language switching must wait for draft packs only for draft languages');
  const sizes = { app: fs.statSync('app.js').size, packs: fs.statSync('lang-packs.js').size };
  ok(sizes.app < 360000, `app.js should stay below 360,000 bytes after the Round 22 backup-and-restore work (it was 330,000 after Round 20; found ${sizes.app})`);
  ok(sizes.packs > 100000, 'lang-packs.js should hold the five draft packs');
  ok(sizes.app + sizes.packs > 380000, 'total JS should still hold all seven languages');

  const buildSrc = fs.readFileSync('scripts/build_offline.py', 'utf8');
  ok(/lang-packs\.js/.test(buildSrc) && /lang_packs/.test(buildSrc), 'build_offline.py must inline lang-packs.js');

  // ---------- 5. Strings: install tip, offline queue and load error ----------
  const S = parseStrings();
  const packs = {};
  DRAFTS.forEach(code => { packs[code] = parsePack(code); });
  const dictFor = lang => (DRAFTS.includes(lang) ? packs[lang].strings : S[lang]);
  for (const lang of [...CHECKED, ...DRAFTS]) {
    for (const key of NEW_KEYS) {
      const val = lookup(dictFor(lang), key);
      ok(typeof val === 'string' && val.trim().length > 0, `${lang}: ${key} missing or empty`);
    }
  }
  ok(lookup(S.en, 'installTip.title') === 'Add Mavuno to your home screen', 'English install tip title must be "Add Mavuno to your home screen"');
  ok(/phone|home/i.test(lookup(S.en, 'installTip.body')) && /offline|app/i.test(lookup(S.en, 'installTip.body')), 'English install tip body must be short and plain');
  ok(lookup(S.en, 'installTip.title').length <= 40 && lookup(S.en, 'installTip.body').length <= 90, 'English install tip should stay short');
  ok(lookup(S.en, 'offlineQueue.label') === 'Saved on this phone, not sent yet', 'English offline label must be exactly "Saved on this phone, not sent yet"');
  ok(/Saved on this phone/.test(lookup(S.en, 'offlineQueue.savedPrice')) && /sync later/i.test(lookup(S.en, 'offlineQueue.savedPrice')), 'English offline price message must say it is saved on the phone and will sync later');
  ok(/Saved on this phone/.test(lookup(S.en, 'offlineQueue.savedPost')) && /sync later/i.test(lookup(S.en, 'offlineQueue.savedPost')), 'English offline post message must say it is saved on the phone and will sync later');
  ok(lookup(S.en, 'offlineQueue.synced').length > 5 && lookup(S.en, 'lang.loadError').length > 10, 'synced and language load-error strings must be present');
  for (const lang of CHECKED.concat(DRAFTS).filter(l => l !== 'en')) {
    ok(lookup(dictFor(lang), 'installTip.title') !== lookup(S.en, 'installTip.title'), `${lang}: install tip must be translated, not copied from English`);
    ok(lookup(dictFor(lang), 'offlineQueue.label') !== lookup(S.en, 'offlineQueue.label'), `${lang}: offline label must be translated, not copied from English`);
    ok(lookup(dictFor(lang), 'offlineQueue.savedPrice') !== lookup(S.en, 'offlineQueue.savedPrice'), `${lang}: offline saved message must be translated`);
    ok(lookup(dictFor(lang), 'offlineQueue.savedPost') !== lookup(S.en, 'offlineQueue.savedPost'), `${lang}: offline post message must be translated`);
    ok(lookup(dictFor(lang), 'offlineQueue.synced') !== lookup(S.en, 'offlineQueue.synced'), `${lang}: back-online message must be translated`);
    ok(lookup(dictFor(lang), 'lang.loadError') !== lookup(S.en, 'lang.loadError'), `${lang}: language load-error message must be translated`);
  }

  // Round 11 review list and draft manifest.
  const manifestMatch = langPacksSrc.match(/var DRAFT_REVIEW_ROUND11 = (\{[\s\S]*?\});/);
  let reviewManifest = null;
  try { reviewManifest = manifestMatch ? vm.runInNewContext('(' + manifestMatch[1] + ')') : null; } catch (e) { reviewManifest = null; }
  ok(!!reviewManifest && !!reviewManifest.added, 'DRAFT_REVIEW_ROUND11 must be readable');
  for (const code of DRAFTS) {
    const added = reviewManifest && reviewManifest.added && reviewManifest.added[code];
    ok(Array.isArray(added) && NEW_KEYS.every(k => added.includes(k)), `DRAFT_REVIEW_ROUND11.added.${code} must list all 8 new keys`);
  }
  const reviewMd = fs.existsSync('reports/draft-review-round11.md') ? fs.readFileSync('reports/draft-review-round11.md', 'utf8') : '';
  ok(reviewMd.length > 500, 'reports/draft-review-round11.md is missing or too short');
  for (const code of DRAFTS) {
    ok(reviewMd.includes('### ' + code), `reports/draft-review-round11.md missing section for ${code}`);
    for (const key of NEW_KEYS) ok(reviewMd.includes(key), `reports/draft-review-round11.md missing key ${key}`);
  }

  // ---------- 6. Install tip markup, CSS and logic ----------
  const homeStart = html.indexOf('id="view-home"');
  const homeEnd = html.indexOf('id="view-guide"');
  const homeHtml = html.slice(homeStart, homeEnd > homeStart ? homeEnd : html.length);
  const aboutStart = html.indexOf('id="view-about"');
  const aboutEnd = html.indexOf('</main>', aboutStart);
  const aboutHtml = html.slice(aboutStart, aboutEnd > aboutStart ? aboutEnd : html.length);
  ok(homeHtml.includes('id="homeInstallTip"'), 'Home must contain the install tip (#homeInstallTip)');
  ok(aboutHtml.includes('id="aboutInstallTip"'), 'About must contain the install tip (#aboutInstallTip)');
  for (const [label, block] of [['home', homeHtml], ['about', aboutHtml]]) {
    const tipStart = block.indexOf('class="install-tip"');
    const tipBlock = tipStart === -1 ? '' : block.slice(tipStart, block.indexOf('</div>', block.indexOf('</button>', tipStart)) + 6);
    ok(/id="(home|about)InstallTip"[^>]*class="install-tip"[^>]*hidden/.test(block), `${label}: install tip must start hidden`);
    ok(tipBlock.includes('data-i18n="installTip.title"'), `${label}: install tip title must be translated`);
    ok(tipBlock.includes('data-i18n="installTip.body"'), `${label}: install tip body must be translated`);
    ok(tipBlock.includes('data-dismiss-install-tip'), `${label}: install tip must be dismissible`);
    ok(tipBlock.includes('data-i18n="installTip.dismiss"'), `${label}: dismiss button must be translated`);
  }
  const css = fs.readFileSync('styles.css', 'utf8');
  for (const sel of ['.install-tip', '.install-tip[hidden]', '.welcome-error', '.offline-pill', '.offline-pill-small']) {
    const escSel = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    ok(new RegExp(escSel + '\\s*\\{').test(css), `styles.css missing rule for ${sel}`);
  }
  ok(/\.install-tip\s*\{[^}]*display:\s*flex/.test(css), '.install-tip should lay out as a compact flex row');
  ok(/\.offline-pill\s*\{[^}]*border:\s*[^;]*dashed/.test(css), '.offline-pill should look like a small dashed label');

  // ---------- 7. Offline queue: static wiring ----------
  const storeKeys = (appSrc.match(/var STORE_KEYS = \{([\s\S]*?)\};/) || [])[1] || '';
  ok(/queue:\s*'mavuno\.v1\.queue'/.test(storeKeys), "STORE_KEYS must include queue: 'mavuno.v1.queue'");
  ok(/installTipDismissed:\s*'mavuno\.v1\.installTipDismissed'/.test(storeKeys), 'STORE_KEYS must remember the dismissed install tip');
  ok(/queue:\s*\[\]/.test(appSrc.match(/var state = \{[\s\S]*?\};/) || ''), 'state must hold the offline queue');
  ok(/function isOffline\(\)\s*\{\s*return navigator\.onLine === false;/.test(appSrc), 'isOffline must use navigator.onLine === false');
  ok(/function enqueuePending\(/.test(appSrc) && /function syncQueue\(/.test(appSrc) && /function pendingPillHtml\(/.test(appSrc), 'offline queue helpers missing');
  ok(/if \(offline\) entry\.pending = true;/.test(appSrc), 'prices recorded offline must be marked pending');
  ok(/if \(offline\) post\.pending = true;/.test(appSrc), 'spare-food posts recorded offline must be marked pending');
  ok(/enqueuePending\('price', entry\.id/.test(appSrc), 'offline price must be queued');
  ok(/enqueuePending\('post', post\.id/.test(appSrc), 'offline post must be queued');
  ok(/offline \? t\('offlineQueue\.savedPrice'\)/.test(appSrc), 'price form must show the offline saved message');
  ok(/offline \? t\('offlineQueue\.savedPost'\)/.test(appSrc), 'surplus form must show the offline saved message');
  ok(/pendingPillHtml\(latest\.pending === true\)/.test(appSrc), 'price card must show the offline label for a pending price');
  ok(/if \(p\.pending === true\) tags \+= pendingPillHtml\(true, 'offline-pill-small'\)/.test(appSrc), 'spare-food card must show the offline label for a pending post');
  ok(/pendingPillHtml\(entry\.pending === true/.test(appSrc), 'price history must show the offline label for pending entries');
  ok(/addEventListener\('online', function \(\) \{[\s\S]{0,120}syncQueue\(\);/.test(appSrc), 'coming back online must call syncQueue');
  ok(/isDraftLanguage\(state\.lang\) && !langPacksReady\(\)[\s\S]{0,200}startApp\(onboarded\)/.test(appSrc), 'init must wait for draft packs before starting in a saved draft language');
  ok(/function renderInstallTip\(\)[\s\S]{0,220}!isStandalone\(\)/.test(appSrc), 'install tip must be hidden in standalone mode');
  ok(/localStorage\.setItem\(STORE_KEYS\.installTipDismissed, '1'\)/.test(appSrc), 'dismissing the install tip must be remembered');
  ok(/renderInstallTip\(\);/.test(appSrc), 'install tip must be rendered with the app');

  // ---------- 8. Sandbox: lazy loading, tip, offline recording and sync ----------
  const en = S.en;
  // 8a. Lazy loader: nothing loaded until a draft language is used.
  {
    const lazy = makeSandbox({ withPacks: false });
    ok(lazy.run('langPacksReady()') === false, 'sandbox: lang packs must start unloaded');
    ok(lazy.run("typeof STRINGS.ki === 'undefined'"), 'sandbox: STRINGS.ki must not exist before lang-packs.js loads');
    ok(lazy.run("typeof EXTRA_PACKS.ki === 'undefined'"), 'sandbox: EXTRA_PACKS.ki must be empty before load');
    lazy.run("var __r1 = 'pending', __r2 = 'pending'; whenLangPacks(function (ok) { __r1 = ok; }); whenLangPacks(function (ok) { __r2 = ok; });");
    ok(lazy.scripts.length === 1, `sandbox: loading packs must add exactly one script (found ${lazy.scripts.length})`);
    ok(lazy.scripts[0] && lazy.scripts[0].src === './lang-packs.js' && lazy.scripts[0].async === true && lazy.scripts[0].appended === true, 'sandbox: lazy loader must append an async ./lang-packs.js script');
    ok(lazy.run('__r1') === 'pending' && lazy.run('__r2') === 'pending', 'sandbox: pack callbacks must wait for the script to load');
    lazy.run("whenLangPacks(function () {});");
    ok(lazy.scripts.length === 1, 'sandbox: concurrent requests must share one script load');
    vm.runInContext(langPacksSrc, lazy.sandbox, { filename: 'lang-packs.js' });
    lazy.scripts[0].onload();
    ok(lazy.run('__r1') === true && lazy.run('__r2') === true, 'sandbox: waiting callbacks must run with true after load');
    ok(lazy.run('langPacksReady()') === true, 'sandbox: packs must be ready after lang-packs.js loads');
    ok(lazy.run("t('installTip.title') === STRINGS.en.installTip.title && STRINGS.ki.installTip.title === " + JSON.stringify(packs.ki.strings.installTip.title)), 'sandbox: loaded packs must apply to STRINGS');
  }
  // 8b. Load failure keeps the current language and shows a plain message.
  {
    const fail = makeSandbox({ withPacks: false });
    fail.run('cacheElements(); state.lang = "en"; state.welcomeOpen = false;');
    fail.run("setLanguage('ki');");
    ok(fail.run('state.lang') === 'en', 'sandbox: language must not change while packs are loading');
    ok(fail.scripts.length === 1 && fail.scripts[0].src === './lang-packs.js', 'sandbox: switching to a draft language must request lang-packs.js');
    fail.scripts[0].onerror();
    ok(fail.run('state.lang') === 'en', 'sandbox: failed pack load must keep the previous language');
    ok(fail.el('toast').textContent === en.lang.loadError && fail.el('toast').hidden === false, 'sandbox: failed pack load must show the plain load-error message');
    ok(fail.scripts[0].onload && fail.scripts[0].onerror, 'sandbox: loader must handle both load and error');
    // Welcome-screen failure shows the message inside the welcome panel (above the toast layer).
    const wfail = makeSandbox({ withPacks: false });
    wfail.run('cacheElements(); state.lang = "en"; state.welcomeOpen = true;');
    wfail.run("pickWelcomeLanguage('so');");
    ok(wfail.scripts.length === 1, 'sandbox: welcome draft pick must request lang-packs.js');
    wfail.scripts[0].onerror();
    ok(wfail.run('state.lang') === 'en', 'sandbox: failed welcome pick must keep English');
    ok(wfail.el('welcomeError').textContent === en.lang.loadError && wfail.el('welcomeError').hidden === false, 'sandbox: failed welcome pick must show the error on the welcome screen');
  }
  // 8c. When packs are present (offline build), loading is synchronous and no script is injected.
  {
    const full = makeSandbox({ withPacks: true });
    full.run('cacheElements(); state.lang = "en"; state.welcomeOpen = false; state.region = "ke";');
    full.run("var __sync = 'pending'; whenLangPacks(function (ok) { __sync = ok; });");
    ok(full.run('__sync') === true && full.scripts.length === 0, 'sandbox: inlined packs must be used synchronously without injecting a script');
    full.run("setLanguage('ki');");
    ok(full.run('state.lang') === 'ki' && full.scripts.length === 0, 'sandbox: draft language must switch synchronously when packs are already loaded');
    ok(full.run("t('draft.title')") === packs.ki.strings.draft.title, 'sandbox: draft strings must be active after switching');
    full.run("setLanguage('en');");
    ok(full.run('state.lang') === 'en', 'sandbox: switching back to English must work');
  }
  // 8d. Install tip: shown on Home and About until dismissed; hidden when installed.
  {
    const tip = makeSandbox({ withPacks: true });
    tip.run('cacheElements(); state.lang = "en"; state.welcomeOpen = false;');
    tip.run('renderInstallTip();');
    ok(tip.el('homeInstallTip').hidden === false && tip.el('aboutInstallTip').hidden === false, 'sandbox: install tip must show on Home and About before dismissal');
    tip.run('dismissInstallTip();');
    ok(tip.el('homeInstallTip').hidden === true && tip.el('aboutInstallTip').hidden === true, 'sandbox: dismissing must hide the tip in both places');
    ok(tip.store.get('mavuno.v1.installTipDismissed') === '1', 'sandbox: dismissal must be stored on the phone');
    tip.run('renderInstallTip();');
    ok(tip.el('homeInstallTip').hidden === true && tip.el('aboutInstallTip').hidden === true, 'sandbox: dismissed tip must stay hidden');

    const again = makeSandbox({ withPacks: true, initialStore: { 'mavuno.v1.installTipDismissed': '1' } });
    again.run('cacheElements(); state.lang = "en"; renderInstallTip();');
    ok(again.el('homeInstallTip').hidden === true && again.el('aboutInstallTip').hidden === true, 'sandbox: tip must stay hidden on later visits');

    const installed = makeSandbox({ withPacks: true, standalone: true });
    installed.run('cacheElements(); state.lang = "en"; renderInstallTip();');
    ok(installed.el('homeInstallTip').hidden === true && installed.el('aboutInstallTip').hidden === true, 'sandbox: tip must be hidden when running as an installed app');
  }
  // 8e. Offline recording: price and surplus are queued, labelled, shareable; online sync clears the labels.
  {
    const off = makeSandbox({ withPacks: true, onLine: false });
    off.run('cacheElements(); state.lang = "en"; state.region = "ke"; state.welcomeOpen = false; state.priceCrop = "maize"; state.priceUnit = "bag90";');
    off.run("els.priceMarket.value = 'Nakuru'; els.priceAmount.value = '4200'; els.priceDate.value = '';");
    off.run('handlePriceSubmit({ preventDefault: function () {} });');
    ok(off.run('state.prices.length') === 1, 'sandbox: offline price must be saved on the phone');
    ok(off.run('state.prices[0].pending') === true && off.run('state.prices[0].price') === 4200, 'sandbox: offline price must be marked pending');
    ok(off.run('state.queue.length') === 1 && off.run('state.queue[0].kind') === 'price' && off.run('state.queue[0].refId === state.prices[0].id'), 'sandbox: offline price must be added to the queue');
    const storedPrices = JSON.parse(off.store.get('mavuno.v1.prices') || '[]');
    const storedQueue = JSON.parse(off.store.get('mavuno.v1.queue') || '[]');
    ok(storedPrices.length === 1 && storedPrices[0].pending === true, 'sandbox: pending flag must be persisted with the price');
    ok(storedQueue.length === 1 && storedQueue[0].kind === 'price', 'sandbox: queue must be persisted on the phone');
    ok(off.el('priceStatus').textContent === en.offlineQueue.savedPrice && off.el('priceStatus').hidden === false, 'sandbox: price form must say it is saved on the phone and will sync later');
    const listHtml = off.el('priceList').innerHTML;
    ok(listHtml.includes(en.offlineQueue.label), 'sandbox: price card must show the "Saved on this phone, not sent yet" label');
    ok(listHtml.includes('data-offline-label="true"'), 'sandbox: offline label must be marked for styling');
    ok(listHtml.includes('https://wa.me/?text=My%20price%3A%20Maize%2C%20KSh%204%2C200'), 'sandbox: offline price must still be shareable by WhatsApp');
    const share = off.run('buildOwnPriceShareText(state.prices[0])');
    ok(share.includes('KSh 4,200') && share.includes('Nakuru') && /Sent from Mavuno/.test(share), 'sandbox: offline price share text must be complete');
    ok(off.run('syncQueue()') === false && off.run('countPending()') === 1, 'sandbox: queue must not sync while offline');

    off.run("els.surplusFood.value = 'Maize'; els.surplusQty.value = '2 bags'; els.surplusPlace.value = 'Nakuru'; els.surplusPhone.value = '0712345678'; els.surplusContact.value = ''; els.surplusPickup.value = '';");
    off.run('handleSurplusSubmit({ preventDefault: function () {} });');
    ok(off.run('state.posts.length') === 1 && off.run('state.posts[0].pending') === true, 'sandbox: offline spare-food post must be saved and marked pending');
    ok(off.run('state.queue.length') === 2 && off.run('state.queue[1].kind') === 'post', 'sandbox: offline spare-food post must be queued');
    ok(off.el('surplusStatus').textContent === en.offlineQueue.savedPost && off.el('surplusStatus').hidden === false, 'sandbox: surplus form must say it is saved on the phone and will sync later');
    ok(off.el('surplusList').innerHTML.includes(en.offlineQueue.label), 'sandbox: surplus card must show the offline label');
    ok(off.el('surplusList').innerHTML.includes('data-post-id="' + off.run('state.posts[0].id') + '"'), 'sandbox: offline post must render');
    ok(off.run("sanitizePosts(JSON.parse(JSON.stringify(state.posts)))[0].pending") === true, 'sandbox: pending flag must survive reload sanitising');
    ok(off.run("sanitizePrices(JSON.parse(JSON.stringify(state.prices)))[0].pending") === true, 'sandbox: pending price flag must survive reload sanitising');

    // Back online: queue released, labels cleared, honest on-device message.
    off.sandbox.navigator.onLine = true;
    ok(off.run('syncQueue()') === true, 'sandbox: syncQueue must release the queue when back online');
    ok(off.run('state.queue.length') === 0 && JSON.parse(off.store.get('mavuno.v1.queue') || '[]').length === 0, 'sandbox: queue must be empty after sync');
    ok(off.run('countPending()') === 0, 'sandbox: pending flags must be cleared after sync');
    ok(!off.el('priceList').innerHTML.includes(en.offlineQueue.label), 'sandbox: price label must disappear after sync');
    ok(!off.el('surplusList').innerHTML.includes(en.offlineQueue.label), 'sandbox: surplus label must disappear after sync');
    ok(off.el('toast').textContent === en.offlineQueue.synced && off.el('toast').hidden === false, 'sandbox: coming back online must show the synced message');
    ok(off.run('syncQueue()') === false, 'sandbox: sync must be a no-op when nothing is waiting');
  }
  // 8f. Online recording is not queued and not labelled.
  {
    const on = makeSandbox({ withPacks: true, onLine: true });
    on.run('cacheElements(); state.lang = "en"; state.region = "ke"; state.priceCrop = "maize"; state.priceUnit = "bag90";');
    on.run("els.priceMarket.value = 'Nakuru'; els.priceAmount.value = '4000'; els.priceDate.value = ''; handlePriceSubmit({ preventDefault: function () {} });");
    ok(on.run('state.prices.length') === 1 && on.run('state.prices[0].pending') === undefined, 'sandbox: online price must not be marked pending');
    ok(on.run('state.queue.length') === 0, 'sandbox: online price must not be queued');
    ok(on.el('priceStatus').textContent === en.prices.saved, 'sandbox: online price must keep the normal saved message');
    ok(!on.el('priceList').innerHTML.includes(en.offlineQueue.label), 'sandbox: online price must not show the offline label');
  }

  // ---------- 9. README: size, checksum, APK rebuild section ----------
  const readme = fs.existsSync('download/README.md') ? fs.readFileSync('download/README.md', 'utf8') : '';
  ok(readme.length > 5000, 'download/README.md is missing');
  ok(/## Checksums \(final build, Round (?:1[13456789]|2[0-3])\)/.test(readme), 'README checksums heading must say the final build round (11, 13, 14, 15, 16, 17, 18, 19, 20, 21 or 22)');
  ok(/## What changed in Round 11/.test(readme), 'README must have a "What changed in Round 11" section');
  ok(/## Rebuild the Android APK/.test(readme), 'README must have a "Rebuild the Android APK" section');
  const apkStart = readme.indexOf('## Rebuild the Android APK');
  const apkNext = readme.indexOf('\n## ', apkStart + 5);
  const apkSection = apkStart === -1 ? '' : readme.slice(apkStart, apkNext === -1 ? readme.length : apkNext);
  for (const needle of ['JDK 17', 'android-34', 'build-tools 34.0.0', 'platform-tools', 'ANDROID_HOME', 'JAVA_HOME', 'bash scripts/build_apk.sh', 'download/Mavuno.apk', 'python3 scripts/build_offline.py']) {
    ok(apkSection.includes(needle), `APK rebuild section must mention ${needle}`);
  }
  ok(apkSection.indexOf('python3 scripts/build_offline.py') !== -1 && apkSection.indexOf('bash scripts/build_apk.sh') > apkSection.indexOf('python3 scripts/build_offline.py'), 'APK section must say to rebuild the offline HTML before the APK');
  ok(/not rebuilt for Round 11|still the Round 8 build|still contains/i.test(apkSection), 'APK section must state plainly that the APK was not rebuilt for Round 11');

  const offlineFile = 'download/mavuno-offline.html';
  ok(fs.existsSync(offlineFile), 'download/mavuno-offline.html is missing');
  if (fs.existsSync(offlineFile)) {
    const buf = fs.readFileSync(offlineFile);
    const offline = buf.toString('utf8');
    ok(buf.length > 400000, `offline HTML must stay above 400,000 bytes (found ${buf.length})`);
    ok(buf.length < 800 * 1024, `offline HTML must stay under 800 KB (found ${buf.length} bytes)`);
    const row = readme.match(/\|\s*`mavuno-offline\.html`\s*\|\s*([\d,]+)\s*bytes\s*\|/);
    ok(!!row, 'README must list the offline HTML size');
    if (row) {
      const listed = parseInt(row[1].replace(/,/g, ''), 10);
      ok(listed === buf.length, `offline HTML size ${buf.length} differs from README (${listed})`);
    }
    const hm = readme.match(/SHA-256\s+mavuno-offline\.html\s+([0-9a-f]{64})/);
    ok(!!hm, 'README must list the offline HTML SHA-256');
    if (hm) {
      const actual = crypto.createHash('sha256').update(buf).digest('hex');
      ok(actual === hm[1], `offline HTML checksum differs from README (actual ${actual})`);
    }
    // Rounds 13 to 18 rebuilt the offline file again, so the current size
    // and SHA-256 must be stated in the latest build section: the Round 18 notes
    // when present, then Round 17, Round 16, Round 15, Round 14, Round 13, otherwise the Round 11 notes.
    const latest = ['## Round 23', '## Round 22', '## Round 21', '## Round 20', '## Round 19', '## Round 18', '## Round 17', '## Round 16', '## Round 15', '## Round 14', '## Round 13'].find(function (h) { return readme.indexOf(h) !== -1; }) || '## What changed in Round 11';
    const latestName = latest === '## What changed in Round 11' ? 'Round 11' : latest.slice(3);
    const sectionStart = readme.indexOf(latest);
    const latestSection = sectionStart === -1 ? '' : readme.slice(sectionStart, readme.indexOf('\n## ', sectionStart + 5));
    ok(latestSection.includes(String(buf.length).replace(/\B(?=(\d{3})+(?!\d))/g, ',')) || latestSection.includes(String(buf.length)), `README ${latestName} section must state the rebuilt offline size`);
    if (hm) ok(latestSection.includes(hm[1]), `README ${latestName} section must state the rebuilt offline SHA-256`);
    const r11Start = readme.indexOf('## What changed in Round 11');
    const r11Section = r11Start === -1 ? '' : readme.slice(r11Start, readme.indexOf('\n## ', r11Start + 5));
    ok(r11Section.includes('mavuno-v12'), 'README Round 11 section must mention cache mavuno-v12');
    ok(r11Section.includes('129,602'), 'README Round 11 section must list the before first-load bytes');
    for (const marker of ['id="homeInstallTip"', 'id="aboutInstallTip"', 'id="welcomeError"', 'data-dismiss-install-tip', 'Saved on this phone, not sent yet', 'EXTRA_PACKS.ki =', 'DRAFT_REVIEW_ROUND11', 'function whenLangPacks', 'function syncQueue', 'mavuno.v1.queue']) {
      ok(offline.includes(marker), `offline HTML is stale: missing ${marker}`);
    }
    ok(!/<script[^>]+src="https?:/.test(offline), 'offline HTML must not load external scripts');
    ok(!/<script[^>]+src="\.\/(app|lang-packs|prices-snapshot)\.js"/.test(offline), 'offline HTML must inline all scripts');
    ok(!/href="\.\/manifest\.webmanifest"/.test(offline), 'offline HTML must not link the external manifest');
    ok(!/href="\.\/styles\.css"/.test(offline) && !/href="\.\/icons\//.test(offline), 'offline HTML must inline CSS and icons');
    ok(offline.includes('"dataDate":"2026-11-15"'), 'offline HTML must embed the unchanged WFP snapshot');
  }

  const apkPath = 'download/Mavuno.apk';
  ok(fs.existsSync(apkPath), 'download/Mavuno.apk is missing');
  if (fs.existsSync(apkPath)) {
    const apkBuf = fs.readFileSync(apkPath);
    const apkHash = crypto.createHash('sha256').update(apkBuf).digest('hex');
    ok(apkBuf.length === 164745, `Round 11 must not claim a new APK: Mavuno.apk is still 164,745 bytes (found ${apkBuf.length})`);
    ok(apkHash === 'fabbf6dd9d697d5fe8139798606be68dbf5dbefc72956443465555a03eb8c912', 'Mavuno.apk must be the unchanged Round 8 build');
    const apkRow = readme.match(/\|\s*`Mavuno\.apk`\s*\|\s*([\d,]+)\s*bytes\s*\|/);
    ok(!!apkRow && parseInt(apkRow[1].replace(/,/g, ''), 10) === apkBuf.length, 'README APK size must match the actual (old) APK');
    const apkHm = readme.match(/SHA-256\s+Mavuno\.apk\s+([0-9a-f]{64})/);
    ok(!!apkHm && apkHm[1] === apkHash, 'README APK SHA-256 must match the actual (old) APK');
  }

  console.log(JSON.stringify(out, null, 2));
  process.exit(out.failures.length ? 1 : 0);
})();
