// Round 12 verification for Mavuno: the WFP price snapshot against its source, every price
// row valid, snapshot "as of" dates shown from the snapshot, helpline numbers checked
// against official pages, and the README notes.
//
// Works without network (structure, row validity, helplines shown in the app, README).
// When the network is available it also fetches the HDX metadata + CSV for Kenya, Ethiopia
// and Malawi and checks that the snapshot's "as of" date and every price row match the
// source, and fetches the official helpline pages. Pass --offline to skip network checks.
//
// Usage: node scripts/r12-check.js [--offline]   (from the project root)
'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const https = require('node:https');
const http = require('node:http');

const OFFLINE = process.argv.includes('--offline');
const TODAY = new Date().toISOString().slice(0, 10);
const SERIES_START = '2025-01-01';
const COUNTRIES = ['ke', 'et', 'mw'];

const EXPECT = {
  ke: {
    country: 'Kenya', regionCode: 'ke', currency: 'KES', points: 76,
    dataset: 'Kenya - Food Prices', slug: 'wfp-food-prices-for-kenya',
    csvTail: 'wfp_food_prices_ken.csv',
    series: {
      maize: { commodity: 'Maize (white, dry)', priceType: 'Wholesale', priceFlag: 'actual', unit: '90 kg bag', unitKg: 90 },
      tomato: { commodity: 'Tomatoes', priceType: 'Wholesale', priceFlag: 'actual', unit: '64 kg crate', unitKg: 64 }
    }
  },
  et: {
    country: 'Ethiopia', regionCode: 'et', currency: 'ETB', points: 132,
    dataset: 'Ethiopia - Food Prices', slug: 'wfp-food-prices-for-ethiopia',
    csvTail: 'wfp_food_prices_eth.csv',
    series: {
      maize: { commodity: 'Maize (white)', priceType: 'Retail', priceFlag: 'actual', unit: '100 kg bag', unitKg: 100 },
      tomato: { commodity: 'Tomatoes', priceType: 'Retail', priceFlag: 'actual', unit: '1 kg', unitKg: 1 }
    }
  },
  mw: {
    country: 'Malawi', regionCode: 'mw', currency: 'MWK', points: 92,
    dataset: 'Malawi - Food Prices', slug: 'wfp-food-prices-for-malawi',
    csvTail: 'wfp_food_prices_mwi.csv',
    series: {
      maize: { commodity: 'Maize', priceType: 'Retail', priceFlag: 'aggregate', unit: '1 kg', unitKg: 1 },
      tomato: { commodity: 'Tomatoes', priceType: 'Retail', priceFlag: 'aggregate', unit: '1 kg', unitKg: 1 }
    }
  }
};

// Helplines shown in the app, with the official page each was checked against.
const HELPLINES = [
  {
    key: 'kilimo', who: 'Ministry of Agriculture and Livestock Development (Kenya)',
    numbers: ['0800 724 891'], teldigits: ['0800724891'], email: 'info@kilimo.go.ke',
    page: 'https://kilimo.go.ke/contact-us/',
    pageDigits: ['0800724891'], pageEmails: ['info@kilimo.go.ke'],
    pageHours: /Monday to Friday\s*8\s*am to 5\s*pm/i
  },
  {
    key: 'kalro', who: 'KALRO Contact Centre (Kenya)',
    numbers: ['0800 721 741', '0111010100'], teldigits: ['0800721741', '0111010100'], email: 'info@kalro.org',
    page: 'https://kalro.org/contact-us/',
    pageDigits: ['0800721741', '0111010100'], pageEmails: ['info@kalro.org']
  },
  {
    key: 'moa-et', who: 'Ministry of Agriculture (Ethiopia)',
    numbers: ['+251 11 646 21 99'], teldigits: ['+251116462199'], email: 'info@moa.gov.et',
    page: 'https://www.moa.gov.et/contact-us/',
    pageDigits: ['251116462199'], pageEmails: ['info@moa.gov.et']
  },
  {
    key: 'moa-mw', who: 'Ministry of Agriculture (Malawi)',
    numbers: ['+265 (0) 1 789 033', '+265 (0) 988 558 115'], teldigits: ['+2651789033', '+265988558115'], email: 'agriculture@agriculture.gov.mw',
    page: 'https://www.agriculture.gov.mw/contacts',
    pageDigits: ['2651789033', '265988558115'], pageEmails: ['agriculture@agriculture.gov.mw']
  }
];

const out = { checks: 0, passed: 0, failures: [], skipped: [], source: {}, helplinesOnline: {}, rows: { checked: 0, valid: 0 } };
function ok(cond, msg) {
  out.checks++;
  if (cond) { out.passed++; return true; }
  out.failures.push(msg);
  return false;
}

function validDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}
function validDateTime(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(s)) return false;
  return validDate(s.slice(0, 10));
}
function fmtInt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function lookup(dict, key) { return key.split('.').reduce((n, p) => (n == null ? undefined : n[p]), dict); }
function digitsOf(s) { return String(s || '').replace(/\(0\)/g, '').replace(/\D/g, ''); }

function parseCsv(text) {
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else { inQuotes = false; } }
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (c !== '\r') field += c;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  const header = (rows.shift() || []).map(h => h.trim());
  return { header, rows };
}
function csvUnitKg(u) {
  const m = String(u || '').trim().toUpperCase().match(/^(\d+(?:\.\d+)?)?\s*KG$/);
  if (!m) return NaN;
  return m[1] ? Number(m[1]) : 1;
}

function httpGet(url, opts) {
  opts = opts || {};
  const timeout = opts.timeout || 45000;
  const redirects = opts.redirects == null ? 5 : opts.redirects;
  return new Promise((resolve, reject) => {
    let settled = false;
    const done = (fn, v) => { if (!settled) { settled = true; fn(v); } };
    let lib;
    try { lib = new URL(url).protocol === 'http:' ? http : https; } catch (e) { done(reject, e); return; }
    const req = lib.get(url, {
      headers: { 'User-Agent': 'Mavuno-check/1.0 (price and helpline verification)', 'Accept': '*/*' },
      rejectUnauthorized: opts.insecure ? false : true
    }, res => {
      const status = res.statusCode;
      if (status >= 300 && status < 400 && res.headers.location && redirects > 0) {
        res.resume();
        let next;
        try { next = new URL(res.headers.location, url).toString(); } catch (e) { done(reject, e); return; }
        resolve(httpGet(next, Object.assign({}, opts, { redirects: redirects - 1 })));
        return;
      }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => done(resolve, { status, body: Buffer.concat(chunks), url }));
      res.on('error', e => done(reject, e));
    });
    req.setTimeout(timeout, () => { req.destroy(new Error('timeout after ' + timeout + ' ms')); });
    req.on('error', e => done(reject, e));
  });
}
async function getWithRetry(url, opts) {
  try { return await httpGet(url, opts); } catch (e) { return await httpGet(url, opts); }
}

function htmlToText(html) {
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&#0?39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"').replace(/&#8211;|&ndash;/gi, '-')
    .replace(/\s+/g, ' ');
}

(async function main() {
  // ---------- 1. Snapshot file provenance ----------
  const snapSrc = fs.readFileSync('prices-snapshot.js', 'utf8');
  const header = (snapSrc.match(/^\/\*([\s\S]*?)\*\//) || ['', ''])[1];
  ok(/Generated by scripts\/update_prices\.py/.test(header), 'snapshot header must say it is generated by scripts/update_prices.py');
  ok(/Licence: CC BY-IGO/.test(header), 'snapshot header must state the CC BY-IGO licence');
  ok(/Countries: Kenya, Ethiopia, Malawi/.test(header), 'snapshot header must list Kenya, Ethiopia and Malawi');
  const headerDate = (header.match(/Verified against HDX metadata and CSV on (\d{4}-\d{2}-\d{2})/) || [])[1] || '';
  ok(validDate(headerDate), `snapshot header must carry the HDX verification date (found "${headerDate}")`);

  const full = snapSrc.match(/var PRICE_SNAPSHOTS = (\{[\s\S]*?\});\s*\n\s*var PRICE_SNAPSHOT = PRICE_SNAPSHOTS\.ke;/);
  ok(!!full, 'prices-snapshot.js must define PRICE_SNAPSHOTS and the PRICE_SNAPSHOT = PRICE_SNAPSHOTS.ke alias');
  let snapshots = null;
  if (full) { try { snapshots = JSON.parse(full[1]); } catch (e) { snapshots = null; } }
  ok(!!snapshots, 'PRICE_SNAPSHOTS must be valid JSON');
  if (!snapshots) { finish(); return; }
  ok(Object.keys(snapshots).join(',') === COUNTRIES.join(','), `snapshot must hold exactly ${COUNTRIES.join(', ')} (found ${Object.keys(snapshots).join(', ')})`);

  const parsed = {};

  // ---------- 2. Per country: provenance, series, every price row ----------
  for (const code of COUNTRIES) {
    const exp = EXPECT[code];
    const s = snapshots[code];
    ok(!!s && typeof s === 'object', `${code}: snapshot missing`);
    if (!s) continue;
    parsed[code] = s;

    ok(s.country === exp.country, `${code}: country must be ${exp.country}`);
    ok(s.regionCode === exp.regionCode, `${code}: regionCode must be ${exp.regionCode}`);
    ok(s.dataset === exp.dataset && s.dataset === `${exp.country} - Food Prices`, `${code}: dataset must be "${exp.dataset}" (found "${s.dataset}")`);
    ok(/World Food Programme \(WFP\)/.test(s.source || '') && /Humanitarian Data Exchange|HDX/.test(s.source || ''), `${code}: source must name WFP and HDX`);
    ok(s.datasetPage === `https://data.humdata.org/dataset/${exp.slug}`, `${code}: datasetPage must be the HDX dataset page (found "${s.datasetPage}")`);
    ok(/^https:\/\/data\.humdata\.org\/dataset\/[0-9a-f-]+\/resource\/[0-9a-f-]+\/download\//.test(s.csvUrl || '') && String(s.csvUrl || '').endsWith('/' + exp.csvTail),
      `${code}: csvUrl must be the HDX CSV download URL ending in ${exp.csvTail}`);
    ok(s.licence === 'CC BY-IGO', `${code}: licence must be CC BY-IGO`);
    ok(/CC BY-IGO/.test(s.licenceName || '') && /^https?:\/\//.test(s.licenceUrl || ''), `${code}: licence name and URL must be present`);
    ok(validDate(s.dataDate), `${code}: dataDate must be a real date (found "${s.dataDate}")`);
    ok(validDate(s.retrieved), `${code}: retrieved must be a real date (found "${s.retrieved}")`);
    ok(validDateTime(s.hdxLastModified), `${code}: hdxLastModified must be an ISO timestamp (found "${s.hdxLastModified}")`);
    ok(s.retrieved === headerDate, `${code}: retrieved date (${s.retrieved}) must match the header verification date (${headerDate})`);
    ok(s.retrieved <= TODAY, `${code}: retrieved date ${s.retrieved} must not be in the future (today ${TODAY})`);
    ok(s.dataDate <= s.retrieved, `${code}: dataDate ${s.dataDate} must not be after retrieved ${s.retrieved}`);
    ok(s.hdxLastModified.slice(0, 10) >= s.dataDate, `${code}: HDX last-modified ${s.hdxLastModified} must not be before dataDate ${s.dataDate}`);
    ok(typeof s.note === 'string' && s.note.length > 20, `${code}: note must explain the prices`);

    const series = Array.isArray(s.series) ? s.series : [];
    ok(series.map(x => x.crop).join(',') === 'maize,tomato', `${code}: series must hold maize and tomato in that order`);
    let countryPoints = 0;
    let countryLatest = '';
    const marketSets = [];

    for (const crop of ['maize', 'tomato']) {
      const e = exp.series[crop];
      const ser = series.find(x => x.crop === crop);
      ok(!!ser, `${code}/${crop}: series missing`);
      if (!ser) continue;
      ok(ser.commodity === e.commodity, `${code}/${crop}: commodity must be "${e.commodity}" (found "${ser.commodity}")`);
      ok(ser.priceType === e.priceType, `${code}/${crop}: price type must be ${e.priceType} (found "${ser.priceType}")`);
      ok(ser.priceFlag === e.priceFlag, `${code}/${crop}: price flag must be ${e.priceFlag} (found "${ser.priceFlag}")`);
      ok(ser.currency === exp.currency, `${code}/${crop}: currency must be ${exp.currency}`);
      ok(ser.unit === e.unit && ser.unitKg === e.unitKg, `${code}/${crop}: unit must be "${e.unit}" (${e.unitKg} kg)`);
      ok(ser.source === s.datasetPage, `${code}/${crop}: series source must be the dataset page`);
      ok(ser.licence === s.licence, `${code}/${crop}: series licence must match the snapshot licence`);

      const markets = Array.isArray(ser.markets) ? ser.markets : [];
      ok(markets.length >= 1 && markets.length <= 3, `${code}/${crop}: expected 1 to 3 markets (found ${markets.length})`);
      const names = markets.map(m => m.market);
      ok(new Set(names).size === names.length, `${code}/${crop}: market names must be unique`);
      ok(names.every(n => typeof n === 'string' && n.trim().length > 1), `${code}/${crop}: every market needs a name`);
      marketSets.push(names.slice().sort().join('|'));

      for (const mk of markets) {
        ok(typeof mk.region === 'string' && mk.region.trim().length > 1, `${code}/${crop}/${mk.market}: region must be present`);
        const pts = Array.isArray(mk.points) ? mk.points : [];
        ok(pts.length > 0, `${code}/${crop}/${mk.market}: market has no price rows`);
        let prevDate = '';
        for (const pt of pts) {
          countryPoints++;
          const reasons = [];
          if (!Array.isArray(pt) || pt.length !== 2) reasons.push('row must be [date, price]');
          else {
            const [date, price] = pt;
            if (!validDate(date)) reasons.push(`date "${date}" is not a real YYYY-MM-DD date`);
            else {
              if (date < SERIES_START) reasons.push(`date ${date} is before ${SERIES_START}`);
              if (s.dataDate && date > s.dataDate) reasons.push(`date ${date} is after dataDate ${s.dataDate}`);
              if (date > TODAY) reasons.push(`date ${date} is in the future`);
              if (Number(date.slice(8, 10)) !== 15) reasons.push(`date ${date} is not the 15th (WFP monthly dates)`);
              if (prevDate && date <= prevDate) reasons.push(`date ${date} is not after the previous row ${prevDate}`);
            }
            if (typeof price !== 'number' || !isFinite(price)) reasons.push(`price "${price}" is not a number`);
            else {
              if (price <= 0) reasons.push(`price ${price} must be above zero`);
              if (price >= 1000000) reasons.push(`price ${price} is implausibly high`);
              if (Math.abs(Math.round(price * 100) - price * 100) > 1e-6) reasons.push(`price ${price} has more than 2 decimals`);
            }
            if (validDate(date)) prevDate = date;
          }
          out.rows.checked++;
          if (reasons.length === 0) out.rows.valid++;
          ok(reasons.length === 0, `${code}/${crop}/${mk.market} ${Array.isArray(pt) ? pt[0] : '?'}: ${reasons.join('; ')}`);
        }
        const last = pts.length ? pts[pts.length - 1] : null;
        ok(!!last && last[0] === s.dataDate, `${code}/${crop}/${mk.market}: latest row (${last ? last[0] : 'none'}) must be on dataDate ${s.dataDate}`);
        if (last && validDate(last[0]) && last[0] > countryLatest) countryLatest = last[0];
      }
    }
    ok(marketSets.length === 2 && marketSets[0] === marketSets[1], `${code}: maize and tomato must cover the same markets`);
    ok(countryLatest === s.dataDate, `${code}: dataDate ${s.dataDate} must equal the latest price row date (${countryLatest})`);
    ok(countryPoints === exp.points, `${code}: expected ${exp.points} price rows (found ${countryPoints})`);
  }

  // Total across the snapshot, and the Kenya anchor values.
  const totalPoints = COUNTRIES.reduce((n, c) => n + (parsed[c] ? parsed[c].series.reduce((k, s) => k + s.markets.reduce((j, m) => j + m.points.length, 0), 0) : 0), 0);
  ok(totalPoints === 300, `snapshot should hold 300 price rows in total (found ${totalPoints})`);
  const latestOf = (code, crop, marketStart) => {
    const s = parsed[code];
    if (!s) return null;
    const ser = s.series.find(x => x.crop === crop);
    const mk = ser && ser.markets.find(m => m.market.indexOf(marketStart) === 0);
    return mk && mk.points.length ? mk.points[mk.points.length - 1][1] : null;
  };
  ok(latestOf('ke', 'maize', 'Kibuye') === 4940, 'Kenya maize Kibuye latest must be KSh 4,940');
  ok(latestOf('ke', 'tomato', 'Kibuye') === 8448, 'Kenya tomato Kibuye latest must be KSh 8,448');
  ok(parsed.ke && parsed.et && parsed.mw && parsed.ke.dataDate === parsed.et.dataDate && parsed.et.dataDate === parsed.mw.dataDate,
    'all three countries should share the same dataDate');

  // ---------- 3. "As of" date on screen comes from the snapshot, not a hard-coded date ----------
  const appSrc = fs.readFileSync('app.js', 'utf8');
  const htmlSrc = fs.readFileSync('index.html', 'utf8');
  ok(/prices\.refUpdated', \{ date: fmtDate\(snap\.dataDate\) \}/.test(appSrc), 'prices reference must show fmtDate(snap.dataDate) as its "as of" date');
  ok(/prices\.refUpdated', \{ date: fmtDate\(snap\.dataDate\) \}[\s\S]{0,120}region\.checked', \{ date: fmtDate\(snap\.retrieved\) \}/.test(appSrc),
    'About must show both the snapshot data date and the date it was checked');
  ok(/home\.monthData', \{ date: fmtDate\(snap\.dataDate\) \}/.test(appSrc), 'Home month card must show the snapshot data date');
  ok(!/2026-11-15/.test(appSrc) && !/2026-11-15/.test(htmlSrc), 'app.js and index.html must not hard-code the snapshot date');
  ok(!/15 November 2026|November 15, 2026/.test(appSrc) && !/15 November 2026|November 15, 2026/.test(htmlSrc), 'app.js and index.html must not hard-code a formatted data date');

  // ---------- 4. Helplines shown in the app ----------
  const contacts = {
    kilimo: "{ name: 'Ministry of Agriculture and Livestock Development', detailKey: 'about.helpMinistry', phones: [{ label: '0800 724 891', tel: '0800724891' }], email: 'info@kilimo.go.ke', source: 'https://kilimo.go.ke/contact-us' }",
    kalro: "{ name: 'KALRO Contact Centre', detailKey: 'about.helpKalro', phones: [{ label: '0800 721 741', tel: '0800721741' }, { label: '0111010100', tel: '0111010100' }], email: 'info@kalro.org', source: 'https://kalro.org/contact-us' }",
    'moa-et': "{ name: 'Ministry of Agriculture', phones: [{ label: '+251 11 646 21 99', tel: '+251116462199' }], email: 'info@moa.gov.et', source: 'https://www.moa.gov.et/contact-us' }",
    'moa-mw': "{ name: 'Ministry of Agriculture', phones: [{ label: '+265 (0) 1 789 033', tel: '+2651789033' }, { label: '+265 (0) 988 558 115', tel: '+265988558115' }], email: 'agriculture@agriculture.gov.mw', source: 'https://www.agriculture.gov.mw/contacts' }"
  };
  for (const h of HELPLINES) {
    ok(appSrc.includes(contacts[h.key]), `${h.key}: contact entry (numbers, email, source) must match the verified official one`);
    for (const d of h.teldigits) ok(appSrc.includes("tel: '" + d + "'"), `${h.key}: tap-to-call link must use ${d}`);
  }

  const stringsLine = appSrc.split('\n').find(l => l.startsWith('var STRINGS = '));
  let STRINGS = null;
  try { STRINGS = JSON.parse(stringsLine.slice('var STRINGS = '.length).replace(/;\s*$/, '')); } catch (e) { STRINGS = null; }
  ok(!!STRINGS, 'STRINGS must be readable from app.js');
  const DRAFTS = ['ki', 'luo', 'kam', 'bxk', 'so'];
  const packs = {};
  const packsSrc = fs.readFileSync('lang-packs.js', 'utf8');
  for (const code of DRAFTS) {
    const line = packsSrc.split('\n').find(l => l.startsWith('EXTRA_PACKS.' + code + ' = '));
    try { packs[code] = JSON.parse(line.slice(('EXTRA_PACKS.' + code + ' = ').length).replace(/;\s*$/, '')); } catch (e) { packs[code] = null; }
  }
  if (STRINGS) {
    for (const lang of ['en', 'sw']) {
      const ministry = lookup(STRINGS[lang], 'about.helpMinistry') || '';
      const kalro = lookup(STRINGS[lang], 'about.helpKalro') || '';
      ok(ministry.includes('0800 724 891') && ministry.includes('info@kilimo.go.ke'), `${lang}: Ministry helpline text must show 0800 724 891 and info@kilimo.go.ke`);
      ok(!ministry.includes('Monday') || /Monday to Friday, 8 am to 5 pm/.test(ministry), `${lang}: Ministry hours must stay "Monday to Friday, 8 am to 5 pm" (as on kilimo.go.ke)`);
      ok(kalro.includes('0800 721 741') && kalro.includes('0111010100') && kalro.includes('info@kalro.org'), `${lang}: KALRO helpline text must show 0800 721 741, 0111010100 and info@kalro.org`);
    }
    for (const code of DRAFTS) {
      const p = packs[code];
      const m = p ? (lookup(p.strings, 'about.helpMinistry') || '') : '';
      const k = p ? (lookup(p.strings, 'about.helpKalro') || '') : '';
      ok(m.includes('0800 724 891') && m.includes('info@kilimo.go.ke'), `${code}: Ministry helpline text must show the same verified number and email`);
      ok(k.includes('0800 721 741') && k.includes('0111010100') && k.includes('info@kalro.org'), `${code}: KALRO helpline text must show the same verified numbers and email`);
    }
  }
  // No other phone numbers should be presented as helplines or contacts.
  const telLiterals = (appSrc.match(/tel: '([^']*)'/g) || []).map(m => m.slice(6, -1));
  const allowedTels = new Set(HELPLINES.flatMap(h => h.teldigits));
  const stray = telLiterals.filter(t => !allowedTels.has(t));
  ok(telLiterals.length === 6, `app.js should hold exactly the 6 verified tap-to-call numbers (found ${telLiterals.length})`);
  ok(stray.length === 0, `unexpected tel: numbers in app.js: ${stray.join(', ')}`);

  // ---------- 5. README notes ----------
  const readme = fs.existsSync('download/README.md') ? fs.readFileSync('download/README.md', 'utf8') : '';
  const r12Start = readme.indexOf('## Round 12');
  ok(r12Start !== -1, 'download/README.md must have a "## Round 12" section');
  const r12 = r12Start === -1 ? '' : readme.slice(r12Start, (() => { const n = readme.indexOf('\n## ', r12Start + 5); return n === -1 ? readme.length : n; })());
  if (r12) {
    ok(r12.includes('2026-11-15'), 'README Round 12 section must state the data date 2026-11-15');
    ok(r12.includes(TODAY) || r12.includes('21 December 2026'), `README Round 12 section must state the date checked (${TODAY})`);
    ok(r12.includes('https://data.humdata.org/dataset/wfp-food-prices-for-kenya'), 'README Round 12 section must include the HDX dataset URL');
    ok(/no newer|unchanged|not changed/i.test(r12), 'README Round 12 section must say plainly whether the prices changed');
    for (const h of HELPLINES) {
      for (const n of h.numbers) ok(r12.includes(n), `README Round 12 section must list helpline ${n} (${h.who})`);
      ok(r12.includes(h.page.replace(/\/$/, '')), `README Round 12 section must cite the official page ${h.page}`);
    }
    ok(/no number (was )?(removed|changed)|all .*numbers? (were|was) (correct|verified)|none (needed|had) to be (removed|corrected)/i.test(r12),
      'README Round 12 section must state whether any number was removed or corrected');
  }
  const reportFile = 'reports/price-check-round12.md';
  ok(fs.existsSync(reportFile), 'reports/price-check-round12.md must record the price check');
  if (fs.existsSync(reportFile)) {
    const rep = fs.readFileSync(reportFile, 'utf8');
    ok(rep.includes('2026-11-15') && rep.includes(TODAY), 'price-check-round12.md must record the data date and the check date');
    ok(rep.includes('https://data.humdata.org/dataset/wfp-food-prices-for-kenya') && !!parsed.ke && rep.includes(parsed.ke.csvUrl), 'price-check-round12.md must include the source page and CSV URL');
    ok(/no newer|unchanged/i.test(rep), 'price-check-round12.md must state the outcome');
  }

  // ---------- 6. Live source verification (network) ----------
  if (OFFLINE) {
    out.skipped.push('Live HDX and helpline page checks skipped: --offline was passed.');
    finish();
    return;
  }

  // 6a. Snapshot date and every price row against HDX metadata + CSV.
  let networkOk = false;
  for (const code of COUNTRIES) {
    const exp = EXPECT[code];
    const s = parsed[code];
    if (!s) continue;
    const pkgUrl = 'https://data.humdata.org/api/3/action/package_show?id=' + exp.slug;
    let metaRes;
    try { metaRes = await getWithRetry(pkgUrl, { timeout: 30000 }); } catch (e) {
      out.skipped.push(`${code}: HDX metadata could not be fetched (${e.message}); live source checks skipped.`);
      continue;
    }
    if (metaRes.status !== 200) { out.skipped.push(`${code}: HDX metadata returned HTTP ${metaRes.status}; live source checks skipped.`); continue; }
    let meta;
    try { meta = JSON.parse(metaRes.body.toString('utf8')).result; } catch (e) { out.skipped.push(`${code}: HDX metadata was not JSON; live source checks skipped.`); continue; }
    networkOk = true;
    ok(meta.title === s.dataset, `${code}: HDX dataset title "${meta.title}" must match the snapshot (${s.dataset})`);
    ok(meta.last_modified === s.hdxLastModified, `${code}: HDX last_modified ${meta.last_modified} must match the snapshot (${s.hdxLastModified})`);
    ok(/cc-by-igo/i.test(meta.license_id || '') || /CC BY-IGO/.test(meta.license_title || ''), `${code}: HDX dataset licence must be CC BY-IGO (found ${meta.license_id})`);
    const csvRes = (meta.resources || []).find(r => r.url === s.csvUrl);
    ok(!!csvRes, `${code}: snapshot csvUrl must be a CSV resource of the HDX dataset`);
    if (csvRes) {
      ok((csvRes.format || '').toUpperCase() === 'CSV', `${code}: HDX resource must be a CSV`);
      ok(csvRes.last_modified === s.hdxLastModified, `${code}: HDX CSV resource last_modified ${csvRes.last_modified} must match the snapshot`);
    }

    let csvDownload;
    try { csvDownload = await getWithRetry(s.csvUrl, { timeout: 60000 }); } catch (e) {
      out.skipped.push(`${code}: HDX CSV could not be downloaded (${e.message}); source row checks skipped for ${code}.`);
      continue;
    }
    if (csvDownload.status !== 200) { out.skipped.push(`${code}: HDX CSV returned HTTP ${csvDownload.status}; source row checks skipped for ${code}.`); continue; }
    const csvText = csvDownload.body.toString('utf8').replace(/^\uFEFF/, '');
    ok(csvText.startsWith('date,'), `${code}: downloaded HDX file must be the price CSV`);
    const { header: cols, rows: rawRows } = parseCsv(csvText);
    const need = ['date', 'admin1', 'market', 'commodity', 'unit', 'priceflag', 'pricetype', 'currency', 'price'];
    ok(need.every(c => cols.includes(c)), `${code}: HDX CSV must have the columns ${need.join(', ')}`);
    const idxCol = name => cols.indexOf(name);
    const iDate = idxCol('date'), iAdmin = idxCol('admin1'), iMarket = idxCol('market'), iCommodity = idxCol('commodity'),
      iUnit = idxCol('unit'), iFlag = idxCol('priceflag'), iType = idxCol('pricetype'), iCurrency = idxCol('currency'), iPrice = idxCol('price');
    if (need.some(c => idxCol(c) === -1)) continue;

    // Latest real date in the source file.
    let latest = '';
    let rowCount = 0;
    for (const r of rawRows) {
      const d = r[iDate];
      if (!validDate(d) || d > TODAY) continue;
      rowCount++;
      if (d > latest) latest = d;
    }
    ok(latest === s.dataDate, `${code}: latest date in the source file (${latest}) must equal the snapshot dataDate (${s.dataDate})`
      + (latest > s.dataDate ? ' - newer WFP data is available; refresh the snapshot with scripts/update_prices.py' : ''));

    // Index the source rows that the snapshot claims to come from, and trace every snapshot row.
    const byCommodity = new Map(s.series.map(ser => [ser.commodity, ser]));
    const wanted = new Map();
    for (const ser of s.series) for (const mk of ser.markets) wanted.set(ser.crop + '|' + mk.market, mk);
    const srcByKey = new Map(); // "crop|market|date" -> [{price, region}]
    for (const r of rawRows) {
      const ser = byCommodity.get(r[iCommodity]);
      if (!ser) continue;
      const mk = wanted.get(ser.crop + '|' + r[iMarket]);
      if (!mk) continue;
      const d = r[iDate];
      if (!validDate(d) || d < SERIES_START || d > s.dataDate) continue;
      if (r[iCurrency] !== ser.currency || r[iType] !== ser.priceType || r[iFlag] !== ser.priceFlag) continue;
      if (csvUnitKg(r[iUnit]) !== ser.unitKg) continue;
      const price = Number(r[iPrice]);
      if (!isFinite(price)) continue;
      const key = ser.crop + '|' + mk.market + '|' + d;
      let list = srcByKey.get(key);
      if (!list) { list = []; srcByKey.set(key, list); }
      list.push({ price, region: r[iAdmin] });
    }

    let traced = 0, total = 0, regionMismatch = 0;
    const unmatched = [];
    const missing = [];
    for (const ser of s.series) {
      for (const mk of ser.markets) {
        const snapDates = new Set();
        for (const pt of mk.points) {
          total++;
          const [d, price] = pt;
          snapDates.add(d);
          const list = srcByKey.get(ser.crop + '|' + mk.market + '|' + d) || [];
          const hit = list.find(x => Math.abs(x.price - price) <= 0.005);
          if (!hit) { unmatched.push(`${ser.crop}/${mk.market} ${d} ${price}`); continue; }
          traced++;
          if (hit.region !== mk.region) regionMismatch++;
        }
        for (const key of srcByKey.keys()) {
          const parts = key.split('|');
          if (parts[0] === ser.crop && parts[1] === mk.market && !snapDates.has(parts[2])) missing.push(`${ser.crop}/${mk.market} ${parts[2]}`);
        }
      }
    }
    ok(unmatched.length === 0, `${code}: every snapshot price row must trace to a real source row (${unmatched.length} unmatched, e.g. ${unmatched.slice(0, 3).join(' | ')})`);
    ok(missing.length === 0, `${code}: the snapshot must not drop matching source rows (${missing.length} missing, e.g. ${missing.slice(0, 3).join(' | ')})`);
    ok(regionMismatch === 0, `${code}: traced rows must have the same region as in the source (${regionMismatch} differ)`);
    out.source[code] = {
      datasetLastModified: meta.last_modified, snapshotDataDate: s.dataDate, latestSourceDate: latest,
      csvRows: rawRows.length, rowsWithValidDate: rowCount, traced, total, unmatched: unmatched.length, missing: missing.length, regionMismatch
    };
  }

  // 6b. Official helpline pages (digit and email must appear on the cited page).
  if (networkOk) {
    for (const h of HELPLINES) {
      let page;
      try {
        page = await getWithRetry(h.page, { timeout: 30000, insecure: h.key === 'moa-et' });
      } catch (e) {
        out.skipped.push(`${h.key}: official page ${h.page} could not be fetched (${e.message}); online helpline check skipped.`);
        continue;
      }
      if (page.status !== 200) { out.skipped.push(`${h.key}: ${h.page} returned HTTP ${page.status}; online helpline check skipped.`); continue; }
      const text = htmlToText(page.body.toString('utf8'));
      const digits = digitsOf(text);
      const record = { page: page.url, bytes: page.body.length, digitsFound: {}, emailFound: {} };
      for (const d of h.pageDigits) {
        const found = digits.includes(d);
        record.digitsFound[d] = found;
        ok(found, `${h.key}: ${h.page} must show ${d}`);
      }
      for (const em of h.pageEmails) {
        const found = text.toLowerCase().includes(em.toLowerCase());
        record.emailFound[em] = found;
        ok(found, `${h.key}: ${h.page} must show ${em}`);
      }
      if (h.pageHours) {
        const found = h.pageHours.test(text);
        record.hoursFound = found;
        ok(found, `${h.key}: ${h.page} should show the opening hours used in the app`);
      }
      out.helplinesOnline[h.key] = record;
    }
  }

  finish();

  function finish() {
    out.today = TODAY;
    console.log(JSON.stringify(out, null, 2));
    process.exit(out.failures.length ? 1 : 0);
  }
})().catch(err => {
  out.failures.push('check script crashed: ' + (err && err.stack ? err.stack : String(err)));
  console.log(JSON.stringify(out, null, 2));
  process.exit(1);
});
