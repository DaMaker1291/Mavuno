// Round 7 verification: real WFP data, KMD seasons, official contacts, month card,
// real sharing (WhatsApp/SMS/copy/QR), My Harvest, backup round trip, 7 languages,
// offline reload, one-file HTML, storage limits, small/slow phone profile, APK.
// Usage (from the repo root): source .test-tools/env.sh && node scripts/r7-check.js [baseUrl]
// Optional: R7_ONLY=data,shell,ui,share,lang,harvest,backup,sweep,contrast,offline,file,storage,slow
const path = require('node:path');
const fs = require('node:fs');
const zlib = require('node:zlib');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { chromium } = require(path.join(process.cwd(), '.test-tools', 'node_modules', 'playwright'));
const jsQR = require(path.join(process.cwd(), '.test-tools', 'node_modules', 'jsqr'));
const { PNG } = require(path.join(process.cwd(), '.test-tools', 'node_modules', 'pngjs'));
const BASE = (process.argv[2] || 'http://localhost:3000/').replace(/\/$/, '') + '/';
const ORIGIN = new URL(BASE).origin;
const IS_LIVE = /vercel\.app$/.test(new URL(BASE).hostname);
const LANGS = ['en', 'sw', 'ki', 'luo', 'kam', 'bxk', 'so'];
const DRAFT = ['ki', 'luo', 'kam', 'bxk', 'so'];
const NATIVE = { en: 'English', sw: 'Kiswahili', ki: 'Gĩkũyũ', luo: 'Dholuo', kam: 'Kikamba', bxk: 'Lubukusu', so: 'Soomaali' };
const WIDTHS = [[320, 568], [360, 640], [412, 915]];
const SIZES = ['normal', 'large', 'xlarge'];
const VIEWS = ['home', 'harvest', 'prices', 'surplus', 'guide', 'about', 'save'];
const DATASET_PAGE = 'https://data.humdata.org/dataset/wfp-food-prices-for-kenya';
const KMD_URL = 'https://meteo.go.ke/documents/105/SoC_Kenya_2023_final.pdf';
const MINISTRY_URL = 'https://kilimo.go.ke/contact-us';
const KALRO_URL = 'https://kalro.org/contact-us';
const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SEED_PRICES = [
  { id: 'pr-1', crop: 'maize', unit: 'bag90', market: 'Wote', price: 4200, size: '', date: '2026-12-01', enteredAt: 3 },
  { id: 'pr-2', crop: 'tomato', unit: 'kg', market: 'Wote', price: 120, size: '', date: '2026-12-10', enteredAt: 4 },
  { id: 'pr-3', crop: 'maize', unit: 'bag90', market: 'Wote', price: 3900, size: '', date: '2026-11-01', enteredAt: 2 }
];
const SEED_POSTS = [
  { id: 's-1', food: 'Maize', qty: '2 bags', place: 'Wote', contact: 'Mary', pickup: 'Today', phone: '0712345678', postedAt: 1766000000000, collected: false },
  { id: 's-2', food: 'Tomatoes', qty: '1 crate', place: 'Machakos', contact: '', pickup: '', phone: '0711111111', postedAt: 1765999000000, collected: true }
];
const SEED_HARVESTS = [
  { id: 'h-1', crop: 'maize', qty: 10, unit: 'bag90', date: '2026-11-20', condition: 'dry', checks: { maizeTarp: true }, createdAt: 10 }
];
const shaFile = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const shaBuf = b => crypto.createHash('sha256').update(b).digest('hex');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const out = { base: BASE, live: IS_LIVE, failures: [], passed: 0, checks: 0, counts: {}, apk: {}, sizes: {} };
function fail(m) { out.failures.push(m); }
function ok(cond, msg) {
  out.checks++;
  if (cond) { out.passed++; return true; }
  fail(msg);
  return false;
}
out.counts = { langWidthSizeView: 0, singleFileView: 0, offlineLang: 0, qr: 0, langShare: 0, contrastLang: 0, storage: 0, slowProfile: 0 };

function readSnapshot() {
  const txt = fs.readFileSync('prices-snapshot.js', 'utf8');
  return JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf(';')));
}
const SNAP = readSnapshot();
function monthsBack(iso, months) {
  const [y, m, d] = iso.split('-').map(Number);
  let total = y * 12 + (m - 1) - months;
  const ny = Math.floor(total / 12), nm = total % 12;
  const last = new Date(ny, nm + 1, 0).getDate();
  return ny + '-' + String(nm + 1).padStart(2, '0') + '-' + String(Math.min(d, last)).padStart(2, '0');
}
function trend(points, months) {
  if (!points || !points.length) return null;
  const latest = points[points.length - 1];
  const target = monthsBack(latest[0], months);
  const old = points.find(p => p[0] === target);
  if (!old || !(old[1] > 0) || !(latest[1] > 0)) return null;
  return { from: old[1], date: old[0], latest: latest[1], latestDate: latest[0], pct: ((latest[1] - old[1]) / old[1]) * 100, months };
}
function fmtPct(value) {
  if (value > 0 && value < 1) return '<1';
  const rounded = Math.round(value * 10) / 10;
  return Math.round(rounded) === rounded ? String(rounded) : rounded.toFixed(1);
}
function changeText(tr) {
  if (!tr) return 'not enough data';
  if (Math.abs(tr.pct) < 0.05) return 'no change';
  return (tr.pct > 0 ? 'up ' : 'down ') + fmtPct(Math.abs(tr.pct)) + '%';
}
function fmtDateEn(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return d + ' ' + EN_MONTHS[m - 1] + ' ' + y;
}
function fmtNumEn(v) {
  return new Intl.NumberFormat('en-KE', { maximumFractionDigits: 2 }).format(v);
}
function moneyEn(v) { return 'KSh ' + fmtNumEn(v); }
function snapshotSeries(crop) { return SNAP.series.find(s => s.crop === crop); }
function snapshotMarket(crop, market) { return snapshotSeries(crop).markets.find(m => m.market === market); }
function todayISO() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function addDaysISO(iso, days) {
  const d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

async function makeCtx(browser, w, h, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, locale: 'en-KE', acceptDownloads: true, deviceScaleFactor: 2, ...opts });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: ORIGIN }).catch(() => {});
  return ctx;
}
function watch(page, bucket) {
  page.on('pageerror', e => bucket.errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') bucket.errors.push('console: ' + m.text()); });
  page.on('request', r => { const u = r.url(); if (u.startsWith('http') && !u.startsWith(ORIGIN)) bucket.externals.push(u); });
}
function seedScript(lang, textSize, opts = {}) {
  const withData = opts.withData !== false;
  const withHarvest = opts.withHarvest === true;
  return `(() => { try {
    if (localStorage.getItem('mavuno.v1.seed')) return;
    localStorage.setItem('mavuno.v1.lang', ${JSON.stringify(lang)});
    localStorage.setItem('mavuno.v1.welcome', '1');
    localStorage.setItem('mavuno.v1.textSize', ${JSON.stringify(textSize || 'normal')});
    ${withData ? `localStorage.setItem('mavuno.v1.prices', ${JSON.stringify(JSON.stringify(SEED_PRICES))}); localStorage.setItem('mavuno.v1.posts', ${JSON.stringify(JSON.stringify(SEED_POSTS))});` : ''}
    ${withHarvest ? `localStorage.setItem('mavuno.v1.harvests', ${JSON.stringify(JSON.stringify(SEED_HARVESTS))});` : ''}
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
    await page.evaluate(() => { document.querySelector('.tab[data-tab="home"]').click(); document.querySelector('#view-home [data-open-save]').click(); });
  } else if (view === 'guide') {
    await page.evaluate(() => { document.querySelector('.tab[data-tab="home"]').click(); document.querySelector('#view-home [data-open-guide-crop="maize"]').click(); });
  } else {
    await page.evaluate(v => document.querySelector('.tab[data-tab="' + v + '"]').click(), view);
  }
  await page.waitForTimeout(20);
}
async function setField(page, id, value) {
  await page.evaluate(([i, v]) => { const el = document.getElementById(i); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, [id, value]);
}
async function toastText(page) { return await page.evaluate(() => document.getElementById('toast').textContent.trim()); }
async function decodeQr(page, selector) {
  await page.evaluate(sel => { const el = document.querySelector(sel); if (el) el.scrollIntoView({ block: 'center' }); }, selector);
  await page.waitForTimeout(80);
  const buf = await page.locator(selector).screenshot();
  const png = PNG.sync.read(buf);
  const res = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  out.counts.qr++;
  return res ? res.data : null;
}
async function installHelpers(page) {
  await page.evaluate(() => {
    window.r7Layout = function (vw) {
      const docOverflow = document.documentElement.scrollWidth - vw;
      const offenders = [];
      const bad = el => {
        if (!el || el.nodeType !== 1) return;
        if (el.matches('.copy-helper, .skip-link, script, style, noscript, option')) return;
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return;
        if (r.right > vw + 1 || r.left < -1) {
          offenders.push(el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.split(/\s+/)[0] : '') + ':' + Math.round(r.left) + '-' + Math.round(r.right));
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
    };
    window.r7Labels = function (lang) {
      const bad = [];
      const exp = key => key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), window.STRINGS[lang]);
      const norm = s => String(s).replace(/\s+/g, ' ').trim();
      document.querySelectorAll('[data-i18n]').forEach(el => {
        if (el.closest('[hidden]')) return;
        if (el.id === 'draftNoticeText') return;
        const key = el.getAttribute('data-i18n');
        const want = exp(key);
        const got = norm(el.textContent);
        if (!got || got === key || typeof want !== 'string' || got !== norm(want)) bad.push(key + ' => ' + got.slice(0, 40));
      });
      document.querySelectorAll('[data-i18n-ph]').forEach(el => {
        const key = el.getAttribute('data-i18n-ph');
        if (el.getAttribute('placeholder') !== exp(key)) bad.push('ph ' + key);
      });
      document.querySelectorAll('[data-i18n-aria]').forEach(el => {
        const key = el.getAttribute('data-i18n-aria');
        if (el.getAttribute('aria-label') !== exp(key)) bad.push('aria ' + key);
      });
      const txt = document.body.innerText || '';
      const patterns = [/\b(?:guide|prices|surplus|save|sources|common|welcome|textSize|langPicker|crops|units|unitPrice|nav|install|meta|home|about|share|harvest|backup|month|calendar|check)\.[a-zA-Z]/g, /\{(?:n|amount|date|price|name|time|size|lang|market|kg|orig|origUnit|crop|unit|qty|food|place|phone|url|done|total|from|to|condition|change|number)\}/g, /\bundefined\b/g];
      patterns.forEach(p => { const m = txt.match(p); if (m) bad.push('visible: ' + m.slice(0, 3).join(',')); });
      return Array.from(new Set(bad)).slice(0, 10);
    };
    window.r7TapTargets = function () {
      const small = [];
      const scope = document.querySelectorAll('#topbar, #main, #tabbar, #langModal');
      scope.forEach(root => {
        if (root.hidden || root.closest('[hidden]')) return;
        root.querySelectorAll('button, a[href], summary, input, select, textarea').forEach(el => {
          if (el.closest('[hidden]') || el.matches('.skip-link, .check-input')) return;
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
          if (w < 43.5 || h < 43.5) small.push((el.id ? '#' + el.id : el.tagName.toLowerCase()) + (typeof el.className === 'string' && el.className ? '.' + el.className.split(/\s+/)[0] : '') + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
        });
      });
      return small.slice(0, 8);
    };
    window.r7MissingIcons = function () {
      const missing = [];
      document.querySelectorAll('#main .btn, #main .seg-btn, #tabbar .tab').forEach(el => {
        if (el.closest('[hidden]')) return;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') return;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        if (!el.querySelector('svg')) missing.push((el.id ? '#' + el.id : el.tagName.toLowerCase()) + (typeof el.className === 'string' ? '.' + el.className.split(/\s+/)[0] : '') + '=' + el.textContent.trim().slice(0, 22));
      });
      return missing;
    };
  });
}

/* ---------- Real data and static source checks ---------- */
async function dataCheck() {
  const meta = {
    dataset: SNAP.dataset, source: SNAP.source, datasetPage: SNAP.datasetPage, licence: SNAP.licence,
    licenceUrl: SNAP.licenceUrl, retrieved: SNAP.retrieved, dataDate: SNAP.dataDate
  };
  out.snapshot = meta;
  ok(SNAP.dataset === 'Kenya - Food Prices', 'snapshot dataset title: ' + SNAP.dataset);
  ok(SNAP.source.includes('World Food Programme') && SNAP.source.includes('HDX'), 'snapshot source name missing WFP/HDX');
  ok(SNAP.datasetPage === DATASET_PAGE && SNAP.datasetPage.startsWith('https://data.humdata.org/'), 'snapshot dataset page wrong');
  ok(SNAP.licence === 'CC BY-IGO' && /CC BY-IGO/.test(SNAP.licenceName) && SNAP.licenceUrl.includes('creativecommons.org'), 'snapshot licence wrong: ' + JSON.stringify([SNAP.licence, SNAP.licenceName, SNAP.licenceUrl]));
  ok(/^\d{4}-\d{2}-\d{2}$/.test(SNAP.retrieved) && /^\d{4}-\d{2}-\d{2}$/.test(SNAP.dataDate) && SNAP.retrieved >= SNAP.dataDate, 'snapshot dates invalid');
  ok(SNAP.retrieved === '2026-12-17' && SNAP.dataDate === '2026-11-15', 'snapshot dates changed from verified HDX data: ' + SNAP.retrieved + '/' + SNAP.dataDate);
  ok(fs.statSync('prices-snapshot.js').size <= 6000, 'snapshot too large: ' + fs.statSync('prices-snapshot.js').size);
  ok(Array.isArray(SNAP.series) && SNAP.series.length === 2, 'snapshot series count');
  const expected = {
    maize: { commodity: 'Maize (white, dry)', unit: '90 kg bag', unitKg: 90, min: 1500, max: 12000, markets: { 'Eldoret town (Uasin Gishu)': { region: 'Rift Valley', n: 7, latest: 4879 }, 'Kathonzweni (Makueni)': { region: 'Eastern', n: 10, latest: 4320 }, 'Kibuye (Kisumu)': { region: 'Nyanza', n: 22, latest: 4940 } } },
    tomato: { commodity: 'Tomatoes', unit: '64 kg crate', unitKg: 64, min: 800, max: 30000, markets: { 'Eldoret town (Uasin Gishu)': { region: 'Rift Valley', n: 5, latest: 5035 }, 'Kathonzweni (Makueni)': { region: 'Eastern', n: 10, latest: 3200 }, 'Kibuye (Kisumu)': { region: 'Nyanza', n: 22, latest: 8448 } } }
  };
  let totalPoints = 0, maxPoints = 0;
  for (const code of ['maize', 'tomato']) {
    const series = snapshotSeries(code), spec = expected[code];
    ok(!!series, 'missing series ' + code);
    if (!series) continue;
    ok(series.crop === code && series.commodity === spec.commodity && series.priceType === 'Wholesale' && series.currency === 'KES' && series.unit === spec.unit && series.unitKg === spec.unitKg, 'series metadata wrong ' + code + ': ' + JSON.stringify(series && { c: series.commodity, u: series.unit, kg: series.unitKg }));
    ok(series.source === DATASET_PAGE && series.licence === 'CC BY-IGO', 'series source/licence missing ' + code);
    ok(Array.isArray(series.markets) && series.markets.length === 3, 'series markets count ' + code);
    for (const m of series.markets || []) {
      const em = spec.markets[m.market];
      ok(!!em, 'unexpected market ' + m.market);
      if (!em) continue;
      ok(typeof m.market === 'string' && m.market.length > 2 && m.region === em.region, 'market/region wrong: ' + JSON.stringify([m.market, m.region]));
      ok(Array.isArray(m.points) && m.points.length === em.n, 'point count ' + code + ' ' + m.market + ': ' + (m.points ? m.points.length : 0));
      let prev = '';
      m.points.forEach((p, idx) => {
        totalPoints++;
        const validDate = typeof p[0] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p[0]) && !isNaN(new Date(p[0] + 'T00:00:00').getTime()) && p[0] >= '2025-01-01' && p[0] <= SNAP.dataDate && p[0] > prev;
        const validPrice = typeof p[1] === 'number' && isFinite(p[1]) && p[1] >= spec.min && p[1] <= spec.max;
        if (!validDate || !validPrice || typeof m.market !== 'string' || typeof series.unit !== 'string' || typeof series.source !== 'string') fail('bad snapshot row ' + code + ' ' + m.market + ' at ' + idx + ': ' + JSON.stringify(p));
        prev = p[0];
      });
      const last = m.points[m.points.length - 1];
      ok(!!last && last[0] === SNAP.dataDate && last[1] === em.latest, 'latest row wrong ' + code + ' ' + m.market + ': ' + JSON.stringify(last));
      maxPoints = Math.max(maxPoints, m.points.length);
    }
  }
  ok(totalPoints === 76 && maxPoints === 22, 'snapshot point totals: ' + totalPoints + '/' + maxPoints);
  ok(snapshotMarket('maize', 'Kibuye (Kisumu)').points.length >= 12 && snapshotMarket('tomato', 'Kibuye (Kisumu)').points.length >= 12, 'no 12+ month real series');
  // Independent trend maths and exact-date rule (no nearest-month guessing).
  function expectTrend(crop, market, months) {
    const pts = snapshotMarket(crop, market).points;
    const latest = pts[pts.length - 1];
    const target = monthsBack(latest[0], months);
    const old = pts.find(p => p[0] === target);
    if (!old) return null;
    return ((latest[1] - old[1]) / old[1]) * 100;
  }
  const trendSpecs = [
    ['maize', 'Kibuye (Kisumu)', 3, 'up 7.4%'], ['maize', 'Kibuye (Kisumu)', 12, 'up 23.5%'],
    ['tomato', 'Kibuye (Kisumu)', 3, 'down 9.4%'], ['tomato', 'Kibuye (Kisumu)', 12, 'up 4.1%'],
    ['maize', 'Eldoret town (Uasin Gishu)', 3, 'down 22.6%'], ['maize', 'Eldoret town (Uasin Gishu)', 12, 'not enough data'],
    ['tomato', 'Eldoret town (Uasin Gishu)', 3, 'up 12.4%'], ['tomato', 'Eldoret town (Uasin Gishu)', 12, 'not enough data'],
    ['maize', 'Kathonzweni (Makueni)', 3, 'not enough data'], ['maize', 'Kathonzweni (Makueni)', 12, 'not enough data'],
    ['tomato', 'Kathonzweni (Makueni)', 3, 'not enough data'], ['tomato', 'Kathonzweni (Makueni)', 12, 'not enough data']
  ];
  for (const [crop, market, months, want] of trendSpecs) {
    const pct = expectTrend(crop, market, months);
    const got = changeText(pct === null ? null : { pct: pct, months: months });
    ok(got === want, `trend ${crop} ${market} ${months}m: got ${got}, want ${want} (pct ${pct})`);
  }
  // Exact known real values from the HDX CSV.
  const checks = [
    ['maize', 'Kibuye (Kisumu)', '2026-11-15', 4940, 90, 54.89],
    ['maize', 'Eldoret town (Uasin Gishu)', '2026-11-15', 4879, 90, 54.21],
    ['maize', 'Kathonzweni (Makueni)', '2026-11-15', 4320, 90, 48],
    ['tomato', 'Kibuye (Kisumu)', '2026-11-15', 8448, 64, 132],
    ['tomato', 'Eldoret town (Uasin Gishu)', '2026-11-15', 5035, 64, 78.67],
    ['tomato', 'Kathonzweni (Makueni)', '2026-11-15', 3200, 64, 50]
  ];
  for (const [crop, market, date, price, unitKg, perKg] of checks) {
    const pts = snapshotMarket(crop, market).points;
    const last = pts[pts.length - 1];
    const gotPerKg = Math.round((last[1] / unitKg) * 100) / 100;
    ok(last[0] === date && last[1] === price && Math.abs(gotPerKg - perKg) < 0.011, `real value ${crop} ${market}: ` + JSON.stringify(last));
  }
  ok(SNAP.series.every(s => !/kamis|kilimostat|kilimo\.go\.ke/i.test(JSON.stringify(s))), 'unverified KAMIS/KilimoSTAT data bundled');
  ok(!/kamis|kilimostat/i.test(fs.readFileSync('prices-snapshot.js', 'utf8')), 'snapshot source mentions unverified data portal');

  const html = fs.readFileSync('index.html', 'utf8');
  const app = fs.readFileSync('app.js', 'utf8');
  const css = fs.readFileSync('styles.css', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  ok(html.includes(DATASET_PAGE) && app.includes(DATASET_PAGE) && SNAP.datasetPage === DATASET_PAGE, 'WFP HDX source URL missing in app/html');
  ok(html.includes(KMD_URL) && /Kenya Meteorological Department/.test(app + html) && html.includes('calendar.source'), 'KMD source missing');
  ok(html.includes(MINISTRY_URL) && html.includes(KALRO_URL), 'official contact source URLs missing');
  const helpStart = html.indexOf('help-card');
  const helpEnd = helpStart >= 0 ? html.indexOf('</section>', helpStart) : -1;
  const helpHtml = helpStart >= 0 && helpEnd > helpStart ? html.slice(helpStart, helpEnd) : '';
  const telHrefs = Array.from(helpHtml.matchAll(/href="tel:([^"]+)"/g)).map(m => m[1]).sort();
  ok(JSON.stringify(telHrefs) === JSON.stringify(['0111010100', '0800721741', '0800724891']), 'verified tel links changed: ' + JSON.stringify(telHrefs));
  ok(helpHtml.includes('0800 724 891') && helpHtml.includes('0800 721 741') && helpHtml.includes('0111010100') && helpHtml.includes('info@kilimo.go.ke') && helpHtml.includes('info@kalro.org'), 'official contact numbers/emails missing');
  const helpText = helpHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const allNumbers = Array.from(helpText.matchAll(/0\d{2,3}[\s-]?\d{3}[\s-]?\d{3,4}/g)).map(m => m[0].replace(/[\s-]/g, ''));
  ok(allNumbers.every(n => ['0800724891', '0800721741', '0111010100'].includes(n)), 'unverified phone-like number in contacts: ' + JSON.stringify(allNumbers));
  ok(/id="monthCard"/.test(html) && /id="seasonCalendar"/.test(html) && /id="postShare"/.test(html) && /id="view-harvest"/.test(html) && /id="backupCard"/.test(html), 'Round 7 markup missing');
  ok((html.match(/class="tab"/g) || []).length === 5 && html.includes('data-tab="harvest"'), 'five-tab layout missing');
  ok(/CACHE_NAME\s*=\s*'mavuno-v8'/.test(sw), 'service worker cache name not mavuno-v8');
  ok(!/speechSynthesis|SpeechSynthesisUtterance|<audio|new Audio|read aloud|soma kwa sauti/i.test(app + html + css + sw), 'speech/audio code or text found');
  ok(!/href="\.\/styles\.css"|src="\.\/app\.js"|src="\.\/prices-snapshot\.js"/.test(fs.readFileSync('download/mavuno-offline.html', 'utf8')), 'offline HTML references external shell');
  ok(html.includes('share.staysOnPhone') && html.includes('share.numbersPublic') && html.includes('surplus.shareHelp'), 'plain share warnings missing in markup');
  const coreGzip = ['index.html', 'styles.css', 'prices-snapshot.js', 'app.js'].reduce((s, f) => s + zlib.gzipSync(fs.readFileSync(f)).length, 0);
  out.sizes.coreGzipBytes = coreGzip;
  ok(coreGzip <= 130 * 1024, 'core app gzip size over 130 KB: ' + coreGzip);
  ok(fs.statSync('prices-snapshot.js').size <= 6000, 'price snapshot not compact');
  // README must name every source, licence, data date and honest limit.
  const readme = fs.readFileSync('download/README.md', 'utf8');
  for (const needle of [DATASET_PAGE, 'CC BY-IGO', '2026-11-15', 'KAMIS', 'KilimoSTAT', KMD_URL, MINISTRY_URL, KALRO_URL, '0800 724 891', '0800 721 741', '0111010100', 'QR', 'My Harvest', '1.2']) {
    ok(readme.includes(needle), 'README missing: ' + needle);
  }
}

/* ---------- Shell, live files, offline HTML, APK ---------- */
async function shellCheck() {
  const shell = {};
  for (const p of ['index.html', 'styles.css', 'app.js', 'prices-snapshot.js', 'sw.js', 'manifest.webmanifest', 'download/mavuno-offline.html', 'download/Mavuno.apk', 'download/README.md']) {
    const res = await fetch(new URL(p, BASE));
    ok(res.status === 200, 'live HTTP ' + res.status + ' for ' + p);
    const remote = Buffer.from(await res.arrayBuffer());
    shell[p] = { status: res.status, bytes: remote.length, sha256: shaBuf(remote), matchesLocal: shaBuf(remote) === shaFile(p) };
    ok(shell[p].matchesLocal, 'live ' + p + ' differs from local file');
  }
  out.shell = shell;
  const offline = fs.readFileSync('download/mavuno-offline.html', 'utf8');
  ok(!/<script[^>]+src=/.test(offline) && !/href="\.\/icons\//.test(offline) && !/manifest\.webmanifest/.test(offline), 'offline HTML has external references');
  ok(offline.includes('PRICE_SNAPSHOT') && offline.includes('EXTRA_PACKS.so') && offline.includes('EXTRA_PACKS.ki') && offline.includes('Mavuno'), 'offline HTML missing bundled app');
  ok(offline.includes(DATASET_PAGE) && offline.includes(KMD_URL), 'offline HTML missing source URLs');
  for (const code of DRAFT) ok(offline.includes('EXTRA_PACKS.' + code), 'offline HTML missing language ' + code);
  out.sizes = { ...out.sizes, appBytes: fs.statSync('app.js').size, cssBytes: fs.statSync('styles.css').size, htmlBytes: fs.statSync('index.html').size, snapshotBytes: fs.statSync('prices-snapshot.js').size, offlineBytes: fs.statSync('download/mavuno-offline.html').size, apkBytes: fs.statSync('download/Mavuno.apk').size };
  ok(out.sizes.offlineBytes < 500 * 1024, 'offline HTML larger than 500 KB: ' + out.sizes.offlineBytes);
  ok(out.sizes.appBytes < 380 * 1024, 'app.js larger than 380 KB: ' + out.sizes.appBytes);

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
    ok(out.apk.package === 'com.mavuno.app' && out.apk.versionCode === '3' && out.apk.versionName === '1.2', 'APK version wrong: ' + JSON.stringify({ code: out.apk.versionCode, name: out.apk.versionName }));
    ok(out.apk.minSdk === '21' && out.apk.targetSdk === '34', 'APK SDK levels wrong');
    ok(out.apk.assetMatches, 'APK embedded offline HTML differs from download/mavuno-offline.html');
    ok(!/uses-permission: name='android.permission.INTERNET'/.test(badging), 'APK asks for internet permission');
  } else {
    fail('APK verification tools or APK missing');
  }
}

/* ---------- Home month card, Prices reference, Guide calendar, About contacts ---------- */
async function uiPass(browser) {
  const res = {};
  const ctx = await makeCtx(browser, 360, 740);
  await ctx.addInitScript({ content: seedScript('en', 'normal') });
  const page = await ctx.newPage();
  const bucket = { errors: [], externals: [] };
  watch(page, bucket);
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(250);
  await installHelpers(page);
  const S = await page.evaluate(() => window.STRINGS.en);
  const home = await page.evaluate(() => {
    const now = new Date();
    const season = now.getMonth() <= 1 ? 'dry' : now.getMonth() <= 4 ? 'long' : now.getMonth() <= 8 ? 'cool' : 'short';
    const mc = document.getElementById('monthCard');
    return {
      tabs: Array.from(document.querySelectorAll('.tab')).map(b => b.getAttribute('data-tab') + '=' + b.textContent.replace(/\s+/g, ' ').trim()),
      cols: getComputedStyle(document.querySelector('.tabbar-inner')).gridTemplateColumns.split(' ').length,
      monthVisible: !mc.hidden && mc.getBoundingClientRect().height > 120,
      eyebrow: mc.querySelector('.eyebrow').textContent.trim(),
      title: mc.querySelector('h2').textContent.trim(),
      wantTitle: window.MONTHS.en[now.getMonth()] + ' ' + now.getFullYear(),
      note: mc.querySelector('.month-note').textContent.trim(), wantNote: window.STRINGS.en.month[season],
      lines: Array.from(mc.querySelectorAll('.month-prices li')).map(li => li.innerText.replace(/\s+/g, ' ').trim()),
      source: mc.querySelector('.month-source').textContent.replace(/\s+/g, ' ').trim(),
      linkText: mc.querySelector('[data-goto="prices"]').textContent.replace(/\s+/g, ' ').trim(),
      linkIcon: !!mc.querySelector('[data-goto="prices"] svg'),
      seasonMap: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => monthSeasonKey(i)).join(','),
      overflow: document.documentElement.scrollWidth - innerWidth
    };
  });
  res.home = home;
  ok(home.tabs.join('|') === 'home=Home|harvest=Harvest|prices=Prices|surplus=Surplus|about=About', 'tabs wrong: ' + JSON.stringify(home.tabs));
  ok(home.cols === 5, 'tab bar is not 5 equal columns');
  ok(home.monthVisible && home.eyebrow === S.home.monthTitle && home.title === home.wantTitle && home.note === home.wantNote, 'month card header/season wrong: ' + JSON.stringify(home));
  ok(home.seasonMap === 'dry,dry,long,long,long,cool,cool,cool,cool,short,short,short', 'month season map wrong: ' + home.seasonMap);
  ok(home.lines.length === 2 && home.lines[0].includes(S.crops.maize) && home.lines[0].includes('Kibuye (Kisumu)') && home.lines[0].includes('KSh 4,940 per 90 kg bag') && home.lines[0].includes('15 Nov 2026') && home.lines[0].includes(S.prices.trend3.replace('{change}', 'up 7.4%')) && home.lines[0].includes(S.prices.trend12.replace('{change}', 'up 23.5%')), 'month card maize line wrong: ' + JSON.stringify(home.lines));
  ok(home.lines[1] && home.lines[1].includes(S.crops.tomato) && home.lines[1].includes('Kibuye (Kisumu)') && home.lines[1].includes('KSh 8,448 per 64 kg crate') && home.lines[1].includes(S.prices.trend3.replace('{change}', 'down 9.4%')) && home.lines[1].includes(S.prices.trend12.replace('{change}', 'up 4.1%')), 'month card tomato line wrong: ' + JSON.stringify(home.lines));
  ok(home.source.includes(S.home.monthData.replace('{date}', '15 Nov 2026')) && home.source.includes(S.home.monthSource), 'month card source/date wrong: ' + home.source);
  ok(home.linkText === S.home.monthLink && home.linkIcon && home.overflow === 0, 'month card link/overflow wrong');
  res.month = { title: home.title, lines: home.lines, source: home.source };
  await page.click('#monthCard [data-goto="prices"]');
  await page.waitForTimeout(80);
  ok(!(await page.evaluate(() => document.getElementById('view-prices').hidden)), 'month card See prices did not open prices');

  // Prices: every real market block, real dates, real prices and real trends.
  const ref = await page.evaluate(() => {
    const root = document.getElementById('priceReference');
    const blocks = Array.from(root.querySelectorAll('.ref-market')).map(b => ({
      crop: b.getAttribute('data-ref-crop'), market: b.getAttribute('data-ref-market'),
      headings: b.querySelector('h4').textContent.trim(), region: b.querySelector('.ref-region').textContent.trim(),
      price: b.querySelector('.ref-price').textContent.trim(), perkg: b.querySelector('.ref-perkg').textContent.trim(),
      date: b.querySelector('.meta-line').textContent.trim(),
      trends: Array.from(b.querySelectorAll('.ref-trend')).map(t => ({ text: t.textContent.trim(), cls: t.className })),
      summary: b.querySelector('summary').textContent.trim(),
      points: b.querySelectorAll('.ref-history li').length
    }));
    return {
      hidden: root.hidden, title: root.querySelector('h2').textContent.trim(), badge: root.querySelector('.ref-badge').textContent.trim(),
      date: root.querySelector('.ref-date').textContent.trim(), note: root.querySelector('.ref-note').textContent.trim(),
      source: root.querySelector('.ref-source').textContent.replace(/\s+/g, ' ').trim(), sourceHref: root.querySelector('.ref-source .source-link').href,
      groups: Array.from(root.querySelectorAll('.ref-group h3')).map(h => h.textContent.trim()),
      blocks
    };
  });
  ok(!ref.hidden && ref.title === S.prices.refTitle && ref.badge === S.prices.refBadge && ref.note === S.prices.refNote && ref.date === S.prices.refUpdated.replace('{date}', '15 Nov 2026'), 'reference header wrong: ' + JSON.stringify({ t: ref.title, b: ref.badge, d: ref.date }));
  ok(ref.source.includes(S.prices.refSource) && ref.source.includes(S.prices.refLink) && ref.sourceHref === DATASET_PAGE, 'reference source/link wrong: ' + JSON.stringify([ref.source, ref.sourceHref]));
  ok(ref.groups.length === 2 && ref.groups[0] === S.prices.refMaize + ' · 90 kg bag' && ref.groups[1] === S.prices.refTomato + ' · 64 kg crate', 'reference group headings wrong: ' + JSON.stringify(ref.groups));
  ok(ref.blocks.length === 6, 'reference blocks count ' + ref.blocks.length);
  const refOrder = [['maize', 'Eldoret town (Uasin Gishu)'], ['maize', 'Kathonzweni (Makueni)'], ['maize', 'Kibuye (Kisumu)'], ['tomato', 'Eldoret town (Uasin Gishu)'], ['tomato', 'Kathonzweni (Makueni)'], ['tomato', 'Kibuye (Kisumu)']];
  function expectedTrendLine(labelKey, tr) {
    let x = S.prices[labelKey].replace('{change}', tr ? (tr.pct > 0 ? S.prices.trendUp : S.prices.trendDown) + ' ' + fmtPct(Math.abs(tr.pct)) + '%' : S.prices.trendNone);
    if (tr) x += ' ' + S.prices.trendFrom.replace('{price}', moneyEn(tr.from)).replace('{date}', fmtDateEn(tr.date));
    return x;
  }
  refOrder.forEach(([crop, market], i) => {
    const series = snapshotSeries(crop), sm = snapshotMarket(crop, market), pts = sm.points, latest = pts[pts.length - 1];
    const tr3 = trend(pts, 3), tr12 = trend(pts, 12);
    const b = ref.blocks[i];
    const wantPrice = 'KSh ' + fmtNumEn(latest[1]) + ' per ' + series.unit;
    const wantPerKg = S.prices.perKg.replace('{price}', moneyEn(latest[1] / series.unitKg));
    const wantT3 = expectedTrendLine('trend3', tr3), wantT12 = expectedTrendLine('trend12', tr12);
    ok(b && b.crop === crop && b.market === market && b.region === sm.region && b.headings === market, `reference block ${i} identity wrong: ` + JSON.stringify(b));
    ok(b && b.price === wantPrice && b.perkg === wantPerKg && b.date === '15 Nov 2026' && b.points === pts.length, `reference block ${i} price/date/count wrong: ` + JSON.stringify(b));
    ok(b && b.trends.length === 2 && b.trends[0].text === wantT3 && b.trends[1].text === wantT12, `reference block ${i} trends wrong: ` + JSON.stringify(b && b.trends));
    ok(b && b.summary === S.prices.refShowSeries.replace('{n}', String(pts.length)) && ((!tr3) === b.trends[0].cls.includes('is-none')) && ((!tr12) === b.trends[1].cls.includes('is-none')), `reference block ${i} summary/trend class wrong`);
  });
  out.ref = { blocks: ref.blocks.map(b => ({ crop: b.crop, market: b.market, price: b.price, trends: b.trends.map(t => t.text), points: b.points })) };
  // Expand the longest series (Kibuye maize, 22 months) and check newest-first rows.
  await page.evaluate(() => {
    const d = document.querySelector('#priceReference .ref-market[data-ref-crop="maize"][data-ref-market="Kibuye (Kisumu)"] details');
    d.open = true;
  });
  const series = await page.evaluate(() => {
    const d = document.querySelector('#priceReference .ref-market[data-ref-crop="maize"][data-ref-market="Kibuye (Kisumu)"] details');
    return {
      open: d.open, meta: d.querySelector('.ref-series-meta').textContent.trim(),
      rows: Array.from(d.querySelectorAll('.ref-history li')).map(li => Array.from(li.children).map(c => c.textContent.trim()))
    };
  });
  const kibMaize = snapshotMarket('maize', 'Kibuye (Kisumu)').points;
  ok(series.open && series.rows.length === 22 && series.meta === S.prices.refSeriesMeta.replace('{n}', '22').replace('{from}', '15 Jan 2025').replace('{to}', '15 Nov 2026'), 'expanded series meta/count wrong: ' + JSON.stringify({ meta: series.meta, n: series.rows.length }));
  ok(series.rows[0][0] === '15 Nov 2026' && series.rows[0][1] === 'KSh 4,940' && series.rows[1][0] === '15 Oct 2026' && series.rows[1][1] === 'KSh 4,700' && series.rows[21][0] === '15 Jan 2025' && series.rows[21][1] === 'KSh 4,416.3', 'series rows newest-first wrong: ' + JSON.stringify([series.rows[0], series.rows[1], series.rows[21]]));
  ok(series.rows.length === kibMaize.length && series.rows.every((r, i) => r[0] === fmtDateEn(kibMaize[kibMaize.length - 1 - i][0])), 'series rows do not match snapshot dates');
  // Saved personal prices remain separate from the WFP reference.
  const personal = await page.evaluate(() => ({ cards: document.querySelectorAll('#priceList .price-card').length, refInList: document.querySelectorAll('#priceList .ref-market, #priceList .ref-rows').length }));
  ok(personal.cards === 2 && personal.refInList === 0, 'personal prices/reference mixed: ' + JSON.stringify(personal));

  // Guide season calendar with KMD source.
  await gotoView(page, 'guide');
  const cal = await page.evaluate(() => {
    const c = document.getElementById('seasonCalendar');
    return {
      hidden: c.hidden, title: c.querySelector('h2').textContent.trim(), items: Array.from(c.querySelectorAll('.calendar-list li')).map(li => li.textContent.replace(/\s+/g, ' ').trim()),
      source: c.querySelector('.calendar-source').textContent.replace(/\s+/g, ' ').trim(), href: c.querySelector('.source-link').href, link: c.querySelector('.source-link').textContent.replace(/\s+/g, ' ').trim(),
      steps: document.querySelectorAll('#guideCards .step').length
    };
  });
  ok(!cal.hidden && cal.title === S.calendar.title && cal.items.length === 3 && cal.items[0] === S.calendar.long && cal.items[1] === S.calendar.short && cal.items[2] === S.calendar.other, 'calendar wrong: ' + JSON.stringify(cal));
  ok(cal.source === S.calendar.source && cal.href === KMD_URL && cal.link.startsWith(S.calendar.sourceLink), 'calendar source link wrong');
  ok(cal.steps === 13, 'guide step count wrong: ' + cal.steps);
  out.calendar = cal;

  // About: official contacts and WFP link.
  await page.evaluate(() => document.querySelector('.tab[data-tab="about"]').click());
  await page.waitForTimeout(50);
  const about = await page.evaluate(() => {
    const card = document.querySelector('#view-about .help-card');
    const contacts = Array.from(card.querySelectorAll('.help-contact')).map(c => ({
      title: c.querySelector('h3').textContent.trim(), text: c.querySelector('p').textContent.replace(/\s+/g, ' ').trim(),
      tels: Array.from(c.querySelectorAll('a[href^="tel:"]')).map(a => a.getAttribute('href')),
      sources: Array.from(c.querySelectorAll('a.source-link')).map(a => a.href)
    }));
    return {
      cards: document.querySelectorAll('#view-about .about-card').length,
      lead: card.querySelector('.about-text').textContent.trim(),
      contacts,
      wfp: Array.from(document.querySelectorAll('#view-about .about-card > a.source-link')).map(a => a.href)
    };
  });
  ok(about.cards === 4, 'about card count ' + about.cards);
  ok(about.lead === S.about.helpLead && about.contacts.length === 2, 'about help lead/contacts wrong: ' + JSON.stringify(about));
  ok(about.contacts[0].title.includes('Ministry of Agriculture') && about.contacts[0].text === S.about.helpMinistry && JSON.stringify(about.contacts[0].tels) === JSON.stringify(['tel:0800724891']) && JSON.stringify(about.contacts[0].sources) === JSON.stringify([MINISTRY_URL]), 'ministry contact wrong: ' + JSON.stringify(about.contacts[0]));
  ok(about.contacts[1].title.includes('KALRO') && about.contacts[1].text === S.about.helpKalro && JSON.stringify(about.contacts[1].tels) === JSON.stringify(['tel:0800721741', 'tel:0111010100']) && JSON.stringify(about.contacts[1].sources) === JSON.stringify([KALRO_URL]), 'KALRO contact wrong: ' + JSON.stringify(about.contacts[1]));
  ok(about.wfp.includes(DATASET_PAGE), 'about WFP link missing: ' + JSON.stringify(about.wfp));
  ok(await page.evaluate(() => document.querySelectorAll('#sourcesList .source-card').length === 10), 'source cards count wrong');
  out.about = about;
  const layoutHome = await page.evaluate(() => window.r7Layout(innerWidth));
  ok(layoutHome.docOverflow <= 0 && !layoutHome.offenders.length, 'ui home layout overflow: ' + JSON.stringify(layoutHome));
  res.errors = bucket.errors; res.externals = bucket.externals;
  ok(bucket.errors.length === 0 && bucket.externals.length === 0, 'ui errors/externals: ' + JSON.stringify({ e: bucket.errors, x: bucket.externals }));
  await ctx.close();
  out.ui = res;
}

/* ---------- Sharing: post, links, copy, QR, warnings, collected logic ---------- */
async function sharePass(browser) {
  const res = {};
  const ctx = await makeCtx(browser, 360, 740);
  await ctx.addInitScript({ content: seedScript('en', 'normal', { withData: false }) });
  const page = await ctx.newPage();
  const bucket = { errors: [], externals: [] };
  watch(page, bucket);
  const pageDialogs = [];
  page.on('dialog', d => { pageDialogs.push(d.message()); d.accept(); });
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(250);
  await installHelpers(page);
  const S = await page.evaluate(() => window.STRINGS.en);
  await page.evaluate(() => document.querySelector('.tab[data-tab="surplus"]').click());
  await page.waitForTimeout(80);
  const empty = await page.evaluate(() => ({
    list: document.querySelectorAll('#surplusList .surplus-card').length,
    actionsHidden: document.getElementById('surplusActions').hidden,
    postHidden: document.getElementById('postShare').hidden,
    listQr: document.getElementById('listQr').innerHTML,
    note: document.querySelector('#view-surplus .notice-soft').textContent.replace(/\s+/g, ' ').trim(),
    shareHelp: document.querySelector('#surplusActions .share-warning').textContent.trim()
  }));
  ok(empty.list === 0 && empty.actionsHidden && empty.postHidden && empty.listQr === '', 'empty surplus share state wrong');
  ok(empty.note === S.surplus.note && empty.shareHelp === S.surplus.shareHelp, 'stays-on-phone note wrong');
  ok(/stays on this phone/i.test(empty.note) && /nothing is sent automatically/i.test(empty.note), 'plain stays-on-phone wording missing');

  // Submit a real post through the form.
  await setField(page, 'surplusFood', 'Maize');
  await setField(page, 'surplusQty', '2 bags');
  await setField(page, 'surplusPlace', 'Wote');
  await setField(page, 'surplusContact', 'Mary');
  await setField(page, 'surplusPickup', 'Today');
  await setField(page, 'surplusPhone', '0712345678');
  await page.click('#surplusForm button[type="submit"]');
  await page.waitForTimeout(150);
  const post = await page.evaluate(() => {
    const p = state.posts[0];
    const ps = document.getElementById('postShare');
    return {
      id: p.id, prevId: state.lastPostedId === p.id, postShareHidden: ps.hidden,
      status: document.getElementById('surplusStatus').textContent.trim(),
      title: document.getElementById('postShareTitle').textContent.trim(),
      warn1: ps.querySelectorAll('.share-warning')[0].textContent.trim(),
      warn2: ps.querySelectorAll('.share-warning')[1].textContent.trim(),
      waLabel: document.getElementById('postWhatsApp').textContent.replace(/\s+/g, ' ').trim(),
      smsLabel: document.getElementById('postSms').textContent.replace(/\s+/g, ' ').trim(),
      copyLabel: document.getElementById('postCopy').textContent.replace(/\s+/g, ' ').trim(),
      waHref: document.getElementById('postWhatsApp').getAttribute('href'),
      smsHref: document.getElementById('postSms').getAttribute('href'),
      shareText: state.postShareText,
      url: shareUrlFor(shareablePosts()),
      qrAria: ps.querySelector('.qr-svg') ? ps.querySelector('.qr-svg').getAttribute('aria-label') : '',
      qrTitle: ps.querySelector('.qr-title').textContent.trim(),
      qrNote: ps.querySelector('.qr-note').textContent.trim(),
      qrSvgCount: ps.querySelectorAll('.qr-svg').length,
      focusHeading: document.activeElement && document.activeElement.id === 'postShareTitle',
      actionsHidden: document.getElementById('surplusActions').hidden,
      listWarning: document.querySelector('#surplusActions .share-warning').textContent.trim(),
      waList: document.getElementById('waListLink').getAttribute('href'),
      smsList: document.getElementById('smsListLink').getAttribute('href'),
      copyList: document.getElementById('copyListBtn').textContent.replace(/\s+/g, ' ').trim(),
      listText: state.listShareText,
      listQrSvg: document.querySelectorAll('#listQr .qr-svg').length
    };
  });
  res.post = post;
  ok(post.prevId && !post.postShareHidden && post.status === S.surplus.postedStatus, 'post submit did not open share panel');
  ok(post.title === S.share.postTitle && post.warn1 === S.share.staysOnPhone && post.warn2 === S.share.numbersPublic, 'post share title/warnings wrong: ' + JSON.stringify({ title: post.title, w1: post.warn1, w2: post.warn2 }));
  ok(post.waLabel === S.share.whatsapp && post.smsLabel === S.share.sms && post.copyLabel === S.share.copy, 'post share button labels wrong');
  ok(post.warn1.includes('stays on this phone') && post.warn1.includes('does not send anything') && post.warn2.includes('Anyone with the link or QR code can see the phone numbers'), 'plain share warnings wording missing');
  const expectedText = S.share.postMessage.replace('{food}', 'Maize').replace('{qty}', '2 bags').replace('{place}', 'Wote').replace('{phone}', '0712345678').replace('{url}', post.url);
  ok(post.shareText === expectedText && post.waHref === 'https://wa.me/?text=' + encodeURIComponent(post.shareText) && post.smsHref === 'sms:?body=' + encodeURIComponent(post.shareText), 'post WhatsApp/SMS message wrong: ' + JSON.stringify({ got: post.shareText, want: expectedText }));
  ok(post.url.startsWith(BASE + '#list=') && post.url.length > 80 && post.qrAria === S.share.qrAria && post.qrTitle === S.share.qrTitle && post.qrNote === S.share.qrNote && post.qrSvgCount === 1, 'post QR metadata wrong');
  ok(post.focusHeading && !post.actionsHidden, 'post share panel not focused / list share hidden');
  const postUrl = post.url;
  const decodedPost = await decodeQr(page, '#postQr .qr-svg');
  ok(decodedPost === postUrl, 'post QR did not decode to the list URL: ' + String(decodedPost).slice(0, 90));
  // One-tap copy message.
  await page.click('#postCopy');
  await sleep(60);
  const copiedPost = await page.evaluate(async () => ({ clip: await navigator.clipboard.readText(), toast: document.getElementById('toast').textContent.trim() }));
  ok(copiedPost.clip === post.shareText && copiedPost.toast === S.share.copied, 'post copy button wrong: ' + JSON.stringify({ clip: copiedPost.clip.slice(0, 60), toast: copiedPost.toast }));
  // Whole-list actions and QR.
  const list = await page.evaluate(() => ({
    text: state.listShareText, url: shareUrlFor(shareablePosts()),
    wa: document.getElementById('waListLink').getAttribute('href'),
    sms: document.getElementById('smsListLink').getAttribute('href'),
    shareLabel: document.getElementById('shareListBtn').textContent.replace(/\s+/g, ' ').trim(),
    waLabel: document.getElementById('waListLink').textContent.replace(/\s+/g, ' ').trim(),
    smsLabel: document.getElementById('smsListLink').textContent.replace(/\s+/g, ' ').trim(),
    shared: shareablePosts().length
  }));
  ok(list.text.startsWith(S.surplus.smsIntro) && list.text.includes('1. Maize — 2 bags') && list.text.includes('Wote') && list.text.includes(S.surplus.contactLine.replace('{name}', 'Mary')) && list.text.includes(S.surplus.pickupLine.replace('{time}', 'Today')) && list.text.includes('0712345678') && list.text.includes(list.url), 'list share text wrong: ' + list.text.slice(0, 220));
  ok(list.wa === 'https://wa.me/?text=' + encodeURIComponent(list.text) && list.sms === 'sms:?body=' + encodeURIComponent(list.text) && list.shareLabel === S.surplus.shareList && list.waLabel === S.surplus.whatsappList && list.smsLabel === S.surplus.smsList && list.shared === 1, 'list WhatsApp/SMS links or labels wrong');
  const decodedList = await decodeQr(page, '#listQr .qr-svg');
  ok(decodedList === list.url, 'list QR did not decode to the list URL');
  await page.click('#copyListBtn');
  await sleep(60);
  const copiedList = await page.evaluate(async () => ({ clip: await navigator.clipboard.readText(), toast: document.getElementById('toast').textContent.trim() }));
  ok(copiedList.clip === list.text && copiedList.toast === S.surplus.listTextCopied, 'copy list button wrong: ' + JSON.stringify({ toast: copiedList.toast }));
  // Share sheet button still exists and invokes the share sheet path.
  ok(await page.evaluate(() => typeof shareList === 'function' && !!document.getElementById('shareListBtn')), 'share sheet function/button missing');

  // Collected post: disappears from share links, QR and list; post share hides.
  await page.evaluate(() => document.querySelector('#surplusList [data-toggle-collected]').click());
  await page.waitForTimeout(120);
  const afterCollect = await page.evaluate(() => ({
    postHidden: document.getElementById('postShare').hidden,
    actionsHidden: document.getElementById('surplusActions').hidden,
    listText: state.listShareText,
    listQr: document.getElementById('listQr').innerHTML,
    cards: document.querySelectorAll('#surplusList .surplus-card').length
  }));
  ok(afterCollect.postHidden && afterCollect.actionsHidden && afterCollect.listText === '' && afterCollect.listQr === '' && afterCollect.cards === 0, 'collected post still shared: ' + JSON.stringify(afterCollect));
  // Unmark: available again, list share returns.
  await page.click('#collectedToggle');
  await page.waitForTimeout(80);
  await page.evaluate(() => document.querySelector('#collectedList [data-toggle-collected]').click());
  await page.waitForTimeout(100);
  const back = await page.evaluate(() => ({ actionsHidden: document.getElementById('surplusActions').hidden, listSvg: document.querySelectorAll('#listQr .qr-svg').length, postHidden: document.getElementById('postShare').hidden }));
  ok(!back.actionsHidden && back.listSvg === 1, 'uncollected post did not return to share list: ' + JSON.stringify(back));

  // Seed a collected post via storage and ensure the list share excludes it.
  await page.evaluate(posts => { localStorage.setItem('mavuno.v1.posts', JSON.stringify(posts)); }, [
    { id: 's-a', food: 'Maize', qty: '2 bags', place: 'Wote', contact: 'Mary', pickup: 'Today', phone: '0712345678', postedAt: 1766000000000, collected: false },
    { id: 's-b', food: 'Secret', qty: '1 bag', place: 'Hidden', contact: 'Bob', pickup: 'Later', phone: '0799999999', postedAt: 1765999000000, collected: true }
  ]);
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(250);
  await page.evaluate(() => document.querySelector('.tab[data-tab="surplus"]').click());
  await page.waitForTimeout(80);
  const seeded = await page.evaluate(() => ({ text: state.listShareText, postHidden: document.getElementById('postShare').hidden }));
  ok(seeded.postHidden && seeded.text.includes('Maize') && seeded.text.includes('0712345678') && !seeded.text.includes('Secret') && !seeded.text.includes('0799999999'), 'list share includes collected post: ' + seeded.text.slice(0, 180));
  // QR too-long fallback is explicit and not a broken image.
  const tooLong = await page.evaluate(() => {
    const box = document.createElement('div');
    renderQrInto(box, 'a'.repeat(2600));
    return { svg: box.querySelectorAll('svg.qr-svg').length, text: box.textContent.includes(window.STRINGS.en.share.qrTooLong), cls: !!box.querySelector('.qr-too-long') };
  });
  ok(tooLong.svg === 0 && tooLong.text && tooLong.cls, 'QR too-long fallback wrong: ' + JSON.stringify(tooLong));
  res.list = { length: list.text.length, urlLength: list.url.length };
  ok(bucket.errors.length === 0 && bucket.externals.length === 0, 'share errors/externals: ' + JSON.stringify({ e: bucket.errors, x: bucket.externals }));
  ok(pageDialogs.length === 0, 'unexpected dialogs in share flow');
  await ctx.close();
  out.share = res;
}

/* ---------- All 7 languages: month card, reference, share text + QR, harvest, backup labels ---------- */
async function languagePass(browser) {
  const results = {};
  const ctx = await makeCtx(browser, 360, 740);
  await ctx.addInitScript({ content: seedScript('en', 'normal', { withHarvest: true }) });
  const page = await ctx.newPage();
  const bucket = { errors: [], externals: [] };
  watch(page, bucket);
  page.on('dialog', d => d.accept());
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(250);
  await installHelpers(page);
  // Create a fresh post in this session so postShare (the after-posting panel) is present.
  await page.evaluate(() => document.querySelector('.tab[data-tab="surplus"]').click());
  await page.waitForTimeout(60);
  if (await page.evaluate(() => document.getElementById('surplusForm').hidden)) await page.click('#showFormBtn');
  await setField(page, 'surplusFood', 'Maize');
  await setField(page, 'surplusQty', '2 bags');
  await setField(page, 'surplusPlace', 'Wote');
  await setField(page, 'surplusContact', 'Mary');
  await setField(page, 'surplusPickup', 'Today');
  await setField(page, 'surplusPhone', '0712345678');
  await page.click('#surplusForm button[type="submit"]');
  await page.waitForTimeout(150);
  const newPostId = await page.evaluate(() => state.lastPostedId);
  const postId = newPostId || await page.evaluate(() => state.posts[0].id);
  const availableIds = await page.evaluate(() => shareablePosts().map(p => p.id));
  ok(!!newPostId && availableIds.length === 2, 'language setup post/list unexpected: ' + JSON.stringify({ newPostId, availableIds }));

  for (const lang of LANGS) {
    await page.evaluate(l => setLanguage(l), lang);
    await page.waitForTimeout(120);
    const info = await page.evaluate(([l, pid]) => {
      const S = window.STRINGS[l], M = window.MONTHS[l];
      const now = new Date();
      const season = now.getMonth() <= 1 ? 'dry' : now.getMonth() <= 4 ? 'long' : now.getMonth() <= 8 ? 'cool' : 'short';
      const mc = document.getElementById('monthCard');
      const post = state.posts.find(p => p.id === pid);
      const url = shareUrlFor(shareablePosts());
      const expectedPost = S.share.postMessage.replace('{food}', post.food).replace('{qty}', post.qty).replace('{place}', post.place).replace('{phone}', post.phone).replace('{url}', url);
      const harv = document.querySelector('#harvestList .harvest-card');
      const ref = document.getElementById('priceReference');
      const firstBlock = ref.querySelector('.ref-market[data-ref-crop="maize"][data-ref-market="Kibuye (Kisumu)"]');
      const fmtD = iso => { const d = new Date(iso + 'T00:00:00'); return d.getDate() + ' ' + M[d.getMonth()] + ' ' + d.getFullYear(); };
      const money = v => 'KSh ' + new Intl.NumberFormat('en-KE', { maximumFractionDigits: 2 }).format(v);
      const monthLi = mc.querySelectorAll('.month-prices li');
      const monthMaize = monthLi[0] ? monthLi[0].innerText.replace(/\s+/g, ' ').trim() : '';
      const monthTomato = monthLi[1] ? monthLi[1].innerText.replace(/\s+/g, ' ').trim() : '';
      const sellBox = harv ? harv.querySelector('.sell-box') : null;
      return {
        htmlLang: document.documentElement.lang,
        monthTitle: mc.querySelector('h2').textContent.trim(), wantMonthTitle: M[now.getMonth()] + ' ' + now.getFullYear(),
        monthEyebrow: mc.querySelector('.eyebrow').textContent.trim(), wantEyebrow: S.home.monthTitle,
        monthNote: mc.querySelector('.month-note').textContent.trim(), wantNote: S.month[season],
        monthMaize, monthTomato,
        monthMaizeBits: [S.crops.maize, 'Kibuye (Kisumu)', S.prices.refLatest.replace('{price}', money(4940)).replace('{unit}', '90 kg bag'), fmtD('2026-11-15'), S.prices.trend3.replace('{change}', S.prices.trendUp + ' 7.4%'), S.prices.trend12.replace('{change}', S.prices.trendUp + ' 23.5%')],
        monthTomatoBits: [S.crops.tomato, 'Kibuye (Kisumu)', S.prices.refLatest.replace('{price}', money(8448)).replace('{unit}', '64 kg crate'), fmtD('2026-11-15'), S.prices.trend3.replace('{change}', S.prices.trendDown + ' 9.4%'), S.prices.trend12.replace('{change}', S.prices.trendUp + ' 4.1%')],
        monthSource: mc.querySelector('.month-source').textContent.replace(/\s+/g, ' ').trim(),
        wantMonthSourceBits: [S.home.monthData.replace('{date}', fmtD('2026-11-15')), S.home.monthSource],
        refTitle: ref.querySelector('h2').textContent.trim(), wantRefTitle: S.prices.refTitle,
        refSummary: firstBlock.querySelector('summary').textContent.trim(), wantRefSummary: S.prices.refShowSeries.replace('{n}', '22'),
        refDate: firstBlock.querySelector('.meta-line').textContent.trim(), wantRefDate: fmtD('2026-11-15'),
        refTrend3: firstBlock.querySelectorAll('.ref-trend')[0].textContent.trim(),
        wantRefTrend3: S.prices.trend3.replace('{change}', S.prices.trendUp + ' 7.4%') + ' ' + S.prices.trendFrom.replace('{price}', money(4600.05)).replace('{date}', fmtD('2026-08-15')),
        refPerKg: firstBlock.querySelector('.ref-perkg').textContent.trim(), wantRefPerKg: S.prices.perKg.replace('{price}', money(4940 / 90)),
        postHidden: document.getElementById('postShare').hidden,
        postTitle: document.getElementById('postShareTitle').textContent.trim(), wantPostTitle: S.share.postTitle,
        postWarn1: document.querySelector('#postShare .share-warning').textContent.trim(), wantWarn1: S.share.staysOnPhone,
        postWarn2: document.querySelectorAll('#postShare .share-warning')[1].textContent.trim(), wantWarn2: S.share.numbersPublic,
        waLabel: document.getElementById('postWhatsApp').textContent.replace(/\s+/g, ' ').trim(), wantWa: S.share.whatsapp,
        smsLabel: document.getElementById('postSms').textContent.replace(/\s+/g, ' ').trim(), wantSms: S.share.sms,
        copyLabel: document.getElementById('postCopy').textContent.replace(/\s+/g, ' ').trim(), wantCopy: S.share.copy,
        postText: state.postShareText, expectedPost,
        waHref: document.getElementById('postWhatsApp').getAttribute('href'), smsHref: document.getElementById('postSms').getAttribute('href'),
        qrTitle: document.querySelector('#postQr .qr-title').textContent.trim(), wantQrTitle: S.share.qrTitle,
        qrNote: document.querySelector('#postQr .qr-note').textContent.trim(), wantQrNote: S.share.qrNote,
        qrAria: document.querySelector('#postQr .qr-svg').getAttribute('aria-label'), wantQrAria: S.share.qrAria,
        listText: state.listShareText, listWaHref: document.getElementById('waListLink').getAttribute('href'), listSmsHref: document.getElementById('smsListLink').getAttribute('href'),
        listLabel: document.getElementById('waListLink').textContent.replace(/\s+/g, ' ').trim(), wantListLabel: S.surplus.whatsappList,
        copyListLabel: document.getElementById('copyListBtn').textContent.replace(/\s+/g, ' ').trim(), wantCopyList: S.surplus.copyList,
        listShareLabel: document.getElementById('shareListBtn').textContent.replace(/\s+/g, ' ').trim(), wantShareList: S.surplus.shareList, listIntro: S.surplus.smsIntro,
        listWarn: document.querySelector('#surplusActions .share-warning').textContent.trim(), wantListWarn: S.surplus.shareHelp,
        listQrAria: document.querySelector('#listQr .qr-svg').getAttribute('aria-label'), wantListQrAria: S.share.qrAria,
        harvestText: harv ? harv.textContent.replace(/\s+/g, ' ').trim() : '',
        harvestEyebrow: harv ? harv.querySelector('.eyebrow').textContent.trim() : '', wantCrop: S.crops.maize,
        harvestBadge: harv ? harv.querySelector('.qty-badge').textContent.trim() : '', wantDry: S.harvest.dry,
        harvestCount: harv ? harv.querySelector('.check-count').textContent.trim() : '', wantCount: S.harvest.doneCount.replace('{done}', '1').replace('{total}', '5'),
        harvestItems: harv ? Array.from(harv.querySelectorAll('.check-item')).map(li => li.querySelector('.check-text').textContent.trim() + ' | ' + li.querySelector('.check-due').textContent.trim()) : [],
        harvestSell: harv ? Array.from(harv.querySelectorAll('.sell-note')).map(p => p.textContent.trim()) : [],
        harvestOwn: harv ? Array.from(harv.querySelectorAll('.harvest-price')).map(p => p.textContent.trim()) : [],
        harvestMeta: harv ? Array.from(harv.querySelectorAll('.meta-line')).map(p => p.textContent.trim()) : [],
        wantOwn: S.harvest.ownPrice.replace('{crop}', S.crops.maize).replace('{price}', money(4200)).replace('{unit}', S.unitPrice.bag90).replace('{market}', 'Wote').replace('{date}', fmtD('2026-12-01')),
        wantPerKg: S.prices.perKg.replace('{price}', money(4200 / 90)),
        wantWfp: S.harvest.wfpLine.replace('{market}', 'Kibuye (Kisumu)').replace('{price}', money(4940)).replace('{unit}', '90 kg bag').replace('{date}', fmtD('2026-11-15')),
        wantSell: S.harvest.sellMaize,
        wantTrend3: S.prices.trend3.replace('{change}', S.prices.trendUp + ' 7.4%'),
        wantTrend12: S.prices.trend12.replace('{change}', S.prices.trendUp + ' 23.5%'),
        sellBoxText: sellBox ? sellBox.textContent.replace(/\s+/g, ' ').trim() : '',
        backupTitle: document.querySelector('#backupCard h2 span[data-i18n]').textContent.trim(), wantBackupTitle: S.backup.title,
        backupWarn: document.querySelector('#backupCard .backup-warning').textContent.trim(), wantBackupWarn: S.backup.privacy,
        calTitle: document.querySelector('#seasonCalendar h2').textContent.trim(), wantCalTitle: S.calendar.title,
        helpLead: document.querySelector('#view-about .help-card .about-text').textContent.trim(), wantHelpLead: S.about.helpLead
      };
    }, [lang, postId]);
    results[lang] = { lang: info.htmlLang, monthTitle: info.monthTitle, postText: info.postText.slice(0, 80) };
    ok(info.htmlLang === lang, lang + ' html lang not set');
    ok(info.monthEyebrow === info.wantEyebrow && info.monthTitle === info.wantMonthTitle && info.monthNote === info.wantNote, lang + ' month card translation wrong: ' + JSON.stringify({ e: info.monthEyebrow, t: info.monthTitle, n: info.monthNote.slice(0, 50) }));
    ok(info.monthMaizeBits.every(x => info.monthMaize.includes(x)) && info.monthTomatoBits.every(x => info.monthTomato.includes(x)) && info.wantMonthSourceBits.every(x => info.monthSource.includes(x)), lang + ' month card real prices/trends/source not translated: ' + JSON.stringify({ m: info.monthMaize.slice(0, 120), t: info.monthTomato.slice(0, 120), s: info.monthSource.slice(0, 120) }));
    ok(info.refTitle === info.wantRefTitle && info.refSummary === info.wantRefSummary && info.refDate === info.wantRefDate && info.refTrend3 === info.wantRefTrend3 && info.refPerKg === info.wantRefPerKg, lang + ' reference header/trend translation wrong: ' + JSON.stringify({ t: info.refTitle, s: info.refSummary, d: info.refDate, tr: info.refTrend3, kg: info.refPerKg }));
    ok(info.postHidden === false && info.postTitle === info.wantPostTitle && info.postWarn1 === info.wantWarn1 && info.postWarn2 === info.wantWarn2 && info.listWarn === info.wantListWarn, lang + ' share title/warnings wrong');
    ok(info.waLabel === info.wantWa && info.smsLabel === info.wantSms && info.copyLabel === info.wantCopy && info.listLabel === info.wantListLabel && info.copyListLabel === info.wantCopyList && info.listShareLabel === info.wantShareList, lang + ' share button labels wrong: ' + JSON.stringify({ wa: info.waLabel, list: info.listLabel }));
    ok(info.postText === info.expectedPost && info.waHref === 'https://wa.me/?text=' + encodeURIComponent(info.expectedPost) && info.smsHref === 'sms:?body=' + encodeURIComponent(info.expectedPost), lang + ' localized post message/links wrong: ' + JSON.stringify({ got: info.postText, want: info.expectedPost }));
    ok(info.listText.startsWith(info.listIntro) && info.listWaHref === 'https://wa.me/?text=' + encodeURIComponent(info.listText) && info.listSmsHref === 'sms:?body=' + encodeURIComponent(info.listText) && info.listText.includes('#list='), lang + ' localized list share text/links wrong: ' + info.listText.slice(0, 120));
    ok(info.qrTitle === info.wantQrTitle && info.qrNote === info.wantQrNote && info.qrAria === info.wantQrAria && info.listQrAria === info.wantListQrAria, lang + ' QR labels wrong');
    ok(info.backupTitle === info.wantBackupTitle && info.backupWarn === info.wantBackupWarn && info.calTitle === info.wantCalTitle && info.helpLead === info.wantHelpLead, lang + ' static new-section labels wrong');
    ok(info.harvestEyebrow === info.wantCrop && info.harvestBadge === info.wantDry && info.harvestCount === info.wantCount, lang + ' harvest card static translation wrong: ' + JSON.stringify({ e: info.harvestEyebrow, b: info.harvestBadge, c: info.harvestCount }));
    const S = await page.evaluate(l => window.STRINGS[l], lang);
    const dueToday = await page.evaluate(d => fmtDate(d), '2026-11-20');
    const due21 = await page.evaluate(d => fmtDate(d), '2026-11-21');
    const due30 = await page.evaluate(d => fmtDate(d), '2026-11-30');
    const due04 = await page.evaluate(d => fmtDate(d), '2026-12-04');
    const wantItems = [
      S.check.maizeTarp + ' | ' + S.harvest.due.replace('{date}', dueToday),
      S.check.maizeTurn + ' | ' + S.harvest.due.replace('{date}', dueToday),
      S.check.maizeTest + ' | ' + S.harvest.due.replace('{date}', due21),
      S.check.maizeLimit + ' | ' + S.harvest.due.replace('{date}', due30),
      S.check.maizeStore + ' | ' + S.harvest.due.replace('{date}', due04)
    ];
    ok(JSON.stringify(info.harvestItems) === JSON.stringify(wantItems), lang + ' harvest checklist not translated: ' + JSON.stringify(info.harvestItems.map(x => x.slice(0, 30))));
    ok(info.harvestSell.includes(info.wantSell) && info.harvestSell.length === 1 && !info.harvestText.includes('undefined'), lang + ' harvest sell note not translated: ' + JSON.stringify(info.harvestSell));
    ok(info.harvestOwn.length === 2 && info.harvestOwn[0] === info.wantOwn && info.harvestOwn[1] === info.wantWfp && info.harvestMeta.includes(info.wantPerKg), lang + ' harvest own price / WFP line not translated: ' + JSON.stringify({ got: info.harvestOwn, meta: info.harvestMeta, own: info.wantOwn, perkg: info.wantPerKg, wfp: info.wantWfp }));
    ok(info.sellBoxText.includes(info.wantTrend3) && info.sellBoxText.includes(info.wantTrend12), lang + ' harvest trend line not translated: ' + info.sellBoxText.slice(0, 240));
    // Copy message in every language.
    await page.evaluate(() => document.getElementById('postCopy').click());
    await sleep(60);
    const clip = await page.evaluate(async () => ({ text: await navigator.clipboard.readText(), toast: document.getElementById('toast').textContent.trim() }));
    ok(clip.text === info.postText && clip.toast === S.share.copied, lang + ' copy message failed: ' + JSON.stringify({ t: clip.toast, want: S.share.copied }));
    // Decode both rendered QR codes in every language.
    const url = await page.evaluate(() => shareUrlFor(shareablePosts()));
    await page.evaluate(() => document.querySelector('.tab[data-tab="surplus"]').click());
    await page.waitForTimeout(50);
    const dPost = await decodeQr(page, '#postQr .qr-svg');
    const dList = await decodeQr(page, '#listQr .qr-svg');
    ok(dPost === url && dList === url, lang + ' QR decode wrong: ' + JSON.stringify({ post: String(dPost).slice(0, 60), list: String(dList).slice(0, 60), url: url.slice(0, 60) }));
    out.counts.langShare++;
  }
  // Dynamic language switch also updates an open harvest card when it changes while visible.
  await page.evaluate(() => setLanguage('ki'));
  await page.waitForTimeout(100);
  const kiCheck = await page.evaluate(() => ({ item: document.querySelector('#harvestList .check-text').textContent.trim(), want: window.STRINGS.ki.check.maizeTarp, summary: document.querySelector('#priceReference .ref-market summary').textContent.trim(), wantSummary: window.STRINGS.ki.prices.refShowSeries.replace('{n}', '7') }));
  ok(kiCheck.item === kiCheck.want && kiCheck.summary === kiCheck.wantSummary, 'ki dynamic switch wrong: ' + JSON.stringify(kiCheck));
  ok(bucket.errors.length === 0 && bucket.externals.length === 0, 'language errors/externals: ' + JSON.stringify({ e: bucket.errors, x: bucket.externals }));
  await ctx.close();
  out.lang = results;
}

/* ---------- My Harvest: validation, checklist, due dates, sell/store note, delete ---------- */
async function harvestPass(browser) {
  const res = {};
  const ctx = await makeCtx(browser, 360, 740);
  await ctx.addInitScript({ content: seedScript('en', 'normal', { withData: true, withHarvest: false }) });
  const page = await ctx.newPage();
  const bucket = { errors: [], externals: [] };
  watch(page, bucket);
  const dialogs = [];
  let dismissNext = true;
  page.on('dialog', d => { dialogs.push(d.message()); if (dismissNext) { dismissNext = false; d.dismiss(); } else d.accept(); });
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(250);
  await installHelpers(page);
  const S = await page.evaluate(() => window.STRINGS.en);
  await page.evaluate(() => document.querySelector('.tab[data-tab="harvest"]').click());
  await page.waitForTimeout(80);
  const initial = await page.evaluate(() => ({
    empty: document.querySelector('#harvestList .empty-title').textContent.trim(), wantEmpty: window.STRINGS.en.harvest.emptyTitle,
    body: document.querySelector('#harvestList .empty').textContent.includes(window.STRINGS.en.harvest.emptyBody),
    dateVal: document.getElementById('harvestDate').value, dateMax: document.getElementById('harvestDate').max, today: todayISO(),
    crop: [...document.querySelectorAll('[data-harvest-crop]')].map(b => b.getAttribute('aria-pressed')),
    unit: [...document.querySelectorAll('[data-harvest-unit]')].map(b => b.getAttribute('aria-pressed')),
    cond: [...document.querySelectorAll('[data-harvest-condition]')].map(b => b.getAttribute('aria-pressed')),
    backupLead: document.querySelector('#backupCard .help').textContent.trim(), wantLead: window.STRINGS.en.backup.lead
  }));
  ok(initial.empty === initial.wantEmpty && initial.body && initial.dateVal === initial.today && initial.dateMax === initial.today, 'harvest initial state wrong: ' + JSON.stringify(initial));
  ok(JSON.stringify(initial.crop) === JSON.stringify(['true', 'false']) && JSON.stringify(initial.unit) === JSON.stringify(['true', 'false', 'false']) && JSON.stringify(initial.cond) === JSON.stringify(['true', 'false']), 'harvest default choices wrong');
  ok(initial.backupLead === initial.wantLead, 'backup lead wrong');
  // Empty and invalid inputs.
  await page.click('#harvestForm button[type="submit"]');
  let err = await page.evaluate(() => ({ q: document.getElementById('harvestQtyError').textContent.trim(), hidden: document.getElementById('harvestQtyError').hidden, n: document.querySelectorAll('#harvestList .harvest-card').length }));
  ok(!err.hidden && err.q === S.harvest.errQty && err.n === 0, 'empty harvest qty error wrong: ' + JSON.stringify(err));
  const badQty = [['0', 'errQtyNumber'], ['-5', 'errQtyNumber'], ['abc', 'errQtyNumber'], ['12.345', 'errQtyNumber'], ['100001', 'errQtyHigh']];
  for (const [val, key] of badQty) {
    await setField(page, 'harvestQty', val);
    await page.click('#harvestForm button[type="submit"]');
    err = await page.evaluate(() => ({ q: document.getElementById('harvestQtyError').textContent.trim(), hidden: document.getElementById('harvestQtyError').hidden, n: document.querySelectorAll('#harvestList .harvest-card').length }));
    ok(!err.hidden && err.q === S.harvest[key] && err.n === 0, 'bad harvest qty ' + val + ': ' + JSON.stringify(err));
  }
  await setField(page, 'harvestQty', '10');
  await setField(page, 'harvestDate', '2999-01-01');
  await page.click('#harvestForm button[type="submit"]');
  err = await page.evaluate(() => ({ d: document.getElementById('harvestDateError').textContent.trim(), hidden: document.getElementById('harvestDateError').hidden, n: document.querySelectorAll('#harvestList .harvest-card').length }));
  ok(!err.hidden && err.d === S.prices.errDate && err.n === 0, 'future harvest date not rejected: ' + JSON.stringify(err));

  // Maize, dry, 10 x 90 kg bag.
  await page.click('[data-harvest-crop="maize"]');
  await page.click('[data-harvest-unit="bag90"]');
  await page.click('[data-harvest-condition="dry"]');
  await setField(page, 'harvestQty', '10');
  await setField(page, 'harvestDate', '2026-11-20');
  await page.click('#harvestForm button[type="submit"]');
  await page.waitForTimeout(120);
  const maize = await page.evaluate(() => {
    const card = document.querySelector('#harvestList .harvest-card');
    return {
      status: document.getElementById('harvestStatus').textContent.trim(),
      count: document.querySelectorAll('#harvestList .harvest-card').length,
      eyebrow: card.querySelector('.eyebrow').textContent.trim(), h3: card.querySelector('h3').textContent.trim(),
      total: card.querySelector('.harvest-total').textContent.trim(), badge: card.querySelector('.qty-badge').textContent.trim(),
      meta: card.querySelector('.meta-line').textContent.trim(),
      checks: Array.from(card.querySelectorAll('.check-item')).map(li => ({ text: li.querySelector('.check-text').textContent.trim(), due: li.querySelector('.check-due').textContent.trim(), cites: Array.from(li.querySelectorAll('.cite')).map(c => c.textContent.trim()) })),
      countLabel: card.querySelector('.check-count').textContent.trim(),
      sellNotes: Array.from(card.querySelectorAll('.sell-note')).map(p => p.textContent.trim()),
      prices: Array.from(card.querySelectorAll('.harvest-price')).map(p => p.textContent.trim()),
      metaAll: Array.from(card.querySelectorAll('.meta-line')).map(p => p.textContent.trim()),
      goto: card.querySelector('[data-goto="prices"]') ? card.querySelector('[data-goto="prices"]').textContent.replace(/\s+/g, ' ').trim() : '',
      stored: JSON.parse(localStorage.getItem('mavuno.v1.harvests') || '[]')[0],
      overflow: document.documentElement.scrollWidth - innerWidth
    };
  });
  res.maize = { h3: maize.h3, total: maize.total, checks: maize.checks.map(c => c.due), prices: maize.prices, countLabel: maize.countLabel };
  ok(maize.status === S.harvest.saved && maize.count === 1 && maize.eyebrow === S.crops.maize && maize.h3 === '10 × 90 kg bag' && maize.total === S.harvest.kgTotal.replace('{kg}', '900') && maize.badge === S.harvest.dry, 'maize harvest card header wrong: ' + JSON.stringify(maize).slice(0, 300));
  ok(maize.meta === S.harvest.recorded.replace('{date}', '20 Nov 2026').replace('{condition}', S.harvest.dry), 'maize recorded line wrong: ' + maize.meta);
  const wantChecks = [
    [S.check.maizeTarp, '20 Nov 2026'], [S.check.maizeTurn, '20 Nov 2026'], [S.check.maizeTest, '21 Nov 2026'], [S.check.maizeLimit, '30 Nov 2026'], [S.check.maizeStore, '4 Dec 2026']
  ];
  ok(maize.checks.length === 5 && maize.checks.every((c, i) => c.text === wantChecks[i][0] && c.due === S.harvest.due.replace('{date}', wantChecks[i][1]) && c.cites.length >= 1), 'maize checklist/due dates wrong: ' + JSON.stringify(maize.checks));
  ok(maize.countLabel === '0 of 5 done' && maize.sellNotes.includes(S.harvest.sellMaize) && maize.stored.crop === 'maize' && maize.stored.unit === 'bag90' && maize.stored.qty === 10 && maize.stored.condition === 'dry' && maize.stored.date === '2026-11-20' && maize.overflow === 0, 'maize saved data/sell note wrong');
  ok(maize.prices.length === 2 && maize.prices[0] === S.harvest.ownPrice.replace('{crop}', S.crops.maize).replace('{price}', 'KSh 4,200').replace('{unit}', S.unitPrice.bag90).replace('{market}', 'Wote').replace('{date}', '1 Dec 2026'), 'harvest own price line wrong: ' + JSON.stringify(maize.prices));
  ok(maize.metaAll.includes(S.prices.perKg.replace('{price}', 'KSh 46.67')), 'harvest own per kg wrong: ' + JSON.stringify(maize.metaAll));
  ok(maize.prices[1] === S.harvest.wfpLine.replace('{market}', 'Kibuye (Kisumu)').replace('{price}', 'KSh 4,940').replace('{unit}', '90 kg bag').replace('{date}', '15 Nov 2026'), 'harvest WFP line wrong: ' + JSON.stringify(maize.prices));
  const sellText = await page.evaluate(() => document.querySelector('#harvestList .sell-box').textContent.replace(/\s+/g, ' ').trim());
  ok(sellText.includes(S.prices.trend3.replace('{change}', 'up 7.4%')) && sellText.includes(S.prices.trend12.replace('{change}', 'up 23.5%')), 'harvest real WFP trends missing: ' + sellText.slice(0, 240));
  ok(!/will earn|guaranteed|profit of|profit: KSh|certain profit/i.test(sellText) && sellText.includes('cannot predict future prices or your profit'), 'invented profit claim found: ' + sellText.slice(0, 200));
  ok(maize.goto === S.home.recordPrice, 'harvest record price button label wrong');
  // Tick done, persist, untick.
  await page.evaluate(() => document.querySelector('#harvestList .check-input').click());
  await page.waitForTimeout(100);
  let ticked = await page.evaluate(() => ({ count: document.querySelector('#harvestList .check-count').textContent.trim(), checked: document.querySelector('#harvestList .check-input').checked, stored: JSON.parse(localStorage.getItem('mavuno.v1.harvests'))[0].checks, doneClass: document.querySelector('#harvestList .check-item').classList.contains('is-done') }));
  ok(ticked.count === '1 of 5 done' && ticked.checked && ticked.stored.maizeTarp === true && ticked.doneClass, 'harvest checklist tick not saved: ' + JSON.stringify(ticked));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(250);
  await page.evaluate(() => document.querySelector('.tab[data-tab="harvest"]').click());
  await page.waitForTimeout(80);
  ticked = await page.evaluate(() => ({ count: document.querySelector('#harvestList .check-count').textContent.trim(), checked: document.querySelector('#harvestList .check-input').checked }));
  ok(ticked.count === '1 of 5 done' && ticked.checked, 'harvest checklist did not persist after reload: ' + JSON.stringify(ticked));
  await page.evaluate(() => document.querySelector('#harvestList .check-input').click());
  await page.waitForTimeout(80);
  const unticked = await page.evaluate(() => ({ count: document.querySelector('#harvestList .check-count').textContent.trim(), checks: JSON.parse(localStorage.getItem('mavuno.v1.harvests'))[0].checks }));
  ok(unticked.count === '0 of 5 done' && Object.keys(unticked.checks).length === 0, 'harvest untick not saved: ' + JSON.stringify(unticked));

  // Tomato, fresh, 3 x 50 kg bag (test crop switch defaults condition to fresh too).
  await page.click('[data-harvest-crop="tomato"]');
  const condAfterTomato = await page.evaluate(() => [...document.querySelectorAll('[data-harvest-condition]')].map(b => b.getAttribute('aria-pressed')));
  ok(JSON.stringify(condAfterTomato) === JSON.stringify(['false', 'true']), 'tomato crop should switch condition to fresh');
  await page.click('[data-harvest-unit="bag50"]');
  await setField(page, 'harvestQty', '3');
  await setField(page, 'harvestDate', '2026-12-10');
  await page.click('#harvestForm button[type="submit"]');
  await page.waitForTimeout(120);
  const tomato = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('#harvestList .harvest-card'));
    const card = cards[0];
    return {
      count: cards.length,
      firstTitle: card.querySelector('h3').textContent.trim(), firstCrop: card.querySelector('.eyebrow').textContent.trim(),
      total: card.querySelector('.harvest-total').textContent.trim(), badge: card.querySelector('.qty-badge').textContent.trim(),
      checks: Array.from(card.querySelectorAll('.check-item')).map(li => ({ text: li.querySelector('.check-text').textContent.trim(), due: li.querySelector('.check-due').textContent.trim() })),
      countLabel: card.querySelector('.check-count').textContent.trim(),
      sellNotes: Array.from(card.querySelectorAll('.sell-note')).map(p => p.textContent.trim()),
      prices: Array.from(card.querySelectorAll('.harvest-price')).map(p => p.textContent.trim()),
      metaAll: Array.from(card.querySelectorAll('.meta-line')).map(p => p.textContent.trim()),
      stored: JSON.parse(localStorage.getItem('mavuno.v1.harvests') || '[]')
    };
  });
  ok(tomato.count === 2 && tomato.firstCrop === S.crops.tomato && tomato.firstTitle === '3 × 50 kg bag' && tomato.total === S.harvest.kgTotal.replace('{kg}', '150') && tomato.badge === S.harvest.fresh, 'tomato harvest card header wrong: ' + JSON.stringify(tomato).slice(0, 240));
  const wantTomato = [
    [S.check.tomatoHarvest, '10 Dec 2026'], [S.check.tomatoSort, '10 Dec 2026'], [S.check.tomatoStore, '11 Dec 2026'], [S.check.tomatoSell, '14 Dec 2026']
  ];
  ok(tomato.checks.length === 4 && tomato.checks.every((c, i) => c.text === wantTomato[i][0] && c.due === S.harvest.due.replace('{date}', wantTomato[i][1])) && tomato.countLabel === '0 of 4 done', 'tomato checklist/due dates wrong: ' + JSON.stringify(tomato.checks));
  ok(tomato.sellNotes.includes(S.harvest.sellTomato) && tomato.prices.length === 2 && tomato.prices[0] === S.harvest.ownPrice.replace('{crop}', S.crops.tomato).replace('{price}', 'KSh 120').replace('{unit}', S.unitPrice.kg).replace('{market}', 'Wote').replace('{date}', '10 Dec 2026') && tomato.metaAll.includes(S.prices.perKg.replace('{price}', 'KSh 120')), 'tomato sell note/own price wrong: ' + JSON.stringify(tomato.prices));
  ok(tomato.prices[1] === S.harvest.wfpLine.replace('{market}', 'Kibuye (Kisumu)').replace('{price}', 'KSh 8,448').replace('{unit}', '64 kg crate').replace('{date}', '15 Nov 2026') && tomato.stored.length === 2 && tomato.stored[0].crop === 'tomato' && tomato.stored[0].condition === 'fresh', 'tomato WFP/stored wrong: ' + JSON.stringify(tomato.prices));
  res.tomato = { checks: tomato.checks.map(c => c.due), prices: tomato.prices.slice(0, 2) };

  // Delete: cancel keeps, accept removes.
  await page.evaluate(() => document.querySelector('#harvestList [data-delete-harvest]').click());
  await sleep(80);
  ok(dialogs[dialogs.length - 1] === S.harvest.confirmDelete && await page.evaluate(() => document.querySelectorAll('#harvestList .harvest-card').length === 2), 'harvest cancel delete wrong: ' + dialogs[dialogs.length - 1]);
  await page.evaluate(() => document.querySelector('#harvestList [data-delete-harvest]').click());
  await sleep(120);
  const afterDelete = await page.evaluate(() => ({ count: document.querySelectorAll('#harvestList .harvest-card').length, stored: JSON.parse(localStorage.getItem('mavuno.v1.harvests') || '[]').map(h => h.crop), toast: document.getElementById('toast').textContent.trim() }));
  ok(afterDelete.count === 1 && JSON.stringify(afterDelete.stored) === JSON.stringify(['maize']) && afterDelete.toast === S.harvest.deleted, 'harvest delete wrong: ' + JSON.stringify(afterDelete));
  // Record a price button jumps to prices.
  await page.evaluate(() => document.querySelector('#harvestList [data-goto="prices"]').click());
  await page.waitForTimeout(80);
  ok(!(await page.evaluate(() => document.getElementById('view-prices').hidden)), 'harvest record-price button did not open prices');
  // Corrupt stored harvest rows are ignored.
  await page.evaluate(() => {
    localStorage.setItem('mavuno.v1.harvests', JSON.stringify([
      { id: 'bad1', crop: 'rice', qty: 1, unit: 'kg', date: '2026-01-01', condition: 'dry' },
      { id: 'bad2', crop: 'maize', qty: 1, unit: 'kg', date: '2999-01-01', condition: 'dry' },
      { id: 'bad3', crop: 'maize', qty: 200000, unit: 'kg', date: '2026-01-01', condition: 'dry' },
      null, 'x',
      { id: 'ok1', crop: 'tomato', qty: 5, unit: 'kg', date: '2026-12-01', condition: 'fresh', checks: { tomatoStore: true } }
    ]));
  });
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(250);
  await page.evaluate(() => document.querySelector('.tab[data-tab="harvest"]').click());
  await page.waitForTimeout(80);
  const corrupt = await page.evaluate(() => ({ cards: document.querySelectorAll('#harvestList .harvest-card').length, checked: document.querySelectorAll('#harvestList .check-input:checked').length, title: document.querySelector('#harvestList .harvest-card h3').textContent.trim() }));
  ok(corrupt.cards === 1 && corrupt.checked === 1 && corrupt.title === '5 kg', 'corrupt harvest rows not sanitized: ' + JSON.stringify(corrupt));
  ok(bucket.errors.length === 0 && bucket.externals.length === 0, 'harvest errors/externals: ' + JSON.stringify({ e: bucket.errors, x: bucket.externals }));
  await ctx.close();
  out.harvest = res;
}

/* ---------- Backup export/import round trip, invalid input, cancel, storage failure ---------- */
async function backupPass(browser) {
  const res = {};
  // Source phone with data and settings (Kiswahili, large text).
  const ctx = await makeCtx(browser, 360, 740);
  await ctx.addInitScript({ content: seedScript('sw', 'large', { withData: true, withHarvest: true }) });
  const page = await ctx.newPage();
  const bucket = { errors: [], externals: [] };
  watch(page, bucket);
  page.on('dialog', d => d.accept());
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(250);
  const Ssw = await page.evaluate(() => window.STRINGS.sw);
  await page.evaluate(() => document.querySelector('.tab[data-tab="harvest"]').click());
  await page.waitForTimeout(80);
  // Tick one extra checklist item so checks are included.
  await page.evaluate(() => document.querySelectorAll('#harvestList .check-input')[1].click());
  await page.waitForTimeout(80);
  await page.click('#backupCreate');
  await page.waitForTimeout(60);
  const exported = await page.evaluate(() => ({
    text: document.getElementById('backupOut').value,
    readonly: document.getElementById('backupOut').readOnly,
    exportLabel: document.querySelector('#backupCard label[for="backupOut"]').textContent.trim(),
    importLabel: document.querySelector('#backupCard label[for="backupIn"]').textContent.trim(),
    privacy: document.querySelector('#backupCard .backup-warning').textContent.trim(),
    createLabel: document.getElementById('backupCreate').textContent.replace(/\s+/g, ' ').trim(),
    copyLabel: document.getElementById('backupCopy').textContent.replace(/\s+/g, ' ').trim(),
    importLabelBtn: document.getElementById('backupImport').textContent.replace(/\s+/g, ' ').trim(),
    stored: { prices: state.prices, posts: state.posts, harvests: state.harvests },
    settings: { lang: localStorage.getItem('mavuno.v1.lang'), size: localStorage.getItem('mavuno.v1.textSize'), welcome: localStorage.getItem('mavuno.v1.welcome') }
  }));
  let parsed = null;
  try { parsed = JSON.parse(exported.text); } catch (e) { parsed = null; }
  res.exported = { length: exported.text.length, app: parsed && parsed.app, version: parsed && parsed.version, counts: parsed && parsed.data ? [parsed.data.prices.length, parsed.data.posts.length, parsed.data.harvests.length] : null };
  ok(parsed && parsed.app === 'Mavuno' && parsed.version === 1 && parsed.data && Array.isArray(parsed.data.prices) && Array.isArray(parsed.data.posts) && Array.isArray(parsed.data.harvests) && parsed.data.settings, 'backup is not valid plain-text JSON: ' + exported.text.slice(0, 120));
  ok(parsed && parsed.data.prices.length === 3 && parsed.data.posts.length === 2 && parsed.data.harvests.length === 1 && parsed.data.harvests[0].checks.maizeTarp === true && parsed.data.harvests[0].checks.maizeTurn === true, 'backup data incomplete');
  ok(parsed && JSON.stringify(parsed.data.prices) === JSON.stringify(exported.stored.prices) && JSON.stringify(parsed.data.posts) === JSON.stringify(exported.stored.posts) && JSON.stringify(parsed.data.harvests) === JSON.stringify(exported.stored.harvests) && parsed.data.settings.lang === 'sw' && parsed.data.settings.textSize === 'large' && parsed.data.settings.welcome === '1', 'backup content does not match stored data/settings');
  ok(exported.readonly && exported.exportLabel === Ssw.backup.exportLabel && exported.importLabel === Ssw.backup.importLabel && exported.privacy === Ssw.backup.privacy && exported.createLabel === Ssw.backup.export && exported.copyLabel === Ssw.backup.copy && exported.importLabelBtn === Ssw.backup.import, 'backup labels/privacy wrong: ' + JSON.stringify(exported.privacy));
  await page.click('#backupCopy');
  await sleep(70);
  const copied = await page.evaluate(async () => ({ clip: await navigator.clipboard.readText(), status: document.getElementById('backupOutStatus').textContent.trim(), hidden: document.getElementById('backupOutStatus').hidden }));
  ok(copied.clip === exported.text && copied.status === Ssw.backup.copied && !copied.hidden, 'backup copy failed');
  await ctx.close();

  // New phone: invalid imports first, then valid import.
  const ctx2 = await makeCtx(browser, 360, 740);
  await ctx2.addInitScript({ content: seedScript('en', 'normal', { withData: false }) });
  const page2 = await ctx2.newPage();
  const bucket2 = { errors: [], externals: [] };
  watch(page2, bucket2);
  const dialogs = [];
  let mode = 'accept';
  page2.on('dialog', d => { dialogs.push(d.message()); if (mode === 'dismiss') d.dismiss(); else d.accept(); });
  await page2.goto(BASE, { waitUntil: 'load' });
  await page2.waitForTimeout(250);
  const Sen = await page2.evaluate(() => window.STRINGS.en);
  await page2.evaluate(() => document.querySelector('.tab[data-tab="harvest"]').click());
  await page2.waitForTimeout(80);
  await page2.click('#backupImport');
  await page2.waitForTimeout(60);
  let imp = await page2.evaluate(() => ({ err: document.getElementById('backupInError').textContent.trim(), hidden: document.getElementById('backupInError').hidden, statusHidden: document.getElementById('backupInStatus').hidden, prices: JSON.parse(localStorage.getItem('mavuno.v1.prices') || '[]').length }));
  ok(!imp.hidden && imp.err === Sen.backup.importErr && imp.statusHidden && imp.prices === 0, 'empty backup import wrong: ' + JSON.stringify(imp));
  await setField(page2, 'backupIn', '{"app":"Other","version":1,"data":{"prices":[],"posts":[],"harvests":[],"settings":{}}}');
  await page2.click('#backupImport');
  await page2.waitForTimeout(80);
  imp = await page2.evaluate(() => ({ err: document.getElementById('backupInError').textContent.trim(), hidden: document.getElementById('backupInError').hidden, prices: JSON.parse(localStorage.getItem('mavuno.v1.prices') || '[]').length }));
  ok(!imp.hidden && imp.err === Sen.backup.importErr && imp.prices === 0 && dialogs[0] === Sen.backup.confirm, 'wrong-app backup import wrong: ' + JSON.stringify({ imp, dialog: dialogs[0] }));
  const badShape = JSON.parse(exported.text); badShape.data.prices = 'nope';
  await setField(page2, 'backupIn', JSON.stringify(badShape));
  await page2.click('#backupImport');
  await page2.waitForTimeout(80);
  imp = await page2.evaluate(() => ({ err: document.getElementById('backupInError').textContent.trim(), prices: JSON.parse(localStorage.getItem('mavuno.v1.prices') || '[]').length, err2: document.getElementById('backupInError').hidden }));
  ok(imp.err === Sen.backup.importErr && imp.prices === 0 && !imp.err2, 'bad-shape backup import wrong: ' + JSON.stringify(imp));
  // Cancel confirm changes nothing.
  await setField(page2, 'backupIn', exported.text);
  mode = 'dismiss';
  await page2.click('#backupImport');
  await page2.waitForTimeout(80);
  mode = 'accept';
  imp = await page2.evaluate(() => ({ prices: JSON.parse(localStorage.getItem('mavuno.v1.prices') || '[]').length, statusHidden: document.getElementById('backupInStatus').hidden, lang: document.documentElement.lang }));
  ok(imp.prices === 0 && imp.statusHidden && imp.lang === 'en', 'cancelled import changed data: ' + JSON.stringify(imp));
  // Storage full during import: clear error and no partial state change.
  await page2.evaluate(() => { window.__origSetItem = Storage.prototype.setItem; let n = 0; Storage.prototype.setItem = function () { n++; if (n > 2) throw new DOMException('quota', 'QuotaExceededError'); return window.__origSetItem.apply(this, arguments); }; });
  await page2.click('#backupImport');
  await page2.waitForTimeout(80);
  const failed = await page2.evaluate(() => ({ err: document.getElementById('backupInError').textContent.trim(), hidden: document.getElementById('backupInError').hidden, prices: JSON.parse(localStorage.getItem('mavuno.v1.prices') || '[]').length, lang: document.documentElement.lang, statePrices: state.prices.length }));
  await page2.evaluate(() => { Storage.prototype.setItem = window.__origSetItem; });
  ok(!failed.hidden && failed.err === Sen.backup.storageErr && failed.prices === 0 && failed.statePrices === 0, 'storage-full import wrong: ' + JSON.stringify(failed));
  // Valid import into the new phone.
  await page2.click('#backupImport');
  await page2.waitForTimeout(200);
  const imported = await page2.evaluate(() => ({
    status: document.getElementById('backupInStatus').textContent.trim(), statusHidden: document.getElementById('backupInStatus').hidden, errHidden: document.getElementById('backupInError').hidden,
    lang: document.documentElement.lang, size: document.documentElement.getAttribute('data-text-size'),
    prices: JSON.parse(localStorage.getItem('mavuno.v1.prices')), posts: JSON.parse(localStorage.getItem('mavuno.v1.posts')), harvests: JSON.parse(localStorage.getItem('mavuno.v1.harvests')),
    cards: document.querySelectorAll('#harvestList .harvest-card').length, checked: document.querySelectorAll('#harvestList .check-input:checked').length,
    monthTitle: document.querySelector('#monthCard .eyebrow').textContent.trim(), wantMonthTitle: window.STRINGS.sw.home.monthTitle,
    tabVisible: !document.getElementById('view-harvest').hidden
  }));
  const Ssw2 = await page2.evaluate(() => window.STRINGS.sw);
  ok(imported.errHidden === true && imported.statusHidden === false && imported.status === Ssw2.backup.importOk && imported.lang === 'sw' && imported.size === 'large', 'valid import status/settings wrong: ' + JSON.stringify({ s: imported.status, lang: imported.lang, size: imported.size }));
  ok(imported.prices.length === 3 && imported.posts.length === 2 && imported.harvests.length === 1 && imported.harvests[0].checks.maizeTarp === true && imported.harvests[0].checks.maizeTurn === true && imported.cards === 1 && imported.checked === 2, 'valid import data wrong: ' + JSON.stringify({ p: imported.prices.length, po: imported.posts.length, h: imported.harvests.length, cards: imported.cards, checked: imported.checked }));
  ok(imported.monthTitle === imported.wantMonthTitle && imported.tabVisible, 'valid import did not refresh language/view');
  await page2.reload({ waitUntil: 'load' });
  await page2.waitForTimeout(250);
  const persisted = await page2.evaluate(() => ({ lang: document.documentElement.lang, size: document.documentElement.getAttribute('data-text-size'), prices: JSON.parse(localStorage.getItem('mavuno.v1.prices') || '[]').length, harvests: JSON.parse(localStorage.getItem('mavuno.v1.harvests') || '[]').length }));
  ok(persisted.lang === 'sw' && persisted.size === 'large' && persisted.prices === 3 && persisted.harvests === 1, 'import did not persist after reload: ' + JSON.stringify(persisted));
  res.imported = { status: imported.status, cards: imported.cards, checked: imported.checked, persisted };
  res.dialogs = dialogs;
  ok(bucket.errors.length === 0 && bucket.externals.length === 0 && bucket2.errors.length === 0 && bucket2.externals.length === 0, 'backup errors/externals: ' + JSON.stringify({ e: bucket.errors, x: bucket.externals, e2: bucket2.errors }));
  await ctx2.close();
  out.backup = res;
}

/* ---------- Layout sweep: 7 languages x 3 widths x 3 text sizes x 7 views ---------- */
async function sweepPass(browser) {
  out.sweep = {};
  for (const lang of LANGS) {
    const ctx = await makeCtx(browser, 360, 640);
    await ctx.addInitScript({ content: seedScript(lang, 'normal', { withData: true, withHarvest: true }) });
    const page = await ctx.newPage();
    const bucket = { errors: [], externals: [] };
    watch(page, bucket);
    page.on('dialog', d => d.accept());
    await page.goto(BASE, { waitUntil: 'load' });
    await page.waitForTimeout(250);
    await installHelpers(page);
    // Post one food item in this session so the after-posting share panel is in the layout.
    await page.evaluate(() => { document.querySelector('.tab[data-tab="surplus"]').click(); });
    await page.waitForTimeout(50);
    if (await page.evaluate(() => document.getElementById('surplusForm').hidden)) await page.click('#showFormBtn');
    await setField(page, 'surplusFood', 'Maize');
    await setField(page, 'surplusQty', '2 bags');
    await setField(page, 'surplusPlace', 'Wote');
    await setField(page, 'surplusPhone', '0712345678');
    await page.click('#surplusForm button[type="submit"]');
    await page.waitForTimeout(120);
    const langRes = { smallTargets: [], missingIcons: [], badLabels: [], overflow: [] };
    for (const [w, h] of WIDTHS) {
      await page.setViewportSize({ width: w, height: h });
      for (const size of SIZES) {
        await page.evaluate(s => { setTextSize(s); }, size);
        await page.waitForTimeout(15);
        for (const view of VIEWS) {
          await gotoView(page, view);
          const r = await page.evaluate(() => ({
            layout: window.r7Layout(innerWidth), bad: window.r7Labels(document.documentElement.lang),
            icons: window.r7MissingIcons(), targets: window.r7TapTargets()
          }));
          out.counts.langWidthSizeView++;
          const tag = `${lang} ${w}x${h} ${size} ${view}`;
          ok(r.layout.docOverflow <= 0 && !r.layout.offenders.length, `layout ${tag}: ` + JSON.stringify(r.layout));
          ok(!r.bad.length, `labels ${tag}: ` + JSON.stringify(r.bad));
          ok(!r.icons.length, `icons ${tag}: ` + JSON.stringify(r.icons));
          ok(!r.targets.length, `targets ${tag}: ` + JSON.stringify(r.targets));
          if (r.bad.length) langRes.badLabels.push(tag + ' ' + r.bad.join(';'));
          if (r.targets.length) langRes.smallTargets.push(tag + ' ' + r.targets.join(';'));
          if (r.icons.length) langRes.missingIcons.push(tag + ' ' + r.icons.join(';'));
          if (r.layout.docOverflow > 0 || r.layout.offenders.length) langRes.overflow.push(tag + ' ' + JSON.stringify(r.layout));
        }
      }
    }
    await page.setViewportSize({ width: 360, height: 640 });
    await page.evaluate(() => setTextSize('normal'));
    ok(bucket.errors.length === 0 && bucket.externals.length === 0, 'sweep ' + lang + ' errors/externals: ' + JSON.stringify({ e: bucket.errors.slice(0, 3), x: bucket.externals.slice(0, 3) }));
    out.sweep[lang] = { bad: langRes.badLabels.slice(0, 4), targets: langRes.smallTargets.slice(0, 6), icons: langRes.missingIcons.slice(0, 4), overflow: langRes.overflow.slice(0, 4) };
    await ctx.close();
  }
}

/* ---------- Contrast (visual accessibility) ---------- */
const r5src = fs.readFileSync(path.join(process.cwd(), '.test-tools', 'r5-check.js'), 'utf8');
const CONTRAST_FN = require('node:vm').runInNewContext(r5src.match(/const CONTRAST_FN = (`[\s\S]*?`);/)[1]);
async function contrastPass(browser) {
  out.contrast = {};
  for (const lang of LANGS) {
    const ctx = await makeCtx(browser, 360, 740);
    await ctx.addInitScript({ content: seedScript(lang, 'normal', { withData: true, withHarvest: true }) });
    const page = await ctx.newPage();
    await page.goto(BASE, { waitUntil: 'load' });
    await page.waitForTimeout(220);
    await page.evaluate(src => { (0, eval)(src); }, CONTRAST_FN);
    const r = await page.evaluate(() => {
      const c = mavContrast();
      for (const tab of ['home', 'harvest', 'prices', 'surplus', 'about']) { document.querySelector('.tab[data-tab="' + tab + '"]').click(); c.collect(); }
      document.querySelector('.tab[data-tab="home"]').click(); document.querySelector('#view-home [data-open-save]').click(); c.collect();
      document.querySelector('.tab[data-tab="home"]').click(); document.querySelector('#view-home [data-open-guide-crop="maize"]').click(); c.collect();
      return c.result();
    });
    out.contrast[lang] = { min: r.min, failures: r.failures.length, checked: r.checked, topbarRatio: r.topbarRatio, placeholderRatio: r.placeholderRatio };
    out.counts.contrastLang++;
    ok(r.failures.length === 0 && r.topbarRatio >= 4.5 && (!r.placeholderRatio || r.placeholderRatio >= 4.5), 'contrast ' + lang + ': ' + JSON.stringify({ failures: r.failures.slice(0, 6), top: r.topbarRatio, ph: r.placeholderRatio }));
    await ctx.close();
  }
}

/* ---------- Offline service worker reload in every language ---------- */
async function offlinePass(browser) {
  const ctx = await makeCtx(browser, 360, 740);
  await ctx.addInitScript({ content: seedScript('en', 'normal', { withData: true, withHarvest: true }) });
  const page = await ctx.newPage();
  const bucket = { errors: [], externals: [] };
  watch(page, bucket);
  await page.goto(BASE, { waitUntil: 'load' });
  await page.evaluate(() => Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(r, 15000))]));
  for (let i = 0; i < 50; i++) { if (await page.evaluate(() => !!navigator.serviceWorker.controller)) break; await sleep(300); }
  const sw = await page.evaluate(async () => {
    const keys = await caches.keys();
    const name = keys.includes('mavuno-v8') ? 'mavuno-v8' : keys[keys.length - 1];
    const cache = name ? await caches.open(name) : null;
    return { controller: !!navigator.serviceWorker.controller, keys, files: cache ? (await cache.keys()).map(r => new URL(r.url).pathname).sort() : [] };
  });
  out.sw = sw;
  ok(sw.controller && sw.keys.includes('mavuno-v8') && sw.files.length === 10 && sw.files.includes('/prices-snapshot.js') && sw.files.includes('/index.html'), 'SW/cache wrong: ' + JSON.stringify(sw));
  await ctx.setOffline(true);
  await page.setViewportSize({ width: 320, height: 568 });
  const results = {};
  for (const lang of LANGS) {
    await page.evaluate(l => setLanguage(l), lang);
    await page.waitForTimeout(100);
    await page.reload({ waitUntil: 'load', timeout: 30000 });
    await page.waitForTimeout(250);
    await installHelpers(page);
    const r = await page.evaluate(l => {
      const S = window.STRINGS[l];
      const now = new Date();
      const out = {
        lang: document.documentElement.lang, homeVisible: !document.getElementById('view-home').hidden,
        h1: document.querySelector('#view-home h1').textContent.replace(/\s+/g, ' ').trim(), wantH1: S.home.title,
        banner: !document.getElementById('netBanner').hidden, bannerText: document.getElementById('netBanner').textContent.trim(), wantBanner: S.offlineBanner,
        refBlocks: document.querySelectorAll('#priceReference .ref-market').length,
        prices: document.querySelectorAll('.price-card').length, posts: document.querySelectorAll('#surplusList .surplus-card').length,
        harvests: document.querySelectorAll('#harvestList .harvest-card').length,
        month: document.querySelector('#monthCard .eyebrow').textContent.trim(), wantMonth: S.home.monthTitle,
        cal: document.querySelector('#seasonCalendar h2').textContent.trim(), wantCal: S.calendar.title,
        sources: document.querySelectorAll('#sourcesList .source-card').length, online: navigator.onLine,
        bad: window.r7Labels(l)
      };
      return out;
    }, lang);
    results[lang] = { lang: r.lang, h1: r.h1, month: r.month, refBlocks: r.refBlocks, prices: r.prices, posts: r.posts, harvests: r.harvests, sources: r.sources };
    ok(r.homeVisible && r.lang === lang && r.h1 === r.wantH1 && r.banner && r.bannerText === r.wantBanner && r.online === false && r.refBlocks === 6 && r.prices === 2 && r.posts === 1 && r.harvests === 1 && r.month === r.wantMonth && r.cal === r.wantCal && r.sources === 10 && !r.bad.length, 'offline reload ' + lang + ': ' + JSON.stringify(r));
    for (const size of ['normal', 'xlarge']) {
      await setSize(page, size);
      for (const view of VIEWS) {
        await gotoView(page, view);
        const l = await page.evaluate(() => window.r7Layout(innerWidth));
        ok(l.docOverflow <= 0 && !l.offenders.length, `offline layout ${lang} ${size} ${view}: ` + JSON.stringify(l));
      }
    }
    await setSize(page, 'normal');
    await gotoView(page, 'home');
    out.counts.offlineLang++;
  }
  out.offline = results;
  await ctx.setOffline(false);
  ok(bucket.errors.length === 0 && bucket.externals.length === 0, 'offline errors/externals: ' + JSON.stringify({ e: bucket.errors, x: bucket.externals }));
  await ctx.close();
}

/* ---------- Single-file offline HTML from file:// in every language ---------- */
async function singleFilePass(browser) {
  const fileUrl = 'file://' + path.resolve('download/mavuno-offline.html');
  const ctx = await makeCtx(browser, 320, 568);
  const page = await ctx.newPage();
  const bucket = { errors: [], externals: [] };
  watch(page, bucket);
  const fileReqs = [];
  page.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) fileReqs.push(r.url()); });
  page.on('dialog', d => d.accept());
  await page.goto(fileUrl, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  const first = await page.evaluate(() => ({ welcome: !document.getElementById('welcome').hidden, choices: document.querySelectorAll('#welcomeLangs .lang-choice').length, startH: Math.round(document.getElementById('welcomeStart').getBoundingClientRect().height), overflow: document.documentElement.scrollWidth - innerWidth, sw: 'serviceWorker' in navigator }));
  ok(first.welcome && first.choices === 7 && first.startH >= 48 && first.overflow === 0, 'single-file welcome wrong: ' + JSON.stringify(first));
  await page.evaluate(() => { document.querySelector('#welcomeLangs .lang-choice[data-lang="so"]').click(); document.getElementById('welcomeStart').click(); });
  await page.waitForTimeout(200);
  const results = {};
  for (const lang of LANGS) {
    await page.evaluate(code => {
      if (!document.getElementById('welcome').hidden) { document.querySelector('#welcomeLangs .lang-choice[data-lang="' + code + '"]').click(); document.getElementById('welcomeStart').click(); }
      else if (document.documentElement.lang !== code) setLanguage(code);
    }, lang);
    await page.waitForTimeout(150);
    const beforeReload = await page.evaluate(() => document.documentElement.lang);
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(250);
    await installHelpers(page);
    const r = await page.evaluate(l => {
      const S = window.STRINGS[l];
      return {
        welcomeHidden: document.getElementById('welcome').hidden, lang: document.documentElement.lang, storedLang: localStorage.getItem('mavuno.v1.lang'),
        isFileClass: document.documentElement.classList.contains('is-file'), audio: document.querySelectorAll('audio').length,
        fileNote: getComputedStyle(document.querySelector('.file-note')).display !== 'none' && document.querySelector('.file-note').textContent.trim() === S.save.fileNote,
        httpHidden: getComputedStyle(document.querySelector('.download-links')).display === 'none',
        homeVisible: !document.getElementById('view-home').hidden, month: document.querySelector('#monthCard .eyebrow').textContent.trim(), wantMonth: S.home.monthTitle,
        refBlocks: document.querySelectorAll('#priceReference .ref-market').length, cal: document.querySelector('#seasonCalendar h2').textContent.trim(), wantCal: S.calendar.title
      };
    }, lang);
    ok(r.welcomeHidden && beforeReload === lang && r.lang === lang && r.storedLang === lang && r.isFileClass && r.audio === 0 && r.fileNote && r.httpHidden && r.homeVisible && r.month === r.wantMonth && r.refBlocks === 6 && r.cal === r.wantCal, 'single-file ' + lang + ' state wrong: ' + JSON.stringify(r));
    for (const size of ['normal', 'xlarge']) {
      await setSize(page, size);
      for (const view of VIEWS) {
        await gotoView(page, view);
        const vs = await page.evaluate(([l, v]) => {
          const S = window.STRINGS[l];
          const active = document.getElementById('view-' + v);
          const h1 = active && active.querySelector('h1') ? active.querySelector('h1').textContent.replace(/\s+/g, ' ').trim() : '';
          return { layout: window.r7Layout(innerWidth), bad: window.r7Labels(l), icons: window.r7MissingIcons(), h1, wantH1: S[v].title, visible: !!active && !active.hidden };
        }, [lang, view]);
        out.counts.singleFileView++;
        ok(vs.visible && vs.h1 === vs.wantH1 && vs.layout.docOverflow <= 0 && !vs.layout.offenders.length && !vs.bad.length && !vs.icons.length, `single-file ${lang} ${size} ${view}: ` + JSON.stringify(vs));
      }
    }
    await setSize(page, 'normal');
    await gotoView(page, 'home');
    results[lang] = { lang: r.lang, month: r.month, refBlocks: r.refBlocks, httpHidden: r.httpHidden };
  }
  // Data entry and sharing inside file:// uses the public Mavuno URL for links and QR.
  await page.evaluate(() => setLanguage('en'));
  await page.waitForTimeout(120);
  await gotoView(page, 'harvest');
  await page.click('[data-harvest-crop="maize"]');
  await page.click('[data-harvest-unit="bag50"]');
  await setField(page, 'harvestQty', '4');
  await setField(page, 'harvestDate', '2026-12-01');
  await page.click('#harvestForm button[type="submit"]');
  await page.waitForTimeout(120);
  const fileHarvest = await page.evaluate(() => ({ cards: document.querySelectorAll('#harvestList .harvest-card').length, title: document.querySelector('#harvestList .harvest-card h3').textContent.trim(), stored: JSON.parse(localStorage.getItem('mavuno.v1.harvests') || '[]').length }));
  ok(fileHarvest.cards === 1 && fileHarvest.title === '4 × 50 kg bag' && fileHarvest.stored === 1, 'single-file harvest save failed: ' + JSON.stringify(fileHarvest));
  await gotoView(page, 'surplus');
  await page.click('#showFormBtn').catch(() => {});
  await setField(page, 'surplusFood', 'Maize');
  await setField(page, 'surplusQty', '2 bags');
  await setField(page, 'surplusPlace', 'Wote');
  await setField(page, 'surplusPhone', '0712345678');
  await page.click('#surplusForm button[type="submit"]');
  await page.waitForTimeout(150);
  const fileShare = await page.evaluate(() => ({ hidden: document.getElementById('postShare').hidden, text: state.postShareText, url: shareUrlFor(shareablePosts()), wa: document.getElementById('postWhatsApp').getAttribute('href'), sms: document.getElementById('postSms').getAttribute('href') }));
  ok(!fileShare.hidden && fileShare.url.startsWith('https://mavuno-phi.vercel.app/#list=') && fileShare.text.includes(fileShare.url) && fileShare.wa === 'https://wa.me/?text=' + encodeURIComponent(fileShare.text) && fileShare.sms === 'sms:?body=' + encodeURIComponent(fileShare.text), 'single-file public share URL wrong: ' + JSON.stringify({ url: fileShare.url.slice(0, 70), hidden: fileShare.hidden }));
  const decoded = await decodeQr(page, '#postQr .qr-svg');
  ok(decoded === fileShare.url, 'single-file QR did not decode to public Mavuno URL: ' + String(decoded).slice(0, 70));
  // Backup round trip inside the one-file copy.
  await gotoView(page, 'harvest');
  await page.click('#backupCreate');
  const fileBackup = await page.evaluate(() => document.getElementById('backupOut').value);
  await page.evaluate(() => localStorage.clear());
  await setField(page, 'backupIn', fileBackup);
  await page.click('#backupImport');
  await page.waitForTimeout(150);
  const fileRestored = await page.evaluate(() => ({ status: document.getElementById('backupInStatus').textContent.trim(), prices: JSON.parse(localStorage.getItem('mavuno.v1.prices') || '[]').length, harvests: JSON.parse(localStorage.getItem('mavuno.v1.harvests') || '[]').length, lang: localStorage.getItem('mavuno.v1.lang'), errHidden: document.getElementById('backupInError').hidden }));
  const wantImportOk = await page.evaluate(() => window.STRINGS.en.backup.importOk);
  ok(fileRestored.errHidden && fileRestored.prices === 0 && fileRestored.harvests === 1 && fileRestored.lang === 'en' && fileRestored.status === wantImportOk, 'single-file backup round trip failed: ' + JSON.stringify(fileRestored));
  out.singleFile = results;
  out.singleFileShare = { urlStart: fileShare.url.slice(0, 60), decodedStart: String(decoded).slice(0, 60) };
  out.singleFileRequests = fileReqs;
  ok(fileReqs.length === 0 && bucket.errors.length === 0 && bucket.externals.length === 0, 'single-file requests/errors: ' + JSON.stringify({ r: fileReqs.slice(0, 4), e: bucket.errors.slice(0, 4), x: bucket.externals.slice(0, 4) }));
  await ctx.close();
}

/* ---------- Storage full, blocked storage, corrupt data ---------- */
async function storagePass(browser) {
  const res = {};
  const ctx = await makeCtx(browser, 360, 740);
  await ctx.addInitScript({ content: seedScript('en', 'normal', { withData: true, withHarvest: true }) });
  const page = await ctx.newPage();
  const bucket = { errors: [], externals: [] };
  watch(page, bucket);
  page.on('dialog', d => d.accept());
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(250);
  const S = await page.evaluate(() => window.STRINGS.en);
  await page.evaluate(() => { window.__origSetItem = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('quota', 'QuotaExceededError'); }; });
  // Harvest save fails clearly.
  await gotoView(page, 'harvest');
  await setField(page, 'harvestQty', '2');
  await page.click('#harvestForm button[type="submit"]');
  await sleep(80);
  const fullHarvest = await page.evaluate(() => ({ err: document.getElementById('harvestFormError').textContent.trim(), hidden: document.getElementById('harvestFormError').hidden, cards: document.querySelectorAll('#harvestList .harvest-card').length, statusHidden: document.getElementById('harvestStatus').hidden, stored: JSON.parse(localStorage.getItem('mavuno.v1.harvests')).length }));
  res.fullHarvest = fullHarvest;
  ok(!fullHarvest.hidden && fullHarvest.err === S.common.storageError && fullHarvest.cards === 1 && fullHarvest.statusHidden && fullHarvest.stored === 1, 'storage-full harvest wrong: ' + JSON.stringify(fullHarvest));
  out.counts.storage++;
  // Checklist tick rolls back and shows toast.
  await page.evaluate(() => document.querySelectorAll('#harvestList .check-input')[1].click());
  await sleep(80);
  const fullTick = await page.evaluate(() => ({ checked: document.querySelectorAll('#harvestList .check-input')[1].checked, toast: document.getElementById('toast').textContent.trim(), count: document.querySelector('#harvestList .check-count').textContent.trim() }));
  ok(!fullTick.checked && fullTick.toast === S.common.storageError && fullTick.count === '1 of 5 done', 'storage-full checklist tick wrong: ' + JSON.stringify(fullTick));
  out.counts.storage++;
  // Harvest delete fails and keeps the card.
  await page.evaluate(() => document.querySelector('#harvestList [data-delete-harvest]').click());
  await sleep(80);
  const fullDel = await page.evaluate(() => ({ cards: document.querySelectorAll('#harvestList .harvest-card').length, toast: document.getElementById('toast').textContent.trim() }));
  ok(fullDel.cards === 1 && fullDel.toast === S.common.storageError, 'storage-full harvest delete wrong: ' + JSON.stringify(fullDel));
  out.counts.storage++;
  // Backup import fails cleanly.
  await page.click('#backupCreate');
  const backupText = await page.evaluate(() => document.getElementById('backupOut').value);
  await setField(page, 'backupIn', backupText);
  await page.click('#backupImport');
  await sleep(80);
  const fullImport = await page.evaluate(() => ({ err: document.getElementById('backupInError').textContent.trim(), hidden: document.getElementById('backupInError').hidden, cards: document.querySelectorAll('#harvestList .harvest-card').length }));
  ok(!fullImport.hidden && fullImport.err === S.backup.storageErr && fullImport.cards === 1, 'storage-full backup import wrong: ' + JSON.stringify(fullImport));
  out.counts.storage++;
  // New price/surplus save still reports failure.
  await gotoView(page, 'prices');
  await setField(page, 'priceMarket', 'Nakuru');
  await setField(page, 'priceAmount', '3900');
  await page.click('#priceForm button[type="submit"]');
  await sleep(80);
  const fullPrice = await page.evaluate(() => ({ err: document.getElementById('priceFormError').textContent.trim(), cards: document.querySelectorAll('.price-card').length }));
  ok(fullPrice.err === S.prices.savedFail && fullPrice.cards === 2, 'storage-full price wrong: ' + JSON.stringify(fullPrice));
  out.counts.storage++;
  await page.evaluate(() => { Storage.prototype.setItem = window.__origSetItem; });
  // Corrupt/broken JSON must not crash.
  await page.evaluate(() => { localStorage.setItem('mavuno.v1.prices', '{not json'); localStorage.setItem('mavuno.v1.posts', '"nope"'); localStorage.setItem('mavuno.v1.harvests', '[bad'); });
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(250);
  const broken = await page.evaluate(() => ({ home: !document.getElementById('view-home').hidden, month: !document.getElementById('monthCard').hidden, cards: document.querySelectorAll('.price-card').length, posts: document.querySelectorAll('#surplusList .surplus-card').length, harvests: document.querySelectorAll('#harvestList .harvest-card').length }));
  ok(broken.home && broken.month && broken.cards === 0 && broken.posts === 0 && broken.harvests === 0, 'broken JSON not handled: ' + JSON.stringify(broken));
  out.counts.storage++;
  ok(bucket.errors.length === 0, 'storage-full/corrupt errors: ' + JSON.stringify(bucket.errors));
  await ctx.close();

  // Storage blocked from the very first load.
  const ctx2 = await makeCtx(browser, 360, 640);
  await ctx2.addInitScript({ content: "(() => { Storage.prototype.getItem = function () { throw new Error('blocked'); }; Storage.prototype.setItem = function () { throw new Error('blocked'); }; })();" });
  const page2 = await ctx2.newPage();
  const bucket2 = { errors: [], externals: [] };
  watch(page2, bucket2);
  await page2.goto(BASE, { waitUntil: 'load' });
  await page2.waitForTimeout(250);
  const noStore = await page2.evaluate(() => ({ welcome: !document.getElementById('welcome').hidden, choices: document.querySelectorAll('#welcomeLangs .lang-choice').length }));
  ok(noStore.welcome && noStore.choices === 7, 'blocked storage welcome: ' + JSON.stringify(noStore));
  await page2.click('#welcomeStart');
  await page2.waitForTimeout(200);
  const noStoreHome = await page2.evaluate(() => ({ home: !document.getElementById('view-home').hidden, cards: document.querySelectorAll('.home-card').length, monthTitle: document.querySelector('#monthCard h2') ? document.querySelector('#monthCard h2').textContent.trim() : '', refBlocks: document.querySelectorAll('#priceReference .ref-market').length }));
  ok(noStoreHome.home && noStoreHome.cards === 3 && noStoreHome.monthTitle.length > 0 && noStoreHome.refBlocks === 6, 'blocked storage home/reference: ' + JSON.stringify(noStoreHome));
  await page2.evaluate(() => document.querySelector('.tab[data-tab="harvest"]').click());
  await setField(page2, 'harvestQty', '2');
  await page2.click('#harvestForm button[type="submit"]');
  await sleep(80);
  const noStoreHarvest = await page2.evaluate(() => ({ err: document.getElementById('harvestFormError').textContent.trim(), want: window.STRINGS.en.common.storageError, cards: document.querySelectorAll('#harvestList .harvest-card').length }));
  ok(noStoreHarvest.err === noStoreHarvest.want && noStoreHarvest.cards === 0, 'blocked storage harvest save wrong: ' + JSON.stringify(noStoreHarvest));
  out.counts.storage++;
  res.blocked = { noStore, noStoreHome, noStoreHarvest };
  ok(bucket2.errors.length === 0, 'blocked storage errors: ' + JSON.stringify(bucket2.errors));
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
  const ctx = await browser.newContext({ viewport: { width: PROFILE.width, height: PROFILE.height }, isMobile: true, hasTouch: true, locale: 'en-KE', userAgent: PROFILE.ua, acceptDownloads: true, deviceScaleFactor: 2 });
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
  ok(decodedBytes <= 500 * 1024, 'first load payload too big: ' + decodedBytes + ' bytes decoded');
  ok(IS_LIVE ? transferBytes <= 130 * 1024 : true, 'live transfer too big: ' + transferBytes);
  ok(homeMs <= 25000, 'app not ready in 25 s on 3G profile: ' + homeMs + ' ms');
  ok(perf.nodes < 2200, 'too many DOM nodes for cheap phone: ' + perf.nodes);
  ok(await page.evaluate(() => document.querySelectorAll('#view-home .home-card').length === 3 && document.querySelectorAll('#monthCard .month-prices li').length === 2 && document.documentElement.scrollWidth - innerWidth === 0), 'home not usable on 360 profile');
  // Interaction under throttle: guide opens with calendar and steps.
  const tClick = Date.now();
  await page.evaluate(() => document.querySelector('[data-open-guide-crop="maize"]').click());
  await page.waitForFunction(() => !document.getElementById('view-guide').hidden && document.querySelectorAll('#guideCards .step').length === 13, null, { timeout: 15000 });
  profileRes.guideOpenMs = Date.now() - tClick;
  ok(profileRes.guideOpenMs < 5000, 'guide slow to open under throttle: ' + profileRes.guideOpenMs + ' ms');
  await page.evaluate(() => Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(r, 30000))]));
  for (let i = 0; i < 80; i++) { if (await page.evaluate(() => !!navigator.serviceWorker.controller)) break; await sleep(300); }
  const swReady = await page.evaluate(async () => { const keys = await caches.keys(); const c = keys.includes('mavuno-v8') ? await caches.open('mavuno-v8') : null; return { controller: !!navigator.serviceWorker.controller, keys, count: c ? (await c.keys()).length : 0 }; });
  profileRes.sw = swReady;
  ok(swReady.controller && swReady.keys.includes('mavuno-v8') && swReady.count === 10, 'SW not ready on slow profile: ' + JSON.stringify(swReady));
  // Fully offline reload, then harvest entry offline.
  await client.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await page.evaluate(() => window.scrollTo(0, 0));
  const tOff = Date.now();
  await page.reload({ waitUntil: 'load', timeout: 60000 });
  await page.waitForSelector('#view-home .home-card', { state: 'visible', timeout: 20000 });
  profileRes.offlineReloadMs = Date.now() - tOff;
  const off = await page.evaluate(() => ({
    home: !document.getElementById('view-home').hidden, banner: !document.getElementById('netBanner').hidden, bannerText: document.getElementById('netBanner').textContent.trim(),
    refBlocks: document.querySelectorAll('#priceReference .ref-market').length, online: navigator.onLine, overflow: document.documentElement.scrollWidth - innerWidth,
    h1: document.querySelector('#view-home h1').textContent.trim(), month: !!document.querySelector('#monthCard .month-prices li')
  }));
  profileRes.offline = off;
  ok(off.home && off.banner && off.online === false && off.refBlocks === 6 && off.overflow === 0 && off.h1 === 'Today' && off.month, 'offline reload failed: ' + JSON.stringify(off));
  ok(profileRes.offlineReloadMs <= 12000, 'offline start slow: ' + profileRes.offlineReloadMs + ' ms');
  await gotoView(page, 'harvest');
  await setField(page, 'harvestQty', '3');
  await page.click('#harvestForm button[type="submit"]');
  await sleep(150);
  const offSave = await page.evaluate(() => ({ cards: document.querySelectorAll('#harvestList .harvest-card').length, title: document.querySelector('#harvestList .harvest-card h3').textContent.trim() }));
  ok(offSave.cards === 1 && offSave.title === '3 kg', 'offline harvest save failed: ' + JSON.stringify(offSave));
  await page.reload({ waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(300);
  await gotoView(page, 'harvest');
  const offPersist = await page.evaluate(() => ({ cards: document.querySelectorAll('#harvestList .harvest-card').length, title: document.querySelector('#harvestList .harvest-card h3').textContent.trim() }));
  ok(offPersist.cards === 1 && offPersist.title === '3 kg', 'offline harvest did not persist: ' + JSON.stringify(offPersist));
  await client.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  ok(bucket.errors.length === 0 && bucket.externals.length === 0, 'slow profile errors/externals: ' + JSON.stringify({ e: bucket.errors, x: bucket.externals }));
  out.slowProfile = profileRes;
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  const only = process.env.R7_ONLY ? process.env.R7_ONLY.split(',') : null;
  const resultPath = process.env.R7_RESULT || (IS_LIVE ? '.test-tools/r7-live-result.json' : '.test-tools/r7-local-result.json');
  const run = async (name, fn) => {
    if (only && !only.includes(name)) return;
    const t = Date.now(); const before = out.failures.length;
    try { await fn(browser); } catch (e) { fail(name + ' crashed: ' + (e && e.stack || e)); }
    out[`${name}Ms`] = Date.now() - t;
    const fresh = out.failures.slice(before);
    console.error(`[r7] ${name} done in ${out[`${name}Ms`]} ms; new failures: ${fresh.length}; passed so far: ${out.passed}/${out.checks}`);
    fresh.slice(0, 10).forEach(f => console.error('  FAIL: ' + String(f).slice(0, 500)));
    fs.writeFileSync(resultPath, JSON.stringify(out, null, 1));
  };
  await run('data', dataCheck);
  await run('shell', shellCheck);
  await run('ui', uiPass);
  await run('share', sharePass);
  await run('lang', languagePass);
  await run('harvest', harvestPass);
  await run('backup', backupPass);
  await run('sweep', sweepPass);
  await run('contrast', contrastPass);
  await run('offline', offlinePass);
  await run('file', singleFilePass);
  await run('storage', storagePass);
  await run('slow', slowPhonePass);
  await browser.close();
  out.failed = out.checks - out.passed;
  out.failureCount = out.failures.length;
  fs.writeFileSync(resultPath, JSON.stringify(out, null, 1));
  const summary = {
    base: out.base, live: out.live, checks: out.checks, passed: out.passed, failed: out.failed, failureCount: out.failureCount, failures: out.failures.slice(0, 30),
    counts: out.counts, sizes: out.sizes, apk: out.apk, snapshot: out.snapshot, sweep: out.sweep, contrast: out.contrast,
    slowProfile: out.slowProfile ? { loadMs: out.slowProfile.loadMs, homeMs: out.slowProfile.homeMs, decodedBytes: out.slowProfile.decodedBytes, transferBytes: out.slowProfile.transferBytes, requests: out.slowProfile.requests, domNodes: out.slowProfile.domNodes, offlineReloadMs: out.slowProfile.offlineReloadMs, guideOpenMs: out.slowProfile.guideOpenMs } : null,
    timings: Object.fromEntries(Object.entries(out).filter(([k]) => /Ms$/.test(k)))
  };
  console.log(JSON.stringify(summary, null, 1));
  process.exit(out.failures.length ? 1 : 0);
})().catch(e => { console.error('R7 CHECK ERROR', e); process.exit(1); });
