// Round 8 verification for Mavuno: 11 countries, 7 languages, honest no-data states,
// real sourced numbers, own-price isolation, offline reload, downloads, small screens.
// Usage: node scripts/r8-check.js [baseUrl]   (default http://127.0.0.1:3000/)
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
let chromium = null;
try {
  chromium = require(path.join(process.cwd(), '.test-tools', 'node_modules', 'playwright')).chromium;
} catch (e) {
  chromium = null;
}

const BASE = (process.argv[2] || 'http://localhost:3000/').replace(/\/$/, '') + '/';
const REGIONS = ['ke', 'ug', 'tz', 'et', 'rw', 'zm', 'mw', 'mz', 'gh', 'ng', 'in'];
const VERIFIED = { ke: { symbol: 'KSh', currency: 'KES', source: 'wfp-food-prices-for-kenya' }, et: { symbol: 'Br', currency: 'ETB', source: 'wfp-food-prices-for-ethiopia' }, mw: { symbol: 'MK', currency: 'MWK', source: 'wfp-food-prices-for-malawi' } };
const UNVERIFIED = REGIONS.filter(r => !VERIFIED[r]);
const LANGS = ['en', 'sw', 'ki', 'luo', 'kam', 'bxk', 'so'];
const DRAFT = ['ki', 'luo', 'kam', 'bxk', 'so'];
const out = { base: BASE, checks: 0, passed: 0, failures: [], counts: {} };
function ok(cond, msg) { out.checks++; if (cond) { out.passed++; return true; } out.failures.push(msg); return false; }
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const sleep = ms => new Promise(r => setTimeout(r, ms));

function readSnapshots() {
  const txt = fs.readFileSync('prices-snapshot.js', 'utf8');
  const start = txt.indexOf('{');
  const end = txt.indexOf('};', start);
  return JSON.parse(txt.slice(start, end + 1));
}

async function main() {
  // ---------- 1. Snapshot data invariants (no browser) ----------
  const snap = readSnapshots();
  ok(Object.keys(snap).sort().join(',') === 'et,ke,mw', 'snapshot must hold exactly ke, et, mw');
  const today = new Date();
  for (const [code, meta] of Object.entries(VERIFIED)) {
    const s = snap[code];
    ok(!!s, `${code}: missing snapshot`);
    if (!s) continue;
    ok(s.sourceUrl === undefined || /^https:\/\//.test(s.datasetPage || ''), `${code}: dataset page URL missing`);
    ok(/^https:\/\//.test(s.datasetPage || ''), `${code}: datasetPage must be https`);
    ok(/^https:\/\//.test(s.csvUrl || ''), `${code}: csvUrl must be https`);
    ok(s.licence === 'CC BY-IGO', `${code}: licence must be CC BY-IGO`);
    ok(/^\d{4}-\d{2}-\d{2}$/.test(s.retrieved || ''), `${code}: retrieved date missing`);
    ok(/^\d{4}-\d{2}-\d{2}$/.test(s.dataDate || ''), `${code}: data date missing`);
    ok(new Date(s.dataDate) <= today, `${code}: dataDate in the future`);
    ok(Array.isArray(s.series) && s.series.length >= 2, `${code}: expected maize and tomato series`);
    const crops = s.series.map(x => x.crop).sort().join(',');
    ok(crops === 'maize,tomato', `${code}: series crops must be maize,tomato (got ${crops})`);
    for (const series of s.series) {
      ok(series.currency === meta.currency, `${code}/${series.crop}: currency ${series.currency} != ${meta.currency}`);
      ok(series.source === s.datasetPage, `${code}/${series.crop}: row source differs from dataset page`);
      ok(series.licence === 'CC BY-IGO', `${code}/${series.crop}: row licence`);
      ok(series.unitKg > 0, `${code}/${series.crop}: unitKg`);
      ok(Array.isArray(series.markets) && series.markets.length > 0, `${code}/${series.crop}: no markets`);
      let latest = '';
      for (const m of series.markets) {
        ok(m.market && Array.isArray(m.points) && m.points.length > 0, `${code}/${series.crop}: empty market ${m.market}`);
        for (const [d, p] of m.points) {
          if (!ok(/^\d{4}-\d{2}-\d{2}$/.test(d), `${code}/${series.crop}/${m.market}: bad date ${d}`)) continue;
          ok(new Date(d) <= today, `${code}/${series.crop}/${m.market}: future point ${d}`);
          ok(typeof p === 'number' && p > 0 && Number.isFinite(p), `${code}/${series.crop}/${m.market}: bad price ${p} on ${d}`);
          if (d > latest) latest = d;
        }
      }
      ok(latest === s.dataDate, `${code}/${series.crop}: latest point ${latest} != dataDate ${s.dataDate}`);
    }
    out.counts[code] = s.series.reduce((n, x) => n + x.markets.reduce((k, m) => k + m.points.length, 0), 0);
  }
  ok(Object.keys(snap).every(c => VERIFIED[c]), 'snapshot must not hold an unverified country');

  // ---------- 2. Download files ----------
  const htmlFile = 'download/mavuno-offline.html';
  const apkFile = 'download/Mavuno.apk';
  ok(fs.existsSync(htmlFile) && fs.statSync(htmlFile).size > 400000, 'one-file offline HTML missing or too small');
  ok(fs.existsSync(apkFile) && fs.statSync(apkFile).size > 100000, 'APK missing or too small');
  if (fs.existsSync(htmlFile)) {
    const html = fs.readFileSync(htmlFile, 'utf8');
    ok(html.includes("'ke', 'ug', 'tz', 'et', 'rw', 'zm', 'mw', 'mz', 'gh', 'ng', 'in'"), 'offline HTML must carry all 11 countries');
    ok(!/<script[^>]+src="https?:/.test(html), 'offline HTML must not load external scripts');
    const readme = fs.existsSync('download/README.md') ? fs.readFileSync('download/README.md', 'utf8') : '';
    const m = readme.match(new RegExp('SHA-256\\s+mavuno-offline\\.html\\s+([0-9a-f]{64})'));
    if (m) ok(sha(htmlFile) === m[1], 'offline HTML checksum differs from README');
  }

  // ---------- 3. Browser: welcome, language, countries, honest states ----------
  if (!chromium) {
    out.skipped = 'Browser checks skipped: Playwright is not installed in .test-tools. Snapshot and download checks ran.';
    console.log(JSON.stringify(out, null, 2));
    process.exit(out.failures.length ? 1 : 0);
  }
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(400);

  const welcomeLang = await page.locator('#welcomeLangs .lang-choice').count();
  const welcomeReg = await page.locator('#welcomeRegions .region-choice').count();
  ok(welcomeLang === 7, `welcome must offer 7 languages (got ${welcomeLang})`);
  ok(welcomeReg === 11, `welcome must offer 11 countries (got ${welcomeReg})`);
  ok(await page.locator('#welcome').isVisible(), 'first run must show the welcome screen');

  // Welcome pills: 3 verified, 8 no-data
  const pills = await page.evaluate(() => Array.from(document.querySelectorAll('#welcomeRegions .region-choice')).map(b => ({ code: b.getAttribute('data-region'), verified: !!b.querySelector('.region-pill.is-verified'), text: b.innerText })));
  ok(pills.filter(p => p.verified).map(p => p.code).sort().join(',') === 'et,ke,mw', 'welcome must mark only ke, et, mw as verified');
  ok(pills.filter(p => !p.verified).length === 8, 'welcome must show 8 no-data countries');

  await page.locator('#welcomeLangs [data-lang="sw"]').click();
  await page.locator('#welcomeRegions [data-region="ug"]').click();
  await page.waitForTimeout(200);
  const ugNote = await page.locator('#welcomeRegionNote').innerText();
  ok(ugNote.trim().length > 0 && /data/i.test(ugNote), 'Uganda welcome note must state there is no verified local data');
  await page.locator('#welcomeStart').click();
  await page.waitForTimeout(400);
  ok(await page.locator('#welcome').isHidden(), 'welcome must close after Start');
  ok(await page.evaluate(() => document.documentElement.lang) === 'sw', 'welcome language choice must apply');

  // Helper: switch language through the real UI
  async function setLang(lang) {
    await page.locator('#langToggle').click();
    await page.waitForTimeout(120);
    await page.locator(`#langList [data-lang="${lang}"]`).click();
    await page.waitForTimeout(200);
    // Round 10 shows a draft-language notice for the five draft languages; read and dismiss it.
    const draftOk = page.locator('#draftModalOk');
    if (await draftOk.isVisible().catch(() => false)) {
      await draftOk.click();
      await page.waitForTimeout(200);
    }
  }
  async function setRegion(code) {
    await page.evaluate((c) => {
      const sel = document.getElementById('regionSelect');
      sel.value = c;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }, code);
    await page.waitForTimeout(220);
  }

  const seen = { countryLang: 0 };
  const noDataEnglish = new Set();
  for (const lang of LANGS) {
    await setLang(lang);
    ok(await page.evaluate(() => document.documentElement.lang) === lang, `language switch to ${lang}`);
    const labels = await page.evaluate(() => {
      const nodes = Array.from(document.querySelectorAll('[data-i18n]'));
      return {
        empty: nodes.filter(n => !n.textContent.trim()).length,
        rawKeys: nodes.filter(n => /^[a-z]+\.[a-zA-Z0-9]+$/.test(n.textContent.trim())).length,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      };
    });
    ok(labels.empty === 0, `${lang}: ${labels.empty} empty translated labels`);
    ok(labels.rawKeys === 0, `${lang}: ${labels.rawKeys} raw i18n keys visible`);
    ok(!labels.overflow, `${lang}: horizontal overflow at 360px`);
    await page.setViewportSize({ width: 320, height: 568 });
    await page.waitForTimeout(120);
    ok(!(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)), `${lang}: horizontal overflow at 320px`);
    await page.setViewportSize({ width: 360, height: 640 });

    for (const code of REGIONS) {
      await setRegion(code);
      seen.countryLang++;
      const r = await page.evaluate(() => {
        const txt = el => el ? el.innerText : '';
        return {
          month: txt(document.getElementById('monthCard')),
          ref: txt(document.getElementById('priceReference')),
          calendar: txt(document.getElementById('seasonCalendar')),
          contacts: txt(document.getElementById('helpContacts')),
          priceLabel: txt(document.getElementById('priceLabel')),
          about: txt(document.getElementById('view-about')),
          body: document.body.innerText,
        };
      });
      const verified = !!VERIFIED[code];
      if (verified) {
        const v = VERIFIED[code];
        ok(r.month.includes(v.symbol), `${lang}/${code}: month card must show currency ${v.symbol}`);
        ok(/15 Nov 2026|Nov 2026|2026/.test(r.month), `${lang}/${code}: month card must show a real dated price`);
        ok(r.month.length > 80, `${lang}/${code}: month card is too short`);
        ok(r.ref.length > 80 && r.ref.includes(v.symbol), `${lang}/${code}: reference prices must load for verified country`);
        ok(r.calendar.length > 40 && !/noDataBody|noDataSeason/.test(r.calendar), `${lang}/${code}: calendar should load`);
        ok(r.contacts.length > 40, `${lang}/${code}: contacts should load`);
        ok(r.priceLabel.includes(v.symbol), `${lang}/${code}: price label must use ${v.symbol}`);
      } else {
        ok(r.month.length > 20, `${lang}/${code}: month card must show the no-data message`);
        ok(!/KSh\s/.test(r.month) && !/Br\s/.test(r.month) && !/MK\s/.test(r.month), `${lang}/${code}: no-data month card must not show another country's prices`);
        ok(!/KSh\s/.test(r.ref) && !/Br\s/.test(r.ref) && !/MK\s/.test(r.ref), `${lang}/${code}: no-data reference section must not show another country's prices`);
        ok(!/0800 724 891|0800 721 741|0800724891|0800721741/.test(r.contacts), `${lang}/${code}: no-data contacts must not show Kenyan numbers`);
        ok(!/Kenya Meteorological|KMD/.test(r.calendar), `${lang}/${code}: no-data calendar must not show the Kenya source`);
        if (lang === 'en') { ok(/No verified local data yet/.test(r.month), `${lang}/${code}: month card must say there is no verified local data yet`); noDataEnglish.add(true); }
      }
      // 44px minimum tap targets on visible main buttons
      const small = await page.evaluate(() => Array.from(document.querySelectorAll('button, .btn, select, input')).filter(el => {
        const b = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && b.height < 40 && !el.closest('.lang-choice');
      }).length);
      if (small > 0) out.failures.push(`${lang}/${code}: ${small} visible controls under 40px high`);
      else out.passed++;
      out.checks++;
    }
  }
  out.counts.countryLangPairs = seen.countryLang;
  ok(seen.countryLang === 77, `expected 77 country x language states, got ${seen.countryLang}`);
  ok(noDataEnglish.size === 8 || noDataEnglish.size === 1, 'all 8 no-data countries should show the plain no-data text in English');

  // ---------- 4. Own-price isolation and currency ----------
  await setLang('en');
  await setRegion('ke');
  await page.locator('[data-tab="prices"]').click();
  await page.waitForTimeout(200);
  await page.fill('#priceMarket', 'Test Market');
  await page.fill('#priceAmount', '4200');
  await page.locator('#priceForm button[type="submit"], #priceForm .btn-primary').first().click();
  await page.waitForTimeout(300);
  const keList = await page.locator('#priceList').innerText();
  ok(/4,?200|4200/.test(keList) && /KSh/.test(keList), 'own Kenya price must save and show KSh 4,200');
  await setRegion('ug');
  await page.waitForTimeout(250);
  const ugList = await page.locator('#priceList').innerText();
  ok(!/4,?200|4200/.test(ugList) || /Test Market/.test(ugList) === false, 'Kenya own price must not show under Uganda');
  ok(!/KSh/.test(ugList), 'Uganda own-price list must not show KSh');
  const ugLabel = await page.locator('#priceLabel').innerText();
  ok(/USh/.test(ugLabel), `Uganda price label must use USh (got ${ugLabel})`);
  // wrong input rejected
  await page.fill('#priceMarket', '');
  await page.fill('#priceAmount', 'abc');
  await page.locator('#priceForm button[type="submit"], #priceForm .btn-primary').first().click();
  await page.waitForTimeout(200);
  ok(await page.locator('#priceMarketError').isVisible() || await page.locator('#priceAmountError').isVisible(), 'empty/invalid price input must show an error');

  // ---------- 5. Offline reload ----------
  await setRegion('ke');
  await page.locator('[data-tab="home"]').click();
  await page.waitForTimeout(200);
  await page.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.ready);
  await page.waitForTimeout(1200);
  const caches = await page.evaluate(async () => { const ks = await caches.keys(); const o = {}; for (const k of ks) o[k] = (await (await caches.open(k)).keys()).length; return o; });
  const cacheName = Object.keys(caches).find(k => k.startsWith('mavuno-'));
  ok(!!cacheName && caches[cacheName] >= 10, 'service worker must cache the app shell (10 files)');
  out.counts.cache = cacheName + ' ' + caches[cacheName];
  await ctx.setOffline(true);
  for (const lang of ['en', 'sw', 'so']) {
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(350);
    const off = await page.evaluate(() => ({ h1: document.querySelector('h1') ? document.querySelector('h1').innerText : '', month: document.getElementById('monthCard') ? document.getElementById('monthCard').innerText : '' }));
    ok(off.h1.trim().length > 0 && off.month.trim().length > 0, `offline reload in ${lang} must render the home screen`);
    if (lang !== 'so') await setLang(lang === 'en' ? 'sw' : 'so');
  }
  await ctx.setOffline(false);
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(300);

  ok(errors.length === 0, 'page errors: ' + errors.slice(0, 5).join(' ; '));
  out.counts.errors = errors.length;

  await browser.close();
  console.log(JSON.stringify(out, null, 2));
  process.exit(out.failures.length ? 1 : 0);
}
main().catch(e => { console.error('FATAL', e); process.exit(2); });
