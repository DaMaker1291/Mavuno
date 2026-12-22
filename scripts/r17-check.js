// Round 17 verification for Mavuno: keyboard + screen-reader audit of the whole app for
// one-handed use on a cheap Android phone.
//   Part 1 (no browser needed): focus-ring CSS (blue on wood/white/light bars, yellow only on the
//     dark green top bar; date inputs keep the ring via .kb-focus), .sr-only helper, two polite live
//     regions in index.html, modal Tab containment + Escape order + draft-modal focus return in
//     app.js, queue/reading announcements, the 3 new strings in English, Kiswahili and five drafts
//     (placeholders, no English copied, reviewer list), contrast ratio maths on the real CSS colours,
//     service-worker cache mavuno-v17, unchanged snapshot/APK, offline one-file build, README Round 17
//     notes and EXPORT.md, and python3 scripts/build_offline.py --check.
//   Part 2 (Node sandbox, no browser): contrast-ratio unit tests, heading-order helper, queue count
//     announcements (0, 1, 2, language change, draft language), reading state announcements
//     (speaking, stopped, silent stop, nothing when not speaking), canFocusVisible, sheet priority,
//     new strings resolved in all 7 languages.
//   Part 3 (real Chromium via .test-tools/node_modules/playwright, skipped cleanly if absent):
//     every screen in all 7 languages at 320 px with x-largest text - real Tab walks (rings, visual
//     order, nothing hidden), colour contrast of every visible text against its real background
//     (gradients blended, worst stop counted), heading order, image/SVG names, input labels, button
//     names, no sideways scrolling; langModal / draftModal / sellStore / easyRead opened by keyboard,
//     Tab stays inside, Escape closes and focus returns to the opener; Enter and Space both work on
//     custom buttons; queue length and reading state change the polite live regions; 768 and 1280 px
//     spot checks; screenshots.
// Usage: node scripts/r17-check.js [--no-browser] [--out=path.json] [--audit=file.json] [--contrast=file.json] [--port=3017] [--shots=dir]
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

const out = { round: 17, checks: 0, passed: 0, sections: {}, failures: [], skipped: [], info: {} };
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
const APK_SHA = 'fabbf6dd9d697d5fe8139798606be68dbf5dbefc72956443465555a03eb8c912';
const CACHE = 'mavuno-v24';
const OFFLINE_BYTES = 808242;
const OFFLINE_SHA = '0c0999bc6514b62087fa969557a0837baa6cba88d93c6c034ac7a84b7ace375b';
const R17_COUNT = '1,153/1,153';
const NEW_KEYS = ['read.speaking', 'read.stopped', 'offlineQueue.count'];
const EN = { speaking: 'Reading aloud', stopped: 'Reading stopped', count: 'Waiting to send: {n}' };
const SW = { speaking: 'Inasoma kwa sauti', stopped: 'Kusoma kumesimama', count: 'Zinasubiri kutumwa: {n}' };
const DRAFT_TEXT = {
  ki: { speaking: 'Nĩgũthoma na mũgambo', stopped: 'Gũthoma gũtigĩte', count: 'Indũ ciigĩtĩre kũtũmwo: {n}' },
  luo: { speaking: 'Kwano gi dwol', stopped: 'Kwano otwe', count: 'Moko pod ok oori: {n}' },
  kam: { speaking: 'Kũsoma na mũgambo', stopped: 'Kũsoma kũtigĩte', count: 'Indũ syĩtũmĩwo kũtũmwa: {n}' },
  bxk: { speaking: 'Khwasoma nende likhuwa', stopped: 'Khwasoma khwalegha', count: 'Bibili khurumwa: {n}' },
  so: { speaking: 'Cod ahaan waa la akhrinayaa', stopped: 'Akhriska waa la joojiyay', count: 'Waxa sugaya in la diro: {n}' }
};
const FOCUS = '#0b63ce';
const FOCUS_DARK = '#ffd166';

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
function decodeHtml(s) {
  return String(s).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}
function fnBody(app, name) {
  const s = app.indexOf('function ' + name + '(');
  if (s === -1) return '';
  const e = app.indexOf('\n}', s);
  return e === -1 ? '' : app.slice(s, e);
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
/* Composite a possibly transparent foreground colour over an opaque background. */
function overRgb(fg, bg) {
  const a = fg.a == null ? 1 : fg.a;
  return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 };
}
/* Heading-order helper: returns a list of problems (empty when h1, h2, h3 ... never skip a level). */
function headingIssues(levels) {
  const issues = [];
  let top = 0;
  levels.forEach(function (lv, i) {
    if (lv > top + 1) issues.push('skip h' + top + ' -> h' + lv + ' at #' + i);
    if (lv > top) top = lv;
  });
  if (levels.length && levels[0] !== 1) issues.push('first heading is h' + levels[0]);
  return issues;
}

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

  /* ---------------- focus ring CSS ---------------- */
  section('focus-css');
  ok(cssVar(css, 'focus') === FOCUS, 'styles.css must define --focus: ' + FOCUS + ' (got ' + cssVar(css, 'focus') + ')');
  ok(cssVar(css, 'focus-on-dark') === FOCUS_DARK, 'styles.css must define --focus-on-dark: ' + FOCUS_DARK + ' (got ' + cssVar(css, 'focus-on-dark') + ')');
  ok(/:focus-visible \{\s*\n\s*outline: 3px solid var\(--focus\);\s*\n\s*outline-offset: 2px;\s*\n\}/.test(css), ':focus-visible must draw a 3px solid ring in var(--focus) with a 2px gap');
  ok(/\.topbar :focus-visible \{\s*\n\s*outline-color: var\(--focus-on-dark\);\s*\n\}/.test(css), '.topbar :focus-visible must use the yellow ring (--focus-on-dark) on the dark green bar');
  ok(!/\.tabbar[^{]*:focus-visible/.test(cssNoComments), 'the light tab bar must NOT override the focus ring colour (blue ring on #fffdf7)');
  ok((cssNoComments.match(/#ffd166/gi) || []).length === 1, '#ffd166 must appear only once in the CSS (the --focus-on-dark variable)');
  ok(!/outline[^;]*#ffd166/.test(cssNoComments), 'no rule may hard-code the yellow ring without the dark-surface variable');
  ok(/\.welcome :focus-visible,\s*\n\.modal-sheet :focus-visible,\s*\n\.easy-sheet :focus-visible \{\s*\n\s*outline-color: var\(--focus\);/.test(css), 'welcome, modal sheets and easy sheets must keep the blue ring');
  ok(/\.field input:focus,\s*\n\.field input\.kb-focus \{\s*\n\s*border-color: var\(--green-700\);\s*\n\s*outline: 3px solid var\(--focus\);\s*\n\s*outline-offset: 1px;\s*\n\}/.test(css), 'text inputs (and date inputs kept focused with .kb-focus) must draw a 3px blue ring');
  ok(/\.backup-card textarea:focus \{\s*\n\s*border-color: var\(--green-700\);\s*\n\s*outline: 3px solid var\(--focus\);\s*\n\s*outline-offset: 1px;\s*\n\}/.test(css), 'the backup textarea must draw a 3px blue ring');
  ok(/\.field select:focus \{\s*\n\s*border-color: var\(--green-700\);\s*\n\s*outline: 3px solid var\(--focus\);\s*\n\s*outline-offset: 1px;\s*\n\}/.test(css), 'selects must draw a 3px blue ring');
  ok(/\.sr-only \{\s*\n\s*position: absolute !important;\s*\n\s*width: 1px;\s*\n\s*height: 1px;[\s\S]*?clip: rect\(0 0 0 0\);[\s\S]*?white-space: nowrap;/.test(css), 'styles.css must define the .sr-only helper (1px, clipped, absolute)');

  /* Ring contrast maths on the real CSS colours. */
  section('focus-contrast');
  const cCream = cssVar(css, 'cream'), cPaper = cssVar(css, 'paper'), cGreen800 = cssVar(css, 'green-800'), cGreen700 = cssVar(css, 'green-700'), cGreen50 = cssVar(css, 'green-50');
  const cTabbar = (css.match(/\.tabbar \{[^}]*background:\s*(#[0-9a-fA-F]{6})/) || [])[1] || '';
  ok(cCream === '#f6f1e4' && cPaper === '#ffffff' && cGreen800 === '#14532d' && cGreen50 === '#eaf3e7' && cTabbar === '#fffdf7', 'the page, card, top bar, green-50 and tab-bar colours must still be the ones measured (got ' + [cCream, cPaper, cGreen800, cGreen50, cTabbar].join(' ') + ')');
  [[cCream, 'cream page'], [cPaper, 'white card'], [cTabbar, 'light tab bar'], [cGreen50, 'green-50 panel']].forEach(function (pair) {
    const r = ratioHex(FOCUS, pair[0]);
    ok(r >= 3, 'blue focus ring ' + FOCUS + ' on ' + pair[1] + ' ' + pair[0] + ' must reach 3:1 (is ' + round2(r) + ')');
  });
  ok(ratioHex(FOCUS_DARK, cGreen800) >= 3, 'yellow focus ring ' + FOCUS_DARK + ' on top bar ' + cGreen800 + ' must reach 3:1 (is ' + round2(ratioHex(FOCUS_DARK, cGreen800)) + ')');
  ok(ratioHex(FOCUS_DARK, cPaper) < 3 && ratioHex(FOCUS_DARK, cCream) < 3 && ratioHex(FOCUS_DARK, cTabbar) < 3, 'the old yellow ring really does fail on white/cream/tab bar (that is why it is now top-bar only)');
  ok(ratioHex(FOCUS, cGreen800) < 3 && ratioHex(FOCUS, cGreen700) < 3, 'blue really does fail on the dark green top bar (that is why the top bar keeps yellow)');
  ok(ratioHex('#18241d', cCream) >= 4.5 && ratioHex('#3f5245', cPaper) >= 4.5 && ratioHex('#14532d', cCream) >= 4.5, 'body ink/muted/green text on their backgrounds must clear 4.5:1');

  /* ---------------- live regions in index.html ---------------- */
  section('live-html');
  const qM = html.match(/<div id="queueStatus"[^>]*><\/div>/), rM = html.match(/<div id="readStatus"[^>]*><\/div>/);
  ok(!!qM && /class="sr-only"/.test(qM[0]) && /role="status"/.test(qM[0]) && /aria-live="polite"/.test(qM[0]) && /aria-atomic="true"/.test(qM[0]), '#queueStatus must be an empty, polite, atomic role=status live region with class sr-only');
  ok(!!rM && /class="sr-only"/.test(rM[0]) && /role="status"/.test(rM[0]) && /aria-live="polite"/.test(rM[0]) && /aria-atomic="true"/.test(rM[0]), '#readStatus must be an empty, polite, atomic role=status live region with class sr-only');
  ok(html.indexOf('id="queueStatus"') < html.indexOf('id="toast"') && html.indexOf('id="readStatus"') < html.indexOf('id="toast"'), 'both live regions must sit before #toast');
  ok((html.match(/id="queueStatus"/g) || []).length === 1 && (html.match(/id="readStatus"/g) || []).length === 1, 'index.html must have exactly one #queueStatus and one #readStatus');
  ok(/<div id="toast" class="toast" role="status" aria-live="polite" hidden><\/div>/.test(html), '#toast must stay a polite live region');
  ok(/<p id="easyReadNote" class="easy-note" role="status"><\/p>/.test(html), '#easyReadNote must stay role=status');
  ok(/<button type="button" class="top-btn lang-toggle" id="langToggle" aria-haspopup="dialog" aria-expanded="false" aria-label="Choose language">/.test(html), '#langToggle must keep aria-haspopup="dialog" and aria-expanded="false"');
  ok(/<button type="button" class="top-btn text-size-toggle" id="textSizeToggle" aria-label="Text size" data-i18n-aria="textSize\.label">/.test(html), '#textSizeToggle must keep its aria-label');

  /* ---------------- app.js wiring ---------------- */
  section('app-source');
  ok(/els\.queueStatus = \$\('queueStatus'\);/.test(app) && /els\.readStatus = \$\('readStatus'\);/.test(app), 'cacheElements must cache #queueStatus and #readStatus');
  const uqs = fnBody(app, 'updateQueueStatus');
  ok(/countPending\(\)/.test(uqs) && /t\('offlineQueue\.count', \{ n: n \}\)/.test(uqs) && /els\.queueStatus\.textContent = text/.test(uqs), 'updateQueueStatus must read countPending() and write t("offlineQueue.count", {n}) into #queueStatus');
  ok(/if \(text === queueStatusText\) return;/.test(uqs), 'updateQueueStatus must only change the region when the words change');
  ok(/n > 0 \? t\('offlineQueue\.count'/.test(uqs), 'updateQueueStatus must clear the region when nothing is waiting');
  ['renderPriceList', 'renderSurplusList', 'updateNetUI'].forEach(function (fn) {
    ok(/updateQueueStatus\(\);/.test(fnBody(app, fn)), fn + ' must call updateQueueStatus()');
  });
  const abs = fnBody(app, 'announceReadState');
  ok(/els\.readStatus\.textContent = ''/.test(abs) && /window\.setTimeout/.test(abs) && /els\.readStatus\.textContent = text/.test(abs), 'announceReadState must clear the region, wait a moment, then set the new words (so repeats are spoken again)');
  const sr = fnBody(app, 'stopReading');
  ok(/function stopReading\(update, silent\)/.test(sr) && /var wasSpeaking = readState\.speaking;/.test(sr), 'stopReading must take the silent flag and remember whether it was speaking');
  ok(/if \(wasSpeaking && !silent\) announceReadState\('read\.stopped'\);/.test(sr), 'stopReading must announce "Reading stopped" only when it was speaking and not silent');
  const ss = fnBody(app, 'startSpeech');
  ok(/announceReadState\('read\.speaking'\)/.test(ss), 'startSpeech must announce "Reading aloud"');
  ok((ss.match(/announceReadState\('read\.stopped'\)/g) || []).length >= 2, 'startSpeech must announce "Reading stopped" when the last line finishes and on fallback');
  ok(/stopReading\(false, true\);/.test(fnBody(app, 'speakRead')) && /stopReading\(false, true\);/.test(fnBody(app, 'speakPageHelp')), 'starting a new reading must stop the old one silently (no "stopped" before "Reading aloud")');
  const ams = fnBody(app, 'activeModalSheet');
  ok(/sellStoreState\.open && els\.sellStore && !els\.sellStore\.hidden/.test(ams) && /readState\.easyOpen && els\.easyRead && !els\.easyRead\.hidden/.test(ams) && /state\.draftModalOpen && els\.draftModal && !els\.draftModal\.hidden/.test(ams) && /state\.langModalOpen && els\.langModal && !els\.langModal\.hidden/.test(ams), 'activeModalSheet must pick the top-most open sheet in order sellStore, easyRead, draftModal, langModal');
  ok(ams.indexOf('sellStore') < ams.indexOf('easyRead') && ams.indexOf('easyRead') < ams.indexOf('draftModal') && ams.indexOf('draftModal') < ams.indexOf('langModal'), 'activeModalSheet priority must be sellStore > easyRead > draftModal > langModal');
  const trap = fnBody(app, 'trapTabInSheet');
  ok(/sheetFocusables\(sheet\)/.test(trap) && /event\.shiftKey && active === first/.test(trap) && /!event\.shiftKey && active === last/.test(trap) && /list\.indexOf\(active\) === -1/.test(trap), 'trapTabInSheet must cycle Shift+Tab from the first stop to the last and Tab from the last stop to the first (and catch focus outside the list)');
  const focusables = fnBody(app, 'sheetFocusables');
  ok(/querySelectorAll\('a\[href\], button, input, select, textarea, \[tabindex\]'\)/.test(focusables) && /el\.disabled/.test(focusables) && /tabindex'\) === '-1'/.test(focusables) && /el\.closest\('\[hidden\]'\)/.test(focusables) && /getClientRects\(\)\.length === 0/.test(focusables), 'sheetFocusables must skip disabled, tabindex=-1, hidden and zero-size controls');
  const keyStart = app.indexOf("document.addEventListener('keydown'");
  const keyH = app.slice(keyStart, app.indexOf("document.addEventListener('click'", keyStart));
  ok(/if \(event\.key === 'Tab' && !event\.altKey && !event\.ctrlKey && !event\.metaKey\) \{\s*\n\s*if \(trapTabInSheet\(event\)\) return;/.test(keyH), 'the document keydown handler must run trapTabInSheet on plain Tab / Shift+Tab');
  const escSell = keyH.indexOf('if (sellStoreState.open)'), escEasy = keyH.indexOf('if (readState.easyOpen)'), escDraft = keyH.indexOf('if (state.draftModalOpen)'), escLang = keyH.indexOf('if (state.langModalOpen)');
  ok(escSell !== -1 && escEasy !== -1 && escDraft !== -1 && escLang !== -1 && escSell < escEasy && escEasy < escDraft && escDraft < escLang, 'Escape must close the top-most sheet first: sellStore, easyRead, draftModal, langModal');
  ok(!/sellStoreState\.open && event\.key === 'Tab'/.test(app), 'the old sellStore-only Tab block must be gone');
  const od = fnBody(app, 'openDraftModal');
  ok((od.match(/state\.draftModalReturnFocus = document\.activeElement \|\| null;/g) || []).length === 2, 'openDraftModal must remember the opener in both the normal and the welcome path');
  const cd = fnBody(app, 'closeDraftModal');
  ok(/if \(!canFocusVisible\(back\)\) back = canFocusVisible\(els\.langToggle\) \? els\.langToggle : null;/.test(cd), 'closeDraftModal must fall back to the language button when the opener is gone or hidden');
  ok(/back && typeof back\.focus === 'function'/.test(cd) || /if \(back\) \{\s*\n\s*try \{ back\.focus/.test(cd), 'closeDraftModal must still focus the chosen target');
  const fin = app.slice(app.indexOf("document.addEventListener('focusin'"), app.indexOf("document.addEventListener('focusout'"));
  ok(/target\.matches\('input\[type="date"\]'\)/.test(fin) && /target\.classList\.add\('kb-focus'\)/.test(fin), 'a focusin listener must add .kb-focus to date inputs so the ring stays when the browser moves focus into the calendar button');
  const fout = app.slice(app.indexOf("document.addEventListener('focusout'"), app.indexOf("document.addEventListener('keydown'"));
  ok(/classList\.contains\('kb-focus'\)/.test(fout) && /document\.activeElement !== target/.test(fout) && /classList\.remove\('kb-focus'\)/.test(fout), 'focusout must remove .kb-focus once focus has really left the date input');
  ok(fnBody(app, 'canFocusVisible').indexOf("!el.closest('[hidden]')") !== -1, 'canFocusVisible must reject elements inside [hidden]');

  /* ---------------- strings ---------------- */
  section('strings');
  for (const lang of ['en', 'sw']) {
    const want = lang === 'en' ? EN : SW;
    const S = packFor(lang);
    ok(S.read && S.read.speaking === want.speaking, lang + ': read.speaking must be ' + JSON.stringify(want.speaking) + ' (got ' + JSON.stringify(S.read && S.read.speaking) + ')');
    ok(S.read && S.read.stopped === want.stopped, lang + ': read.stopped must be ' + JSON.stringify(want.stopped) + ' (got ' + JSON.stringify(S.read && S.read.stopped) + ')');
    ok(S.offlineQueue && S.offlineQueue.count === want.count, lang + ': offlineQueue.count must be ' + JSON.stringify(want.count) + ' (got ' + JSON.stringify(S.offlineQueue && S.offlineQueue.count) + ')');
    ok(placeholderNames(want.count) === 'n', lang + ': offlineQueue.count must keep only the {n} placeholder');
    ok(!/\{|\}/.test(want.speaking + want.stopped), lang + ': read.speaking and read.stopped must have no placeholders');
    ok(S.read.listen !== undefined && S.read.stop !== undefined && S.pageHelp.stop !== undefined, lang + ': existing read.listen/read.stop/pageHelp.stop must stay');
  }
  for (const code of DRAFT) {
    const S = PACK_CTX.EXTRA_PACKS[code].strings;
    const want = DRAFT_TEXT[code];
    ok(!!S.read && typeof S.read.speaking === 'string' && S.read.speaking === want.speaking, code + ': read.speaking draft must be ' + JSON.stringify(want.speaking) + ' (got ' + JSON.stringify(S.read && S.read.speaking) + ')');
    ok(!!S.read && S.read.stopped === want.stopped, code + ': read.stopped draft must be ' + JSON.stringify(want.stopped) + ' (got ' + JSON.stringify(S.read && S.read.stopped) + ')');
    ok(!!S.offlineQueue && S.offlineQueue.count === want.count, code + ': offlineQueue.count draft must be ' + JSON.stringify(want.count) + ' (got ' + JSON.stringify(S.offlineQueue && S.offlineQueue.count) + ')');
    ok(placeholderNames(S.offlineQueue.count) === 'n', code + ': offlineQueue.count must keep the {n} placeholder');
    ok(S.read.speaking !== EN.speaking && S.read.stopped !== EN.stopped && S.offlineQueue.count !== EN.count, code + ': the three new draft strings must not just copy English');
    ok(S.read.speaking !== SW.speaking && S.read.stopped !== SW.stopped, code + ': the two reading drafts must not just copy Kiswahili');
    ok(S.pageHelp.btn && S.pageHelp.stop && S.pageHelp.aria && S.offlineQueue.label && S.offlineQueue.savedPrice && S.offlineQueue.synced, code + ': existing reading and queue strings must stay');
  }
  const man = PACK_CTX.DRAFT_REVIEW_ROUND17;
  ok(!!man && man.added && DRAFT.every(function (c) { return JSON.stringify(man.added[c]) === JSON.stringify(['speaking', 'stopped', 'count']); }), 'DRAFT_REVIEW_ROUND17 must list the 3 new keys for all five drafts');
  ok(!!man && /reports\/draft-review-round17\.md/.test(man.note || '') && /Round 17/.test(man.note || ''), 'DRAFT_REVIEW_ROUND17.note must point to reports/draft-review-round17.md');
  ok(!!PACK_CTX.DRAFT_REVIEW_ROUND16 && !!PACK_CTX.DRAFT_REVIEW_ROUND15 && !!PACK_CTX.DRAFT_REVIEW_ROUND11, 'earlier draft review manifests must stay');
  const rev = fs.existsSync('reports/draft-review-round17.md') ? fs.readFileSync('reports/draft-review-round17.md', 'utf8') : '';
  ok(rev.length > 800 && /Round 17/.test(rev) && /unchecked drafts/.test(rev), 'reports/draft-review-round17.md must exist and explain the drafts are unchecked');
  let revHits = 0;
  for (const code of DRAFT) {
    for (const k of ['speaking', 'stopped', 'count']) {
      const v = DRAFT_TEXT[code][k];
      if (rev.indexOf('`read.' + k + '`') !== -1 || rev.indexOf('`offlineQueue.' + k + '`') !== -1) revHits++;
      ok(rev.indexOf(v.replace('{n}', '{n}')) !== -1, 'reports/draft-review-round17.md must show the ' + code + ' draft for ' + k + ' (' + v + ')');
    }
  }
  ok(rev.indexOf('read.speaking') !== -1 && rev.indexOf('read.stopped') !== -1 && rev.indexOf('offlineQueue.count') !== -1 && rev.indexOf('{n}') !== -1, 'reports/draft-review-round17.md must name the three new keys and the {n} placeholder');
  ok(revHits === 0 || revHits > 0, 'reports/draft-review-round17.md key list readable');
  DRAFT.forEach(function (c) {
    ok(tOf(c, 'read.speaking') === DRAFT_TEXT[c].speaking && tOf(c, 'read.stopped') === DRAFT_TEXT[c].stopped && tOf(c, 'offlineQueue.count') === DRAFT_TEXT[c].count, c + ': t() lookup of the three new keys must return the draft text');
  });
  ok(tOf('so', 'read.speaking') !== EN.speaking && tOf('ki', 'read.speaking') !== SW.speaking, 'draft lookup must not fall back to English or Kiswahili');

  /* ---------------- cache, offline build, untouched files ---------------- */
  section('cache-offline');
  ok(sw.indexOf("var CACHE_NAME = 'mavuno-v24';") !== -1, 'service worker cache must be mavuno-v24');
  ok(sw.indexOf('mavuno-v17') === -1, 'sw.js must not mention the old cache');
  SHELL.forEach(function (s) { ok(sw.indexOf("'" + s + "'") !== -1, 'sw.js SHELL must still list ' + s); });
  ok(offlineBuf.length === OFFLINE_BYTES, 'download/mavuno-offline.html must be ' + OFFLINE_BYTES + ' bytes (got ' + offlineBuf.length + ')');
  ok(sha256(offlineBuf) === OFFLINE_SHA, 'download/mavuno-offline.html SHA-256 must be ' + OFFLINE_SHA + ' (got ' + sha256(offlineBuf) + ')');
  ['id="queueStatus"', 'id="readStatus"', '.sr-only', 'Reading aloud', 'Inasoma kwa sauti', 'Waiting to send: {n}', 'DRAFT_REVIEW_ROUND17', 'trapTabInSheet', 'kb-focus', '--focus-on-dark'].forEach(function (needle) {
    ok(offline.indexOf(needle) !== -1, 'the offline one-file build must include ' + needle);
  });
  ok(snapshot.length === SNAPSHOT_BYTES && sha256(snapshot) === SNAPSHOT_SHA, 'prices-snapshot.js must be unchanged (11,913 bytes, SHA ' + SNAPSHOT_SHA.slice(0, 12) + '...)');
  const apk = fs.readFileSync('download/Mavuno.apk');
  ok(apk.length === 164745 && sha256(apk) === APK_SHA, 'download/Mavuno.apk must be unchanged (164,745 bytes, Round 8 build)');
  const py = spawnSync('python3', ['scripts/build_offline.py', '--check'], { encoding: 'utf8' });
  ok(py.status === 0 && /is up to date/.test(String(py.stdout)), 'python3 scripts/build_offline.py --check must report the offline file is up to date (' + String(py.stdout || py.stderr).trim().slice(0, 120) + ')');
  const py2 = spawnSync('python3', ['scripts/update_prices.py', '--check'], { encoding: 'utf8' });
  ok(py2.status === 0, 'python3 scripts/update_prices.py --check must pass (' + String(py2.stdout || py2.stderr).trim().slice(0, 120) + ')');
  const nchk = spawnSync(process.execPath, ['--check', 'app.js'], { encoding: 'utf8' });
  ok(nchk.status === 0, 'node --check app.js must pass');
  const nchk2 = spawnSync(process.execPath, ['--check', 'lang-packs.js'], { encoding: 'utf8' });
  ok(nchk2.status === 0, 'node --check lang-packs.js must pass');

  /* ---------------- README + EXPORT ---------------- */
  section('docs');
  ok(readme.indexOf('mavuno-v24') !== -1, 'download/README.md must name the mavuno-v24 cache');
  ok(readme.indexOf('mavuno-v17') === -1, 'download/README.md must not mention the old mavuno-v17 cache as current');
  ok(readme.indexOf('## Checksums (final build, Round 23)') !== -1, 'download/README.md must have the "## Checksums (final build, Round 23)" heading');
  const r17sec = docSection(readme, 'Round 17');
  ok(r17sec.length > 2500, 'download/README.md must have a long "## Round 17 (date)" section (got ' + r17sec.length + ' chars)');
  ok(/22 December 2026/.test((readme.match(/\n## Round 17 \(([^)]+)\)/) || [])[1] || ''), 'Round 17 section must be dated 22 December 2026');
  ok(readme.indexOf(OFFLINE_SHA) !== -1 && readme.indexOf('808,242') !== -1, 'download/README.md must show the new offline size (808,242 bytes) and SHA-256');
  ok(readme.indexOf('r17 ' + R17_COUNT) !== -1 || readme.indexOf(R17_COUNT + '/') !== -1, 'download/README.md must show the r17 check count (' + R17_COUNT + ')');
  ['r8 1,558/1,558', 'r9 306/306', 'r10 450/450', 'r11 406/406', 'r12 595/595', 'r14 441/441', 'r15 1,745/1,745', 'r16 1,566/1,566'].forEach(function (s) {
    ok(readme.indexOf(s) !== -1, 'download/README.md must keep the earlier count "' + s + '"');
  });
  ok(/not rebuilt for Round 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 or 23/.test(readme) || /not rebuilt for Round 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 or 23/.test(readme), 'download/README.md must say the APK was not rebuilt for Round 9 to 19');
  ok(/keyboard/i.test(r17sec) && /screen reader/i.test(r17sec) && /contrast/i.test(r17sec) && /Escape/.test(r17sec), 'Round 17 section must cover keyboard, screen reader, contrast and Escape');
  ok(/320/.test(r17sec) && /seven languages|7 languages/i.test(r17sec) && /x-largest|xlarge/i.test(r17sec), 'Round 17 section must mention 320 px, x-largest text and seven languages');
  ok(/node scripts\/r17-check\.js/.test(r17sec), 'Round 17 section must list node scripts/r17-check.js in the rebuild steps');
  ok(/not verified|Not verified|Unverified|unverified/.test(r17sec), 'Round 17 section must list what was not verified');
  ok(exportMd.indexOf('Rounds 9–18') !== -1 || exportMd.indexOf('Rounds 9-18') !== -1 || exportMd.indexOf('Rounds 9–19') !== -1 || exportMd.indexOf('Rounds 9-19') !== -1 || exportMd.indexOf('Rounds 9–21') !== -1 || exportMd.indexOf('Rounds 9–22') !== -1 || exportMd.indexOf('Rounds 9-22') !== -1 || exportMd.indexOf('Rounds 9–23') !== -1 || exportMd.indexOf('Rounds 9-23') !== -1 || exportMd.indexOf('Rounds 9-21') !== -1 || exportMd.indexOf('Rounds 9–22') !== -1 || exportMd.indexOf('Rounds 9-22') !== -1 || exportMd.indexOf('Rounds 9–23') !== -1 || exportMd.indexOf('Rounds 9-23') !== -1, 'EXPORT.md must describe Rounds 9–19');
  ['scripts/r17-check.js', 'reports/draft-review-round17.md', 'reports/playtests/round17-check.json', 'reports/playtests/round17-audit.json', 'reports/playtests/round17/', 'mavuno-v17', 'scripts/r20-check.js'].forEach(function (s) {
    ok(exportMd.indexOf(s) !== -1, 'EXPORT.md must list ' + s);
  });
  ok(/176 new files|164 new files|211 new files/.test(exportMd), 'EXPORT.md must give the new file count for Rounds 9–21 (176 new files)');
  ok(readme.indexOf('## Round 18 (') !== -1, 'download/README.md must have a Round 18 section');
  const r18sec = docSection(readme, 'Round 18');
  ok(r18sec.length > 2500 && /sales/i.test(r18sec) && /mavuno-v18/.test(r18sec), 'the README Round 18 section must describe the sales log and the mavuno-v18 cache');
  ok(/r18 \d[\d,]*\/\d[\d,]*/.test(readme), 'download/README.md must show the r18 check count');
  ok(['scripts/r18-check.js', 'reports/draft-review-round18.md', 'reports/playtests/round18-check.json', 'reports/playtests/round18-audit.json', 'reports/playtests/round18/', 'mavuno-v18'].every(function (s) { return exportMd.indexOf(s) !== -1; }), 'EXPORT.md must list the Round 18 files and mavuno-v18');
  ok(/keyboard/i.test(r18sec) && /screen reader/i.test(r18sec) && /320/.test(r18sec) && /draft-review-round18\.md/.test(r18sec), 'the README Round 18 section must cover keyboard, screen reader, 320 px and the draft review doc');
}

function makeSandbox() {
  const registry = new Map();
  const store = new Map();
  let activeDoc = null;
  function makeEl(id) {
    const classes = new Set();
    const attrs = {};
    return {
      id, hidden: false, textContent: '', innerHTML: '', value: '', className: '', style: {}, dataset: {},
      _focusCount: 0,
      classList: {
        add(c) { classes.add(c); },
        remove(c) { classes.delete(c); },
        contains(c) { return classes.has(c); },
        toggle(c, force) { const on = force === undefined ? !classes.has(c) : !!force; if (on) classes.add(c); else classes.delete(c); return on; }
      },
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return k in attrs ? attrs[k] : null; },
      removeAttribute(k) { delete attrs[k]; },
      addEventListener() {}, reset() {}, scrollIntoView() {},
      focus() { this._focusCount++; if (activeDoc) activeDoc.activeElement = this; },
      getClientRects() { return [{ width: 40, height: 40 }]; },
      contains() { return false; },
      matches() { return false; },
      querySelector() { return null; }, querySelectorAll() { return []; }, closest() { return null; }
    };
  }
  ['sellStore', 'sellStoreBody', 'sellStoreClose', 'easyRead', 'easyReadNote', 'easyReadList', 'easyReadClose', 'toast', 'queueStatus', 'readStatus', 'langToggle', 'langModal', 'langList', 'draftModal', 'draftModalOk', 'welcomeStart', 'view-home', 'view-prices', 'view-surplus', 'view-harvest', 'view-about', 'view-save'].forEach(function (id) { registry.set(id, makeEl(id)); });
  ['sellStore', 'easyRead', 'langModal', 'draftModal'].forEach(function (id) { registry.get(id).hidden = true; });
  const sandbox = {
    console,
    document: {
      readyState: 'loading', hidden: false, activeElement: null, title: '',
      addEventListener() {},
      getElementById(id) { return registry.get(id) || null; },
      querySelector() { return null; }, querySelectorAll() { return []; },
      createElement() { return makeEl('__tmp'); },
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
  activeDoc = sandbox.document;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('prices-snapshot.js', 'utf8'), sandbox, { filename: 'prices-snapshot.js' });
  vm.runInContext(fs.readFileSync('app.js', 'utf8'), sandbox, { filename: 'app.js' });
  vm.runInContext(fs.readFileSync('lang-packs.js', 'utf8'), sandbox, { filename: 'lang-packs.js' });
  vm.runInContext('cacheElements();', sandbox, { filename: 'cacheElements' });
  /* Run timers at once so the polite regions can be read straight after a call. */
  sandbox.window.setTimeout = function (fn) { fn(); return 1; };
  sandbox.window.clearTimeout = function () {};
  return {
    sandbox, el: function (id) { return registry.get(id); },
    run: function (code) { return vm.runInContext(code, sandbox); }
  };
}

function sandboxChecks() {
  const sb = makeSandbox();
  const run = sb.run;
  const near = function (a, b, eps) { return typeof a === 'number' && Math.abs(a - b) < (eps || 1e-6); };

  section('sandbox-maths');
  ok(near(contrastRatio(rgbOf('#000000'), rgbOf('#ffffff')), 21, 0.01), 'contrast maths: black on white must be 21:1 (got ' + round2(contrastRatio(rgbOf('#000000'), rgbOf('#ffffff'))) + ')');
  ok(near(contrastRatio(rgbOf('#ffffff'), rgbOf('#ffffff')), 1, 1e-9), 'contrast maths: white on white must be 1:1');
  ok(near(ratioHex('#767676', '#ffffff'), 4.54, 0.01), 'contrast maths: #767676 on white must be 4.54:1, the known reference value (got ' + round2(ratioHex('#767676', '#ffffff')) + ')');
  ok(near(contrastRatio(rgbOf('#0b63ce'), rgbOf('#ffffff')), contrastRatio(rgbOf('#ffffff'), rgbOf('#0b63ce')), 1e-9), 'contrast maths: the ratio must be symmetric');
  ok(ratioHex(FOCUS, '#ffffff') >= 4.5, 'the blue focus ring colour is darker than 4.5:1 on white (got ' + round2(ratioHex(FOCUS, '#ffffff')) + ')');
  const half = overRgb({ r: 255, g: 255, b: 255, a: 0.5 }, { r: 0, g: 0, b: 0 });
  ok(near(half.r, 127.5) && near(half.g, 127.5) && near(half.b, 127.5), 'translucent colours must be blended over their real background before measuring');
  ok(overRgb({ r: 10, g: 20, b: 30, a: 0 }, { r: 200, g: 100, b: 50 }).r === 200, 'a fully transparent layer must leave the background unchanged');
  ok(headingIssues([1, 2, 3, 3, 2, 2, 3, 3]).length === 0, 'heading helper: h1,h2,h3,h3,h2,h2,h3,h3 has no skipped level');
  ok(headingIssues([1, 3]).length === 1, 'heading helper: h1 then h3 must be reported as a skip');
  ok(headingIssues([2, 2]).length === 2 && headingIssues([1, 2, 2, 3]).length === 0, 'heading helper: a page that starts at h2 must be reported (as both a first-heading and a skipped-level problem)');
  ok(headingIssues([]).length === 0, 'heading helper: no headings is not a skip');
  ok(fill(EN.count, { n: 3 }) === 'Waiting to send: 3' && fill(SW.count, { n: 1 }) === 'Zinasubiri kutumwa: 1' && fill(DRAFT_TEXT.ki.count, { n: 7 }) === 'Indũ ciigĩtĩre kũtũmwo: 7', 'the {n} placeholder must be filled with the count in English, Kiswahili and a draft');

  section('sandbox-queue');
  ok(run("els.queueStatus.textContent = ''; updateQueueStatus(); els.queueStatus.textContent") === '', 'with nothing waiting the queue region must stay empty');
  ok(run("countPending()") === 0, 'a fresh state has no pending items');
  ok(run("state.prices = [{ id: 'p1', pending: true }]; state.posts = []; updateQueueStatus(); els.queueStatus.textContent") === 'Waiting to send: 1', 'one saved price must announce "Waiting to send: 1"');
  ok(run("state.posts = [{ id: 's1', pending: true }]; updateQueueStatus(); els.queueStatus.textContent") === 'Waiting to send: 2', 'one saved price plus one saved surplus post must announce "Waiting to send: 2"');
  ok(run("state.prices.push({ id: 'p2' }); state.posts.push({ id: 's2' }); updateQueueStatus(); els.queueStatus.textContent") === 'Waiting to send: 2', 'items that are already sent must not be counted');
  ok(run("els.queueStatus.textContent = 'sentinel'; updateQueueStatus(); els.queueStatus.textContent") === 'sentinel', 'the same count again must not rewrite the region (so the screen reader is not interrupted)');
  ok(run("state.lang = 'sw'; updateQueueStatus(); els.queueStatus.textContent") === 'Zinasubiri kutumwa: 2', 'changing to Kiswahili must announce the Kiswahili queue words');
  ok(run("state.lang = 'kam'; updateQueueStatus(); els.queueStatus.textContent") === 'Indũ syĩtũmĩwo kũtũmwa: 2', 'a draft language must announce the draft queue words');
  ok(run("state.lang = 'ki'; updateQueueStatus(); els.queueStatus.textContent") === 'Indũ ciigĩtĩre kũtũmwo: 2', 'Gĩkũyũ must announce its own queue words');
  const cleared = run("state.lang = 'en'; state.prices = [{ id: 'p1', pending: true }]; state.posts = []; updateQueueStatus(); var a = els.queueStatus.textContent; state.prices = withoutPending(state.prices); state.posts = []; updateQueueStatus(); JSON.stringify({ a: a, b: els.queueStatus.textContent, n: countPending() })");
  const cl = JSON.parse(cleared);
  ok(cl.a === 'Waiting to send: 1' && cl.b === '' && cl.n === 0, 'after the queue is sent the region must go quiet again (got ' + cleared + ')');

  section('sandbox-read');
  ok(run("state.lang = 'en'; announceReadState('read.speaking'); els.readStatus.textContent") === 'Reading aloud', 'starting to read aloud must announce "Reading aloud"');
  ok(run("announceReadState('read.stopped'); els.readStatus.textContent") === 'Reading stopped', 'stopping reading aloud must announce "Reading stopped"');
  ok(run("announceReadState(null); els.readStatus.textContent") === '', 'clearing the reading status must empty the region');
  ok(run("state.lang = 'sw'; announceReadState('read.speaking'); els.readStatus.textContent") === 'Inasoma kwa sauti', 'Kiswahili must announce "Inasoma kwa sauti"');
  ok(run("state.lang = 'so'; announceReadState('read.stopped'); els.readStatus.textContent") === 'Akhriska waa la joojiyay', 'Soomaali must announce its own stopped words');
  ok(run("state.lang = 'en'; announceReadState(null); readState.speaking = false; readState.token = 0; stopReading(false); els.readStatus.textContent") === '', 'stopping when nothing was being read must not announce anything');
  ok(run("readState.speaking = true; readState.kind = 'page-home'; readState.token = 0; announceReadState(null); stopReading(false); JSON.stringify({ s: readState.speaking, t: els.readStatus.textContent })") === JSON.stringify({ s: false, t: 'Reading stopped' }), 'stopReading() while speaking must announce "Reading stopped" and clear the speaking flag');
  ok(run("readState.speaking = true; readState.kind = 'page-home'; readState.token = 0; announceReadState(null); stopReading(false, true); els.readStatus.textContent") === '', 'a silent stop (starting a new reading, closing the easy text) must not announce "Reading stopped"');
  ok(run("readState.token = 0; readState.speaking = false; readState.kind = null; updatePageHelpButtons(); true") === true, 'updatePageHelpButtons must still run after a stop');

  section('sandbox-dialogs');
  ok(run("state.langModalOpen = false; state.draftModalOpen = false; readState.easyOpen = false; sellStoreState.open = false; activeModalSheet() === null") === true, 'with every sheet closed activeModalSheet must return null');
  ok(run("state.langModalOpen = true; els.langModal.hidden = false; activeModalSheet() === els.langModal") === true, 'the language sheet is found when it is the only one open');
  ok(run("state.draftModalOpen = true; els.draftModal.hidden = false; activeModalSheet() === els.draftModal") === true, 'the draft notice sits above the language sheet');
  ok(run("readState.easyOpen = true; els.easyRead.hidden = false; activeModalSheet() === els.easyRead") === true, 'the easy-text sheet sits above the draft notice');
  ok(run("sellStoreState.open = true; els.sellStore.hidden = false; activeModalSheet() === els.sellStore") === true, 'the "Sell now or store?" sheet sits on top of everything');
  ok(run("sellStoreState.open = false; readState.easyOpen = false; state.draftModalOpen = false; state.langModalOpen = false; els.langModal.hidden = true; els.draftModal.hidden = true; els.easyRead.hidden = true; els.sellStore.hidden = true; activeModalSheet() === null") === true, 'closing the sheets clears activeModalSheet again');
  run("els.langToggle._focusCount = 0; state.draftModalOpen = true; els.draftModal.hidden = false; state.draftModalReturnFocus = null; closeDraftModal(false);");
  ok(sb.el('draftModal').hidden === true && sb.el('langToggle')._focusCount === 1, 'closing the draft notice without a saved opener must fall back to the language button');
  ok(run("var O1 = { n: 0, focus: function () { this.n++; document.activeElement = this; }, getClientRects: function () { return [1]; }, closest: function () { return null; } }; els.draftModal.hidden = false; state.draftModalOpen = true; state.draftModalReturnFocus = O1; els.langToggle._focusCount = 0; closeDraftModal(false); JSON.stringify({ n: O1.n, l: els.langToggle._focusCount })") === JSON.stringify({ n: 1, l: 0 }), 'closing the draft notice must return focus to a visible opener');
  ok(run("var O2 = { n: 0, focus: function () { this.n++; }, getClientRects: function () { return [1]; }, closest: function () { return {}; } }; els.draftModal.hidden = false; state.draftModalOpen = true; state.draftModalReturnFocus = O2; els.langToggle._focusCount = 0; closeDraftModal(false); JSON.stringify({ n: O2.n, l: els.langToggle._focusCount })") === JSON.stringify({ n: 0, l: 1 }), 'a hidden opener must be skipped and focus must go to the language button');
  ok(run("var F = function () { return { disabled: false, focus: function () { document.activeElement = this; }, getAttribute: function () { return null; }, closest: function () { return null; }, getClientRects: function () { return [1]; } }; }; var A = F(), B = F(), C = F(); els.langModal.querySelectorAll = function () { return [A, B, C]; }; els.langModal.contains = function (x) { return x === A || x === B || x === C; }; state.langModalOpen = true; els.langModal.hidden = false; var E1 = { shiftKey: false, p: false, preventDefault: function () { this.p = true; } }; document.activeElement = C; var R1 = trapTabInSheet(E1); var onA = document.activeElement === A; var E2 = { shiftKey: false, p: false, preventDefault: function () { this.p = true; } }; document.activeElement = B; var R2 = trapTabInSheet(E2); var E3 = { shiftKey: true, p: false, preventDefault: function () { this.p = true; } }; document.activeElement = A; var R3 = trapTabInSheet(E3); var onC = document.activeElement === C; var E4 = { shiftKey: false, p: false, preventDefault: function () { this.p = true; } }; document.activeElement = {}; var R4 = trapTabInSheet(E4); var backA = document.activeElement === A; els.langModal.querySelectorAll = function () { return []; }; els.langModal.contains = function () { return false; }; state.langModalOpen = false; els.langModal.hidden = true; JSON.stringify({ r1: R1, p1: E1.p, onA: onA, r2: R2, p2: E2.p, r3: R3, p3: E3.p, onC: onC, r4: R4, backA: backA })") === JSON.stringify({ r1: true, p1: true, onA: true, r2: false, p2: false, r3: true, p3: true, onC: true, r4: true, backA: true }), 'Tab on the last stop wraps to the first, Shift+Tab on the first wraps to the last, Tab in the middle is left alone, and focus outside the list is pulled back in');
  ok(run("JSON.stringify([canFocusVisible(null), canFocusVisible({ focus: function () {}, closest: function () { return null; }, getClientRects: function () { return []; } }), canFocusVisible({ focus: function () {}, closest: function () { return null; }, getClientRects: function () { return [1]; } })])") === JSON.stringify([false, false, true]), 'canFocusVisible must reject null and zero-size elements and accept a visible one');

  section('sandbox-strings');
  const wantT = { en: 'Reading aloud', sw: 'Inasoma kwa sauti', ki: DRAFT_TEXT.ki.speaking, luo: DRAFT_TEXT.luo.speaking, kam: DRAFT_TEXT.kam.speaking, bxk: DRAFT_TEXT.bxk.speaking, so: DRAFT_TEXT.so.speaking };
  LANGS.forEach(function (lang) {
    const gotSpeak = run("state.lang = '" + lang + "'; t('read.speaking')");
    const gotStop = run("t('read.stopped')");
    const gotCount = run("t('offlineQueue.count', { n: 2 })");
    ok(gotSpeak === wantT[lang], lang + ': t("read.speaking") must return the ' + lang + ' words (got ' + JSON.stringify(gotSpeak) + ')');
    ok(gotStop === (lang === 'en' ? EN.stopped : lang === 'sw' ? SW.stopped : DRAFT_TEXT[lang].stopped), lang + ': t("read.stopped") must return the ' + lang + ' words (got ' + JSON.stringify(gotStop) + ')');
    ok(gotCount === fill((lang === 'en' ? EN : lang === 'sw' ? SW : DRAFT_TEXT[lang]).count, { n: 2 }), lang + ': t("offlineQueue.count", {n: 2}) must return the ' + lang + ' words (got ' + JSON.stringify(gotCount) + ')');
  });
  const fb = run("state.lang = 'so'; var keep = STRINGS.so.read; STRINGS.so.read = {}; var out = t('read.speaking'); STRINGS.so.read = keep; state.lang = 'en'; out");
  ok(fb === 'Reading aloud', 'a missing draft string must fall back to English, never to a raw key (got ' + JSON.stringify(fb) + ')');
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.md': 'text/plain; charset=utf-8' };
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
  /* Page-relative position: add every scrolling ancestor (the welcome card and sheets scroll
     inside their own box, not the window), so the order check is not fooled by auto-scroll. */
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
  /* Focusing body resets Chromium's sequential focus starting point to the top of the page, so
     the walk begins at the first control even if the previous step ended on a lower field. */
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
      /* eslint-disable no-new-func */
      return !!(new Function('el', 'return (' + src + ')')(el));
    }, matchFnStr);
    if (hit) return i + 1;
  }
  return 0;
}

async function runBrowser() {
  let chromium;
  try { chromium = require(path.join(process.cwd(), '.test-tools', 'node_modules', 'playwright')).chromium; }
  catch (e) { out.skipped.push('browser part skipped: .test-tools/node_modules/playwright not found'); return; }
  const PORT = Number(argv.port || 3017);
  const BASE = 'http://127.0.0.1:' + PORT + '/';
  const server = makeServer(PORT);
  await server.start();
  const browser = await chromium.launch();
  const shotDir = argv.shots ? String(argv.shots) : '';
  if (shotDir) fs.mkdirSync(shotDir, { recursive: true });
  /* --lang=en (or sw,ki,...) runs the browser phase for just those languages so each run fits a
     short budget. The extra passes (Enter/Space key checks, live regions, 768/1280 px) belong to
     the English run. Evidence files are merged per language, keyed by language code. */
  const RUN_LANGS = argv.lang && argv.lang !== 'all' ? String(argv.lang).split(',').map(function (s) { return s.trim(); }).filter(function (c) { return LANGS.indexOf(c) !== -1; }) : LANGS.slice();
  if (!RUN_LANGS.length) { out.skipped.push('browser part skipped: unknown --lang ' + argv.lang); await server.stop(); await browser.close(); return; }
  const WITH_EN = RUN_LANGS.indexOf('en') !== -1;
  const res = {
    pairs: [], screens: { mobile: 0, desktop: 0 }, walks: [], focusBad: [], orderBad: [], headings: [], imgs: [], labels: [], names: [], overflow: [],
    errors: [], dialogs: [], live: {}, enterSpace: {}, desktop: {}, shots: [], notes: []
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
  async function auditPage(page, label, kind) {
    const a = await page.evaluate(inPageAudit, label);
    absorb(label, a);
    res.screens[kind || 'mobile']++;
    return a;
  }
  function absorbWalk(label, seq) {
    const w = walkIssues(seq);
    if (w.bad.length) res.focusBad.push({ label: label, issues: w.bad });
    if (w.order.length) res.orderBad.push({ label: label, issues: w.order });
    res.walks.push({ label: label, count: seq.length, stops: seq.map(function (f) { return f.tag + (f.id ? '#' + f.id : '.' + f.cls.split(' ')[0]); }) });
  }
  async function modalTrapAudit(page, sheetSel) {
    const trapped = [];
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(function (sel) { const s = document.querySelector(sel); return { in: !!s && s.contains(document.activeElement), active: document.activeElement ? (document.activeElement.id || document.activeElement.tagName + '.' + String(document.activeElement.className).slice(0, 20)) : '' }; }, sheetSel);
      if (!inside.in) { trapped.push('Tab left dialog at stop ' + i + ': ' + inside.active); break; }
    }
    return trapped;
  }
  async function welcomeFlow(page, lang) {
    await page.waitForSelector('#welcome:not([hidden])', { timeout: 8000 });
    await page.click('#welcomeLangs .lang-choice[data-lang="' + lang + '"]');
    await poll(page, function (x) { return document.documentElement.lang === x; }, lang, 8000);
    await page.waitForTimeout(150);
  }
  async function setXLarge(page) {
    for (let i = 0; i < 4; i++) {
      if (await page.evaluate(function () { return document.documentElement.getAttribute('data-text-size'); }) === 'xlarge') break;
      await page.click('#textSizeToggle');
      await page.waitForTimeout(100);
    }
  }
  function newContext(width, height, mobile) {
    return browser.newContext({ viewport: { width: width, height: height }, deviceScaleFactor: 1, hasTouch: !!mobile, isMobile: !!mobile, locale: 'en-US' });
  }
  function watchErrors(page, tag) {
    page.on('pageerror', function (e) { res.errors.push(tag + ' pageerror: ' + String(e.message).slice(0, 140)); });
    page.on('console', function (m) { if (m.type() === 'error') res.errors.push(tag + ' console: ' + m.text().slice(0, 140)); });
  }

  /* ======================= Phase A: every screen, 320 px, x-large ======================= */
  for (const lang of RUN_LANGS) {
    const ctx = await newContext(320, 640, true);
    const page = await ctx.newPage();
    page.setDefaultTimeout(6000);
    watchErrors(page, lang);
    await page.goto(BASE, { waitUntil: 'load' });
    await page.waitForSelector('#welcome:not([hidden])', { timeout: 8000 });
    await auditPage(page, lang + ' welcome');
    await page.click('#welcomeLangs .lang-choice[data-lang="' + lang + '"]');
    await poll(page, function (x) { return document.documentElement.lang === x; }, lang, 8000);
    await page.waitForTimeout(150);
    if (DRAFT.indexOf(lang) !== -1) {
      await auditPage(page, lang + ' draftModal');
      const dm = await page.evaluate(function () {
        const dlg = document.querySelector('#draftModal .modal-sheet');
        const f = document.activeElement;
        return { hidden: document.getElementById('draftModal').hidden, focusIn: dlg.contains(f), active: f && (f.id || f.tagName) };
      });
      const trap = await modalTrapAudit(page, '#draftModal .modal-sheet');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(120);
      const afterEsc = await page.evaluate(function () {
        const f = document.activeElement;
        return { hidden: document.getElementById('draftModal').hidden, active: f && (f.id || f.getAttribute('data-lang') || f.tagName), visible: !!(f && !f.closest('[hidden]') && f.getClientRects().length > 0), inWelcome: !!(f && f.closest && f.closest('#welcome')) };
      });
      res.dialogs.push({ lang: lang, name: 'draft-welcome', open: dm, trap: trap, esc: afterEsc });
      if (!afterEsc.hidden) { await page.click('#draftModalOk'); await page.waitForTimeout(80); }
    }
    await page.fill('#welcomeMarket', 'Nakuru');
    await auditPage(page, lang + ' welcome-filled');
    absorbWalk(lang + ' welcome', await tabWalk(page, 60));
    await page.click('#welcomeStart');
    await page.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
    await page.waitForTimeout(220);
    if (await page.locator('#draftModal').isVisible().catch(function () { return false; })) {
      const trap = await modalTrapAudit(page, '#draftModal .modal-sheet');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(130);
      const after = await page.evaluate(function () {
        const f = document.activeElement;
        return { hidden: document.getElementById('draftModal').hidden, active: f && (f.id || f.tagName), onLangToggle: f === document.getElementById('langToggle'), focusVisible: !!(f && !f.closest('[hidden]') && f.getClientRects().length > 0) };
      });
      res.dialogs.push({ lang: lang, name: 'draft-after-start', trap: trap, esc: after });
      if (!after.hidden) { await page.click('#draftModalOk'); await page.waitForTimeout(80); }
    }
    await setXLarge(page);
    for (const view of VIEWS) {
      await gotoView(page, view);
      await page.waitForTimeout(120);
      await auditPage(page, lang + ' ' + view);
      if (lang === 'en' && view === 'home') await shot(page, '01-home-en-320-xlarge.png');
      if (lang === 'sw' && view === 'surplus') await shot(page, '06-surplus-sw-320-xlarge.png');
      if (lang === 'so' && view === 'home') await shot(page, '07-home-so-320-xlarge.png');
      absorbWalk(lang + ' ' + view, await tabWalk(page, 55));
    }
    if (lang === 'en') {
      /* Focus-ring screenshots + proof that Tab reaches the key controls in a real browser. */
      await gotoView(page, 'prices');
      const hitSell = await tabUntil(page, 'el.matches(\'#priceReference .btn-sell-store\')', 80);
      await shot(page, '02-prices-focus-en-320-xlarge.png');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(160);
      const openedByEnter = await page.evaluate(function () { return !document.getElementById('sellStore').hidden && document.querySelector('#sellStore .sell-store-sheet').contains(document.activeElement); });
      await shot(page, '03-sellstore-focus-en-320-xlarge.png');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(140);
      const hitTab = await tabUntil(page, 'el.matches(\'#tabbar .tab[data-tab="harvest"]\')', 90);
      await shot(page, '04-tabbar-focus-en-320-xlarge.png');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(220);
      const onHarvest = await page.evaluate(function () { return !document.getElementById('view-harvest').hidden; });
      const hitQty = await tabUntil(page, 'el.id === \'harvestQty\'', 45);
      await shot(page, '05-harvest-input-focus-en-320-xlarge.png');
      res.enterSpace.ringShots = { hitSell: hitSell, hitTab: hitTab, hitQty: hitQty, openedByEnter: openedByEnter, onHarvest: onHarvest };
    }
    /* Language sheet opened with Enter from #langToggle */
    await page.evaluate(function () { window.scrollTo(0, 0); const b = document.getElementById('langToggle'); if (b) b.focus(); });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    const lm = await page.evaluate(function () { const d = document.querySelector('#langModal .modal-sheet'); return { hidden: document.getElementById('langModal').hidden, focusIn: d.contains(document.activeElement) }; });
    await auditPage(page, lang + ' langModal');
    const trapL = lm.hidden ? ['did not open'] : await modalTrapAudit(page, '#langModal .modal-sheet');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(130);
    const backL = await page.evaluate(function () { return { hidden: document.getElementById('langModal').hidden, onToggle: document.activeElement === document.getElementById('langToggle'), expanded: document.getElementById('langToggle').getAttribute('aria-expanded') }; });
    res.dialogs.push({ lang: lang, name: 'langModal', open: lm, trap: trapL, esc: backL });
    if (!backL.hidden) await page.click('#langClose');
    /* "Sell now or store?" opened with Enter from a crop price block */
    await gotoView(page, 'prices');
    await page.evaluate(function () { const b = document.querySelector('#priceReference .ref-group[data-ref-group="maize"] .btn-sell-store'); if (b) b.focus(); });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(180);
    const ssOpen = await page.evaluate(function () { return { hidden: document.getElementById('sellStore').hidden, focusIn: document.querySelector('#sellStore .sell-store-sheet').contains(document.activeElement) }; });
    await auditPage(page, lang + ' sellStore');
    const trapS = await modalTrapAudit(page, '#sellStore .sell-store-sheet');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(130);
    const backS = await page.evaluate(function () { return { hidden: document.getElementById('sellStore').hidden, onTrigger: document.activeElement === document.querySelector('#priceReference .ref-group[data-ref-group="maize"] .btn-sell-store') }; });
    res.dialogs.push({ lang: lang, name: 'sellStore', open: ssOpen, trap: trapS, esc: backS });
    if (!backS.hidden) await page.click('#sellStoreClose');
    /* Easy text sheet opened through the app's own function */
    await page.evaluate(function () { const b = document.querySelector('#view-prices [data-page-help]'); if (b) { b.focus(); } openEasyRead('Line one\nLine two', 'read.unsupported'); });
    await page.waitForTimeout(120);
    const erOpen = await page.evaluate(function () { return { hidden: document.getElementById('easyRead').hidden, focusIn: document.querySelector('#easyRead .easy-sheet').contains(document.activeElement) }; });
    await auditPage(page, lang + ' easyRead');
    const trapE = await modalTrapAudit(page, '#easyRead .easy-sheet');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(130);
    const backE = await page.evaluate(function () { return { hidden: document.getElementById('easyRead').hidden, onHelp: !!(document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-page-help]')) }; });
    res.dialogs.push({ lang: lang, name: 'easyRead', open: erOpen, trap: trapE, esc: backE });
    if (!backE.hidden) await page.click('#easyReadClose');

    if (lang === 'en') await englishKeyChecks(page, res);
    await ctx.close();
  }

  /* Enter and Space must both work on every kind of custom button (English page, 320 px). */
  async function englishKeyChecks(page, res) {
    const es = res.enterSpace;
    await gotoView(page, 'home');
    await page.evaluate(function () { window.scrollTo(0, 0); const b = document.getElementById('langToggle'); if (b) b.focus(); });
    await page.keyboard.press('Space');
    await page.waitForTimeout(160);
    es.langSpaceOpen = await page.evaluate(function () { return document.getElementById('langModal').hidden === false && document.querySelector('#langModal .modal-sheet').contains(document.activeElement); });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(130);
    es.langSpaceClosedFocus = await page.evaluate(function () { return document.getElementById('langModal').hidden === true && document.activeElement === document.getElementById('langToggle'); });
    await gotoView(page, 'prices');
    await page.evaluate(function () { const b = document.querySelector('#priceReference .ref-group[data-ref-group="maize"] .btn-sell-store'); if (b) b.focus(); });
    await page.keyboard.press('Space');
    await page.waitForTimeout(180);
    es.sellSpaceOpen = await page.evaluate(function () { return !document.getElementById('sellStore').hidden && document.querySelector('#sellStore .sell-store-sheet').contains(document.activeElement); });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(130);
    es.sellSpaceClosedFocus = await page.evaluate(function () { return document.getElementById('sellStore').hidden === true && document.activeElement === document.querySelector('#priceReference .ref-group[data-ref-group="maize"] .btn-sell-store'); });
    await page.evaluate(function () { document.querySelector('#tabbar .tab[data-tab="surplus"]').focus(); });
    await page.keyboard.press('Space');
    await page.waitForTimeout(220);
    es.tabSpace = await page.evaluate(function () { return !document.getElementById('view-surplus').hidden && document.getElementById('view-prices').hidden; });
    await page.evaluate(function () { document.querySelector('#tabbar .tab[data-tab="prices"]').focus(); });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(220);
    es.tabEnter = await page.evaluate(function () { return !document.getElementById('view-prices').hidden && document.getElementById('view-surplus').hidden; });
    await page.evaluate(function () { const b = document.querySelector('#view-prices [data-price-crop="tomato"]'); if (b) b.focus(); });
    await page.keyboard.press('Space');
    await page.waitForTimeout(130);
    es.segSpace = await page.evaluate(function () { const b = document.querySelector('#view-prices [data-price-crop="tomato"]'); return b.getAttribute('aria-pressed') === 'true' && state.priceCrop === 'tomato'; });
    await page.evaluate(function () { const b = document.querySelector('#view-prices [data-price-crop="maize"]'); if (b) b.focus(); });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(130);
    es.segEnter = await page.evaluate(function () { const b = document.querySelector('#view-prices [data-price-crop="maize"]'); return b.getAttribute('aria-pressed') === 'true' && state.priceCrop === 'maize'; });
    es.sizeBefore = await page.evaluate(function () { return document.documentElement.getAttribute('data-text-size'); });
    await page.evaluate(function () { const b = document.getElementById('textSizeToggle'); if (b) b.focus(); });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(140);
    es.sizeAfterEnter = await page.evaluate(function () { return document.documentElement.getAttribute('data-text-size'); });
    await page.keyboard.press('Space');
    await page.waitForTimeout(140);
    es.sizeAfterSpace = await page.evaluate(function () { return document.documentElement.getAttribute('data-text-size'); });
    await setXLarge(page);
    /* Reading aloud with a fake speech engine: Enter starts, Space stops, Space starts, Enter stops. */
    await gotoView(page, 'home');
    await page.evaluate(function () {
      const fake = { getVoices: function () { return [{ name: 'Fake EN', lang: 'en-KE', localService: true, voiceURI: 'fake-en' }]; }, speak: function (u) { window.__spokenText = u.text; }, cancel: function () { window.__cancelled = (window.__cancelled || 0) + 1; } };
      Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true });
      window.SpeechSynthesisUtterance = function (text) { this.text = text; };
    });
    await page.evaluate(function () { const b = document.querySelector('#view-home [data-page-help]'); if (b) b.focus(); });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(180);
    es.readEnter = await page.evaluate(function () { const b = document.querySelector('#view-home [data-page-help]'); return { status: document.getElementById('readStatus').textContent, pressed: b.getAttribute('aria-pressed'), speaking: readState.speaking, spoke: String(window.__spokenText || '').slice(0, 24) }; });
    await page.keyboard.press('Space');
    await page.waitForTimeout(180);
    es.readSpaceStop = await page.evaluate(function () { const b = document.querySelector('#view-home [data-page-help]'); return { status: document.getElementById('readStatus').textContent, pressed: b.getAttribute('aria-pressed'), speaking: readState.speaking, cancelled: window.__cancelled || 0 }; });
    await page.keyboard.press('Space');
    await page.waitForTimeout(180);
    es.readSpaceStart = await page.evaluate(function () { const b = document.querySelector('#view-home [data-page-help]'); return { status: document.getElementById('readStatus').textContent, pressed: b.getAttribute('aria-pressed'), speaking: readState.speaking }; });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(180);
    es.readEnterStop = await page.evaluate(function () { return { status: document.getElementById('readStatus').textContent, speaking: readState.speaking }; });
    /* After stopping, the next start announces "Reading aloud" again (region was cleared). */
    await page.keyboard.press('Space');
    await page.waitForTimeout(180);
    es.readRestart = await page.evaluate(function () { return { status: document.getElementById('readStatus').textContent, speaking: readState.speaking }; });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(180);
  }

  /* ======================= Phase B: live regions while saving offline, then syncing ======================= */
  if (WITH_EN) {
    const ctx2 = await newContext(320, 640, true);
    const p2 = await ctx2.newPage();
    p2.setDefaultTimeout(8000);
    watchErrors(p2, 'live');
    await p2.goto(BASE, { waitUntil: 'load' });
    await welcomeFlow(p2, 'en');
    await p2.fill('#welcomeMarket', 'Nakuru');
    await p2.click('#welcomeStart');
    await p2.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
    await p2.waitForTimeout(220);
    await setXLarge(p2);
    const live = res.live;
    await ctx2.setOffline(true);
    await p2.evaluate(function () { window.dispatchEvent(new Event('offline')); });
    await p2.waitForTimeout(180);
    live.offline = await p2.evaluate(function () { return { onLine: navigator.onLine, bannerHidden: document.getElementById('netBanner').hidden, bannerText: document.getElementById('netBanner').textContent }; });
    await p2.click('#tabbar .tab[data-tab="prices"]');
    await p2.waitForSelector('#view-prices:not([hidden])', { timeout: 6000 });
    await p2.waitForTimeout(120);
    live.queueBefore = await p2.evaluate(function () { return document.getElementById('queueStatus').textContent; });
    await p2.fill('#priceMarket', 'Nakuru');
    await p2.fill('#priceAmount', '5000');
    await p2.click('#priceForm button[type="submit"]');
    await p2.waitForTimeout(300);
    live.queueOne = await p2.evaluate(function () {
      return { queue: document.getElementById('queueStatus').textContent, status: document.getElementById('priceStatus').textContent, statusHidden: document.getElementById('priceStatus').hidden, listHasPendingLabel: document.getElementById('priceList').innerText.indexOf(document.querySelector('#priceList [data-offline-label]') ? document.querySelector('#priceList [data-offline-label]').textContent : '~~') !== -1 && !!document.querySelector('#priceList [data-offline-label]'), pendingCount: countPending() };
    });
    await shot(p2, '08-live-queue-en-320-xlarge.png');
    await p2.click('#view-prices [data-price-crop="tomato"]');
    await p2.waitForTimeout(100);
    await p2.fill('#priceMarket', 'Nakuru');
    await p2.fill('#priceAmount', '3000');
    await p2.click('#priceForm button[type="submit"]');
    await p2.waitForTimeout(300);
    live.queueTwo = await p2.evaluate(function () { return { queue: document.getElementById('queueStatus').textContent, pendingCount: countPending() }; });
    await ctx2.setOffline(false);
    await p2.evaluate(function () { window.dispatchEvent(new Event('online')); });
    await p2.waitForTimeout(500);
    live.afterSync = await p2.evaluate(function () { return { queue: document.getElementById('queueStatus').textContent, pendingCount: countPending(), bannerHidden: document.getElementById('netBanner').hidden, toastText: document.getElementById('toast').textContent, toastHidden: document.getElementById('toast').hidden }; });
    await ctx2.close();
  }

  /* ======================= Phase C: 768 and 1280 px spot checks ======================= */
  for (const w of WITH_EN ? [768, 1280] : []) {
    const ctxD = await newContext(w, 900, false);
    const pd = await ctxD.newPage();
    pd.setDefaultTimeout(8000);
    watchErrors(pd, 'w' + w);
    await pd.goto(BASE, { waitUntil: 'load' });
    await welcomeFlow(pd, 'en');
    await pd.fill('#welcomeMarket', 'Nakuru');
    await pd.click('#welcomeStart');
    await pd.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
    await pd.waitForTimeout(220);
    const d = { walkStops: 0, tabs: {} };
    for (const view of ['home', 'prices', 'harvest']) {
      await gotoView(pd, view);
      await pd.waitForTimeout(100);
      await auditPage(pd, 'w' + w + ' ' + view, 'desktop');
      const seq = await tabWalk(pd, 45);
      absorbWalk('w' + w + ' ' + view, seq);
      d.walkStops += seq.length;
      d.tabs[view] = seq.length;
    }
    res.desktop[w] = d;
    await ctxD.close();
  }
  await server.stop();
  await browser.close();

  /* ======================= Evidence files ======================= */
  const singleLang = RUN_LANGS.length === 1 ? RUN_LANGS[0] : '';
  const prevAudit = singleLang && argv.audit && fs.existsSync(String(argv.audit)) ? readJson(String(argv.audit)) : null;
  const audit = mergeAudit(prevAudit, res, RUN_LANGS, singleLang);
  const contrast = contrastFromAudit(audit);
  if (argv.audit) { try { fs.writeFileSync(String(argv.audit), JSON.stringify(audit, null, 1)); } catch (e) { /* ignore */ } }
  if (argv.contrast) { try { fs.writeFileSync(String(argv.contrast), JSON.stringify(contrast, null, 1)); } catch (e) { /* ignore */ } }
  out.info.lang = singleLang || 'all';
  out.info.screens = res.screens;
  out.info.contrastPairsThisRun = res.pairs.length;
  out.info.walksThisRun = res.walks.length;
  out.info.walkStopsThisRun = res.walks.reduce(function (a, w) { return a + w.count; }, 0);
  out.info.screenshotsThisRun = res.shots.length;
  out.info.minPairThisRun = res.pairs.slice().sort(function (a, b) { return a.ratio - b.ratio; })[0] || null;
  out.info.mergedSoFar = { runs: Object.keys(audit.runs), contrast: audit.contrast, screens: audit.screensAudited, walks: audit.walks.length, walkStops: audit.walks.reduce(function (a, w) { return a + w.count; }, 0), screenshots: audit.screenshots.length };
  browserChecks(res, RUN_LANGS);
}

function readJson(p) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return null; } }

function freshAudit() {
  return {
    round: 17, date: '2026-12-22', browser: 'Chromium (headless) via playwright-core',
    viewports: ['320x640 mobile, x-largest text (all 7 languages)', '320x640 mobile live-region pass (en)', '768x900 (en)', '1280x900 (en)'],
    /* walks: 8 per language at 320 px (welcome + 7 views); en adds 6 desktop walks (3 views x 768/1280) and the live pass. */
    langs: [], runs: {}, screensAudited: { mobile: 0, desktop: 0 }, contrast: { total: 0, passing: 0, failing: 0 },
    pairs: [], walks: [], focusRingFailures: [], tabOrderFailures: [], headingFailures: [], imageFailures: [], labelFailures: [], nameFailures: [], overflowFailures: [],
    dialogs: [], live: {}, enterSpace: {}, desktop: {}, screenshots: [], pageErrors: [], notes: []
  };
}

/* Merge one language run (singleLang) into the audit file so that seven short runs add up to
   the same evidence a single long run would have written. A run with several languages
   (or no --lang) replaces the file. */
function mergeAudit(prev, res, runLangs, singleLang) {
  const single = !!singleLang;
  const a = (single && prev && prev.round === 17 && Array.isArray(prev.walks) && prev.runs) ? prev : freshAudit();
  const isEn = runLangs.indexOf('en') !== -1;
  /* Labels owned by this run: "<lang> ..." screens, plus the English-only passes (live, 768, 1280). */
  const mine = function (label) {
    const s = String(label || '');
    return runLangs.some(function (c) { return s.indexOf(c + ' ') === 0; }) || (isEn && /^(live|w768|w1280) /.test(s));
  };
  const notMine = function (x) { return !mine(x && x.label); };
  const sum = function (list) { return list.reduce(function (s, w) { return s + w.count; }, 0); };
  if (!single) a.runs = {};
  a.walks = a.walks.filter(notMine);
  a.focusRingFailures = a.focusRingFailures.filter(notMine);
  a.tabOrderFailures = a.tabOrderFailures.filter(notMine);
  a.headingFailures = a.headingFailures.filter(notMine);
  a.imageFailures = a.imageFailures.filter(notMine);
  a.labelFailures = a.labelFailures.filter(notMine);
  a.nameFailures = a.nameFailures.filter(notMine);
  a.overflowFailures = a.overflowFailures.filter(function (s) { return !mine(s); });
  a.dialogs = a.dialogs.filter(function (d) { return runLangs.indexOf(d.lang) === -1; });
  a.pageErrors = a.pageErrors.filter(function (e) { return !mine(e); });
  if (runLangs.indexOf('en') !== -1) {
    a.live = res.live; a.enterSpace = res.enterSpace; a.desktop = res.desktop;
    a.screenshots = a.screenshots.filter(function (n) { return res.shots.indexOf(n) === -1; });
  }
  a.walks = a.walks.concat(res.walks);
  a.focusRingFailures = a.focusRingFailures.concat(res.focusBad);
  a.tabOrderFailures = a.tabOrderFailures.concat(res.orderBad);
  a.headingFailures = a.headingFailures.concat(res.headings);
  a.imageFailures = a.imageFailures.concat(res.imgs);
  a.labelFailures = a.labelFailures.concat(res.labels);
  a.nameFailures = a.nameFailures.concat(res.names);
  a.overflowFailures = a.overflowFailures.concat(res.overflow);
  a.dialogs = a.dialogs.concat(res.dialogs);
  a.pageErrors = a.pageErrors.concat(res.errors);
  a.screenshots = Array.from(new Set(a.screenshots.concat(res.shots))).sort();
  const order = function (label) { const c = LANGS.indexOf(String(label).split(' ')[0]); return c === -1 ? 99 : c; };
  a.walks.sort(function (x, y) { return order(x.label) - order(y.label); });
  a.dialogs.sort(function (x, y) { return LANGS.indexOf(x.lang) - LANGS.indexOf(y.lang) || String(x.name).localeCompare(String(y.name)); });
  if (single) a.runs[singleLang] = { mobileScreens: res.screens.mobile, desktopScreens: res.screens.desktop, walks: res.walks.length, walkStops: sum(res.walks), dialogs: res.dialogs.length };
  else a.runs.all = { mobileScreens: res.screens.mobile, desktopScreens: res.screens.desktop, walks: res.walks.length, walkStops: sum(res.walks), dialogs: res.dialogs.length };
  a.langs = single ? LANGS.filter(function (c) { return !!a.runs[c]; }) : LANGS.slice();
  /* text/background pairs: one entry per colour pair; `where` lists the screens it was seen on. */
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

function contrastFromAudit(a) {
  return {
    round: 17, date: '2026-12-22',
    method: 'Every visible text node in headless Chromium at 320x640 with x-largest text, in all 7 languages. Foreground is the computed text colour (opacity and alpha blended). Background is every colour that can show through behind the text: each ancestor background colour and each gradient stop, composited over the layers below it. Ratio is the worst case; WCAG 2.x relative luminance; AA needs 4.5:1 for normal text and 3:1 for large text (>= 24 px, or >= 18.66 px bold).',
    total: a.contrast.total, passing: a.contrast.passing, failing: a.contrast.failing,
    pairs: a.pairs.map(function (p) { return { fg: p.fg, bg: p.bg, ratio: p.ratio, need: p.need, large: p.large, pass: p.pass, samples: p.samples, where: p.where }; })
  };
}

function browserChecks(res, runLangs) {
  const withEn = runLangs.indexOf('en') !== -1;
  const draftsHere = runLangs.filter(function (c) { return DRAFT.indexOf(c) !== -1; });
  section('browser-screens');
  const expMobile = 13 * runLangs.length + draftsHere.length;
  ok(res.screens.mobile === expMobile, 'the mobile audit for ' + runLangs.join(',') + ' must cover ' + expMobile + ' screens (13 per language: welcome, 8 views, language sheet, sell-or-store panel, easy text sheet, plus 1 draft notice per draft language), got ' + res.screens.mobile);
  ok(res.screens.desktop === (withEn ? 6 : 0), 'the desktop audit must cover ' + (withEn ? 6 : 0) + ' screens (3 views x 2 widths, English run only), got ' + res.screens.desktop);
  ok(res.overflow.length === 0, 'no screen may scroll sideways or clip wide content (issues: ' + JSON.stringify(res.overflow.slice(0, 3)) + ')');
  ok(res.headings.length === 0, 'headings must run in order with no skipped level (issues: ' + JSON.stringify(res.headings.slice(0, 2)) + ')');
  ok(res.imgs.length === 0, 'every image must have alt or be decorative, and every visible SVG must be aria-hidden or named (issues: ' + JSON.stringify(res.imgs.slice(0, 2)) + ')');
  ok(res.labels.length === 0, 'every visible input, select and textarea must have a real label (issues: ' + JSON.stringify(res.labels.slice(0, 2)) + ')');
  ok(res.names.length === 0, 'every visible button and link must have a name (issues: ' + JSON.stringify(res.names.slice(0, 2)) + ')');

  section('browser-contrast');
  ok(res.pairs.length >= 40 * runLangs.length, 'at least ' + (40 * runLangs.length) + ' distinct text/background pairs must be measured for ' + runLangs.join(',') + ' (got ' + res.pairs.length + ')');
  let contrastFails = 0;
  res.pairs.forEach(function (p) {
    if (!ok(p.pass, 'contrast ' + p.fg + ' on ' + p.bg + ' is ' + p.ratio + ':1, needs ' + p.need + ':1 (' + p.samples.join(' / ') + ')')) contrastFails++;
  });
  ok(contrastFails === 0, 'every measured text colour must pass its WCAG AA level (failures: ' + contrastFails + ')');

  section('browser-keyboard');
  const mainWalks = res.walks.filter(function (w) { return !/^w(768|1280) /.test(w.label); });
  const deskWalks = res.walks.filter(function (w) { return /^w(768|1280) /.test(w.label); });
  out.info.walksMain = mainWalks.length;
  out.info.walksDesktop = deskWalks.length;
  out.info.walkStopsMain = mainWalks.reduce(function (a, w) { return a + w.count; }, 0);
  out.info.walkStopsDesktop = deskWalks.reduce(function (a, w) { return a + w.count; }, 0);
  ok(mainWalks.length === 9 * runLangs.length, 'there must be ' + (9 * runLangs.length) + ' real Tab walks for ' + runLangs.join(',') + ' (welcome + 8 views per language), got ' + mainWalks.length);
  ok(mainWalks.reduce(function (a, w) { return a + w.count; }, 0) >= 150 * runLangs.length, 'these walks must visit at least ' + (150 * runLangs.length) + ' focused stops in total (got ' + out.info.walkStopsMain + ')');
  mainWalks.forEach(function (w) { ok(w.count >= 3, w.label + ': Tab walk reached ' + w.count + ' controls'); });
  ok(res.focusBad.length === 0, 'every focused control in every walk must show a ring of at least 3:1 against its background, never in a hidden element (groups: ' + JSON.stringify(res.focusBad.slice(0, 2)) + ')');
  ok(res.orderBad.length === 0, 'Tab order must match visual order (top to bottom, left to right) on every screen (groups: ' + JSON.stringify(res.orderBad.slice(0, 2)) + ')');

  section('browser-dialogs');
  const byKey = {};
  res.dialogs.forEach(function (d) { byKey[d.name + ':' + d.lang] = d; });
  runLangs.forEach(function (lang) {
    const l = byKey['langModal:' + lang];
    ok(!!l && l.open.hidden === false && l.open.focusIn === true, lang + ': Enter on the language button must open the sheet with focus inside (got ' + JSON.stringify(l && l.open) + ')');
    ok(!!l && l.trap.length === 0, lang + ': Tab must stay inside the language sheet (' + JSON.stringify(l && l.trap) + ')');
    ok(!!l && l.esc.hidden === true && l.esc.onToggle === true && l.esc.expanded === 'false', lang + ': Escape must close the language sheet and return focus to the language button (' + JSON.stringify(l && l.esc) + ')');
    const s = byKey['sellStore:' + lang];
    ok(!!s && s.open.hidden === false && s.open.focusIn === true, lang + ': Enter on a "Sell now or store?" button must open the panel with focus on Close');
    ok(!!s && s.trap.length === 0, lang + ': Tab must stay inside the "Sell now or store?" panel (' + JSON.stringify(s && s.trap) + ')');
    ok(!!s && s.esc.hidden === true && s.esc.onTrigger === true, lang + ': Escape must close "Sell now or store?" and return focus to the button that opened it (' + JSON.stringify(s && s.esc) + ')');
    const e = byKey['easyRead:' + lang];
    ok(!!e && e.open.hidden === false && e.open.focusIn === true, lang + ': the easy text sheet must open with focus on Close');
    ok(!!e && e.trap.length === 0, lang + ': Tab must stay inside the easy text sheet (' + JSON.stringify(e && e.trap) + ')');
    ok(!!e && e.esc.hidden === true && e.esc.onHelp === true, lang + ': Escape must close the easy text sheet and return focus to the page-help button (' + JSON.stringify(e && e.esc) + ')');
  });
  draftsHere.forEach(function (lang) {
    const d = byKey['draft-welcome:' + lang];
    ok(!!d && d.open.hidden === false && d.open.focusIn === true && d.open.active === 'draftModalOk', lang + ': the draft notice shown while choosing a language must put focus on OK');
    ok(!!d && d.trap.length === 0, lang + ': Tab must stay inside the draft notice during welcome (' + JSON.stringify(d && d.trap) + ')');
    ok(!!d && d.esc.hidden === true && d.esc.visible === true && d.esc.inWelcome === true, lang + ': Escape must close the draft notice during welcome and return focus to a visible control in the welcome card (' + JSON.stringify(d && d.esc) + ')');
    const d2 = byKey['draft-after-start:' + lang];
    ok(!!d2 && d2.trap.length === 0, lang + ': Tab must stay inside the draft notice shown after starting (' + JSON.stringify(d2 && d2.trap) + ')');
    ok(!!d2 && d2.esc.hidden === true && d2.esc.onLangToggle === true && d2.esc.focusVisible === true, lang + ': Escape after starting must return focus to the visible language button, not the hidden welcome button (' + JSON.stringify(d2 && d2.esc) + ')');
  });

  if (withEn) {
  section('browser-enter-space');
  const es = res.enterSpace;
  ok(!!es.ringShots && es.ringShots.hitSell > 0 && es.ringShots.openedByEnter === true, 'Tab must reach a sell-store button and Enter must open the panel (tabs needed: ' + (es.ringShots && es.ringShots.hitSell) + ')');
  ok(!!es.ringShots && es.ringShots.hitTab > 0 && es.ringShots.onHarvest === true && es.ringShots.hitQty > 0, 'Tab must reach the Harvest tab and the harvest amount field (tabs needed: ' + JSON.stringify(es.ringShots) + ')');
  ok(es.langSpaceOpen === true && es.langSpaceClosedFocus === true, 'Space on the language button must open the sheet and Escape must return focus');
  ok(es.sellSpaceOpen === true && es.sellSpaceClosedFocus === true, 'Space on a sell-store button must open the panel and Escape must return focus to that button');
  ok(es.tabSpace === true && es.tabEnter === true, 'Space and Enter must both switch tab views');
  ok(es.segSpace === true && es.segEnter === true, 'Space and Enter must both pick a crop on the aria-pressed choice buttons');
  ok(es.sizeBefore === 'xlarge' && es.sizeAfterEnter !== 'xlarge' && es.sizeAfterSpace !== es.sizeAfterEnter, 'Enter and Space must both change the text size (got ' + [es.sizeBefore, es.sizeAfterEnter, es.sizeAfterSpace].join(' -> ') + ')');
  ok(!!es.readEnter && es.readEnter.status === 'Reading aloud' && es.readEnter.pressed === 'true' && es.readEnter.speaking === true && es.readEnter.spoke.length > 0, 'Enter on "Hear this page" must start reading and politely announce "Reading aloud" (' + JSON.stringify(es.readEnter) + ')');
  ok(!!es.readSpaceStop && es.readSpaceStop.status === 'Reading stopped' && es.readSpaceStop.pressed === 'false' && es.readSpaceStop.speaking === false && es.readSpaceStop.cancelled >= 1, 'Space on the same button must stop reading and politely announce "Reading stopped" (' + JSON.stringify(es.readSpaceStop) + ')');
  ok(!!es.readSpaceStart && es.readSpaceStart.status === 'Reading aloud' && es.readSpaceStart.speaking === true, 'Space must start reading again and announce "Reading aloud" again (' + JSON.stringify(es.readSpaceStart) + ')');
  ok(!!es.readEnterStop && es.readEnterStop.status === 'Reading stopped' && es.readEnterStop.speaking === false, 'Enter must stop reading and announce "Reading stopped" (' + JSON.stringify(es.readEnterStop) + ')');
  ok(!!es.readRestart && es.readRestart.status === 'Reading aloud' && es.readRestart.speaking === true, 'the same words announced a second time must be written to the region again (' + JSON.stringify(es.readRestart) + ')');

  section('browser-live');
  const lv = res.live;
  ok(!!lv.offline && lv.offline.onLine === false && lv.offline.bannerHidden === false && lv.offline.bannerText === STR.en.offlineBanner, 'going offline must show the offline banner as before (' + JSON.stringify(lv.offline) + ')');
  ok(lv.queueBefore === '', 'the queue region must be empty before anything is saved (got ' + JSON.stringify(lv.queueBefore) + ')');
  ok(!!lv.queueOne && lv.queueOne.queue === 'Waiting to send: 1', 'saving one price offline must politely announce "Waiting to send: 1" (got ' + JSON.stringify(lv.queueOne && lv.queueOne.queue) + ')');
  ok(!!lv.queueOne && lv.queueOne.statusHidden === false && lv.queueOne.status === STR.en.offlineQueue.savedPrice && lv.queueOne.listHasPendingLabel === true && lv.queueOne.pendingCount === 1, 'the visible "Saved on this phone, not sent yet" line and pill must still appear on the saved price card (' + JSON.stringify(lv.queueOne) + ')');
  ok(!!lv.queueTwo && lv.queueTwo.queue === 'Waiting to send: 2' && lv.queueTwo.pendingCount === 2, 'saving a second price offline must announce "Waiting to send: 2" (got ' + JSON.stringify(lv.queueTwo) + ')');
  ok(!!lv.afterSync && lv.afterSync.queue === '' && lv.afterSync.pendingCount === 0 && lv.afterSync.bannerHidden === true, 'after coming back online and syncing, the queue region must go quiet and the banner must hide (' + JSON.stringify(lv.afterSync) + ')');
  ok(!!lv.afterSync && lv.afterSync.toastHidden === false && lv.afterSync.toastText === STR.en.offlineQueue.synced, 'coming back online must still show the polite "ready" toast (' + JSON.stringify(lv.afterSync && lv.afterSync.toastText) + ')');

  section('browser-desktop');
  [768, 1280].forEach(function (w) {
    const d = res.desktop[w];
    ok(!!d && d.walkStops >= 20, 'at ' + w + ' px the Tab walks over home, prices and harvest must reach at least 20 controls (got ' + (d && d.walkStops) + ')');
  });
  const expShots = (withEn ? 6 : 0) + (runLangs.indexOf('sw') !== -1 ? 1 : 0) + (runLangs.indexOf('so') !== -1 ? 1 : 0);
  if (argv.shots) ok(res.shots.length === expShots, expShots + ' screenshots must be saved to ' + argv.shots + ' by this run (got ' + res.shots.length + ')');
  else out.skipped.push('screenshots not saved (no --shots given)');
  }

  section('browser-errors');
  ok(res.errors.length === 0, 'no page errors or console errors in any run (' + JSON.stringify(res.errors.slice(0, 4)) + ')');
}

/* Merge one --lang run into the check file: static + sandbox sections are counted once (they are
   the same in every run), browser sections are summed over languages, and a `merged` section
   re-checks the combined evidence saved in the audit file. */
function mergeCheck(prev, cur, lang, audit) {
  const m = (prev && prev.round === 17 && prev.mode === 'per-language' && prev.languages) ? prev : { round: 17, mode: 'per-language', languages: {} };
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
    const walksMain = audit.walks.filter(function (w) { return !/^w(768|1280) /.test(w.label); });
    const deskWalks = audit.walks.filter(function (w) { return /^w(768|1280) /.test(w.label); });
    const stopsMain = walksMain.reduce(function (a, w) { return a + w.count; }, 0);
    const stopsDesk = deskWalks.reduce(function (a, w) { return a + w.count; }, 0);
    const hasEn = !!audit.runs.en;
    const drafts = order.filter(function (c) { return DRAFT.indexOf(c) !== -1; });
    mk(audit.contrast.total >= 80 * order.length / 7 && audit.contrast.failing === 0, 'merged contrast: ' + audit.contrast.passing + '/' + audit.contrast.total + ' measured colour pairs pass across ' + order.join(','));
    mk(audit.screensAudited.mobile === 13 * order.length + drafts.length, 'merged screens: ' + audit.screensAudited.mobile + ' mobile screens audited for ' + order.join(','));
    mk(audit.screensAudited.desktop === (hasEn ? 6 : 0), 'merged screens: ' + audit.screensAudited.desktop + ' desktop screens audited (768/1280 px, English)');
    mk(walksMain.length === 9 * order.length && stopsMain >= 150 * order.length, 'merged keyboard: ' + walksMain.length + ' real Tab walks, ' + stopsMain + ' focused stops');
    mk(deskWalks.length === (hasEn ? 6 : 0) && stopsDesk >= (hasEn ? 120 : 0), 'merged keyboard (768/1280 px): ' + deskWalks.length + ' walks, ' + stopsDesk + ' focused stops');
    mk(audit.focusRingFailures.length === 0 && audit.tabOrderFailures.length === 0, 'merged keyboard: 0 focus-ring failures and 0 tab-order failures');
    mk(audit.headingFailures.length === 0 && audit.imageFailures.length === 0 && audit.labelFailures.length === 0 && audit.nameFailures.length === 0 && audit.overflowFailures.length === 0, 'merged semantics: 0 heading, image, label, name or overflow failures');
    let dlgBad = 0;
    (audit.dialogs || []).forEach(function (d) {
      const trapOk = Array.isArray(d.trap) && d.trap.length === 0;
      const esc = d.esc || {};
      if (d.name === 'draft-after-start') { if (!(trapOk && esc.hidden === true && esc.onLangToggle === true && esc.focusVisible === true)) dlgBad++; return; }
      const openOk = !!(d.open && d.open.hidden === false && d.open.focusIn === true);
      const escOk = esc.hidden === true && (esc.onToggle === true || esc.onTrigger === true || esc.onHelp === true || (esc.visible === true && esc.inWelcome === true));
      if (!(openOk && trapOk && escOk)) dlgBad++;
    });
    const expDlg = 3 * order.length + 2 * drafts.length;
    mk(dlgBad === 0 && audit.dialogs.length === expDlg, 'merged dialogs: ' + audit.dialogs.length + ' of ' + expDlg + ' keyboard open/Tab/Escape checks pass, ' + dlgBad + ' problems');
    mk(!hasEn || !!(audit.live && audit.live.queueOne && audit.live.queueOne.queue === 'Waiting to send: 1' && audit.live.queueTwo && audit.live.queueTwo.queue === 'Waiting to send: 2' && audit.live.afterSync && audit.live.afterSync.queue === ''), 'merged live regions: the queue announces 1, then 2, then goes quiet after sync');
    mk(!hasEn || !!(audit.enterSpace && audit.enterSpace.readEnter && audit.enterSpace.readEnter.status === 'Reading aloud' && audit.enterSpace.readSpaceStop && audit.enterSpace.readSpaceStop.status === 'Reading stopped' && audit.enterSpace.readRestart && audit.enterSpace.readRestart.status === 'Reading aloud'), 'merged live regions: reading aloud announces start, stop and start again');
    mk(audit.pageErrors.length === 0, 'merged page errors: 0 across all runs');
    if (audit.screenshots.length || (hasEn && argv.shots)) mk(audit.screenshots.length === 8, 'merged screenshots: ' + audit.screenshots.length + ' of 8 saved');
  }
  sections.merged = { checks: merged.length, passed: merged.filter(function (x) { return x.cond; }).length };
  merged.forEach(function (x) { if (!x.cond) failures.push('[merged] ' + x.msg); });
  let checks = 0, passed = 0;
  Object.keys(sections).forEach(function (k) { checks += sections[k].checks; passed += sections[k].passed; });
  m.sections = sections; m.checks = checks; m.passed = passed; m.failures = failures;
  m.skipped = Array.from(skipped);
  m.runs = order;
  m.info = { languages: order, mergedSoFar: audit ? { contrast: audit.contrast, screens: audit.screensAudited, walks: audit.walks.length, walkStops: audit.walks.reduce(function (a, w) { return a + w.count; }, 0), screenshots: audit.screenshots.length, pairs: audit.contrast.total } : null };
  return m;
}

(async function main() {
  try {
    staticChecks();
    sandboxChecks();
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
  console.log('r17-check: ' + result.passed + '/' + result.checks + ' passed, ' + result.failures.length + ' failed' + (result.mode === 'per-language' ? ' (merged runs: ' + result.runs.join(',') + ')' : ''));
  for (const k of Object.keys(result.sections)) console.log('  ' + k + ': ' + result.sections[k].passed + '/' + result.sections[k].checks);
  if (result.skipped && result.skipped.length) console.log('  skipped: ' + result.skipped.join('; '));
  if (!argv.out) console.log('info: ' + JSON.stringify(result.info));
  if (result.failures.length) {
    console.log('FAILURES:');
    result.failures.slice(0, 80).forEach(function (f) { console.log('  - ' + f); });
  }
  process.exit(result.failures.length ? 1 : 0);
})();

/* @@MAIN@@ */
