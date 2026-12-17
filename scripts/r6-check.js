// Round 6 verification: trust, honest prices, cheap-phone/offline, 7 languages, draft labels, icons, farmer flow.
// Usage (from the repo root): source .test-tools/env.sh && node scripts/r6-check.js [baseUrl]
// The low-literacy farmer test script is reports/playtests/round6-farmer.md; this file runs its automated checks.
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { chromium } = require(path.join(process.cwd(), '.test-tools', 'node_modules', 'playwright'));
const BASE = (process.argv[2] || 'http://localhost:3000/').replace(/\/$/, '') + '/';
const ORIGIN = new URL(BASE).origin;
const IS_LIVE = /vercel\.app$/.test(new URL(BASE).hostname);
const LANGS = ['en', 'sw', 'ki', 'luo', 'kam', 'bxk', 'so'];
const DRAFT = ['ki', 'luo', 'kam', 'bxk', 'so'];
const NATIVE = { en: 'English', sw: 'Kiswahili', ki: 'Gĩkũyũ', luo: 'Dholuo', kam: 'Kikamba', bxk: 'Lubukusu', so: 'Soomaali' };
const WIDTHS = [[320, 568], [360, 640], [412, 915]];
const SIZES = ['normal', 'large', 'xlarge'];
const VIEWS = ['home', 'guide', 'prices', 'surplus', 'about', 'save'];
const VIEW_TITLE = { home: 'home.title', guide: 'guide.title', prices: 'prices.title', surplus: 'surplus.title', about: 'about.title', save: 'save.title' };
const SEED_PRICES = [
  { id: 'pr-1', crop: 'maize', unit: 'bag90', market: 'Nakuru', price: 3200, size: '', date: '2025-01-10', enteredAt: 1 },
  { id: 'pr-2', crop: 'maize', unit: 'bag90', market: 'Nakuru', price: 3500, size: '', date: '2025-01-12', enteredAt: 2 },
  { id: 'pr-3', crop: 'tomato', unit: 'kg', market: 'Wote', price: 120, size: '', date: '2025-01-12', enteredAt: 3 }
];
const SEED_POSTS = [
  { id: 's-1', food: 'Tomatoes', qty: '2 crates', place: 'Wote', contact: 'Mary', pickup: 'Today', phone: '0712345678', postedAt: 1766000000000, collected: false },
  { id: 's-2', food: 'Maize', qty: '1 bag', place: 'Wote', contact: '', pickup: '', phone: '0711111111', postedAt: 1765999000000, collected: true }
];
const shaFile = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const shaBuf = b => crypto.createHash('sha256').update(b).digest('hex');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const out = { base: BASE, live: IS_LIVE, failures: [], passed: 0, checks: 0, counts: {}, apk: {}, downloads: {}, sizes: {} };
function fail(m) { out.failures.push(m); }
function ok(cond, msg) {
  out.checks++;
  if (cond) { out.passed++; return true; }
  fail(msg);
  return false;
}
out.counts = { langWidthSizeView: 0, singleFileView: 0, offlineLang: 0, welcome: 0, priceInputs: 0, dynamicLang: 0, contrastView: 0, storage: 0, slowProfile: 0, downloads: 0 };

async function makeCtx(browser, w, h, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, locale: 'en-KE', acceptDownloads: true, ...opts });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: ORIGIN }).catch(() => {});
  return ctx;
}
function watch(page, bucket) {
  page.on('pageerror', e => bucket.errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') bucket.errors.push('console: ' + m.text()); });
  page.on('request', r => { const u = r.url(); if (u.startsWith('http') && !u.startsWith(ORIGIN)) bucket.externals.push(u); });
}
function seedScript(lang, textSize, withData) {
  return `(() => { try {
    if (localStorage.getItem('mavuno.v1.seed')) return;
    localStorage.setItem('mavuno.v1.lang', ${JSON.stringify(lang)});
    localStorage.setItem('mavuno.v1.welcome', '1');
    localStorage.setItem('mavuno.v1.textSize', ${JSON.stringify(textSize || 'normal')});
    ${withData === false ? '' : `localStorage.setItem('mavuno.v1.prices', ${JSON.stringify(JSON.stringify(SEED_PRICES))}); localStorage.setItem('mavuno.v1.posts', ${JSON.stringify(JSON.stringify(SEED_POSTS))});`}
    localStorage.setItem('mavuno.v1.seed', '1');
  } catch (e) {} })()`;
}
async function setSize(page, size) {
  for (let i = 0; i < 3; i++) {
    const now = await page.evaluate(() => document.documentElement.getAttribute('data-text-size'));
    if (now === size) return;
    await page.click('#textSizeToggle');
  }
}
async function gotoView(page, view) {
  if (view === 'save') {
    await page.evaluate(() => { document.querySelector('.tab[data-tab="about"]').click(); document.querySelector('#view-about [data-open-save]').click(); });
  } else if (view === 'guide') {
    await page.evaluate(() => { document.querySelector('.tab[data-tab="home"]').click(); document.querySelector('#view-home [data-open-guide-crop="maize"]').click(); });
  } else {
    await page.evaluate(v => document.querySelector('.tab[data-tab="' + v + '"]').click(), view);
  }
  await page.waitForTimeout(20);
}

/* ---------- Shell, files, APK ---------- */
async function shellCheck() {
  const shell = {};
  for (const p of ['index.html', 'styles.css', 'app.js', 'prices-snapshot.js', 'sw.js', 'manifest.webmanifest', 'download/mavuno-offline.html', 'download/Mavuno.apk', 'download/README.md']) {
    const remote = Buffer.from(await (await fetch(new URL(p, BASE))).arrayBuffer());
    shell[p] = { bytes: remote.length, sha256: shaBuf(remote), matchesLocal: shaBuf(remote) === shaFile(p) };
    ok(shell[p].matchesLocal, 'live ' + p + ' differs from local file');
  }
  const app = await (await fetch(new URL('app.js', BASE))).text();
  const html = await (await fetch(new URL('index.html', BASE))).text();
  const css = await (await fetch(new URL('styles.css', BASE))).text();
  const sw = await (await fetch(new URL('sw.js', BASE))).text();
  shell.cacheName = (sw.match(/CACHE_NAME\s*=\s*'([^']+)'/) || [])[1];
  ok(shell.cacheName === 'mavuno-v7', 'service worker cache name is ' + shell.cacheName);
  ok(!/speechSynthesis|SpeechSynthesisUtterance|<audio|new Audio|read aloud|soma kwa sauti/i.test(app + html + css + sw), 'speech/audio code or text found');
  for (const code of LANGS) ok(app.includes('"' + code + '"') && (code === 'en' || code === 'sw' || new RegExp('EXTRA_PACKS\\.' + code + '\\s*=').test(app)), 'missing language ' + code);
  for (const native of Object.values(NATIVE)) ok(app.includes(native), 'native language name missing: ' + native);
  for (const code of DRAFT) ok(new RegExp("code: '" + code + "'[^}]*draft: true").test(app), 'draft flag missing for ' + code);
  ok(!/code: 'en'[^}]*draft: true|code: 'sw'[^}]*draft: true/.test(app), 'en/sw must not be marked draft');
  ok((app.match(/PRICE_SNAPSHOT/g) || []).length >= 1 && (app.match(/WFP/g) || []).length >= 1, 'price snapshot reference missing in app.js');
  ok(!/amis\.co\.ke|kamis|kilimostat/i.test(app + html), 'dead/unverified price feed referenced');
  ok(/id="view-about"/.test(html) && /id="draftNotice"/.test(html) && /id="sourcesList"/.test(html) && /id="view-home"/.test(html), 'home/about markup missing in index.html');
  const offline = fs.readFileSync('download/mavuno-offline.html', 'utf8');
  for (const code of DRAFT) ok(offline.includes('EXTRA_PACKS.' + code), 'offline HTML missing language ' + code);
  ok(/href="\.\/styles\.css"|src="\.\/app\.js"|src="\.\/prices-snapshot\.js"/.test(offline) === false, 'offline HTML still references external app shell');
  ok(offline.includes('PRICE_SNAPSHOT') && offline.includes('WFP reference prices'), 'offline HTML missing bundled price snapshot');
  ok(!/href="\.\/icons\//.test(offline) && !/href="\.\/manifest\.webmanifest"/.test(offline), 'offline HTML references external icon/manifest');
  ok(!/<script[^>]+src=/.test(offline), 'offline HTML still has an external script tag');
  out.sizes = {
    appBytes: shell['app.js'].bytes, cssBytes: shell['styles.css'].bytes, htmlBytes: shell['index.html'].bytes,
    snapshotBytes: shell['prices-snapshot.js'].bytes, offlineBytes: shell['download/mavuno-offline.html'].bytes, apkBytes: shell['download/Mavuno.apk'].bytes
  };
  ok(out.sizes.offlineBytes < 400 * 1024, 'offline HTML larger than 400 KB: ' + out.sizes.offlineBytes);
  ok(out.sizes.appBytes < 250 * 1024, 'app.js larger than 250 KB: ' + out.sizes.appBytes);
  out.shell = shell;

  // APK: signature, manifest, embedded asset hash. Tools live in .test-tools/android (dev machine only).
  const bt = path.join(process.cwd(), '.test-tools', 'android', 'sdk', 'build-tools', '34.0.0');
  const apkPath = path.join(process.cwd(), 'download', 'Mavuno.apk');
  if (fs.existsSync(path.join(bt, 'apksigner')) && fs.existsSync(apkPath)) {
    const env = { ...process.env, JAVA_HOME: path.join(process.cwd(), '.test-tools', 'android', 'jdk'), PATH: path.join(process.cwd(), '.test-tools', 'android', 'jdk', 'bin') + ':' + process.env.PATH };
    let verified = '';
    try { verified = execFileSync(path.join(bt, 'apksigner'), ['verify', '--verbose', '--print-certs', apkPath], { encoding: 'utf8', env }); } catch (e) { verified = 'ERROR ' + e.message; }
    const badging = execFileSync(path.join(bt, 'aapt2'), ['dump', 'badging', apkPath], { encoding: 'utf8' });
    const embedded = execFileSync('unzip', ['-p', apkPath, 'assets/mavuno-offline.html'], { maxBuffer: 20 * 1024 * 1024 });
    const pkg = (badging.match(/package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'/) || []);
    const sdk = (badging.match(/sdkVersion:'(\d+)'/) || [])[1];
    const target = (badging.match(/targetSdkVersion:'(\d+)'/) || [])[1];
    out.apk = {
      package: pkg[1], versionCode: pkg[2], versionName: pkg[3], minSdk: sdk, targetSdk: target,
      bytes: fs.statSync(apkPath).size, sha256: shaFile(apkPath),
      verified: /Verifies/.test(verified), v1: /v1 scheme \(JAR signing\): true/.test(verified), v2: /v2 scheme \(APK Signature Scheme v2\): true/.test(verified), v3: /v3 scheme \(APK Signature Scheme v3\): true/.test(verified),
      certDn: (verified.match(/Signer #1 certificate DN: (.*)/) || [])[1] || '',
      assetSha256: shaBuf(embedded), assetMatches: shaBuf(embedded) === shaFile('download/mavuno-offline.html')
    };
    ok(out.apk.verified && out.apk.v1 && out.apk.v2 && out.apk.v3, 'APK not signed: ' + verified.slice(0, 200));
    ok(out.apk.package === 'com.mavuno.app' && out.apk.versionCode === '2' && out.apk.versionName === '1.1', 'APK version wrong: ' + JSON.stringify(out.apk));
    ok(out.apk.minSdk === '21' && out.apk.targetSdk === '34', 'APK SDK levels wrong');
    ok(out.apk.assetMatches, 'APK embedded offline HTML differs from download/mavuno-offline.html');
    ok(!/uses-permission: name='android.permission.INTERNET'/.test(badging), 'APK asks for internet permission');
  }
}
function indexHtmlCache(html) { return html; }

/* ---------- Welcome, draft labels, home flow ---------- */
async function welcomePass(browser) {
  const res = {};
  const ctx = await makeCtx(browser, 320, 568);
  const page = await ctx.newPage();
  const bucket = { errors: [], externals: [] };
  watch(page, bucket);
  const t0 = Date.now();
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(250);
  const initial = await page.evaluate(() => {
    const w = document.getElementById('welcome');
    const start = document.getElementById('welcomeStart').getBoundingClientRect();
    const choices = Array.from(document.querySelectorAll('#welcomeLangs .lang-choice')).map(b => { const r = b.getBoundingClientRect(); return { lang: b.getAttribute('data-lang'), w: Math.round(r.width), h: Math.round(r.height) }; });
    return {
      welcomeVisible: !w.hidden, topbarHidden: document.getElementById('topbar').hidden, mainHidden: document.getElementById('main').hidden, tabbarHidden: document.getElementById('tabbar').hidden,
      choices, start: { h: Math.round(start.height), top: Math.round(start.top), bottom: Math.round(start.bottom) },
      overflow: document.documentElement.scrollWidth - innerWidth, draftPillsInWelcome: document.querySelectorAll('#welcomeLangs .lang-draft').length,
      startIcon: !!document.querySelector('#welcomeStart svg'), title: document.getElementById('welcomeTitle').textContent.trim()
    };
  });
  res.initial = initial;
  ok(initial.welcomeVisible && initial.topbarHidden && initial.mainHidden && initial.tabbarHidden, 'welcome visibility wrong');
  ok(initial.choices.length === 7 && initial.choices.every(c => c.h >= 48 && c.w >= 44), 'welcome language buttons < 48 px: ' + JSON.stringify(initial.choices));
  ok(initial.start.h >= 48 && initial.start.bottom <= 568 && initial.start.top >= 0, 'welcome start not big/visible: ' + JSON.stringify(initial.start));
  ok(initial.overflow === 0 && initial.startIcon && initial.draftPillsInWelcome === 0, 'welcome layout/icon/draft wrong');
  out.counts.welcome++;

  // Two taps from a fresh install: pick a language, tap Start -> home.
  await page.click('#welcomeLangs .lang-choice[data-lang="sw"]');
  const swTitle = await page.evaluate(() => document.getElementById('welcomeTitle').textContent.trim());
  ok(swTitle === await page.evaluate(() => window.STRINGS.sw.welcome.title), 'welcome language pick sw');
  await page.click('#welcomeStart');
  await page.waitForTimeout(250);
  const startedAt = Date.now() - t0;
  const landed = await page.evaluate(() => ({
    welcomeHidden: document.getElementById('welcome').hidden,
    homeVisible: !document.getElementById('view-home').hidden,
    homeH1: document.querySelector('#view-home h1').textContent.trim(),
    wantH1: window.STRINGS.sw.home.title,
    cards: document.querySelectorAll('#view-home .home-card').length,
    lang: document.documentElement.lang, storedLang: localStorage.getItem('mavuno.v1.lang'), storedWelcome: localStorage.getItem('mavuno.v1.welcome'),
    overflow: document.documentElement.scrollWidth - innerWidth, storedSize: localStorage.getItem('mavuno.v1.textSize')
  }));
  res.landed = landed;
  ok(landed.welcomeHidden && landed.homeVisible && landed.homeH1 === landed.wantH1 && landed.lang === 'sw' && landed.storedLang === 'sw' && landed.storedWelcome === '1', 'start did not land on home: ' + JSON.stringify(landed));
  ok(landed.cards === 3 && landed.overflow === 0, 'home cards/overflow after start');
  ok(startedAt < 60000, 'first run took ' + startedAt + ' ms');
  res.firstRunMs = startedAt;

  // Modal picker: all 7 choices, 5 draft pills, draft note.
  await page.click('#langToggle');
  const modal = await page.evaluate(() => {
    const S = window.STRINGS.sw;
    return {
      visible: !document.getElementById('langModal').hidden, count: document.querySelectorAll('#langList .lang-choice').length,
      pills: Array.from(document.querySelectorAll('#langList .lang-draft')).map(e => e.textContent.trim()),
      pillLangs: Array.from(document.querySelectorAll('#langList .lang-choice')).filter(b => b.querySelector('.lang-draft')).map(b => b.getAttribute('data-lang')),
      note: document.querySelector('#langModal .modal-note').textContent.trim(), wantNote: S.langPicker.draftNote, wantPill: S.langPicker.draft,
      overflow: document.documentElement.scrollWidth - innerWidth
    };
  });
  res.modal = { count: modal.count, pills: modal.pills.length, pillLangs: modal.pillLangs, note: modal.note };
  ok(modal.visible && modal.count === 7 && modal.pills.length === 5 && modal.pills.every(p => p === modal.wantPill) && modal.pillLangs.join(',') === DRAFT.join(',') && modal.note === modal.wantNote && modal.overflow === 0, 'draft labels in modal wrong: ' + JSON.stringify(modal));
  out.counts.welcome++;
  await page.keyboard.press('Escape');

  // Pick Kiguyu: about screen shows the draft notice and marks the card.
  await page.evaluate(() => { document.querySelector('.tab[data-tab="about"]').click(); });
  const enAbout = await page.evaluate(() => ({ text: document.getElementById('draftNoticeText').textContent.trim(), want: window.STRINGS.sw.about.draftNoticeStd, draft: document.getElementById('draftNotice').classList.contains('is-draft') }));
  ok(enAbout.text === enAbout.want && !enAbout.draft, 'sw about notice wrong: ' + JSON.stringify(enAbout));
  await page.evaluate(() => { document.getElementById('langToggle').click(); document.querySelector('#langList .lang-choice[data-lang="ki"]').click(); });
  await page.waitForTimeout(150);
  const kiAbout = await page.evaluate(() => ({ lang: document.documentElement.lang, text: document.getElementById('draftNoticeText').textContent.trim(), want: window.STRINGS.ki.about.draftNotice, draft: document.getElementById('draftNotice').classList.contains('is-draft'), overflow: document.documentElement.scrollWidth - innerWidth }));
  res.kiAbout = { lang: kiAbout.lang, draft: kiAbout.draft, matches: kiAbout.text === kiAbout.want };
  ok(kiAbout.lang === 'ki' && kiAbout.text === kiAbout.want && kiAbout.draft && kiAbout.overflow === 0, 'ki about draft notice wrong: ' + JSON.stringify(kiAbout));
  out.counts.welcome++;
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(250);
  const persisted = await page.evaluate(() => ({ lang: document.documentElement.lang, welcomeHidden: document.getElementById('welcome').hidden, homeVisible: !document.getElementById('view-home').hidden, tab: document.querySelector('.tab[aria-current="page"]').getAttribute('data-tab') }));
  ok(persisted.lang === 'ki' && persisted.welcomeHidden && persisted.homeVisible && persisted.tab === 'home', 'reload did not land on home: ' + JSON.stringify(persisted));
  res.persisted = persisted;
  res.errors = bucket.errors;
  ok(bucket.errors.length === 0 && bucket.externals.length === 0, 'welcome errors/externals: ' + JSON.stringify({ e: bucket.errors, x: bucket.externals }));
  await ctx.close();

  // Saved language only (round 4/5 user) skips welcome and lands on home.
  const ctx2 = await makeCtx(browser, 360, 640);
  await ctx2.addInitScript({ content: "try { localStorage.setItem('mavuno.v1.lang','luo'); } catch(e){}" });
  const page2 = await ctx2.newPage();
  await page2.goto(BASE, { waitUntil: 'load' });
  await page2.waitForTimeout(200);
  const mig = await page2.evaluate(() => ({ welcomeHidden: document.getElementById('welcome').hidden, lang: document.documentElement.lang, homeVisible: !document.getElementById('view-home').hidden, cards: document.querySelectorAll('#view-home .home-card').length }));
  ok(mig.welcomeHidden && mig.lang === 'luo' && mig.homeVisible && mig.cards === 3, 'saved-language migration: ' + JSON.stringify(mig));
  res.migrated = mig;
  await ctx2.close();
  out.welcome = res;
}

/* ---------- Page-side helpers ---------- */
const PAGE_HELPERS = `
function mavExpected(lang, key) {
  return key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), window.STRINGS[lang]);
}
function mavLayout(vw) {
  const docOverflow = document.documentElement.scrollWidth - vw;
  const offenders = [];
  const bad = el => {
    if (!el || el.nodeType !== 1) return;
    if (el.matches('.copy-helper, .skip-link, script, style, noscript, option')) return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;
    if (r.right > vw + 1 || r.left < -1) {
      offenders.push((el.tagName.toLowerCase()) + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.split(/\\s+/)[0] : '') + ':' + Math.round(r.left) + '-' + Math.round(r.right));
    }
  };
  bad(document.body);
  document.body.querySelectorAll('*').forEach(el => {
    if (el.closest('[hidden]')) return;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return;
    bad(el);
  });
  return { docOverflow, offenders: offenders.slice(0, 8) };
}
function mavLabels(lang) {
  const bad = [];
  document.querySelectorAll('[data-i18n]').forEach(el => {
    if (el.closest('[hidden]')) return;
    if (el.id === 'draftNoticeText') return;
    const key = el.getAttribute('data-i18n');
    const want = mavExpected(lang, key);
    const got = el.textContent.replace(/\\s+/g, ' ').trim();
    if (!got || got === key || typeof want !== 'string' || got !== want.replace(/\\s+/g, ' ').trim()) bad.push(key + ' => ' + got.slice(0, 40));
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    const key = el.getAttribute('data-i18n-ph');
    if (el.getAttribute('placeholder') !== mavExpected(lang, key)) bad.push('ph ' + key);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const key = el.getAttribute('data-i18n-aria');
    if (el.getAttribute('aria-label') !== mavExpected(lang, key)) bad.push('aria ' + key);
  });
  const txt = document.body.innerText || '';
  const patterns = [/\\b(?:guide|prices|surplus|save|sources|common|welcome|textSize|langPicker|crops|units|unitPrice|nav|install|meta|home|about)\\.[a-zA-Z]/g, /\\{(?:n|amount|date|price|name|time|size|lang|market|kg|orig|origUnit|crop|unit)\\}/g, /\\bundefined\\b/g];
  patterns.forEach(p => { const m = txt.match(p); if (m) bad.push('visible: ' + m.slice(0, 3).join(',')); });
  return Array.from(new Set(bad)).slice(0, 10);
}
function mavTapTargets() {
  const small = [];
  const scope = document.querySelectorAll('#topbar, #main, #tabbar, #langModal');
  scope.forEach(root => {
    if (root.hidden || root.closest('[hidden]')) return;
    root.querySelectorAll('button, a[href], summary, input, select, textarea').forEach(el => {
      if (el.closest('[hidden]') || el.matches('.skip-link')) return;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      let w = r.width, h = r.height;
      if (el.classList.contains('cite')) {
        const a = getComputedStyle(el, '::after');
        w += Math.abs(parseFloat(a.left) || 0) + Math.abs(parseFloat(a.right) || 0);
        h += Math.abs(parseFloat(a.top) || 0) + Math.abs(parseFloat(a.bottom) || 0);
      }
      if (w < 43.5 || h < 43.5) small.push((el.id ? '#' + el.id : el.tagName.toLowerCase()) + (el.className && typeof el.className === 'string' ? '.' + el.className.split(/\\s+/)[0] : '') + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
    });
  });
  return small.slice(0, 8);
}
function mavMissingIcons() {
  const missing = [];
  document.querySelectorAll('#main .btn, #main .seg-btn, #tabbar .tab').forEach(el => {
    if (el.closest('[hidden]')) return;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    if (!el.querySelector('svg')) missing.push((el.id ? '#' + el.id : el.tagName.toLowerCase()) + (typeof el.className === 'string' ? '.' + el.className.split(/\\s+/)[0] : '') + '=' + el.textContent.trim().slice(0, 22));
  });
  return missing;
}
function mavViewState(lang, view, seeded) {
  const S = window.STRINGS[lang], G = window.GUIDE[lang], SRC = window.SOURCES;
  const norm = s => String(s).replace(/\\s+/g, ' ').trim();
  const res = { view, h1: null, bad: [], layout: null, data: [] };
  const active = document.querySelector('#view-' + view);
  res.h1 = active ? norm(active.querySelector('h1').textContent) : '';
  if (res.h1 !== mavExpected(lang, { guide: 'guide.title', prices: 'prices.title', surplus: 'surplus.title', about: 'about.title', home: 'home.title', save: 'save.title' }[view])) res.data.push('h1 wrong: ' + res.h1);
  if (view === 'home') {
    const cards = Array.from(active.querySelectorAll('.home-card'));
    if (cards.length !== 3) res.data.push('home cards ' + cards.length);
    const wantTitles = [S.home.harvestTitle, S.home.priceTitle, S.home.shareTitle];
    const titles = cards.map(c => norm(c.querySelector('h2').textContent));
    if (JSON.stringify(titles) !== JSON.stringify(wantTitles)) res.data.push('home titles: ' + JSON.stringify(titles));
    if (!active.querySelector('[data-open-guide-crop="maize"]') || !active.querySelector('[data-open-guide-crop="tomato"]')) res.data.push('guide crop buttons missing');
    if (norm(active.querySelector('[data-open-guide-crop="maize"]').textContent) !== S.home.openMaize) res.data.push('maize button label');
    if (norm(active.querySelector('.home-source').textContent) !== S.home.harvestSource) res.data.push('home source line');
    const ps = document.getElementById('homePriceSummary');
    if (seeded) {
      if (!ps.textContent.includes('KSh 3,500') || !ps.textContent.includes('KSh 120')) res.data.push('home price summary: ' + ps.textContent.slice(0, 90));
      if (/4,879|4,320|4,940|5,035|8,448/.test(ps.textContent)) res.data.push('WFP prices leaked into home summary');
      if (!ps.textContent.includes(S.unitPrice.bag90) || !ps.textContent.includes(S.crops.maize) || !ps.textContent.includes(S.crops.tomato)) res.data.push('home price summary missing unit/crop wording');
      if (norm(document.getElementById('homeShareSummary').textContent) !== S.home.shareCount.replace('{n}', '1')) res.data.push('home share count: ' + document.getElementById('homeShareSummary').textContent);
    } else {
      if (norm(ps.textContent) !== S.home.priceEmpty) res.data.push('home empty price: ' + ps.textContent);
      if (norm(document.getElementById('homeShareSummary').textContent) !== S.home.shareEmpty) res.data.push('home empty share');
    }
    if (norm(ps.textContent) === S.home.priceUnknown) res.data.push('unknown price text repeated');
    if (!active.querySelector('[data-goto="prices"][data-goto-form]') || !active.querySelector('[data-goto="prices"][data-goto-list]') || !active.querySelector('[data-goto="surplus"]')) res.data.push('home action buttons missing');
    if (document.querySelectorAll('.home-icon').length !== 3) res.data.push('home icons');
  }
  if (view === 'guide') {
    ['maize', 'tomato'].forEach(crop => {
      const card = document.querySelector('.guide-card.is-' + crop);
      if (!card) { res.data.push(crop + ' card missing'); return; }
      const steps = Array.from(card.querySelectorAll('.step'));
      if (steps.length !== G[crop].steps.length) res.data.push(crop + ' steps ' + steps.length);
      steps.forEach((s, i) => {
        if (norm(s.querySelector('.step-title').textContent) !== norm(G[crop].steps[i].title)) res.data.push(crop + ' step title ' + i);
        if (norm(s.querySelector('.step-text').textContent) !== norm(G[crop].steps[i].text)) res.data.push(crop + ' step text ' + i);
      });
      if (card.querySelectorAll('.cite').length < 6) res.data.push(crop + ' too few source links');
      if (norm(card.querySelector('.quick-answer').textContent) !== norm(G[crop].quickAnswer)) res.data.push(crop + ' quick answer');
      if (norm(card.querySelector('.quick-label').textContent) !== G[crop].quickLabel) res.data.push(crop + ' quick label');
      if (norm(card.querySelector('.tip').textContent) !== norm(S.guide.tipLabel + G[crop].tip)) res.data.push(crop + ' tip');
      const src = card.querySelector('.guide-source');
      if (!src || norm(src.textContent) !== S.guide.where) res.data.push(crop + ' guide source line');
      const btn = card.querySelector('[data-open-about]');
      if (!btn || norm(btn.textContent) !== S.guide.sourcesBtn || !btn.querySelector('svg')) res.data.push(crop + ' sources button');
    });
    const w = document.querySelector('#view-guide .notice-weather');
    if (!w || norm(w.textContent) !== S.guide.weather) res.data.push('weather notice');
    if (norm(document.querySelector('#view-guide .footnote').textContent) !== S.guide.note) res.data.push('guide footnote');
  }
  if (view === 'prices') {
    const notice = document.querySelector('#view-prices > .notice');
    if (!notice || !norm(notice.textContent).includes(S.prices.disclaimer)) res.data.push('price disclaimer');
    const ref = document.getElementById('priceReference');
    if (ref.hidden) res.data.push('reference card hidden');
    const refText = norm(ref.textContent);
    if (!refText.includes(S.prices.refTitle)) res.data.push('ref title');
    if (norm(ref.querySelector('.ref-badge').textContent) !== S.prices.refBadge) res.data.push('ref badge');
    if (!refText.includes(S.prices.refNote)) res.data.push('ref note');
    if (!refText.includes(S.prices.refSource)) res.data.push('ref source');
    if (!refText.includes(S.prices.refUpdated.split('{date}')[0].trim())) res.data.push('ref date label');
    if (refText.includes('undefined') || !/\\d{4}/.test(refText)) res.data.push('ref date missing');
    if (ref.querySelectorAll('.ref-rows li').length !== 6) res.data.push('ref rows ' + ref.querySelectorAll('.ref-rows li').length);
    if (!refText.includes('KSh 54.21') || !refText.includes('KSh 48') || !refText.includes('KSh 132')) res.data.push('ref per-kg prices');
    if (!refText.includes('90 kg') || !refText.includes('64 kg')) res.data.push('ref original units');
    if (norm(ref.querySelector('h2').textContent) !== S.prices.refTitle) res.data.push('ref heading');
    const units = Array.from(document.querySelectorAll('[data-unit]')).map(b => [b.getAttribute('data-unit'), norm(b.textContent)]);
    const wantUnits = [['kg', S.units.kg], ['bag50', S.units.bag50], ['bag90', S.units.bag90]];
    if (JSON.stringify(units) !== JSON.stringify(wantUnits)) res.data.push('unit buttons: ' + JSON.stringify(units));
    if (norm(document.querySelector('#priceForm h2').textContent) !== S.prices.formTitle) res.data.push('form title');
    if (!document.querySelector('#priceForm .unit-help').textContent.includes(S.prices.unitHelp)) res.data.push('unit help');
    if (norm(document.querySelector('#view-prices .list-title').textContent) !== S.prices.listTitle) res.data.push('list title');
    if (norm(document.querySelector('#view-prices .list-note').textContent) !== S.prices.listNote) res.data.push('list note');
    if (norm(document.querySelector('#priceForm button[type="submit"]').textContent) !== S.prices.save) res.data.push('save label');
    if (document.querySelectorAll('#priceList .ref-card, #priceList .ref-rows').length !== 0) res.data.push('reference mixed into personal list');
    if (seeded) {
      const cards = Array.from(document.querySelectorAll('#priceList .price-card'));
      if (cards.length !== 2) res.data.push('price cards ' + cards.length);
      const maize = document.querySelector('.price-card[data-price-group="maize|nakuru|bag90"]');
      if (!maize) res.data.push('maize group missing');
      else {
        if (norm(maize.querySelector('.eyebrow').textContent) !== S.crops.maize) res.data.push('crop label');
        if (maize.querySelector('.price-big').textContent.trim() !== 'KSh 3,500') res.data.push('price big');
        if (maize.querySelector('.price-unit').textContent.trim() !== S.unitPrice.bag90) res.data.push('unit price');
        if (norm(maize.querySelector('.my-pill').textContent) !== S.prices.mine) res.data.push('my pill');
        const pk = maize.querySelector('.price-perkg');
        if (!pk || !norm(pk.textContent).startsWith(S.prices.perKg.split('{price}')[0].trim()) || !pk.textContent.includes('38.89')) res.data.push('per kg estimate: ' + (pk ? pk.textContent : 'none'));
        const hist = maize.querySelector('[data-history]');
        if (!hist || norm(hist.textContent) !== S.prices.history.replace('{n}', '2') || !hist.querySelector('svg')) res.data.push('history label/icon');
        if (!maize.querySelector('.change.is-up')) res.data.push('no up change');
        if (!maize.querySelector('[data-delete-price] svg')) res.data.push('delete icon');
        if (!Array.from(maize.querySelectorAll('.meta-line')).some(e => e.textContent.includes(S.prices.updated.split('{date}')[0].trim()))) res.data.push('updated label');
      }
      const tom = document.querySelector('.price-card[data-price-group="tomato|wote|kg"]');
      if (!tom || !tom.querySelector('.price-perkg') || !tom.querySelector('.price-perkg').textContent.includes('KSh 120')) res.data.push('tomato kg card');
    } else {
      if (document.querySelectorAll('.price-card').length !== 0) res.data.push('expected empty prices');
      if (norm(document.querySelector('#priceList .empty-title').textContent) !== S.prices.emptyTitle) res.data.push('empty price title');
      if (!document.querySelector('#priceList .empty').textContent.includes(S.prices.emptyBody)) res.data.push('empty price body');
    }
  }
  if (view === 'surplus') {
    if (norm(document.querySelector('#view-surplus .notice-soft').textContent) !== S.surplus.note) res.data.push('surplus note');
    if (norm(document.getElementById('showFormBtn').textContent) !== S.surplus.showForm || !document.querySelector('#showFormBtn svg')) res.data.push('post button label/icon');
    if (norm(document.querySelector('#surplusForm button[type="submit"]').textContent) !== S.surplus.post) res.data.push('post submit label');
    if (seeded) {
      if (document.querySelectorAll('#surplusList .surplus-card').length !== 1) res.data.push('available cards ' + document.querySelectorAll('#surplusList .surplus-card').length);
      const card = document.querySelector('#surplusList .surplus-card');
      if (card) {
        const call = card.querySelector('.btn-call');
        if (!call || norm(call.textContent) !== S.surplus.call || !call.querySelector('svg')) res.data.push('call label/icon');
        if (!card.querySelector('.btn-sms') || norm(card.querySelector('.btn-sms').textContent) !== S.surplus.sms || !card.querySelector('.btn-sms svg')) res.data.push('sms label/icon');
        if (!card.textContent.includes(S.surplus.stillAvailable)) res.data.push('available pill');
        if (!card.textContent.includes(S.surplus.contactLine.replace('{name}', 'Mary'))) res.data.push('contact line');
        const tog = card.querySelector('[data-toggle-collected]');
        if (!tog || norm(tog.textContent) !== S.surplus.markCollected || !tog.querySelector('svg')) res.data.push('collect label/icon');
        const rem = card.querySelector('[data-remove-post]');
        if (!rem || norm(rem.textContent) !== S.surplus.remove || !rem.querySelector('svg')) res.data.push('remove label/icon');
      }
      const tog = document.getElementById('collectedToggle');
      if (!tog || norm(tog.textContent) !== S.surplus.showCollected.replace('{n}', '1') || !tog.querySelector('svg')) res.data.push('collected toggle: ' + (tog ? tog.textContent.trim() : 'none'));
      const warn = document.querySelector('.share-warning');
      if (!warn || norm(warn.textContent) !== S.surplus.shareHelp) res.data.push('share help');
      const shareBtn = document.getElementById('shareListBtn');
      if (!shareBtn || norm(shareBtn.textContent) !== S.surplus.shareList || !shareBtn.querySelector('svg')) res.data.push('share list label');
      const smsLink = document.getElementById('smsListLink');
      if (!smsLink || norm(smsLink.textContent) !== S.surplus.smsList || !smsLink.querySelector('svg')) res.data.push('sms list label');
    } else {
      if (document.querySelectorAll('#surplusList .surplus-card').length !== 0) res.data.push('expected empty surplus');
      if (norm(document.querySelector('#surplusList .empty-title').textContent) !== S.surplus.emptyTitle) res.data.push('empty surplus title');
      if (!document.querySelector('#surplusList .empty').textContent.includes(S.surplus.emptyBody)) res.data.push('empty surplus body');
      if (!document.getElementById('collectedWrap').hidden) res.data.push('collected wrap should be hidden');
      if (!document.getElementById('surplusActions').hidden) res.data.push('share box should be hidden');
    }
  }
  if (view === 'about') {
    const isDraft = ['ki', 'luo', 'kam', 'bxk', 'so'].indexOf(lang) !== -1;
    const notice = document.getElementById('draftNotice');
    if (!notice) res.data.push('draft notice missing');
    else {
      if (notice.classList.contains('is-draft') !== isDraft) res.data.push('draft notice class');
      const wantText = isDraft ? S.about.draftNotice : S.about.draftNoticeStd;
      if (norm(document.getElementById('draftNoticeText').textContent) !== norm(wantText)) res.data.push('draft notice text: ' + document.getElementById('draftNoticeText').textContent.slice(0, 60));
      if (!isDraft && !/Gĩkũyũ/.test(notice.textContent)) res.data.push('standard notice must name the draft languages');
    }
    const aboutCards = Array.from(active.querySelectorAll('.about-card'));
    if (aboutCards.length !== 3) res.data.push('about cards ' + aboutCards.length);
    const limits = Array.from(active.querySelectorAll('.limit-list li')).map(e => norm(e.textContent));
    if (JSON.stringify(limits) !== JSON.stringify([S.about.limitPrice, S.about.limitWeather, S.about.limitAflatoxin, S.about.limitPests])) res.data.push('limit rows: ' + JSON.stringify(limits));
    const text = norm(active.textContent);
    [S.about.lead, S.about.limitsTitle, S.about.trustTitle, S.about.trustBody, S.about.pricesTitle, S.about.pricesBody, S.about.noFeed, S.about.sourcesTitle].forEach(want => { if (!text.includes(want)) res.data.push('about text missing: ' + want.slice(0, 30)); });
    if (active.querySelectorAll('#sourcesList .source-card').length !== 10) res.data.push('sources count ' + active.querySelectorAll('#sourcesList .source-card').length);
    Array.from(active.querySelectorAll('#sourcesList .source-card')).forEach(c => {
      const n = Number(c.querySelector('.source-num').textContent);
      if (c.querySelector('.source-use').textContent.trim() !== SRC[n - 1].use[lang]) res.data.push('source use ' + n);
      if (!c.querySelector('.source-link').textContent.startsWith(S.sources.open)) res.data.push('source link label ' + n);
    });
    if (!active.querySelector('[data-open-save]')) res.data.push('about save button missing');
  }
  if (view === 'save') {
    if (document.querySelectorAll('#view-save .save-steps li').length !== 9) res.data.push('save steps');
    const links = Array.from(document.querySelectorAll('.download-links a')).map(a => norm(a.textContent));
    if (links.length !== 2 || links[0] !== S.save.downloadHtml || links[1] !== S.save.downloadApk) res.data.push('download labels: ' + JSON.stringify(links));
    const back = active.querySelector('[data-open-home]');
    if (!back || norm(back.textContent) !== S.save.back || !back.querySelector('svg')) res.data.push('save back button');
  }
  res.bad = mavLabels(lang);
  res.icons = mavMissingIcons();
  res.layout = mavLayout(window.innerWidth);
  return res;
}
`;
async function pageHelpers(page) { await page.evaluate(src => { (0, eval)(src); }, PAGE_HELPERS); }
async function setField(page, id, value) {
  await page.evaluate(([i, v]) => { const el = document.getElementById(i); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, [id, value]);
}
async function toastText(page) { return (await page.evaluate(() => document.getElementById('toast').textContent.trim())); }

/* ---------- Functional pass: prices, wrong input, home flow, surplus ---------- */
async function functionalPass(browser) {
  const res = {};
  const ctx = await makeCtx(browser, 360, 740);
  await ctx.addInitScript({ content: "try { if (!localStorage.getItem('mavuno.v1.seed')) { localStorage.setItem('mavuno.v1.welcome','1'); localStorage.setItem('mavuno.v1.lang','sw'); localStorage.setItem('mavuno.v1.seed','1'); } } catch(e){}" });
  const page = await ctx.newPage();
  const bucket = { errors: [], externals: [] };
  watch(page, bucket);
  const dialogs = [];
  let dismissNext = true;
  page.on('dialog', d => { dialogs.push(d.message()); if (dismissNext) { dismissNext = false; d.dismiss(); } else d.accept(); });
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  const S = await page.evaluate(() => window.STRINGS.sw);
  await page.evaluate(() => document.querySelector('.tab[data-tab="prices"]').click());
  await page.waitForTimeout(100);

  // Honest price labels and default units.
  const refState = await page.evaluate(() => ({
    notice: document.querySelector('#view-prices > .notice').textContent.trim(),
    refHidden: document.getElementById('priceReference').hidden,
    refTitle: document.querySelector('#priceReference h2').textContent.trim(),
    badge: document.querySelector('#priceReference .ref-badge').textContent.trim(),
    date: document.querySelector('#priceReference .ref-date').textContent.trim(),
    rows: document.querySelectorAll('#priceReference .ref-rows li').length,
    source: document.querySelector('#priceReference .ref-source').textContent.trim(),
    maizePressed: document.querySelector('[data-price-crop="maize"]').getAttribute('aria-pressed'),
    unit90: document.querySelector('[data-unit="bag90"]').getAttribute('aria-pressed'),
    unitKg: document.querySelector('[data-unit="kg"]').getAttribute('aria-pressed'),
    sizeFieldGone: !document.getElementById('priceSizeField') && !document.getElementById('priceSize')
  }));
  res.ref = refState;
  ok(!refState.refHidden && refState.rows === 6 && refState.refTitle === S.prices.refTitle && refState.badge === S.prices.refBadge && refState.source === S.prices.refSource && refState.date.includes('2026'), 'price reference card: ' + JSON.stringify(refState));
  ok(refState.notice.includes(S.prices.disclaimer) || refState.notice.includes(S.prices.lead), 'price disclaimer missing');
  ok(refState.maizePressed === 'true' && refState.unit90 === 'true' && refState.unitKg === 'false' && refState.sizeFieldGone, 'maize default unit wrong');
  await page.click('[data-price-crop="tomato"]');
  ok(await page.evaluate(() => document.querySelector('[data-unit="kg"]').getAttribute('aria-pressed')) === 'true', 'tomato default unit should be kg');
  await page.click('[data-price-crop="maize"]');
  ok(await page.evaluate(() => document.querySelector('[data-unit="bag90"]').getAttribute('aria-pressed')) === 'true', 'maize default unit should stay bag90');

  // Empty form.
  await page.click('#priceForm button[type="submit"]');
  let errs = await page.evaluate(() => ({ m: document.getElementById('priceMarketError').textContent.trim(), p: document.getElementById('priceAmountError').textContent.trim(), vis: !document.getElementById('priceMarketError').hidden && !document.getElementById('priceAmountError').hidden }));
  ok(errs.vis && errs.m === S.prices.errMarket && errs.p === S.prices.errPrice, 'empty price errors: ' + JSON.stringify(errs));
  out.counts.priceInputs++;

  // Wrong inputs: letters, mixed, negative, decimals, zero, huge, future date. Each must show the right message and add nothing.
  await setField(page, 'priceMarket', 'Nakuru');
  const badPrices = [['abc', 'errPriceNumber'], ['45oo', 'errPriceNumber'], ['-300', 'errPriceNumber'], ['3200.555', 'errPriceNumber'], ['0', 'errPriceNumber'], ['999999999999', 'errPriceHigh'], ['2000000', 'errPriceHigh'], [' ', 'errPrice']];
  const badResults = [];
  for (const [value, key] of badPrices) {
    await setField(page, 'priceAmount', value);
    await page.click('#priceForm button[type="submit"]');
    const got = await page.evaluate(() => ({ err: document.getElementById('priceAmountError').textContent.trim(), hidden: document.getElementById('priceAmountError').hidden, cards: document.querySelectorAll('.price-card').length }));
    badResults.push({ value, got: got.err, cards: got.cards });
    out.counts.priceInputs++;
    ok(!got.hidden && got.err === S.prices[key] && got.cards === 0, 'bad price ' + JSON.stringify(value) + ': ' + JSON.stringify(got));
  }
  res.badPrices = badResults;
  await setField(page, 'priceAmount', '3200');
  await setField(page, 'priceDate', '2999-01-01');
  await page.click('#priceForm button[type="submit"]');
  const fut = await page.evaluate(() => ({ err: document.getElementById('priceDateError').textContent.trim(), hidden: document.getElementById('priceDateError').hidden, cards: document.querySelectorAll('.price-card').length }));
  ok(!fut.hidden && fut.err === S.prices.errDate && fut.cards === 0, 'future date not rejected: ' + JSON.stringify(fut));
  out.counts.priceInputs++;
  await setField(page, 'priceDate', '2025-01-10');
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('mavuno.v1.prices') || '[]').length) === 0, 'invalid input was stored');

  // Valid entries: maize 90 kg bag on two dates, 50 kg bag, tomato per kg.
  await setField(page, 'priceAmount', '3200');
  await page.click('#priceForm button[type="submit"]');
  let saved = await page.evaluate(() => ({ status: document.getElementById('priceStatus').textContent.trim(), hidden: document.getElementById('priceStatus').hidden, cards: document.querySelectorAll('.price-card').length }));
  ok(!saved.hidden && saved.status === S.prices.saved && saved.cards === 1, 'first valid price: ' + JSON.stringify(saved));
  await setField(page, 'priceAmount', '3500');
  await setField(page, 'priceDate', '2025-01-12');
  await page.click('#priceForm button[type="submit"]');
  await page.click('[data-unit="bag50"]');
  await setField(page, 'priceAmount', '3600');
  await page.click('#priceForm button[type="submit"]');
  await page.click('[data-price-crop="tomato"]');
  await page.click('[data-unit="kg"]');
  await setField(page, 'priceMarket', 'Wote');
  await setField(page, 'priceAmount', '120');
  await page.click('#priceForm button[type="submit"]');
  await page.waitForTimeout(150);
  const afterAdd = await page.evaluate(() => {
    const q = s => document.querySelector(s);
    const txt = s => (q(s) ? q(s).textContent.replace(/\\s+/g, ' ').trim() : null);
    const maize = q('.price-card[data-price-group="maize|nakuru|bag90"]');
    const bag50 = q('.price-card[data-price-group="maize|nakuru|bag50"]');
    const tom = q('.price-card[data-price-group="tomato|wote makueni|kg"]');
    return {
      cards: document.querySelectorAll('.price-card').length,
      groups: Array.from(document.querySelectorAll('.price-card')).map(c => c.getAttribute('data-price-group')),
      maizeBig: maize ? txt('.price-card[data-price-group="maize|nakuru|bag90"] .price-big') : null,
      maizePerKg: maize ? maize.querySelector('.price-perkg').textContent.trim() : null,
      maizeChange: maize ? maize.querySelector('.change').textContent.replace(/\\s+/g, ' ').trim() : null,
      maizeEarlier: maize ? Array.from(maize.querySelectorAll('.meta-line')).map(e => e.textContent).join(' | ') : '',
      maizeMine: maize ? maize.querySelector('.my-pill').textContent.trim() : null,
      bag50Big: bag50 ? bag50.querySelector('.price-big').textContent.trim() : null,
      bag50PerKg: bag50 ? bag50.querySelector('.price-perkg').textContent.trim() : null,
      tomBig: tom ? tom.querySelector('.price-big').textContent.trim() : null,
      tomPerKg: tom ? tom.querySelector('.price-perkg').textContent.trim() : null,
      tomUnit: tom ? tom.querySelector('.price-unit').textContent.trim() : null,
      overflow: document.documentElement.scrollWidth - innerWidth
    };
  });
  res.afterAdd = afterAdd;
  ok(afterAdd.cards === 3 && afterAdd.groups.includes('maize|nakuru|bag90') && afterAdd.groups.includes('maize|nakuru|bag50') && afterAdd.groups.includes('tomato|wote makueni|kg'), 'price groups after add: ' + JSON.stringify(afterAdd));
  ok(afterAdd.maizeBig === 'KSh 3,500' && afterAdd.maizePerKg.includes('KSh 38.89') && afterAdd.maizeChange.includes('KSh 300') && afterAdd.maizeChange.includes('9.4') && afterAdd.maizeEarlier.includes('KSh 3,200') && afterAdd.maizeMine === S.prices.mine, 'maize 90kg card wrong: ' + JSON.stringify(afterAdd));
  ok(afterAdd.bag50Big === 'KSh 3,600' && afterAdd.bag50PerKg.includes('KSh 72') && afterAdd.tomBig === 'KSh 120' && afterAdd.tomPerKg.includes('KSh 120') && afterAdd.tomUnit === S.unitPrice.kg, 'bag50/tomato card wrong: ' + JSON.stringify(afterAdd));
  ok(afterAdd.overflow === 0, 'price list overflow');
  await page.evaluate(() => document.querySelector('.price-card[data-price-group="maize|nakuru|bag90"] [data-history]').click());
  await page.waitForTimeout(80);
  const hist = await page.evaluate(() => ({ items: Array.from(document.querySelectorAll('.price-card[data-price-group="maize|nakuru|bag90"] .history-list li')).map(li => li.textContent.replace(/\\s+/g, ' ').trim()), expanded: document.querySelector('.price-card[data-price-group="maize|nakuru|bag90"] [data-history]').getAttribute('aria-expanded') }));
  res.history = hist;
  ok(hist.items.length === 2 && hist.items[0].includes('KSh 3,500') && hist.items[1].includes('KSh 3,200') && hist.expanded === 'true', 'own price history wrong: ' + JSON.stringify(hist));

  // Reload: everything stays on phone; WFP card is still separate.
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(250);
  await page.evaluate(() => document.querySelector('.tab[data-tab="prices"]').click());
  const afterReload = await page.evaluate(() => ({ stored: JSON.parse(localStorage.getItem('mavuno.v1.prices') || '[]').length, cards: document.querySelectorAll('.price-card').length, refRows: document.querySelectorAll('#priceReference .ref-rows li').length, refInList: document.querySelectorAll('#priceList .ref-card, #priceList .ref-rows').length }));
  ok(afterReload.stored === 4 && afterReload.cards === 3 && afterReload.refRows === 6 && afterReload.refInList === 0, 'price reload: ' + JSON.stringify(afterReload));
  res.afterReload = afterReload;

  // Delete: cancel keeps, accept removes, home summary updates.
  await page.evaluate(() => document.querySelector('.price-card[data-price-group="maize|nakuru|bag50"] [data-delete-price]').click());
  await sleep(100);
  ok(dialogs[dialogs.length - 1] === S.prices.confirmDelete, 'delete confirm text: ' + dialogs[dialogs.length - 1]);
  ok(await page.evaluate(() => document.querySelectorAll('.price-card').length) === 3, 'cancel delete removed a card');
  await page.evaluate(() => document.querySelector('.price-card[data-price-group="maize|nakuru|bag50"] [data-delete-price]').click());
  await sleep(150);
  const del = await page.evaluate(() => ({ cards: document.querySelectorAll('.price-card').length, toast: document.getElementById('toast').textContent.trim() }));
  ok(del.cards === 2 && del.toast === S.prices.deleted, 'delete accept: ' + JSON.stringify(del));

  // Home flow: three answers, big icon buttons, correct targets.
  await page.evaluate(() => document.querySelector('.tab[data-tab="home"]').click());
  await page.waitForTimeout(80);
  const home = await page.evaluate(() => ({
    cards: document.querySelectorAll('.home-card').length,
    price: document.getElementById('homePriceSummary').textContent.replace(/\\s+/g, ' ').trim(),
    share: document.getElementById('homeShareSummary').textContent.trim(),
    btnH: Array.from(document.querySelectorAll('#view-home .btn')).map(b => Math.round(b.getBoundingClientRect().height)),
    wfpLeak: /4,879|4,320|4,940|5,035|8,448/.test(document.getElementById('homePriceSummary').textContent)
  }));
  ok(home.cards === 3 && home.price.includes('KSh 3,500') && home.price.includes('KSh 120') && !home.wfpLeak && home.btnH.every(h => h >= 48), 'home after data: ' + JSON.stringify(home));
  ok(home.share === S.home.shareEmpty, 'home share should be empty here: ' + home.share);
  res.home = home;

  async function clickAndState(sel) {
    await page.evaluate(s => document.querySelector(s).click(), sel);
    await page.waitForTimeout(100);
    return page.evaluate(() => ({ view: document.querySelector('.view:not([hidden])').id, focus: document.activeElement ? document.activeElement.id : '', tab: document.querySelector('.tab[aria-current="page"]') ? document.querySelector('.tab[aria-current="page"]').getAttribute('data-tab') : '' }));
  }
  let st = await clickAndState('#view-home [data-open-guide-crop="maize"]');
  ok(st.view === 'view-guide' && st.tab === '' && await page.evaluate(() => document.querySelectorAll('.guide-card.is-maize .step').length) === 7, 'home maize button: ' + JSON.stringify(st));
  st = await clickAndState('#guideCards .guide-card.is-tomato [data-open-about]');
  ok(st.view === 'view-about' && st.tab === 'about', 'guide sources button: ' + JSON.stringify(st));
  st = await clickAndState('.tab[data-tab="home"]');
  st = await clickAndState('#view-home [data-goto="prices"][data-goto-form]');
  ok(st.view === 'view-prices' && st.focus === 'priceAmount', 'home record price: ' + JSON.stringify(st));
  await page.evaluate(() => document.querySelector('.tab[data-tab="home"]').click());
  st = await clickAndState('#view-home [data-goto="prices"][data-goto-list]');
  ok(st.view === 'view-prices' && st.tab === 'prices', 'home price history: ' + JSON.stringify(st));
  await page.evaluate(() => document.querySelector('.tab[data-tab="home"]').click());
  st = await clickAndState('#view-home [data-goto="surplus"]');
  ok(st.view === 'view-surplus' && st.focus === 'surplusFood', 'home post food: ' + JSON.stringify(st));
  await page.evaluate(() => document.querySelector('.tab[data-tab="about"]').click());
  st = await clickAndState('#view-about [data-open-save]');
  ok(st.view === 'view-save', 'about save button: ' + JSON.stringify(st));
  st = await clickAndState('#view-save [data-open-home]');
  ok(st.view === 'view-home' && st.tab === 'home', 'save back to home: ' + JSON.stringify(st));

  // Surplus: wrong phone, valid post, home count, collect, remove confirm (dialog index handling: first dialog was delete-cancel).
  await page.evaluate(() => document.querySelector('.tab[data-tab="surplus"]').click());
  await page.click('#surplusForm button[type="submit"]');
  await setField(page, 'surplusFood', 'Nyanya');
  await setField(page, 'surplusQty', 'kreti 2');
  await setField(page, 'surplusPlace', 'Wote');
  await setField(page, 'surplusPhone', '123');
  await page.click('#surplusForm button[type="submit"]');
  let sur = await page.evaluate(() => ({ phone: document.getElementById('surplusPhoneError').textContent.trim(), food: document.getElementById('surplusFoodError').textContent.trim(), cards: document.querySelectorAll('#surplusList .surplus-card').length }));
  ok(sur.phone === S.surplus.errPhone && sur.food === '' && sur.cards === 0, 'surplus wrong phone: ' + JSON.stringify(sur));
  out.counts.priceInputs++;
  await setField(page, 'surplusPhone', '0712345678');
  await page.click('#surplusForm button[type="submit"]');
  await sleep(150);
  const surOk = await page.evaluate(() => ({ cards: document.querySelectorAll('#surplusList .surplus-card').length, status: document.getElementById('surplusStatus').textContent.trim(), home: null }));
  ok(surOk.cards === 1 && surOk.status === S.surplus.postedStatus, 'surplus post: ' + JSON.stringify(surOk));
  await page.evaluate(() => document.querySelector('.tab[data-tab="home"]').click());
  ok(await page.evaluate(() => document.getElementById('homeShareSummary').textContent.trim()) === S.home.shareCount.replace('{n}', '1'), 'home share count after post');
  await page.evaluate(() => document.querySelector('.tab[data-tab="surplus"]').click());
  await page.evaluate(() => document.querySelector('#surplusList [data-toggle-collected]').click());
  await sleep(120);
  await page.evaluate(() => document.querySelector('.tab[data-tab="home"]').click());
  const homeShareAfter = await page.evaluate(() => document.getElementById('homeShareSummary').textContent.trim());
  ok(homeShareAfter === S.home.shareEmpty, 'home share count after collect: ' + homeShareAfter);
  await page.evaluate(() => document.querySelector('.tab[data-tab="surplus"]').click());
  await page.evaluate(() => document.getElementById('collectedToggle').click());
  await sleep(100);
  dialogs.length = 0; // only the remove-post dialog should be captured below
  await page.evaluate(() => document.querySelector('#collectedList [data-remove-post]').click());
  await sleep(120);
  ok(dialogs[0] === S.surplus.confirmRemove, 'remove confirm text: ' + dialogs[0]);
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('mavuno.v1.posts') || '[]').length) === 0, 'remove post did not persist');
  await page.evaluate(() => document.querySelector('#surplusForm button[type="submit"]').click()); // no crash on empty form again
  res.dialogs = dialogs.slice();
  res.errors = bucket.errors;
  ok(bucket.errors.length === 0 && bucket.externals.length === 0, 'functional errors/externals: ' + JSON.stringify({ e: bucket.errors, x: bucket.externals }));

  // Downloads from the Save page.
  await page.evaluate(() => { document.querySelector('.tab[data-tab="about"]').click(); document.querySelector('#view-about [data-open-save]').click(); });
  fs.mkdirSync('.test-tools/dl-test', { recursive: true });
  for (const name of ['mavuno-offline.html', 'Mavuno.apk']) {
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.click(`.download-links a[href="./download/${name}"]`)]);
    const dest = path.join('.test-tools/dl-test', 'r6-' + name);
    await dl.saveAs(dest);
    out.downloads[name] = { suggested: dl.suggestedFilename(), failure: await dl.failure(), size: fs.statSync(dest).size, sha256: shaFile(dest), hashMatch: shaFile(dest) === shaFile(path.join('download', name)) };
    out.counts.downloads++;
    ok(!out.downloads[name].failure && out.downloads[name].hashMatch, 'download mismatch ' + name + ': ' + JSON.stringify(out.downloads[name]));
  }
  await ctx.close();
  out.functional = res;
}

/* ---------- Per-language sweep: 7 x 3 widths x 3 sizes x 6 views ---------- */
async function perLanguageSweep(browser) {
  out.sweep = {};
  for (const lang of LANGS) {
    const ctx = await makeCtx(browser, 320, 568);
    await ctx.addInitScript({ content: seedScript(lang, 'normal', true) });
    const page = await ctx.newPage();
    const bucket = { errors: [], externals: [] };
    watch(page, bucket);
    const dialogs = [];
    page.on('dialog', d => { dialogs.push(d.message()); d.dismiss(); });
    await page.goto(BASE, { waitUntil: 'load' });
    await page.waitForTimeout(250);
    await pageHelpers(page);
    const langRes = { smallTargets: [], missingIcons: [] };
    for (const [W, H] of WIDTHS) {
      await page.setViewportSize({ width: W, height: H });
      await page.waitForTimeout(50);
      for (const size of SIZES) {
        await setSize(page, size);
        for (const view of VIEWS) {
          await gotoView(page, view);
          const vs = await page.evaluate(([l, v]) => mavViewState(l, v, true), [lang, view]);
          const top = await page.evaluate(() => {
            const r = s => document.querySelector(s).getBoundingClientRect();
            const brand = r('.brand'), lt = r('#langToggle'), aa = r('#textSizeToggle'), bar = r('.topbar'), tb = r('.tabbar');
            return {
              barH: Math.round(bar.height), lt: [Math.round(lt.width), Math.round(lt.height)], aa: [Math.round(aa.width), Math.round(aa.height)],
              noOverlap: brand.right <= lt.left + 0.5, ltVisible: lt.left >= 0 && lt.right <= innerWidth && lt.top >= 0 && lt.bottom <= innerHeight,
              aaVisible: aa.left >= 0 && aa.right <= innerWidth && aa.top >= 0 && aa.bottom <= innerHeight,
              tabbarVisible: tb.bottom <= innerHeight && tb.top >= innerHeight - 100, langCurrent: document.getElementById('langCurrent').textContent.trim(),
              htmlLang: document.documentElement.lang, sizeAttr: document.documentElement.getAttribute('data-text-size')
            };
          });
          out.counts.langWidthSizeView++;
          ok(vs.h1.length > 0 && !vs.data.length && !vs.bad.length && !vs.icons.length && vs.layout.docOverflow <= 0 && !vs.layout.offenders.length,
            `${lang} ${W} ${size} ${view}: ` + JSON.stringify({ h1: vs.h1, data: vs.data, bad: vs.bad, icons: vs.icons, layout: vs.layout }));
          ok(top.barH <= 62 && top.noOverlap && top.ltVisible && top.aaVisible && top.tabbarVisible && top.lt[0] >= 44 && top.lt[1] >= 44 && top.aa[0] >= 44 && top.aa[1] >= 44 && top.langCurrent === NATIVE[lang] && top.htmlLang === lang && top.sizeAttr === size,
            `${lang} ${W} ${size} ${view} top: ` + JSON.stringify(top));
        }
        if (size === 'normal' && W === 320) {
          for (const view of VIEWS) {
            await gotoView(page, view);
            const small = await page.evaluate(() => mavTapTargets());
            const miss = await page.evaluate(() => mavMissingIcons());
            small.forEach(x => langRes.smallTargets.push(view + ':' + x));
            miss.forEach(x => langRes.missingIcons.push(view + ':' + x));
          }
        }
      }
      await setSize(page, 'normal');
    }
    // Welcome + modal tap targets and draft labels at 320 (fresh context) for this language.
    {
      const wctx = await makeCtx(browser, 320, 568);
      const wpage = await wctx.newPage();
      await wpage.goto(BASE, { waitUntil: 'load' });
      await wpage.waitForTimeout(200);
      await wpage.evaluate(l => { document.querySelector('#welcomeLangs .lang-choice[data-lang="' + l + '"]').click(); }, lang);
      const w = await wpage.evaluate(() => {
        const S = window.STRINGS[document.documentElement.lang];
        const choices = Array.from(document.querySelectorAll('#welcomeLangs .lang-choice')).map(b => { const r = b.getBoundingClientRect(); return { l: b.getAttribute('data-lang'), w: Math.round(r.width), h: Math.round(r.height) }; });
        const start = document.getElementById('welcomeStart').getBoundingClientRect();
        const title = document.getElementById('welcomeTitle').textContent.trim();
        const pts = Array.from(document.querySelectorAll('.welcome-points li [data-i18n]')).map(e => e.textContent.trim());
        return { choices, start: { h: Math.round(start.height), bottom: Math.round(start.bottom) }, overflow: document.documentElement.scrollWidth - innerWidth, title, wantTitle: S.welcome.title, pts, wantPts: [S.welcome.point1, S.welcome.point2, S.welcome.point3], startLabel: document.getElementById('welcomeStart').textContent.trim(), wantStart: S.welcome.start };
      });
      ok(w.choices.every(c => c.h >= 48 && c.w >= 44) && w.start.h >= 48 && w.start.bottom <= 568 && w.overflow === 0 && w.title === w.wantTitle && JSON.stringify(w.pts) === JSON.stringify(w.wantPts) && w.startLabel === w.wantStart,
        'welcome layout ' + lang + ': ' + JSON.stringify(w));
      await wpage.click('#welcomeStart');
      await wpage.waitForTimeout(200);
      await wpage.click('#langToggle');
      const modal = await wpage.evaluate(() => {
        const S = window.STRINGS[document.documentElement.lang];
        return { pills: document.querySelectorAll('#langList .lang-draft').length, pillText: Array.from(document.querySelectorAll('#langList .lang-draft')).map(e => e.textContent.trim()), wantPill: S.langPicker.draft, note: document.querySelector('#langModal .modal-note').textContent.trim(), wantNote: S.langPicker.draftNote, overflow: document.documentElement.scrollWidth - innerWidth };
      });
      ok(modal.pills === 5 && modal.pillText.every(t => t === modal.wantPill) && modal.note === modal.wantNote && modal.overflow === 0, 'modal draft labels ' + lang + ': ' + JSON.stringify(modal));
      await wpage.evaluate(src => { (0, eval)(src); }, PAGE_HELPERS);
      const small = await wpage.evaluate(() => mavTapTargets());
      ok(small.length === 0, 'modal tap targets ' + lang + ': ' + JSON.stringify(small));
      out.counts.welcome++;
      await wctx.close();
    }
    await page.setViewportSize({ width: 360, height: 640 });
    // Dynamic strings + wrong input per language.
    await gotoView(page, 'prices');
    await page.evaluate(() => document.querySelector('#priceForm button[type="submit"]').click());
    const dyn = await page.evaluate(() => {
      const S = window.STRINGS[document.documentElement.lang];
      return { m: document.getElementById('priceMarketError').textContent.trim(), wm: S.prices.errMarket, p: document.getElementById('priceAmountError').textContent.trim(), wp: S.prices.errPrice };
    });
    await setField(page, 'priceMarket', 'Nakuru');
    await setField(page, 'priceAmount', '45oo');
    await page.evaluate(() => document.querySelector('#priceForm button[type="submit"]').click());
    const dynLetters = await page.evaluate(() => ({ got: document.getElementById('priceAmountError').textContent.trim(), want: window.STRINGS[document.documentElement.lang].prices.errPriceNumber }));
    await setField(page, 'priceAmount', '999999999999');
    await page.evaluate(() => document.querySelector('#priceForm button[type="submit"]').click());
    const dynHuge = await page.evaluate(() => ({ got: document.getElementById('priceAmountError').textContent.trim(), want: window.STRINGS[document.documentElement.lang].prices.errPriceHigh }));
    await setField(page, 'priceAmount', '3000');
    await setField(page, 'priceDate', '2999-01-01');
    await page.evaluate(() => document.querySelector('#priceForm button[type="submit"]').click());
    const dynDate = await page.evaluate(() => ({ got: document.getElementById('priceDateError').textContent.trim(), want: window.STRINGS[document.documentElement.lang].prices.errDate }));
    await setField(page, 'priceDate', '2025-01-12');
    const dynOk = dyn.m === dyn.wm && dyn.p === dyn.wp && dynLetters.got === dynLetters.want && dynHuge.got === dynHuge.want && dynDate.got === dynDate.want;
    ok(dynOk, lang + ' dynamic input errors: ' + JSON.stringify({ dyn, dynLetters, dynHuge, dynDate }));
    out.counts.dynamicLang++;
    await gotoView(page, 'about');
    const aboutDyn = await page.evaluate(() => {
      const S = window.STRINGS[document.documentElement.lang];
      const draft = ['ki', 'luo', 'kam', 'bxk', 'so'].indexOf(document.documentElement.lang) !== -1;
      return { got: document.getElementById('draftNoticeText').textContent.trim(), want: draft ? S.about.draftNotice : S.about.draftNoticeStd, cls: document.getElementById('draftNotice').classList.contains('is-draft'), draft };
    });
    ok(aboutDyn.got === aboutDyn.want && aboutDyn.cls === aboutDyn.draft, lang + ' about draft notice: ' + JSON.stringify(aboutDyn));
    await gotoView(page, 'prices');
    dialogs.length = 0;
    await page.evaluate(() => document.querySelector('.price-card [data-delete-price]').click());
    await sleep(60);
    await gotoView(page, 'surplus');
    await page.evaluate(() => document.querySelector('#surplusList [data-remove-post]').click());
    await sleep(60);
    const wants = await page.evaluate(() => ({ del: window.STRINGS[document.documentElement.lang].prices.confirmDelete, rem: window.STRINGS[document.documentElement.lang].surplus.confirmRemove }));
    ok(dialogs[0] === wants.del && dialogs[1] === wants.rem, lang + ' confirm dialogs: ' + JSON.stringify({ dialogs, wants }));
    ok(langRes.smallTargets.length === 0, lang + ' tap targets < 44px: ' + JSON.stringify(langRes.smallTargets.slice(0, 8)));
    ok(langRes.missingIcons.length === 0, lang + ' actions missing icons: ' + JSON.stringify(langRes.missingIcons.slice(0, 8)));
    ok(bucket.errors.length === 0 && bucket.externals.length === 0, lang + ' errors/externals: ' + JSON.stringify({ e: bucket.errors, x: bucket.externals }));
    langRes.dialogs = dialogs.slice(0, 2);
    langRes.smallTargets = Array.from(new Set(langRes.smallTargets));
    langRes.missingIcons = Array.from(new Set(langRes.missingIcons));
    out.sweep[lang] = { widths: WIDTHS.length, sizes: SIZES.length, views: VIEWS.length, smallTargets: langRes.smallTargets, missingIcons: langRes.missingIcons };
    await ctx.close();
  }
}

/* ---------- Contrast ---------- */
const r5src = fs.readFileSync(path.join(process.cwd(), '.test-tools', 'r5-check.js'), 'utf8');
const CONTRAST_FN = require('node:vm').runInNewContext(r5src.match(/const CONTRAST_FN = (`[\s\S]*?`);/)[1]);
async function contrastPass(browser) {
  out.contrast = {};
  {
    const ctx = await makeCtx(browser, 320, 568);
    const page = await ctx.newPage();
    await page.goto(BASE, { waitUntil: 'load' });
    await page.waitForTimeout(200);
    await page.evaluate(src => { (0, eval)(src); }, CONTRAST_FN);
    const r = await page.evaluate(() => { const c = mavContrast(); c.collect(); return c.result(); });
    out.contrast.welcome = { min: r.min, failures: r.failures.length, topbarRatio: r.topbarRatio };
    ok(r.failures.length === 0, 'welcome contrast: ' + JSON.stringify(r.failures.slice(0, 5)));
    await ctx.close();
  }
  for (const lang of LANGS) {
    const ctx = await makeCtx(browser, 360, 740);
    await ctx.addInitScript({ content: seedScript(lang, 'normal', true) });
    const page = await ctx.newPage();
    await page.goto(BASE, { waitUntil: 'load' });
    await page.waitForTimeout(200);
    await page.evaluate(src => { (0, eval)(src); }, CONTRAST_FN);
    const r = await page.evaluate(() => {
      const c = mavContrast();
      for (const tab of ['home', 'prices', 'surplus', 'about']) { document.querySelector('.tab[data-tab="' + tab + '"]').click(); c.collect(); }
      document.querySelector('.tab[data-tab="about"]').click(); document.querySelector('#view-about [data-open-save]').click(); c.collect();
      document.querySelector('.tab[data-tab="home"]').click(); document.querySelector('#view-home [data-open-guide-crop="maize"]').click(); c.collect();
      document.querySelector('.tab[data-tab="about"]').click(); document.getElementById('langToggle').click(); c.collect();
      return c.result();
    });
    out.contrast[lang] = { min: r.min, failures: r.failures.length, checked: r.checked, topbarRatio: r.topbarRatio, placeholderRatio: r.placeholderRatio };
    out.counts.contrastView++;
    ok(r.failures.length === 0 && r.topbarRatio >= 4.5 && r.placeholderRatio >= 4.5, 'contrast ' + lang + ': ' + JSON.stringify({ failures: r.failures.slice(0, 6), top: r.topbarRatio, ph: r.placeholderRatio }));
    await ctx.close();
  }
}

/* ---------- Offline SW reload in every language ---------- */
async function offlinePass(browser) {
  const ctx = await makeCtx(browser, 360, 740);
  await ctx.addInitScript({ content: seedScript('en', 'normal', true) });
  const page = await ctx.newPage();
  const bucket = { errors: [], externals: [] };
  watch(page, bucket);
  await page.goto(BASE, { waitUntil: 'load' });
  await page.evaluate(() => Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(r, 15000))]));
  for (let i = 0; i < 40; i++) { if (await page.evaluate(() => !!navigator.serviceWorker.controller)) break; await sleep(300); }
  const sw = await page.evaluate(async () => {
    const keys = await caches.keys();
    const name = keys[keys.length - 1];
    const cache = name ? await caches.open(name) : null;
    return { controller: !!navigator.serviceWorker.controller, keys, files: cache ? (await cache.keys()).map(r => new URL(r.url).pathname).sort() : [] };
  });
  out.sw = sw;
  ok(sw.controller && sw.keys.includes('mavuno-v7') && sw.files.length === 10 && sw.files.includes('/prices-snapshot.js'), 'SW/cache wrong: ' + JSON.stringify(sw));
  await ctx.setOffline(true);
  await page.setViewportSize({ width: 320, height: 568 });
  const results = {};
  for (const lang of LANGS) {
    await page.evaluate(code => { document.getElementById('langToggle').click(); document.querySelector('#langList .lang-choice[data-lang="' + code + '"]').click(); }, lang);
    await page.waitForTimeout(120);
    await page.reload({ waitUntil: 'load', timeout: 30000 });
    await page.waitForTimeout(250);
    await pageHelpers(page);
    const r = await page.evaluate(l => {
      const S = window.STRINGS[l];
      const out = {
        lang: document.documentElement.lang, current: document.getElementById('langCurrent').textContent.trim(),
        homeVisible: !document.getElementById('view-home').hidden, h1: document.querySelector('#view-home h1').textContent.replace(/\\s+/g, ' ').trim(), wantH1: S.home.title,
        banner: !document.getElementById('netBanner').hidden, bannerText: document.getElementById('netBanner').textContent.trim(), wantBanner: S.offlineBanner,
        refRows: document.querySelectorAll('#priceReference .ref-rows li').length,
        prices: document.querySelectorAll('.price-card').length, posts: document.querySelectorAll('#surplusList .surplus-card').length,
        sources: document.querySelectorAll('#sourcesList .source-card').length, online: navigator.onLine,
        draftOk: (function () { const d = ['ki', 'luo', 'kam', 'bxk', 'so'].indexOf(l) !== -1; return document.getElementById('draftNoticeText').textContent.trim() === (d ? S.about.draftNotice : S.about.draftNoticeStd) && document.getElementById('draftNotice').classList.contains('is-draft') === d; })()
      };
      out.bad = mavLabels(l);
      out.layouts = {};
      return out;
    }, lang);
    const layouts = {};
    for (const view of ['home', 'guide', 'prices', 'surplus', 'about']) {
      await gotoView(page, view);
      layouts[view] = await page.evaluate(() => mavLayout(innerWidth));
    }
    await gotoView(page, 'save'); layouts.save = await page.evaluate(() => mavLayout(innerWidth));
    await page.evaluate(() => { while (document.documentElement.getAttribute('data-text-size') !== 'xlarge') document.getElementById('textSizeToggle').click(); });
    const xl = {};
    for (const view of VIEWS) {
      if (view === 'save') { await page.evaluate(() => { document.querySelector('.tab[data-tab="home"]').click(); document.querySelector('#view-home [data-open-guide-crop="maize"]').click(); }); }
      await gotoView(page, view);
      xl[view] = await page.evaluate(() => mavLayout(innerWidth));
    }
    await page.evaluate(() => { document.getElementById('textSizeToggle').click(); document.getElementById('textSizeToggle').click(); });
    await gotoView(page, 'home');
    out.counts.offlineLang++;
    results[lang] = { lang: r.lang, h1: r.h1, banner: r.bannerText, refRows: r.refRows, prices: r.prices, posts: r.posts, sources: r.sources };
    ok(r.homeVisible && r.lang === lang && r.current === NATIVE[lang] && r.h1 === r.wantH1 && r.banner && r.bannerText === r.wantBanner && r.online === false && r.refRows === 6 && r.prices === 2 && r.posts === 1 && r.sources === 10 && r.draftOk && !r.bad.length,
      'offline reload ' + lang + ': ' + JSON.stringify(r));
    Object.entries(layouts).forEach(([v, l]) => ok(l.docOverflow <= 0 && !l.offenders.length, `offline layout ${lang} ${v}: ` + JSON.stringify(l)));
    Object.entries(xl).forEach(([v, l]) => ok(l.docOverflow <= 0 && !l.offenders.length, `offline xlarge layout ${lang} ${v}: ` + JSON.stringify(l)));
  }
  out.offline = results;
  await ctx.setOffline(false);
  ok(bucket.errors.length === 0 && bucket.externals.length === 0, 'offline errors/externals: ' + JSON.stringify({ e: bucket.errors, x: bucket.externals }));
  await ctx.close();
}

/* ---------- Single-file offline HTML for every language ---------- */
async function singleFilePass(browser) {
  const fileUrl = 'file://' + path.resolve('download/mavuno-offline.html');
  const ctx = await makeCtx(browser, 320, 568);
  const page = await ctx.newPage();
  const bucket = { errors: [], externals: [] };
  watch(page, bucket);
  const fileReqs = [];
  page.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) fileReqs.push(r.url()); });
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  const first = await page.evaluate(() => ({ welcome: !document.getElementById('welcome').hidden, choices: document.querySelectorAll('#welcomeLangs .lang-choice').length, startH: Math.round(document.getElementById('welcomeStart').getBoundingClientRect().height), overflow: document.documentElement.scrollWidth - innerWidth, sw: 'serviceWorker' in navigator }));
  ok(first.welcome && first.choices === 7 && first.startH >= 48 && first.overflow === 0, 'single-file welcome: ' + JSON.stringify(first));
  await page.evaluate(() => { document.querySelector('#welcomeLangs .lang-choice[data-lang="so"]').click(); document.getElementById('welcomeStart').click(); });
  await page.waitForTimeout(200);
  const results = {};
  for (const lang of LANGS) {
    await page.evaluate(code => {
      if (!document.getElementById('welcome').hidden) { document.querySelector('#welcomeLangs .lang-choice[data-lang="' + code + '"]').click(); document.getElementById('welcomeStart').click(); }
      else if (document.documentElement.lang !== code) { document.getElementById('langToggle').click(); document.querySelector('#langList .lang-choice[data-lang="' + code + '"]').click(); }
    }, lang);
    await page.waitForTimeout(150);
    const beforeReload = await page.evaluate(() => document.documentElement.lang);
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(250);
    await pageHelpers(page);
    const r = await page.evaluate(l => ({
      welcomeHidden: document.getElementById('welcome').hidden, lang: document.documentElement.lang, storedLang: localStorage.getItem('mavuno.v1.lang'),
      isFileClass: document.documentElement.classList.contains('is-file'), audio: document.querySelectorAll('audio').length,
      fileNote: getComputedStyle(document.querySelector('.file-note')).display !== 'none' && document.querySelector('.file-note').textContent.trim() === window.STRINGS[l].save.fileNote,
      httpHidden: getComputedStyle(document.querySelector('.download-links')).display === 'none',
      homeVisible: !document.getElementById('view-home').hidden
    }), lang);
    ok(r.welcomeHidden && beforeReload === lang && r.lang === lang && r.storedLang === lang && r.isFileClass && r.audio === 0 && r.fileNote && r.httpHidden && r.homeVisible, 'single-file ' + lang + ' state: ' + JSON.stringify(r));
    for (const view of VIEWS) {
      await gotoView(page, view);
      const vs = await page.evaluate(([l, v]) => mavViewState(l, v, false), [lang, view]);
      out.counts.singleFileView++;
      ok(vs.h1.length > 0 && !vs.data.length && !vs.bad.length && !vs.icons.length && vs.layout.docOverflow <= 0 && !vs.layout.offenders.length, `single-file ${lang} ${view}: ` + JSON.stringify({ data: vs.data, bad: vs.bad, icons: vs.icons, layout: vs.layout }));
    }
    await setSize(page, 'xlarge');
    const xlMax = { m: 0 };
    for (const view of VIEWS) {
      await gotoView(page, view);
      const l = await page.evaluate(() => mavLayout(innerWidth));
      if (l.docOverflow > xlMax.m) xlMax.m = l.docOverflow;
      ok(l.docOverflow <= 0 && !l.offenders.length, `single-file xlarge ${lang} ${view}: ` + JSON.stringify(l));
    }
    await setSize(page, 'normal');
    await gotoView(page, 'home');
    results[lang] = { lang: r.lang, fileNote: r.fileNote, httpHidden: r.httpHidden, xlargeMax: xlMax.m };
  }
  // Data entry inside the file, no server.
  await page.evaluate(() => {
    document.getElementById('langToggle').click(); document.querySelector('#langList .lang-choice[data-lang="sw"]').click();
  });
  await gotoView(page, 'prices');
  await setField(page, 'priceMarket', 'Nakuru');
  await setField(page, 'priceAmount', '4500');
  await page.evaluate(() => document.querySelector('#priceForm button[type="submit"]').click());
  await sleep(150);
  const fileData = await page.evaluate(() => ({ cards: document.querySelectorAll('.price-card').length, big: document.querySelector('.price-card .price-big') ? document.querySelector('.price-card .price-big').textContent.trim() : '', perkg: document.querySelector('.price-card .price-perkg') ? document.querySelector('.price-card .price-perkg').textContent.trim() : '', market: document.querySelector('.price-card h3') ? document.querySelector('.price-card h3').textContent.trim() : '', unit: document.querySelector('.price-card .price-unit') ? document.querySelector('.price-card .price-unit').textContent.trim() : '' }));
  ok(fileData.cards === 1 && fileData.big === 'KSh 4,500' && fileData.perkg.includes('KSh 50') && fileData.market === 'Nakuru', 'single-file price save: ' + JSON.stringify(fileData));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(250);
  await gotoView(page, 'prices');
  const persisted = await page.evaluate(() => ({ cards: document.querySelectorAll('.price-card').length, big: document.querySelector('.price-card .price-big') ? document.querySelector('.price-card .price-big').textContent.trim() : '', refRows: document.querySelectorAll('#priceReference .ref-rows li').length }));
  ok(persisted.cards === 1 && persisted.big === 'KSh 4,500' && persisted.refRows === 6, 'single-file price persistence: ' + JSON.stringify(persisted));
  await gotoView(page, 'home');
  const homeLine = await page.evaluate(() => document.getElementById('homePriceSummary').textContent.replace(/\s+/g, ' ').trim());
  ok(homeLine.includes('KSh 4,500'), 'single-file home summary: ' + homeLine);
  out.singleFile = results;
  out.singleFileData = { fileData, persisted, homeLine };
  out.singleFileRequests = fileReqs;
  ok(fileReqs.length === 0 && bucket.errors.length === 0 && bucket.externals.length === 0, 'single-file requests/errors: ' + JSON.stringify({ r: fileReqs, e: bucket.errors, x: bucket.externals }));
  await ctx.close();
}

/* ---------- Storage full, corrupt data, blocked storage ---------- */
async function storagePass(browser) {
  const res = {};
  const ctx = await makeCtx(browser, 360, 740);
  await ctx.addInitScript({ content: seedScript('en', 'normal', true) });
  const page = await ctx.newPage();
  const bucket = { errors: [], externals: [] };
  watch(page, bucket);
  const dialogs = [];
  page.on('dialog', d => { dialogs.push(d.message()); d.accept(); });
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(250);
  const S = await page.evaluate(() => window.STRINGS.en);
  // Simulate a full phone: localStorage.setItem throws QuotaExceededError.
  await page.evaluate(() => {
    window.__origSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function () { const e = new DOMException('quota', 'QuotaExceededError'); throw e; };
  });
  await gotoView(page, 'prices');
  await setField(page, 'priceMarket', 'Nakuru');
  await setField(page, 'priceAmount', '3900');
  await page.evaluate(() => document.querySelector('#priceForm button[type="submit"]').click());
  await sleep(80);
  const fullPrice = await page.evaluate(() => ({ err: document.getElementById('priceFormError').textContent.trim(), hidden: document.getElementById('priceFormError').hidden, cards: document.querySelectorAll('.price-card').length, statusHidden: document.getElementById('priceStatus').hidden }));
  res.fullPrice = fullPrice;
  ok(!fullPrice.hidden && fullPrice.err === S.prices.savedFail && fullPrice.cards === 2 && fullPrice.statusHidden, 'storage-full price: ' + JSON.stringify(fullPrice));
  out.counts.storage++;
  await gotoView(page, 'surplus');
  await page.evaluate(() => {
    function set(id, v) { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }
    set('surplusFood', 'Maize'); set('surplusQty', '1 bag'); set('surplusPlace', 'Wote'); set('surplusPhone', '0712345678');
    document.querySelector('#surplusForm button[type="submit"]').click();
  });
  await sleep(80);
  const fullSurplus = await page.evaluate(() => ({ err: document.getElementById('surplusFormError').textContent.trim(), hidden: document.getElementById('surplusFormError').hidden, cards: document.querySelectorAll('#surplusList .surplus-card').length }));
  ok(!fullSurplus.hidden && fullSurplus.err === S.surplus.savedFail && fullSurplus.cards === 1, 'storage-full surplus: ' + JSON.stringify(fullSurplus));
  out.counts.storage++;
  await page.evaluate(() => document.querySelector('#surplusList [data-toggle-collected]').click());
  await sleep(80);
  const fullToggle = await page.evaluate(() => ({ toast: document.getElementById('toast').textContent.trim(), cards: document.querySelectorAll('#surplusList .surplus-card').length }));
  ok(fullToggle.toast === S.common.storageError && fullToggle.cards === 1, 'storage-full collect: ' + JSON.stringify(fullToggle));
  out.counts.storage++;
  await gotoView(page, 'prices');
  await page.evaluate(() => document.querySelector('.price-card [data-delete-price]').click());
  await sleep(80);
  const fullDelete = await page.evaluate(() => ({ toast: document.getElementById('toast').textContent.trim(), cards: document.querySelectorAll('.price-card').length }));
  ok(fullDelete.toast === S.common.storageError && fullDelete.cards === 2, 'storage-full delete: ' + JSON.stringify(fullDelete));
  out.counts.storage++;
  // Language change still works for this visit when storage is full.
  await page.evaluate(() => { document.getElementById('langToggle').click(); document.querySelector('#langList .lang-choice[data-lang="sw"]').click(); });
  await sleep(100);
  const langFull = await page.evaluate(() => ({ lang: document.documentElement.lang, priceErr: window.STRINGS.sw.prices.savedFail }));
  ok(langFull.lang === 'sw', 'language switch under full storage: ' + JSON.stringify(langFull));
  await page.evaluate(() => { Storage.prototype.setItem = window.__origSetItem; });
  ok(bucket.errors.length === 0, 'storage-full errors: ' + JSON.stringify(bucket.errors));

  // Corrupt or hostile stored data is ignored, not rendered or crashed on.
  await page.evaluate(() => {
    const bad = [
      { id: 'x1', crop: 'maize', unit: 'bag90', market: 'Huge', price: 999999999, date: '2025-01-01', enteredAt: 1 },
      { id: 'x2', crop: 'maize', unit: 'bag90', market: 'Neg', price: -50, date: '2025-01-01', enteredAt: 2 },
      { id: 'x3', crop: 'banana', unit: 'kg', market: 'BadCrop', price: 50, date: '2025-01-01', enteredAt: 3 },
      { id: 'x4', crop: 'maize', unit: 'bag90', market: 'BadDate', price: 3000, date: '2025-13-45', enteredAt: 4 },
      { id: 'x5', crop: 'maize', unit: 'bag90', market: 'Good', price: 3400, date: '2025-02-02', enteredAt: 5 },
      null, 'text', 42
    ];
    localStorage.setItem('mavuno.v1.prices', JSON.stringify(bad));
    localStorage.setItem('mavuno.v1.posts', JSON.stringify([{ id: 'sx', food: 'X', qty: '1', place: 'Y', phone: '123' }, { id: 'sy', food: 'Maize', qty: '1 bag', place: 'Wote', phone: '0712345678', postedAt: 1766000000000, collected: false }]));
  });
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(250);
  await gotoView(page, 'prices');
  const corrupt = await page.evaluate(() => ({ cards: document.querySelectorAll('.price-card').length, market: document.querySelector('.price-card h3') ? document.querySelector('.price-card h3').textContent.trim() : '', big: document.querySelector('.price-card .price-big') ? document.querySelector('.price-card .price-big').textContent.trim() : '', posts: document.querySelectorAll('#surplusList .surplus-card').length }));
  res.corrupt = corrupt;
  ok(corrupt.cards === 1 && corrupt.market === 'Good' && corrupt.big === 'KSh 3,400' && corrupt.posts === 1, 'corrupt data handling: ' + JSON.stringify(corrupt));
  out.counts.storage++;
  await page.evaluate(() => { localStorage.setItem('mavuno.v1.prices', '{not json'); localStorage.setItem('mavuno.v1.posts', '"nope"'); });
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(200);
  const broken = await page.evaluate(() => ({ home: !document.getElementById('view-home').hidden, priceSummary: document.getElementById('homePriceSummary').textContent.trim(), cards: document.querySelectorAll('#priceList .price-card').length }));
  ok(broken.home && broken.cards === 0, 'broken JSON handled: ' + JSON.stringify(broken));
  out.counts.storage++;
  ok(bucket.errors.length === 0, 'corrupt data errors: ' + JSON.stringify(bucket.errors));
  await ctx.close();

  // getItem/setItem both throw from the very start (private mode / broken storage).
  const ctx2 = await makeCtx(browser, 360, 640);
  await ctx2.addInitScript({ content: "(() => { Storage.prototype.getItem = function () { throw new Error('blocked'); }; Storage.prototype.setItem = function () { throw new Error('blocked'); }; })();" });
  const page2 = await ctx2.newPage();
  const bucket2 = { errors: [], externals: [] };
  watch(page2, bucket2);
  page2.on('dialog', d => d.accept());
  await page2.goto(BASE, { waitUntil: 'load' });
  await page2.waitForTimeout(250);
  const noStore = await page2.evaluate(() => ({ welcome: !document.getElementById('welcome').hidden, choices: document.querySelectorAll('#welcomeLangs .lang-choice').length }));
  ok(noStore.welcome && noStore.choices === 7, 'blocked storage welcome: ' + JSON.stringify(noStore));
  await page2.click('#welcomeStart');
  await page2.waitForTimeout(200);
  const noStoreHome = await page2.evaluate(() => ({ home: !document.getElementById('view-home').hidden, cards: document.querySelectorAll('.home-card').length }));
  ok(noStoreHome.home && noStoreHome.cards === 3, 'blocked storage start: ' + JSON.stringify(noStoreHome));
  await page2.evaluate(() => document.querySelector('.tab[data-tab="prices"]').click());
  await setField(page2, 'priceMarket', 'Nakuru');
  await setField(page2, 'priceAmount', '3200');
  await page2.evaluate(() => document.querySelector('#priceForm button[type="submit"]').click());
  await sleep(80);
  const noStoreSave = await page2.evaluate(() => ({ err: document.getElementById('priceFormError').textContent.trim(), want: window.STRINGS.en.prices.savedFail, cards: document.querySelectorAll('.price-card').length }));
  ok(noStoreSave.err === noStoreSave.want && noStoreSave.cards === 0, 'blocked storage save: ' + JSON.stringify(noStoreSave));
  out.counts.storage++;
  ok(bucket2.errors.length === 0, 'blocked storage errors: ' + JSON.stringify(bucket2.errors));
  res.blocked = { noStore, noStoreHome, noStoreSave };
  await ctx2.close();
  out.storage = res;
}

/* ---------- Small, slow phone profile (emulated) ---------- */
async function slowPhonePass(browser) {
  const PROFILE = {
    width: 360, height: 640, ua: 'Mozilla/5.0 (Linux; Android 8.0.0; SM-G930F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/80.0.3987.132 Mobile Safari/537.36',
    deviceMemoryGB: 1, cores: 2, cpuThrottle: 6, downKbps: 400, upKbps: 400, rttMs: 400,
    note: 'Emulated in Chromium: 360x640 viewport, Android 8 WebView user agent, navigator.deviceMemory=1 GB and hardwareConcurrency=2 overrides, 6x CPU throttle, 3G network (400 kbps, 400 ms RTT). Real 1 GB RAM phone behaviour is not identical.'
  };
  const ctx = await browser.newContext({ viewport: { width: PROFILE.width, height: PROFILE.height }, isMobile: true, hasTouch: true, locale: 'en-KE', userAgent: PROFILE.ua, acceptDownloads: true });
  await ctx.addInitScript({ content: "Object.defineProperty(navigator,'deviceMemory',{get:function(){return 1;}}); Object.defineProperty(navigator,'hardwareConcurrency',{get:function(){return 2;}}); try { localStorage.setItem('mavuno.v1.welcome','1'); localStorage.setItem('mavuno.v1.lang','en'); } catch(e){}" });
  const page = await ctx.newPage();
  const bucket = { errors: [], externals: [] };
  watch(page, bucket);
  const client = await ctx.newCDPSession(page);
  await client.send('Network.enable');
  await client.send('Network.emulateNetworkConditions', { offline: false, latency: PROFILE.rttMs, downloadThroughput: Math.round(PROFILE.downKbps * 1024 / 8), uploadThroughput: Math.round(PROFILE.upKbps * 1024 / 8), connectionType: 'cellular3g' });
  await client.send('Emulation.setCPUThrottlingRate', { rate: PROFILE.cpuThrottle });
  const t0 = Date.now();
  await page.goto(BASE, { waitUntil: 'load', timeout: 120000 });
  const loadMs = Date.now() - t0;
  await page.waitForSelector('#view-home .home-card', { state: 'visible', timeout: 30000 });
  const homeMs = Date.now() - t0;
  const perf = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0] || {};
    const res = performance.getEntriesByType('resource').map(r => ({ name: new URL(r.name).pathname, transfer: r.transferSize, decoded: r.decodedBodySize, encoded: r.encodedBodySize, duration: r.duration }));
    return { dcl: Math.round(nav.domContentLoadedEventEnd || 0), load: Math.round(nav.loadEventEnd || 0), navTransfer: nav.transferSize || 0, navDecoded: nav.decodedBodySize || 0, navEncoded: nav.encodedBodySize || 0, resources: res, nodes: document.querySelectorAll('*').length, scripts: document.querySelectorAll('script[src]').length, deviceMemory: navigator.deviceMemory, cores: navigator.hardwareConcurrency, ua: navigator.userAgent };
  });
  const resBytes = perf.resources.reduce((s, r) => s + (r.decoded || r.transfer || 0), 0);
  const decodedBytes = resBytes + (perf.navDecoded || perf.navTransfer || 0);
  const transferBytes = perf.resources.reduce((s, r) => s + (r.transfer || 0), 0) + (perf.navTransfer || 0);
  const profileRes = { PROFILE, loadMs, homeMs, dclMs: perf.dcl, perfLoadMs: perf.load, decodedBytes, transferBytes, requests: 1 + perf.resources.length, resources: perf.resources.map(r => ({ name: r.name, decoded: r.decoded, transfer: r.transfer, ms: Math.round(r.duration) })), domNodes: perf.nodes, ua: perf.ua, deviceMemory: perf.deviceMemory, cores: perf.cores };
  out.counts.slowProfile++;
  ok(perf.deviceMemory === 1 && perf.cores === 2 && /Android 8/.test(perf.ua), 'profile overrides not active');
  ok(decodedBytes <= 340 * 1024, 'first load payload too big: ' + decodedBytes + ' bytes decoded');
  ok(IS_LIVE ? transferBytes <= 130 * 1024 : true, 'live transfer too big: ' + transferBytes);
  ok(homeMs <= 25000, 'app not ready in 25 s on 3G profile: ' + homeMs + ' ms');
  ok(perf.nodes < 1500, 'too many DOM nodes for cheap phone: ' + perf.nodes);
  ok(await page.evaluate(() => document.querySelectorAll('#view-home .home-card').length === 3 && document.documentElement.scrollWidth - innerWidth === 0), 'home not usable on 360 profile');

  // Interaction under throttle, then service worker caches the 10 files.
  const tClick = Date.now();
  await page.evaluate(() => { document.querySelector('[data-open-guide-crop="maize"]').click(); });
  await page.waitForFunction(() => !document.getElementById('view-guide').hidden && document.querySelectorAll('#guideCards .step').length === 13, null, { timeout: 15000 });
  profileRes.guideOpenMs = Date.now() - tClick;
  ok(profileRes.guideOpenMs < 5000, 'guide slow to open under throttle: ' + profileRes.guideOpenMs + ' ms');
  await page.evaluate(() => Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(r, 30000))]));
  for (let i = 0; i < 80; i++) { if (await page.evaluate(() => !!navigator.serviceWorker.controller)) break; await sleep(300); }
  const swReady = await page.evaluate(async () => { const keys = await caches.keys(); const c = keys.length ? await caches.open(keys[keys.length - 1]) : null; return { controller: !!navigator.serviceWorker.controller, keys, count: c ? (await c.keys()).length : 0 }; });
  profileRes.sw = swReady;
  ok(swReady.controller && swReady.keys.includes('mavuno-v7') && swReady.count === 10, 'SW not ready on slow profile: ' + JSON.stringify(swReady));

  // Fully offline reload.
  await client.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await page.evaluate(() => window.scrollTo(0, 0));
  const tOff = Date.now();
  await page.reload({ waitUntil: 'load', timeout: 60000 });
  await page.waitForSelector('#view-home .home-card', { state: 'visible', timeout: 20000 });
  profileRes.offlineReloadMs = Date.now() - tOff;
  const off = await page.evaluate(() => ({
    home: !document.getElementById('view-home').hidden, banner: !document.getElementById('netBanner').hidden, bannerText: document.getElementById('netBanner').textContent.trim(),
    refRows: document.querySelectorAll('#priceReference .ref-rows li').length, online: navigator.onLine, overflow: document.documentElement.scrollWidth - innerWidth,
    h1: document.querySelector('#view-home h1').textContent.trim()
  }));
  profileRes.offline = off;
  ok(off.home && off.banner && off.online === false && off.refRows === 6 && off.overflow === 0 && off.h1 === 'Today', 'offline reload failed: ' + JSON.stringify(off));
  ok(profileRes.offlineReloadMs <= 12000, 'offline start slow: ' + profileRes.offlineReloadMs + ' ms');
  // Price entry works offline on the slow profile.
  await gotoView(page, 'prices');
  await setField(page, 'priceMarket', 'Nakuru');
  await setField(page, 'priceAmount', '3200');
  await page.evaluate(() => document.querySelector('#priceForm button[type="submit"]').click());
  await sleep(150);
  const offSave = await page.evaluate(() => ({ cards: document.querySelectorAll('.price-card').length, big: document.querySelector('.price-card') ? document.querySelector('.price-card .price-big').textContent.trim() : '' }));
  ok(offSave.cards === 1 && offSave.big === 'KSh 3,200', 'offline price save failed: ' + JSON.stringify(offSave));
  await page.reload({ waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(300);
  await gotoView(page, 'prices');
  const offPersist = await page.evaluate(() => ({ cards: document.querySelectorAll('.price-card').length, big: document.querySelector('.price-card') ? document.querySelector('.price-card .price-big').textContent.trim() : '', home: null }));
  ok(offPersist.cards === 1 && offPersist.big === 'KSh 3,200', 'offline price did not persist: ' + JSON.stringify(offPersist));
  await client.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  ok(bucket.errors.length === 0 && bucket.externals.length === 0, 'slow profile errors/externals: ' + JSON.stringify({ e: bucket.errors, x: bucket.externals }));
  out.slowProfile = profileRes;
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  const only = process.env.R6_ONLY ? process.env.R6_ONLY.split(',') : null;
  const resultPath = process.env.R6_RESULT || (IS_LIVE ? '.test-tools/r6-live-result.json' : '.test-tools/r6-local-result.json');
  const run = async (name, fn) => {
    if (only && !only.includes(name)) return;
    const t = Date.now(); const before = out.failures.length;
    await fn(browser);
    out[`${name}Ms`] = Date.now() - t;
    const fresh = out.failures.slice(before);
    console.error(`[r6] ${name} done in ${out[`${name}Ms`]} ms; new failures: ${fresh.length}; checks passed so far: ${out.passed}/${out.checks}`);
    fresh.slice(0, 10).forEach(f => console.error('  FAIL: ' + String(f).slice(0, 500)));
    fs.writeFileSync(resultPath, JSON.stringify(out, null, 1));
  };
  await run('shell', shellCheck);
  await run('welcome', welcomePass);
  await run('functional', functionalPass);
  await run('sweep', perLanguageSweep);
  await run('contrast', contrastPass);
  await run('offline', offlinePass);
  await run('singleFile', singleFilePass);
  await run('storage', storagePass);
  await run('slow', slowPhonePass);
  await browser.close();
  out.failed = out.checks - out.passed;
  out.failureCount = out.failures.length;
  fs.writeFileSync(resultPath, JSON.stringify(out, null, 1));
  const summary = {
    base: out.base, live: out.live, checks: out.checks, passed: out.passed, failed: out.failed, failureCount: out.failureCount, failures: out.failures.slice(0, 30),
    counts: out.counts, sizes: out.sizes, apk: out.apk, downloads: out.downloads, shellCache: out.sw || (out.shell && out.shell.cacheName),
    firstRunMs: out.welcome && out.welcome.firstRunMs, slowProfile: out.slowProfile ? { loadMs: out.slowProfile.loadMs, homeMs: out.slowProfile.homeMs, decodedBytes: out.slowProfile.decodedBytes, transferBytes: out.slowProfile.transferBytes, requests: out.slowProfile.requests, domNodes: out.slowProfile.domNodes, offlineReloadMs: out.slowProfile.offlineReloadMs, guideOpenMs: out.slowProfile.guideOpenMs, resources: out.slowProfile.resources } : null,
    offlines: out.offline, singleFile: out.singleFile ? Object.keys(out.singleFile) : null, timings: Object.fromEntries(Object.entries(out).filter(([k]) => /Ms$/.test(k))), storageBlocked: out.storage && out.storage.blocked
  };
  console.log(JSON.stringify(summary, null, 1));
  process.exit(out.failures.length ? 1 : 0);
})().catch(e => { console.error('R6 CHECK ERROR', e); process.exit(1); });
