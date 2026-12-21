// Round 10 verification for Mavuno: draft-language notice, draft bar, About notice,
// untranslated-text warning, reviewer list, cache bump and unchanged WFP data.
// No dependencies or browser needed.
// Usage: node scripts/r10-check.js   (from the project root)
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

function parseGuide() {
  const line = fs.readFileSync('app.js', 'utf8').split('\n').find(l => l.startsWith('var GUIDE = '));
  if (!line) throw new Error('GUIDE line not found in app.js');
  return JSON.parse(line.slice('var GUIDE = '.length).replace(/;\s*$/, ''));
}

function parsePack(code) {
  // Round 11 moved the draft-language packs out of app.js into lang-packs.js.
  const line = fs.readFileSync('lang-packs.js', 'utf8').split('\n').find(l => l.startsWith('EXTRA_PACKS.' + code + ' = '));
  if (!line) throw new Error('EXTRA_PACKS.' + code + ' not found in lang-packs.js');
  return JSON.parse(line.slice(('EXTRA_PACKS.' + code + ' = ').length).replace(/;\s*$/, ''));
}

function lookup(dict, key) {
  return key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), dict);
}

function flatLeaves(obj, prefix, res) {
  res = res || {};
  Object.keys(obj || {}).forEach(key => {
    const full = prefix ? prefix + '.' + key : key;
    if (obj[key] && typeof obj[key] === 'object') flatLeaves(obj[key], full, res);
    else res[full] = obj[key];
  });
  return res;
}

// Minimal browser stand-ins so the real app.js can run in a vm.
function loadApp() {
  const store = new Map();
  const registry = new Map();
  const makeEl = (id) => {
    const classes = new Set();
    const attrs = {};
    const el = {
      id, hidden: false, textContent: '', innerHTML: '', value: '', attrs,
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
      querySelector() { return null; },
      querySelectorAll() { return []; },
      closest() { return null; }
    };
    registry.set(id, el);
    return el;
  };
  [
    'draftModal', 'draftModalTitle', 'draftModalNative', 'draftModalEn', 'draftModalOk', 'draftModalClose',
    'draftBar', 'draftBarText', 'draftBarBtn', 'draftGap', 'draftGapNative', 'draftGapTitle', 'draftGapBody', 'draftGapBtn',
    'draftNotice', 'draftNoticeText', 'draftNoticeEn', 'draftNoticeOpen',
    'langModal', 'langList', 'langClose', 'langToggle', 'easyRead', 'toast', 'welcome', 'welcomeLangs'
  ].forEach(makeEl);
  registry.get('draftModal').hidden = true;
  registry.get('draftBar').hidden = true;
  registry.get('draftGap').hidden = true;
  registry.get('draftNoticeEn').hidden = true;
  registry.get('draftNoticeOpen').hidden = true;

  const sandbox = {
    console,
    document: {
      readyState: 'loading',
      hidden: false,
      activeElement: null,
      title: '',
      addEventListener() {},
      getElementById(id) { return registry.get(id) || null; },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      createElement() { return makeEl('__tmp' + registry.size); },
      documentElement: { lang: 'en', setAttribute() {}, classList: { add() {} } },
      body: { contains() { return false; } }
    },
    navigator: { userAgent: '', onLine: true, languages: ['en'], language: 'en' },
    setTimeout,
    clearTimeout
  };
  sandbox.window = {
    navigator: sandbox.navigator,
    location: { protocol: 'https:', origin: 'https://mavuno.test', pathname: '/', hostname: 'mavuno.test' },
    localStorage: {
      getItem(k) { return store.has(k) ? store.get(k) : null; },
      setItem(k, v) { store.set(k, String(v)); },
      removeItem(k) { store.delete(k); }
    },
    addEventListener() {},
    matchMedia() { return { matches: false }; },
    scrollTo() {},
    confirm() { return true; },
    setTimeout,
    clearTimeout
  };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('prices-snapshot.js', 'utf8'), sandbox, { filename: 'prices-snapshot.js' });
  vm.runInContext(fs.readFileSync('app.js', 'utf8'), sandbox, { filename: 'app.js' });
  // Round 11 moved the draft-language packs to lang-packs.js (inlined in the offline build).
  vm.runInContext(fs.readFileSync('lang-packs.js', 'utf8'), sandbox, { filename: 'lang-packs.js' });
  return { sandbox, registry, store };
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

  // ---------- 2. Draft notice strings in all five drafts and in English ----------
  const S = parseStrings();
  const packs = {};
  DRAFTS.forEach(code => { packs[code] = parsePack(code); });
  const DRAFT_KEYS = ['title', 'notice', 'dismiss', 'reopen', 'bar', 'gapTitle', 'gapBody'];
  const dictFor = (lang) => (DRAFTS.indexOf(lang) !== -1 ? packs[lang].strings : S[lang]);
  for (const lang of [...CHECKED, ...DRAFTS]) {
    for (const key of DRAFT_KEYS) {
      const val = lookup(dictFor(lang), 'draft.' + key);
      ok(typeof val === 'string' && val.trim().length > 0, `${lang}: draft.${key} missing or empty`);
    }
  }
  const enNotice = lookup(S.en, 'draft.notice');
  ok(/draft/i.test(enNotice) && /mistake/i.test(enNotice), 'English draft notice must say the language is a draft and may contain mistakes');
  ok(/English/i.test(enNotice) && /Kiswahili/i.test(enNotice) && /checked/i.test(enNotice), 'English draft notice must name English and Kiswahili as the checked languages');
  ok(lookup(S.sw, 'draft.notice') !== enNotice && /rasimu/i.test(lookup(S.sw, 'draft.notice')), 'Kiswahili draft notice must be translated');
  for (const code of DRAFTS) {
    const notice = packs[code].strings && packs[code].strings.draft && packs[code].strings.draft.notice;
    ok(typeof notice === 'string' && notice.trim().length > 10, `${code}: draft.notice missing from draft pack`);
    ok(notice !== enNotice, `${code}: draft.notice must be in ${code}, not copied from English`);
    ok(notice !== lookup(S.sw, 'draft.notice'), `${code}: draft.notice must be in ${code}, not copied from Kiswahili`);
    ok(lookup(packs[code].strings, 'draft.title') && lookup(packs[code].strings, 'draft.dismiss') && lookup(packs[code].strings, 'draft.reopen'), `${code}: draft modal title/dismiss/reopen missing`);
    ok(lookup(packs[code].strings, 'draft.bar') && lookup(packs[code].strings, 'draft.gapTitle') && lookup(packs[code].strings, 'draft.gapBody'), `${code}: draft bar or gap strings missing`);
  }

  // ---------- 3. "Draft" pill in all five draft languages, none in en/sw ----------
  const appSrc = fs.readFileSync('app.js', 'utf8');
  const langBlock = (appSrc.match(/var LANGUAGES = \[([\s\S]*?)\];/) || [])[1] || '';
  const draftFlags = (langBlock.match(/code: '(\w+)'[^}]*draft: true/g) || []).map(s => (s.match(/code: '(\w+)'/) || [])[1]);
  ok(draftFlags.join(',') === DRAFTS.join(','), `exactly the five draft languages must be flagged draft: true (got ${draftFlags.join(',')})`);
  for (const code of CHECKED) {
    ok(!new RegExp("code: '" + code + "'[^}]*draft: true").test(langBlock), `${code} must not be flagged as a draft`);
  }
  for (const lang of [...CHECKED, ...DRAFTS]) {
    const pillText = lookup(dictFor(lang), 'langPicker.draft');
    ok(typeof pillText === 'string' && pillText.trim().length > 0, `${lang}: langPicker.draft pill missing`);
  }
  for (const code of DRAFTS) {
    ok(lookup(packs[code].strings, 'langPicker.draft') !== lookup(S.en, 'langPicker.draft'), `${code}: Draft pill must be translated, not left in English`);
  }
  ok(/var pill = l\.draft \?/.test(appSrc) && !/langChoicesHtml\(false\)/.test(appSrc), 'language choices must show the Draft pill in both welcome and the picker');

  // ---------- 4. index.html wiring ----------
  const html = fs.readFileSync('index.html', 'utf8');
  const neededKeys = /data-i18n(?:-ph|-aria)?="([^"]+)"/g;
  const missingKeys = [];
  let m;
  while ((m = neededKeys.exec(html))) {
    const val = lookup(S.en, m[1]);
    if (typeof val !== 'string' || !val.trim()) missingKeys.push(m[1]);
  }
  ok(missingKeys.length === 0, 'index.html keys missing from STRINGS.en: ' + missingKeys.slice(0, 8).join(', '));
  for (const marker of ['id="draftBar"', 'id="draftBarText"', 'id="draftBarBtn"', 'id="draftGap"', 'id="draftModal"', 'id="draftModalTitle"', 'id="draftModalNative"', 'id="draftModalEn"', 'id="draftModalOk"', 'id="draftModalClose"', 'id="draftNoticeEn"', 'id="draftNoticeOpen"']) {
    ok(html.includes(marker), `index.html missing ${marker}`);
  }
  const draftModalBlock = html.slice(html.indexOf('<div id="draftModal"'), html.indexOf('<div id="easyRead"'));
  ok(draftModalBlock.includes('This language is a draft.') && draftModalBlock.includes('English and Kiswahili are the checked languages.'), 'draft modal must carry the English notice text');
  ok(/id="draftBar"[\s\S]*?lang="en"/.test(html), 'draft bar must include an English line');
  ok(/id="draftGap"[\s\S]*?lang="en"/.test(html), 'untranslated-text warning must include an English line');
  ok(!/onclick=|style="/.test(html.slice(html.indexOf('id="draftBar"'), html.indexOf('id="draftModal"'))), 'draft UI must not use inline handlers or styles');
  ok(/id="draftNotice"[\s\S]*?id="draftNoticeText"[\s\S]*?id="draftNoticeEn"[\s\S]*?id="draftNoticeOpen"/.test(html), 'About notice must show the native text, English text and a reopen button');

  const css = fs.readFileSync('styles.css', 'utf8');
  for (const sel of ['.draft-bar', '.draft-gap', '.draft-backdrop', '.draft-native', '.draft-en', '.draft-notice-en', '.draft-ok']) {
    const escSel = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    ok(new RegExp(escSel + '\\s*\\{').test(css), `styles.css missing rule for ${sel}`);
  }
  ok(/\.draft-bar\[hidden\][\s\S]*?display:\s*none/.test(css), 'hidden draft bar must be display:none');

  // ---------- 5. Draft completeness and reviewer list ----------
  const enLeaves = flatLeaves(S.en, '');
  const enVisible = Object.keys(enLeaves).filter(k => !k.startsWith('read.'));
  const gEn = parseGuide().en;
  for (const code of DRAFTS) {
    const leaves = flatLeaves(packs[code].strings, '');
    const missing = enVisible.filter(k => typeof leaves[k] !== 'string' || !leaves[k].trim());
    ok(missing.length === 0, `${code}: draft missing visible labels: ${missing.slice(0, 6).join(', ')}`);
    ok(Object.keys(leaves).every(k => k in enLeaves), `${code}: draft has unknown keys: ${Object.keys(leaves).filter(k => !(k in enLeaves)).slice(0, 5).join(', ')}`);
    const g = packs[code].guide;
    ['maize', 'tomato'].forEach(crop => {
      const want = gEn[crop];
      const got = g && g[crop];
      ok(!!got && Array.isArray(got.steps) && got.steps.length === want.steps.length, `${code}: guide ${crop} step count mismatch`);
      Object.keys(want).forEach(k => {
        if (k === 'steps') return;
        ok(typeof got[k] === 'string' && got[k].trim().length > 0, `${code}: guide ${crop}.${k} missing`);
      });
      if (got && Array.isArray(got.steps)) {
        ok(got.steps.every(st => st && typeof st.title === 'string' && st.title.trim() && typeof st.text === 'string' && st.text.trim()), `${code}: guide ${crop} has an empty step`);
      }
    });
  }
  const manifestMatch = appSrc.match(/var DRAFT_REVIEW_ROUND10 = (\{[\s\S]*?\n\});/);
  let manifest = null;
  try { manifest = manifestMatch ? vm.runInNewContext('(' + manifestMatch[1] + ')') : null; } catch (e) { manifest = null; }
  ok(!!manifest, 'DRAFT_REVIEW_ROUND10 review manifest missing from app.js');
  if (manifest) {
    for (const code of DRAFTS) {
      const added = manifest.added && manifest.added[code];
      ok(Array.isArray(added) && added.length === 22, `${code}: review list should name the 22 added keys (got ${Array.isArray(added) ? added.length : 'none'})`);
      ok(Array.isArray(added) && added.every(k => k in flatLeaves(packs[code].strings, '')), `${code}: review list added keys must exist in the pack`);
      const edited = manifest.edited && manifest.edited[code];
      ok(Array.isArray(edited) && edited.length > 0 && edited.every(k => k in flatLeaves(packs[code].strings, '')), `${code}: review list edited keys must exist in the pack`);
    }
    ok(Array.isArray(manifest.draftGroup) && DRAFT_KEYS.every(k => manifest.draftGroup.includes(k)), 'review list must name the draft.* keys');
  }
  const reviewMd = fs.existsSync('reports/draft-review-round10.md') ? fs.readFileSync('reports/draft-review-round10.md', 'utf8') : '';
  ok(reviewMd.length > 500, 'reports/draft-review-round10.md review list missing');
  for (const code of DRAFTS) {
    ok(reviewMd.includes('### ' + code), `review list missing section for ${code}`);
  }

  // ---------- 6. Service worker and offline HTML ----------
  const sw = fs.readFileSync('sw.js', 'utf8');
  ok(sw.includes("var CACHE_NAME = 'mavuno-v13';"), 'service worker cache must be mavuno-v13');
  const shellBlock = (sw.match(/var APP_SHELL = \[([\s\S]*?)\];/) || [])[1] || '';
  const shellFiles = (shellBlock.match(/'\.\/[^']*'/g) || []).map(s => s.slice(1, -1));
  ok(shellFiles.length === 11, `service worker must list the 11 app-shell files (found ${shellFiles.length})`);
  for (const f of shellFiles) {
    if (f === './') continue;
    ok(fs.existsSync(f.slice(2)), `service worker shell file missing: ${f}`);
  }

  const offlineFile = 'download/mavuno-offline.html';
  const readme = fs.existsSync('download/README.md') ? fs.readFileSync('download/README.md', 'utf8') : '';
  if (ok(fs.existsSync(offlineFile), 'download/mavuno-offline.html is missing')) {
    const buf = fs.readFileSync(offlineFile);
    const offline = buf.toString('utf8');
    ok(buf.length > 400000, 'offline HTML must stay above 400,000 bytes');
    ok(!/<script[^>]+src="https?:/.test(offline), 'offline HTML must not load external scripts');
    for (const marker of ['id="draftBar"', 'id="draftModal"', 'id="draftGap"', 'function openDraftModal', 'function draftMissingLabels', 'DRAFT_REVIEW_ROUND10', 'mavuno.v1.draftNotice.']) {
      ok(offline.includes(marker), `offline HTML is stale: missing ${marker}`);
    }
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
      ok(actual === hm[1], `offline HTML SHA-256 ${actual} differs from README (${hm[1]})`);
    }
  }

  // ---------- 7. Run the draft notice logic without a browser ----------
  const { sandbox, registry, store } = loadApp();
  const run = code => vm.runInContext(code, sandbox);
  const el = id => registry.get(id);

  run('cacheElements();');
  ok(sandbox.DRAFT_REVIEW_ROUND10 && Array.isArray(sandbox.DRAFT_REVIEW_ROUND10.draftGroup), 'DRAFT_REVIEW_ROUND10 must load in the app scope');
  ok(run('READ_LANGS.join(",")') === 'en,sw', 'read-aloud must still be offered only in English and Kiswahili');

  for (const code of DRAFTS) {
    const s = packs[code].strings;
    store.clear();
    run(`state.lang = '${code}'; state.region = 'ke'; state.welcomeOpen = false; state.draftModalOpen = false;`);
    ok(run('draftMissingLabels(state.lang).length') === 0, `${code}: draftMissingLabels must be empty for a complete pack`);
    ok(run('maybeShowDraftNotice(false)') === true, `${code}: first use must show the draft notice`);
    ok(el('draftModal').hidden === false, `${code}: draft modal must be visible on first use`);
    ok(el('draftModalNative').textContent === s.draft.notice, `${code}: modal native text must be the ${code} notice`);
    ok(el('draftModalNative').getAttribute('lang') === code, `${code}: modal native text must be tagged lang=${code}`);
    ok(el('draftModalEn').textContent === enNotice, `${code}: modal must show the English notice beside it`);
    ok(el('draftModalOk').textContent === s.draft.dismiss && el('draftModalTitle').textContent === s.draft.title, `${code}: modal title/OK button must be in ${code}`);
    run('maybeShowDraftNotice(false);');
    ok(run('state.draftModalOpen') === true && el('draftModal').hidden === false && el('draftModalNative').textContent === s.draft.notice, `${code}: notice must not open twice at once`);

    run('closeDraftModal(true);');
    ok(el('draftModal').hidden === true, `${code}: OK must dismiss the notice`);
    ok(store.get('mavuno.v1.draftNotice.' + code) === '1', `${code}: dismissing must remember the notice was read`);
    ok(el('draftBar').hidden === false, `${code}: draft bar must stay visible on main screens`);
    ok(el('draftBarText').textContent === s.draft.bar && el('draftBarText').getAttribute('lang') === code, `${code}: draft bar must show the ${code} reminder`);
    ok(el('draftBarBtn').textContent.includes(s.draft.reopen) && el('draftBarBtn').textContent.includes(lookup(S.en, 'draft.reopen')), `${code}: draft bar button must be bilingual and say how to reopen the notice`);
    ok(el('draftGap').hidden === true, `${code}: untranslated-text warning must stay hidden when the pack is complete`);

    ok(run('maybeShowDraftNotice(false)') === false && el('draftModal').hidden === true, `${code}: notice must not reopen by itself after OK`);
    run('openDraftModal();');
    ok(el('draftModal').hidden === false && el('draftModalNative').textContent === s.draft.notice, `${code}: draft bar button must reopen the notice`);
    run('closeDraftModal(true);');

    // Escape / backdrop close does not count as acknowledged.
    store.clear();
    run('openDraftModal(); closeDraftModal(false);');
    ok(el('draftModal').hidden === true && !store.has('mavuno.v1.draftNotice.' + code), `${code}: closing without OK must not mark the notice as read`);
    ok(run('maybeShowDraftNotice(false)') === true, `${code}: notice should show again if it was closed without OK`);
    run('closeDraftModal(true);');

    // About: native notice + English notice + reopen button.
    run('renderAbout();');
    ok(el('draftNotice').classList.contains('is-draft'), `${code}: About notice must be marked as draft`);
    ok(el('draftNoticeText').textContent === s.draft.notice && el('draftNoticeText').getAttribute('lang') === code, `${code}: About must show the notice in ${code}`);
    ok(el('draftNoticeEn').hidden === false && el('draftNoticeEn').textContent === enNotice, `${code}: About must show the English notice too`);
    ok(el('draftNoticeOpen').hidden === false, `${code}: About must keep the reopen button`);
    run('openDraftModal();');
    ok(el('draftModal').hidden === false, `${code}: About reopen button must open the notice`);
    run('closeDraftModal(true);');

    // Untranslated-text warning when a visible label is missing.
    run(`var __saved = STRINGS.${code}.home.title; delete STRINGS.${code}.home.title; renderDraftUI();`);
    ok(el('draftGap').hidden === false, `${code}: missing visible text must show the untranslated-text warning`);
    ok(el('draftGapTitle').textContent === s.draft.gapTitle && el('draftGapBody').textContent === s.draft.gapBody, `${code}: untranslated-text warning must be in ${code}`);
    ok(el('draftGapNative').getAttribute('lang') === code, `${code}: untranslated-text warning must be tagged lang=${code}`);
    run(`STRINGS.${code}.home.title = __saved; renderDraftUI();`);
    ok(el('draftGap').hidden === true, `${code}: untranslated-text warning must clear when text is restored`);

    // Listen stays hidden in draft languages.
    ok(run("readButtonHtml('home', 'btn-block')") === '', `${code}: Listen button must not render in a draft language`);
  }

  // Picking a draft language on the welcome screen opens the notice for that language.
  store.clear();
  run("state.lang = 'ki'; state.welcomeOpen = true; state.draftModalOpen = false; els.draftBar && (els.draftBar.hidden = true); maybeShowDraftNotice(false);");
  run("pickWelcomeLanguage('luo');");
  ok(run("state.lang") === 'luo' && el('draftModal').hidden === false && el('draftModalNative').textContent === packs.luo.strings.draft.notice, 'picking a draft language on welcome must open that language\'s notice');
  run("closeDraftModal(true); state.welcomeOpen = false; renderDraftUI();");
  ok(el('draftBar').hidden === false, 'draft bar must appear on Home after finishing welcome in a draft language');

  // English and Kiswahili: no draft notice, no bar, no gap warning, Listen available.
  for (const code of CHECKED) {
    store.clear();
    run(`state.lang = '${code}'; state.welcomeOpen = false; state.draftModalOpen = false; applyLanguage();`);
    ok(run('maybeShowDraftNotice(false)') === false && el('draftModal').hidden === true, `${code}: checked language must never show the draft notice`);
    ok(el('draftBar').hidden === true && el('draftGap').hidden === true, `${code}: checked language must not show the draft bar or gap warning`);
    ok(run("readButtonHtml('home', 'btn-block')").indexOf('data-read="home"') !== -1, `${code}: Listen button must render in ${code}`);
    run('renderAbout();');
    ok(!el('draftNotice').classList.contains('is-draft') && el('draftNoticeText').textContent === lookup(S[code], 'about.draftNoticeStd'), `${code}: About must show the standard language-status note`);
    ok(el('draftNoticeEn').hidden === true && el('draftNoticeOpen').hidden === true, `${code}: About must hide the English draft block and reopen button in ${code}`);
  }

  // Swahili picking a draft language via the language list opens the notice too.
  store.clear();
  run("state.lang = 'sw'; state.welcomeOpen = false; state.draftModalOpen = false; state.langModalOpen = true; els.langModal = { hidden: false };");
  run("setLanguage('kam');");
  ok(run("state.lang") === 'kam' && el('draftModal').hidden === false && el('draftModalNative').textContent === packs.kam.strings.draft.notice, 'choosing a draft language in the language picker must open the notice');

  console.log(JSON.stringify(out, null, 2));
  process.exit(out.failures.length ? 1 : 0);
})();
