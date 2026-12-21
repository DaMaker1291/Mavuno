// Round 9 verification for Mavuno: simpler home, read-aloud with easy-text fallback,
// one-tap price sharing, 48px controls, cache bump. No dependencies or browser needed.
// Usage: node scripts/r9-check.js   (from the project root)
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

function lookup(dict, key) {
  return key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), dict);
}

function loadApp() {
  const voices = [];
  const spoken = [];
  let cancelled = 0;
  const sandbox = {
    console,
    document: {
      readyState: 'loading',
      hidden: false,
      activeElement: null,
      addEventListener() {},
      getElementById() { return null; },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      documentElement: { lang: 'en', setAttribute() {}, classList: { add() {} } },
      body: { contains() { return false; } }
    },
    navigator: { userAgent: '', onLine: true },
    setTimeout,
    clearTimeout
  };
  sandbox.window = {
    speechSynthesis: {
      getVoices() { return voices; },
      speak(u) { spoken.push(u); },
      cancel() { cancelled++; }
    },
    SpeechSynthesisUtterance: function (text) { this.text = text; },
    location: { protocol: 'https:', origin: 'https://mavuno.test', pathname: '/' },
    localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
    addEventListener() {},
    matchMedia() { return { matches: false }; },
    setTimeout,
    clearTimeout,
    scrollTo() {},
    confirm() { return true; }
  };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('prices-snapshot.js', 'utf8'), sandbox, { filename: 'prices-snapshot.js' });
  vm.runInContext(fs.readFileSync('app.js', 'utf8'), sandbox, { filename: 'app.js' });
  // Round 11 moved the draft-language packs to lang-packs.js.
  vm.runInContext(fs.readFileSync('lang-packs.js', 'utf8'), sandbox, { filename: 'lang-packs.js' });
  return { sandbox, voices, spoken, cancelled: () => cancelled };
}

(async function main() {
  // ---------- 1. Snapshot invariants: WFP data stays honest and unchanged ----------
  const snap = readSnapshots();
  ok(Object.keys(snap).sort().join(',') === 'et,ke,mw', 'snapshot must hold exactly et, ke, mw');
  const expectedCounts = { ke: 76, et: 132, mw: 92 };
  for (const code of ['ke', 'et', 'mw']) {
    const s = snap[code];
    ok(!!s, `${code}: missing snapshot`);
    if (!s) continue;
    ok(s.dataDate === '2026-11-15', `${code}: dataDate must stay 2026-11-15`);
    ok(s.retrieved === '2026-12-20', `${code}: retrieved date must stay 2026-12-20`);
    ok(s.licence === 'CC BY-IGO', `${code}: licence must be CC BY-IGO`);
    ok(/^https:\/\//.test(s.datasetPage || ''), `${code}: dataset page must be https`);
    ok(s.series.map(x => x.crop).sort().join(',') === 'maize,tomato', `${code}: expected maize and tomato series`);
    const count = s.series.reduce((n, x) => n + x.markets.reduce((k, m) => k + m.points.length, 0), 0);
    ok(count === expectedCounts[code], `${code}: ${count} price points, expected ${expectedCounts[code]}`);
    for (const series of s.series) {
      const latest = series.markets.flatMap(m => m.points.map(p => p[0])).sort().pop();
      ok(latest === '2026-11-15', `${code}/${series.crop}: latest point must be 2026-11-15 (got ${latest})`);
    }
  }
  const keSnap = snap.ke;
  const keMaize = keSnap.series.find(x => x.crop === 'maize');
  const keTomato = keSnap.series.find(x => x.crop === 'tomato');
  const latestOf = (series, market) => {
    const m = series.markets.find(x => x.market.indexOf(market) === 0);
    return m ? m.points[m.points.length - 1][1] : null;
  };
  ok(latestOf(keMaize, 'Kibuye') === 4940, 'Kenya maize Kibuye latest must stay KSh 4,940');
  ok(latestOf(keTomato, 'Kibuye') === 8448, 'Kenya tomato Kibuye latest must stay KSh 8,448');

  // ---------- 2. Strings and page wiring ----------
  const S = parseStrings();
  const html = fs.readFileSync('index.html', 'utf8');
  const needed = /data-i18n(?:-ph|-aria)?="([^"]+)"/g;
  const missingKeys = [];
  let m;
  while ((m = needed.exec(html))) {
    const val = lookup(S.en, m[1]);
    if (typeof val !== 'string' || !val.trim()) missingKeys.push(m[1]);
  }
  ok(missingKeys.length === 0, 'index.html keys missing from STRINGS.en: ' + missingKeys.slice(0, 8).join(', '));

  const newReadKeys = ['listen', 'stop', 'easyTitle', 'noVoice', 'unsupported', 'close', 'home', 'monthIntro', 'monthLine', 'monthUp', 'monthDown', 'monthSame', 'monthNone', 'monthNote', 'pricesIntro', 'guideMaize', 'guideTomato'];
  const newHomeKeys = ['lead', 'heroEyebrow', 'heroTitle', 'heroText', 'heroNote', 'recordToday', 'harvestTitle', 'harvestMaize', 'harvestTomato', 'openGuide', 'priceTitle', 'priceUnknown', 'pricesLink', 'monthLink', 'monthData', 'shareTitle'];
  const newShareKeys = ['shareWhatsApp', 'shareSms', 'shareWfp', 'shareOwn', 'shareWfpAria', 'shareOwnAria', 'shareSmsWfpAria', 'shareSmsOwnAria'];
  for (const lang of ['en', 'sw']) {
    for (const key of newReadKeys) {
      const val = lookup(S[lang], 'read.' + key);
      ok(typeof val === 'string' && val.trim().length > 0, `${lang}: read.${key} missing or empty`);
    }
    for (const key of newHomeKeys) {
      const val = lookup(S[lang], 'home.' + key);
      ok(typeof val === 'string' && val.trim().length > 0, `${lang}: home.${key} missing or empty`);
    }
    for (const key of newShareKeys) {
      const val = lookup(S[lang], 'prices.' + key);
      ok(typeof val === 'string' && val.trim().length > 0, `${lang}: prices.${key} missing or empty`);
    }
  }

  // Short sentences for read-aloud: one short line at a time, in English and Kiswahili.
  function checkScriptLines(text, label) {
    const lines = String(text).split('\n').map(l => l.trim()).filter(Boolean);
    ok(lines.length > 0, `${label}: empty read-aloud script`);
    const long = lines.filter(l => l.length > 110);
    ok(long.length === 0, `${label}: ${long.length} line(s) over 110 characters`);
    const noStop = lines.filter(l => !/[.!?:]$/.test(l));
    ok(noStop.length === 0, `${label}: line without ending punctuation`);
  }
  for (const lang of ['en', 'sw']) {
    for (const key of ['home', 'guideMaize', 'guideTomato']) checkScriptLines(lookup(S[lang], 'read.' + key), `${lang}/read.${key}`);
    for (const key of ['monthIntro', 'monthLine', 'monthUp', 'monthDown', 'monthSame', 'monthNone', 'monthNote', 'pricesIntro']) {
      const raw = lookup(S[lang], 'read.' + key).replace(/\{\w+\}/g, 'Kibuye');
      checkScriptLines(raw, `${lang}/read.${key}`);
    }
  }

  const homeStart = html.indexOf('id="view-home"');
  const nextView = html.indexOf('id="view-', homeStart + 10);
  const homeHtml = html.slice(homeStart, nextView > homeStart ? nextView : html.length);
  const primaryCount = (homeHtml.match(/btn-primary/g) || []).length;
  ok(primaryCount === 1, `home must have exactly one primary button (found ${primaryCount})`);
  ok(/id="homeRecordPrice"[^>]*btn-primary|btn-primary[^>]*id="homeRecordPrice"/.test(homeHtml), 'home primary button must be Today\'s price');
  ok(homeHtml.includes('id="homeListen"') && homeHtml.includes('id="monthCard"'), 'home must keep month card and listen area');
  ok(html.includes('id="easyRead"') && html.includes('id="easyReadList"'), 'easy-read panel must exist in index.html');
  ok(html.includes('id="easyReadClose"'), 'easy-read panel needs a close button');

  // ---------- 3. CSS size and tap target rules ----------
  const css = fs.readFileSync('styles.css', 'utf8');
  const hasRule = (selector, bodyRe, label) => {
    const escSel = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(escSel + '\\s*\\{[^}]*' + bodyRe.source + '[^}]*\\}', 'm');
    return ok(re.test(css), label || `CSS: ${selector} must match ${bodyRe}`);
  };
  hasRule('body', /font-size:\s*19px/, 'body text should be 19px');
  hasRule('.top-btn', /min-height:\s*48px/);
  hasRule('.top-btn', /min-width:\s*48px/);
  hasRule('.icon-btn', /width:\s*48px/);
  hasRule('.icon-btn', /height:\s*48px/);
  hasRule('.btn-hero', /min-height:\s*64px/, 'hero primary button must be at least 64px tall');
  hasRule('.btn-listen', /min-height:\s*52px/, 'listen button must be at least 52px tall');
  hasRule('.btn-wa', /background:\s*#0f6b3a/, 'WhatsApp share button must use the high-contrast green');
  hasRule('.share-row', /grid-template-columns:\s*repeat\(2/);
  hasRule('.easy-list li', /font-size:\s*calc\(21px/);

  // ---------- 4. Service worker and offline HTML ----------
  const sw = fs.readFileSync('sw.js', 'utf8');
  ok(sw.includes("var CACHE_NAME = 'mavuno-v13';"), 'service worker cache must be mavuno-v13');
  const shellBlock = (sw.match(/var APP_SHELL = \[([\s\S]*?)\];/) || [])[1] || '';
  const shellFiles = (shellBlock.match(/'\.\/[^']*'/g) || []).map(s => s.slice(1, -1));
  ok(shellFiles.length === 11, `service worker must list the 11 app-shell files (found ${shellFiles.length})`);
  ok(shellFiles.includes('./lang-packs.js'), 'service worker must cache lang-packs.js for offline draft languages');
  for (const f of shellFiles) {
    if (f === './') continue;
    ok(fs.existsSync(f.slice(2)), `service worker shell file missing: ${f}`);
  }

  const offlineFile = 'download/mavuno-offline.html';
  if (ok(fs.existsSync(offlineFile), 'download/mavuno-offline.html is missing')) {
    const offline = fs.readFileSync(offlineFile, 'utf8');
    ok(fs.statSync(offlineFile).size > 400000, 'offline HTML must stay above 400,000 bytes');
    ok(!/<script[^>]+src="https?:/.test(offline), 'offline HTML must not load external scripts');
    for (const marker of ['id="easyRead"', 'function speakRead', 'function buildWfpShareText', 'wfp-food-prices-for-kenya', '.easy-backdrop']) {
      ok(offline.includes(marker), `offline HTML is stale: missing ${marker}`);
    }
    const readme = fs.existsSync('download/README.md') ? fs.readFileSync('download/README.md', 'utf8') : '';
    const hm = readme.match(/SHA-256\s+mavuno-offline\.html\s+([0-9a-f]{64})/);
    ok(!!hm, 'README must list the offline HTML SHA-256');
    if (hm) {
      const actual = crypto.createHash('sha256').update(fs.readFileSync(offlineFile)).digest('hex');
      ok(actual === hm[1], 'offline HTML checksum differs from README');
    }
  }

  // ---------- 5. Run the app logic without a browser ----------
  const { sandbox, voices, spoken, cancelled } = loadApp();
  const run = code => vm.runInContext(code, sandbox);

  ok(run("READ_LANGS.join(',')") === 'en,sw', 'read-aloud must be offered only in English and Kiswahili');
  ok(run("state.lang='en'; state.region='ke'; pickVoice('en')") === null, 'pickVoice must return null when there are no voices');
  voices.push({ lang: 'fr-FR' });
  ok(run("pickVoice('en')") === null, 'pickVoice must return null when no matching language voice exists');
  voices.push({ lang: 'sw_TZ', localService: false }, { lang: 'sw_KE', localService: true }, { lang: 'en_GB', localService: true }, { lang: 'en_US', localService: true });
  ok(run("pickVoice('sw').lang") === 'sw_KE', 'pickVoice(sw) should prefer a local sw-KE voice');
  ok(run("pickVoice('en').lang") === 'en_GB', 'pickVoice(en) should prefer en-GB before en-US and avoid a non-English voice');
  voices.length = 0;
  voices.push({ lang: 'sw' }, { lang: 'en-US' });
  ok(run("pickVoice('sw').lang") === 'sw', 'pickVoice(sw) should accept a plain sw voice');
  voices.length = 0;

  // Money spoken as words, not symbols.
  const moneyCases = [
    ["state.lang='en'; state.region='ke'; speechMoney(4940)", '4,940 shillings', 'English Kenya'],
    ["state.lang='sw'; state.region='ke'; speechMoney(4940)", '4,940 shilingi', 'Kiswahili Kenya'],
    ["state.lang='en'; state.region='et'; speechMoney(8500)", '8,500 birr', 'English Ethiopia'],
    ["state.lang='en'; state.region='mw'; speechMoney(1144.83)", '1,144.83 kwacha', 'English Malawi']
  ];
  for (const [code, exp, label] of moneyCases) ok(run(code) === exp, `speechMoney ${label}: expected "${exp}"`);
  run("state.lang='en'; state.region='ke';");

  // Share messages: short, clear, dated, and honest about WFP data.
  const shareEn = run("buildWfpShareText('maize', seriesFor('maize'), 'Kibuye', bestWfpMarket(seriesFor('maize')).latest)");
  ok(shareEn === "Maize: KSh 4,940 for 90 kg bag at Kibuye. WFP price from 15 Nov 2026. Not today's local price. Sent from Mavuno.", 'English WFP share text changed: ' + shareEn);
  const shareSw = run("state.lang='sw'; buildWfpShareText('tomato', seriesFor('tomato'), 'Kibuye', bestWfpMarket(seriesFor('tomato')).latest)");
  ok(shareSw === 'Nyanya: KSh 8,448 kwa kreti ya kilo 64 huko Kibuye. Bei ya WFP ya 15 Nov 2026. Si bei ya leo sokoni. Imetumwa kutoka Mavuno.', 'Swahili WFP share text changed: ' + shareSw);
  run("state.lang='en';");
  const ownEn = run("buildOwnPriceShareText({crop:'maize', price:4200, unit:'bag90', market:'Nakuru', date:'2026-12-21'})");
  ok(ownEn === 'My price: Maize, KSh 4,200 per 90 kg bag at Nakuru (21 Dec 2026). Sent from Mavuno.', 'English own-price share text changed: ' + ownEn);
  const ownSw = run("state.lang='sw'; buildOwnPriceShareText({crop:'maize', price:4200, unit:'bag90', market:'Nakuru', date:'2026-12-21'})");
  ok(ownSw.includes('Bei yangu: Mahindi') && ownSw.includes('KSh 4,200') && ownSw.includes('21 Des 2026') && ownSw.includes('Imetumwa kutoka Mavuno'), 'Swahili own-price share text: ' + ownSw);
  run("state.lang='en';");

  // Read-aloud scripts for Kenya.
  const homeScript = run("buildReadScript('home')");
  ok(homeScript.startsWith('Welcome to Mavuno.') && homeScript.includes("Record today's price"), 'English home read script missing key line');
  checkScriptLines(homeScript, 'built home read script');
  run("state.lang='sw';");
  const homeSw = run("buildReadScript('home')");
  ok(homeSw.startsWith('Karibu Mavuno.') && homeSw.includes('Andika bei ya leo'), 'Kiswahili home read script missing key line');
  checkScriptLines(homeSw, 'built Kiswahili home read script');
  run("state.lang='en';");

  const monthScript = run("buildReadScript('month')");
  ok(monthScript.includes('This month in Kenya.'), 'month read script must name the country');
  ok(monthScript.includes('4,940 shillings for 90 kg bag.'), 'month read script must speak maize price in words');
  ok(monthScript.includes('Kibuye') && monthScript.includes('15 Nov 2026'), 'month read script must give the market and date');
  ok(/not today's price at your market/i.test(monthScript), 'month read script must say it is not today\'s local price');
  ok(monthScript.includes('13%') || monthScript.toLowerCase().includes('rain') || monthScript.toLowerCase().includes('dry'), 'month read script should include the season note');
  checkScriptLines(monthScript, 'built month read script');
  run("state.lang='sw';");
  const monthSw = run("buildReadScript('month')");
  ok(monthSw.includes('Mwezi huu nchini Kenya.') && monthSw.includes('4,940 shilingi') && monthSw.includes('Kibuye') && monthSw.includes('15 Nov 2026'), 'Kiswahili month read script incomplete');
  checkScriptLines(monthSw, 'built Kiswahili month read script');
  run("state.lang='en';");
  const pricesScript = run("buildReadScript('prices')");
  ok(pricesScript.startsWith('WFP market prices.') && pricesScript.includes('4,940 shillings') && pricesScript.includes('8,448 shillings'), 'prices read script must read both WFP prices');
  checkScriptLines(pricesScript, 'built prices read script');
  ok(run("buildReadScript('guide-maize')").startsWith('Maize guide.'), 'maize guide read script missing');
  ok(run("buildReadScript('guide-tomato')").startsWith('Tomato guide.'), 'tomato guide read script missing');
  run("state.lang='sw';");
  ok(run("buildReadScript('guide-maize')").startsWith('Mwongozo wa mahindi.'), 'Kiswahili maize guide read script missing');
  run("state.lang='en';");
  run("state.region='ug';");
  const ugScript = run("buildReadScript('month')");
  ok(ugScript.includes('No verified local data yet.'), 'no-data read script must say there is no verified local data');
  ok(!/shillings|shilingi|KSh/.test(ugScript), 'no-data read script must not mention another country\'s prices');
  run("state.region='ke';");

  // Rendered cards: month, reference, own price, guide, home listen button.
  sandbox.els.monthCard = { innerHTML: '' };
  run("state.lang='en'; state.region='ke'; renderMonthCard();");
  const monthHtml = sandbox.els.monthCard.innerHTML;
  ok(monthHtml.includes('KSh 4,940') && monthHtml.includes('KSh 8,448'), 'month card must show both Kenya WFP prices');
  ok(monthHtml.includes('15 Nov 2026') && monthHtml.includes('Latest WFP data: 15 Nov 2026.'), 'month card must show the WFP data date');
  ok(monthHtml.includes('Kibuye') && monthHtml.includes('per 90 kg bag'), 'month card must show market and unit');
  ok(monthHtml.includes('Latest WFP data: 15 Nov 2026. Not today&#39;s local price.'), 'month card must say the WFP data is not today\'s local price');
  ok(monthHtml.includes('data-read="month"') && monthHtml.includes('>Listen<'), 'month card must have a Listen button');
  ok(monthHtml.includes('https://wa.me/?text=Maize%3A%20KSh%204%2C940') && monthHtml.includes('sms:?body=Maize%3A%20KSh%204%2C940'), 'month card must have one-tap WhatsApp and SMS share links');
  ok(monthHtml.includes('WhatsApp') && monthHtml.includes('SMS'), 'month card share links must be labelled');
  run("state.lang='sw'; renderMonthCard();");
  const monthSwHtml = sandbox.els.monthCard.innerHTML;
  ok(monthSwHtml.includes('Sikiliza') && monthSwHtml.includes('data-read="month"'), 'Kiswahili month card must have a Kiswahili Listen button');
  ok(monthSwHtml.includes('https://wa.me/?text=Mahindi%3A%20KSh%204%2C940'), 'Kiswahili month card WhatsApp link missing');
  run("state.lang='ki'; renderMonthCard();");
  const monthKiHtml = sandbox.els.monthCard.innerHTML;
  ok(!monthKiHtml.includes('data-read='), 'draft languages must not show a Listen button');
  ok(monthKiHtml.includes('https://wa.me/?text='), 'draft languages should still be able to share prices');
  run("state.lang='en'; state.region='ug'; renderMonthCard();");
  const monthUg = sandbox.els.monthCard.innerHTML;
  ok(monthUg.includes('No verified local data yet.') && !/KSh\s|Br\s|MK\s/.test(monthUg), 'no-data month card must stay honest');
  run("state.region='ke';");

  sandbox.els.priceReference = { innerHTML: '', hidden: true, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } };
  run("renderPriceReference();");
  const refHtml = sandbox.els.priceReference.innerHTML;
  ok(refHtml.includes('WFP market prices') && refHtml.includes('KSh 4,940') && refHtml.includes('KSh 8,448'), 'reference prices must load');
  ok(refHtml.includes('15 Nov 2026') && refHtml.includes('WFP data date: 15 Nov 2026'), 'reference must show WFP data date');
  ok(refHtml.includes('data-read="prices"') && refHtml.includes('>Listen<'), 'reference section must have a Listen button');
  ok((refHtml.match(/https:\/\/wa\.me\/\?text=/g) || []).length === 6, 'reference section should have a WhatsApp link for each of the 6 markets');
  ok((refHtml.match(/sms:\?body=/g) || []).length === 6, 'reference section should have an SMS link for each of the 6 markets');
  ok(refHtml.includes('WFP%20price%20from%2015%20Nov%202026') && refHtml.includes('Not%20today&#39;s%20local%20price'), 'reference share message must stay dated and honest');
  run("state.lang='ki'; renderPriceReference();");
  ok(!sandbox.els.priceReference.innerHTML.includes('data-read='), 'reference must hide Listen in draft languages');
  run("state.lang='en';");

  sandbox.els.priceList = { innerHTML: '' };
  run("state.prices = [{id:'p1',crop:'maize',region:'ke',price:4200,unit:'bag90',market:'Nakuru',date:'2026-12-21',enteredAt:1}]; renderPriceList();");
  const listHtml = sandbox.els.priceList.innerHTML;
  ok(listHtml.includes('data-price-group="maize|nakuru|bag90"'), 'own price card must keep its group key');
  ok(listHtml.includes('https://wa.me/?text=My%20price%3A%20Maize%2C%20KSh%204%2C200%20per%2090%20kg%20bag%20at%20Nakuru%20(21%20Dec%202026)'), 'own price WhatsApp share link missing or wrong');
  ok(listHtml.includes('sms:?body=My%20price%3A%20Maize%2C%20KSh%204%2C200'), 'own price SMS share link missing');
  ok(listHtml.includes('data-delete-price="p1"'), 'own price delete button must remain');
  run("state.prices = []; state.lang='sw'; state.prices = [{id:'p2',crop:'tomato',region:'ke',price:3000,unit:'crate',market:'Nakuru',date:'2026-12-21',enteredAt:1}]; renderPriceList();");
  const listSw = sandbox.els.priceList.innerHTML;
  ok(listSw.includes('https://wa.me/?text=Bei%20yangu%3A%20Nyanya%2C%20KSh%203%2C000%20kwa%20kreti%20huko%20Nakuru%20(21%20Des%202026).'), 'Kiswahili own-price WhatsApp share link missing or wrong');
  ok(listSw.includes('sms:?body=Bei%20yangu%3A%20Nyanya%2C%20KSh%203%2C000'), 'Kiswahili own-price SMS share link missing');
  run("state.prices = []; state.lang='en';");

  sandbox.els.guideCards = { innerHTML: '' };
  run("renderGuide();");
  const guideEn = sandbox.els.guideCards.innerHTML;
  ok(guideEn.includes('data-read="guide-maize"') && guideEn.includes('data-read="guide-tomato"'), 'guide cards must have Listen buttons in English');
  ok((guideEn.match(/>Listen</g) || []).length === 2, 'both guide cards should show Listen in English');
  run("state.lang='sw'; renderGuide();");
  ok((sandbox.els.guideCards.innerHTML.match(/>Sikiliza</g) || []).length === 2, 'both guide cards should show Sikiliza in Kiswahili');
  run("state.lang='ki'; renderGuide();");
  ok(!sandbox.els.guideCards.innerHTML.includes('data-read='), 'guide cards must hide Listen in draft languages');
  run("state.lang='en';");

  sandbox.els.homeListen = { innerHTML: '' };
  run("renderHome();");
  ok(sandbox.els.homeListen.innerHTML.includes('data-read="home"') && sandbox.els.homeListen.innerHTML.includes('btn-block'), 'home must show one full-width Listen button');
  run("state.lang='ki'; renderHome();");
  ok(sandbox.els.homeListen.innerHTML === '', 'home Listen area must be empty in draft languages');
  run("state.lang='en';");

  // Easy-read fallback when there is no voice.
  sandbox.els.easyRead = { hidden: true };
  sandbox.els.easyReadNote = { textContent: '', hidden: false };
  sandbox.els.easyReadList = { innerHTML: '' };
  sandbox.els.easyReadClose = { focus() {} };
  run("speakRead('home');");
  ok(sandbox.els.easyRead.hidden === false, 'with no voice, Listen must open the easy-read panel');
  ok(sandbox.els.easyReadNote.textContent === 'No English voice was found on this phone. Read the easy text below.', 'easy-read note must explain that no English voice was found: ' + sandbox.els.easyReadNote.textContent);
  const easyItems = (sandbox.els.easyReadList.innerHTML.match(/<li>/g) || []).length;
  ok(easyItems === homeScript.split('\n').length, `easy text should show every short line (${easyItems} vs ${homeScript.split('\n').length})`);
  ok(sandbox.els.easyReadList.innerHTML.includes('<li>Welcome to Mavuno.</li>') && sandbox.els.easyReadList.innerHTML.includes('<li>Ask two traders what they offer.</li>'), 'easy text must show short lines from the read script');
  ok(run('readState.speaking') === false, 'no voice means nothing should be marked as speaking');
  run("closeEasyRead(false);");
  ok(sandbox.els.easyRead.hidden === true, 'easy-read panel must close');

  run("state.lang='sw'; speakRead('month');");
  ok(sandbox.els.easyRead.hidden === false && sandbox.els.easyReadNote.textContent === 'Sauti ya Kiswahili haipatikani kwenye simu hii. Soma maandishi rahisi hapa chini.', 'Kiswahili no-voice note wrong: ' + sandbox.els.easyReadNote.textContent);
  ok(sandbox.els.easyReadList.innerHTML.includes('Mwezi huu nchini Kenya.'), 'Kiswahili easy text missing month line');
  run("closeEasyRead(false); state.lang='en';");

  // Speech path with a matching voice: queue short utterances and stop cleanly.
  voices.push({ lang: 'en-KE', localService: true });
  spoken.length = 0;
  run("speakRead('home');");
  ok(run('readState.speaking') === true && spoken.length === 1, 'with a matching voice, speech should start with the first short line');
  ok(spoken[0] && spoken[0].text === 'Welcome to Mavuno.' && spoken[0].lang === 'en-KE' && spoken[0].rate === 0.9, 'first spoken line should be short, in en-KE, at a calm rate');
  if (spoken[0] && typeof spoken[0].onend === 'function') spoken[0].onend();
  ok(spoken.length === 2 && spoken[1].text === 'Today, check three things.', 'next short line should be queued after the first ends');
  const beforeCancel = cancelled();
  run("stopReading();");
  ok(cancelled() > beforeCancel && run('readState.speaking') === false && run('readState.kind') === null, 'stopReading must cancel speech and clear state');
  if (spoken[1] && typeof spoken[1].onend === 'function') spoken[1].onend();
  ok(spoken.length === 2, 'stopping must prevent further lines from being spoken');
  spoken.length = 0;
  run("speakRead('home'); stopReading();");
  spoken.length = 0;

  // Speech error falls back to easy text.
  sandbox.window.speechSynthesis.speak = function (u) { if (typeof u.onerror === 'function') u.onerror({ error: 'synthesis-failed' }); };
  sandbox.els.easyRead.hidden = true;
  run("speakRead('guide-tomato');");
  ok(sandbox.els.easyRead.hidden === false && sandbox.els.easyReadList.innerHTML.includes('<li>Tomato guide.</li>'), 'a speech error must fall back to the easy-read panel');
  ok(sandbox.els.easyReadNote.textContent.includes('No English voice'), 'speech error fallback should say the voice did not work');
  run("closeEasyRead(false);");
  voices.length = 0;

  console.log(JSON.stringify(out, null, 2));
  process.exit(out.failures.length ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(2); });
