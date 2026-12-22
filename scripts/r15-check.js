// Round 15 verification for Mavuno: "Hear this page" spoken help and visible icon labels.
//   Part 1 (no browser needed): the seven "Hear this page" buttons in index.html (speaker icon,
//     exact words, aria-label, no data-read, near the top of each view), the visible "Text" and
//     "Close" words next to icon buttons, the English/Kiswahili strings and the five draft packs
//     (2-4 short sentences per screen, placeholders resolve to the on-screen labels), speech wiring
//     (press again stops, leaving the screen stops, never starts on its own, one voice at a time),
//     the service-worker cache name, the offline one-file build, README Round 15 notes and EXPORT.md,
//     and python3 scripts/build_offline.py --check.
//   Part 2 (Node sandbox, no browser): the real app.js speech path with a mock speech engine:
//     no speech before a tap, tap speaks the right lines in the right voice, tap again stops,
//     leaving the screen stops, another screen's button replaces the first, no-voice fallback opens
//     Easy text with the plain note, seven languages pick a matching voice, draft language fallback.
//   Part 3 (real Chromium via .test-tools/node_modules/playwright, skipped cleanly if absent):
//     all 7 languages at 320 px width with x-largest text: top bar fits, every view shows its
//     "Hear this page" button with the right words and aria-label, nothing is spoken until tapped,
//     tap speaks (mock speech engine) and the button changes to the stop word, tap again stops,
//     switching tab stops, a full playback returns to "Hear this page", no-voice fallback opens the
//     Easy text panel with a labelled Close button, the language picker Close button is labelled,
//     no overflow / clipped text / raw keys / console errors; 768 and 1280 px widths too.
// Usage: node scripts/r15-check.js [--no-browser] [--out=path.json] [--port=3015] [--shots=dir] [--audit=file.json]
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

const out = { round: 15, checks: 0, passed: 0, sections: {}, failures: [], skipped: [], info: {} };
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
const VIEWS = ['home', 'guide', 'prices', 'surplus', 'harvest', 'save', 'about'];
const SHELL = [
  './', './index.html', './styles.css', './prices-snapshot.js', './app.js', './lang-packs.js',
  './manifest.webmanifest', './icons/favicon.svg', './icons/icon-192.png', './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];
const SNAPSHOT_BYTES = 11913;
const SNAPSHOT_SHA = '4807df7207fa7e9dff192745e674498e38e797618a149692577b50467b6fb1fc';
const APK_SHA = 'fabbf6dd9d697d5fe8139798606be68dbf5dbefc72956443465555a03eb8c912';
const CACHE = 'mavuno-v24';
const NATIVE = { en: 'English', sw: 'Kiswahili', ki: 'Gĩkũyũ', luo: 'Dholuo', kam: 'Kikamba', bxk: 'Lubukusu', so: 'Soomaali' };
const VOICE_LANG = { en: 'en-KE', sw: 'sw-KE', ki: 'ki-KE', luo: 'luo-KE', kam: 'kam-KE', bxk: 'bxk-KE', so: 'so-SO' };
const PLACEHOLDERS = {
  recordPrice: 'home.recordToday', harvestRecord: 'home.openHarvest', savePrice: 'prices.save',
  postFood: 'surplus.post', shareList: 'surplus.shareList', saveHarvest: 'harvest.save',
  downloadHtml: 'save.downloadHtml', downloadApk: 'save.downloadApk'
};
/* Exact visible words required by the Round 15 brief (English and Kiswahili). */
const WORDS = {
  en: { btn: 'Hear this page', stop: 'Stop reading', aria: 'Hear this page aloud', text: 'Text', close: 'Close' },
  sw: { btn: 'Sikiliza ukurasa huu', stop: 'Simamisha kusoma', aria: 'Sikiliza ukurasa huu kwa sauti', text: 'Maandishi', close: 'Funga' }
};
const CLOSE_BUTTONS = [['langClose', 'common.close'], ['draftModalClose', 'common.close'], ['easyReadClose', 'read.close']];
const REVIEW_KEYS = ['pageHelp.btn', 'pageHelp.stop', 'pageHelp.aria'].concat(VIEWS.map(function (v) { return 'pageHelp.' + v; })).concat(['textSize.short']);

function sha256(text) { return crypto.createHash('sha256').update(text, 'utf8').digest('hex'); }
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
function templateFor(lang, view) { return lookup(packFor(lang), 'pageHelp.' + view); }
/* Same fallback as the app's t(): a missing draft key reads in English. */
function tOf(lang, key) {
  const v = lookup(packFor(lang), key);
  return v === undefined ? lookup(STR.en, key) : v;
}
function expectedScript(lang, view) {
  let s = String(templateFor(lang, view) || '');
  Object.keys(PLACEHOLDERS).forEach(function (name) {
    s = s.split('{' + name + '}').join(String(tOf(lang, PLACEHOLDERS[name]) || ''));
  });
  return s;
}
function expectedLines(lang, view) {
  return expectedScript(lang, view).split('\n').map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 0; });
}
function placeholderNames(s) {
  return (String(s).match(/\{[a-zA-Z]+\}/g) || []).map(function (x) { return x.slice(1, -1); }).sort().join(',');
}
function viewBlock(html, view) {
  const start = html.indexOf('<section id="view-' + view + '"');
  if (start === -1) return '';
  const rest = html.slice(start + 10);
  const next = rest.search(/<section id="view-|<\/main>/);
  return next === -1 ? rest : rest.slice(0, next);
}
function sentenceCount(s) {
  return String(s).split('\n').map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 0; }).length;
}
function decodeHtml(s) {
  return String(s).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

/* ------------------------------------------------------------------ */
/* Part 1: static checks                                               */
/* ------------------------------------------------------------------ */

function staticChecks() {
  const app = fs.readFileSync('app.js', 'utf8');
  const css = fs.readFileSync('styles.css', 'utf8');
  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  const packsJs = fs.readFileSync('lang-packs.js', 'utf8');
  const readme = fs.readFileSync('download/README.md', 'utf8');
  const exportMd = fs.existsSync('EXPORT.md') ? fs.readFileSync('EXPORT.md', 'utf8') : '';
  const offline = fs.readFileSync('download/mavuno-offline.html', 'utf8');
  const snapshot = fs.readFileSync('prices-snapshot.js');

  // --- 1. Seven "Hear this page" buttons, one per view, near the top -------------------------
  section('html-help-buttons');
  ok((html.match(/data-page-help="/g) || []).length === 7, 'index.html must have exactly 7 data-page-help attributes (got ' + (html.match(/data-page-help="/g) || []).length + ')');
  for (const view of VIEWS) {
    const block = viewBlock(html, view);
    ok(block.length > 200, 'index.html must have a section id="view-' + view + '"');
    ok((block.match(/data-page-help="/g) || []).length === 1 && block.indexOf('data-page-help="' + view + '"') !== -1, 'view-' + view + ' must contain exactly one data-page-help="' + view + '" button');
    const openM = block.match(new RegExp('<button\\b[^>]*data-page-help="' + view + '"[^>]*>'));
    const tag = openM ? openM[0] : '';
    const innerM = block.match(new RegExp('<button\\b[^>]*data-page-help="' + view + '"[^>]*>([\\s\\S]*?)<\\/button>'));
    const inner = innerM ? innerM[1] : '';
    ok(/class="[^"]*\bbtn-page-help\b/.test(tag), 'view-' + view + ': the help button must have class btn-page-help');
    ok(/aria-pressed="false"/.test(tag), 'view-' + view + ': the help button must start with aria-pressed="false"');
    ok(/data-i18n-aria="pageHelp\.aria"/.test(tag) && tag.indexOf('aria-label="' + WORDS.en.aria + '"') !== -1, 'view-' + view + ': the help button must carry aria-label="' + WORDS.en.aria + '" and data-i18n-aria="pageHelp.aria"');
    ok(!/\bdata-read=/.test(tag), 'view-' + view + ': the help button must be separate from the data-read Listen buttons');
    ok(/<svg\b[^>]*aria-hidden="true"[\s\S]*?<path\b/.test(inner), 'view-' + view + ': the help button must have a speaker icon (svg aria-hidden with a path)');
    ok(inner.indexOf('<span class="page-help-label" data-i18n="pageHelp.btn">' + WORDS.en.btn + '</span>') !== -1, 'view-' + view + ': the help button must show the visible words "' + WORDS.en.btn + '" (got ' + JSON.stringify(inner.replace(/\s+/g, ' ').slice(0, 120)) + ')');
    const h1 = block.indexOf('<h1');
    const at = block.indexOf('data-page-help="' + view + '"');
    const h2 = block.indexOf('<h2');
    const card = block.search(/class="[^"]*\bcard\b/);
    ok(h1 !== -1 && at > h1, 'view-' + view + ': the help button must come after the page heading (h1)');
    ok((h2 === -1 || at < h2) && (card === -1 || at < card), 'view-' + view + ': the help button must sit near the top, before any section heading or card');
  }

  // --- 2. Icon buttons show a visible word (Text size, Close) + aria-labels ------------------
  section('html-icon-labels');
  const sizeM = html.match(/<button\b[^>]*id="textSizeToggle"[^>]*>([\s\S]*?)<\/button>/);
  const sizeTag = sizeM ? sizeM[0].slice(0, sizeM[0].indexOf('>') + 1) : '';
  const sizeInner = sizeM ? sizeM[1] : '';
  ok(/class="[^"]*\btext-size-toggle\b/.test(sizeTag) && /data-i18n-aria="textSize\.label"/.test(sizeTag) && /aria-label="Text size"/.test(sizeTag), 'text size button must keep its class, aria-label and data-i18n-aria');
  ok(sizeInner.indexOf('<span class="text-size-glyph" aria-hidden="true">Aa</span>') !== -1, 'text size button must show the "Aa" glyph (aria-hidden)');
  ok(sizeInner.indexOf('<span class="text-size-label" data-i18n="textSize.short">' + WORDS.en.text + '</span>') !== -1, 'text size button must show the visible word "' + WORDS.en.text + '" next to Aa');
  for (const pair of CLOSE_BUTTONS) {
    const id = pair[0], key = pair[1];
    const m = html.match(new RegExp('<button\\b[^>]*id="' + id + '"[^>]*>([\\s\\S]*?)<\\/button>'));
    const tag = m ? m[0].slice(0, m[0].indexOf('>') + 1) : '';
    const inner = m ? m[1] : '';
    const enWord = lookup(packFor('en'), key);
    ok(!!m, 'index.html must have the button id="' + id + '"');
    ok(/class="[^"]*\bicon-btn\b/.test(tag) && /class="[^"]*\bicon-btn-with-label\b/.test(tag), id + ' must keep icon-btn and gain icon-btn-with-label');
    ok(tag.indexOf('aria-label="Close"') !== -1 && tag.indexOf('data-i18n-aria="' + key + '"') !== -1, id + ' must keep aria-label="Close" and data-i18n-aria="' + key + '"');
    ok(/<svg\b/.test(inner) && /<path\b/.test(inner), id + ' must keep its X icon (svg)');
    ok(inner.indexOf('<span class="icon-btn-label" data-i18n="' + key + '">' + enWord + '</span>') !== -1, id + ' must show the visible word "' + enWord + '" next to the X icon');
    ok(enWord === 'Close' && lookup(packFor('sw'), key) === 'Funga', id + ': the Close word must be "Close" in English and "Funga" in Kiswahili');
  }
  // Every button in index.html that shows an icon (svg) also shows at least one visible word.
  const allButtons = html.match(/<button\b[^>]*>[\s\S]*?<\/button>/g) || [];
  let svgNoWord = [];
  allButtons.forEach(function (b) {
    if (!/<svg\b/.test(b)) return;
    const text = b.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!text) svgNoWord.push((b.match(/id="([^"]+)"/) || ['?', b.slice(0, 40)])[1]);
  });
  ok(allButtons.length >= 50 && svgNoWord.length === 0, 'every icon button in index.html must show a visible word (missing: ' + svgNoWord.join(', ') + ')');
  // Every static button has an accessible name (visible words, aria-label or data-i18n).
  let unnamed = [];
  allButtons.forEach(function (b) {
    const tag = b.slice(0, b.indexOf('>') + 1);
    const idM = b.match(/id="([^"]+)"/);
    if (idM && idM[1] === 'collectedToggle') return; // Filled by renderSurplusList() with an icon + label.
    const text = b.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!text && !/aria-label=/.test(tag) && !/data-i18n=/.test(b)) unnamed.push(idM ? idM[1] : tag.slice(0, 40));
  });
  ok(unnamed.length === 0, 'every static button must have an accessible name (missing: ' + unnamed.join(', ') + ')');
  ok(/els\.collectedToggle\.innerHTML = [^\n]*'<span>' \+ esc\(t\(/.test(app), 'collectedToggle must be filled by script with an icon plus a visible word (checked in the browser too)');

  // CSS for the new pieces.
  ok(/\.page-help-row\s*\{[^}]*\}/.test(css) && /\.btn-page-help\s*\{[^}]*width:\s*100%[^}]*min-height:\s*52px/.test(css), 'styles.css must give .btn-page-help a full-width 52px button');
  ok(/\.btn-page-help\.is-reading\s*\{[^}]*\}/.test(css), 'styles.css must style the active .btn-page-help.is-reading state');
  ok(/\.text-size-label\s*\{[^}]*white-space:\s*nowrap/.test(css) && /\.text-size-glyph\s*\{[^}]*\}/.test(css), 'styles.css must style .text-size-glyph and .text-size-label');
  ok(/\.icon-btn\.icon-btn-with-label\s*\{[^}]*min-width:\s*48px[^}]*min-height:\s*48px/.test(css) && /\.icon-btn-label\s*\{[^}]*\}/.test(css), 'styles.css must keep labelled icon buttons at least 48px in .icon-btn.icon-btn-with-label and style .icon-btn-label');
  ok(/@media \(max-width: 359px\)[\s\S]*?\.text-size-toggle\s*\{[^}]*\}/.test(css), 'styles.css must keep a narrow-phone rule for .text-size-toggle');

  // --- 3. Strings: exact words, 2-4 short sentences per screen, placeholders ---------------
  section('strings-en-sw');
  for (const lang of ['en', 'sw']) {
    const P = packFor(lang).pageHelp;
    ok(P.btn === WORDS[lang].btn, lang + ': pageHelp.btn must be "' + WORDS[lang].btn + '" (got ' + JSON.stringify(P.btn) + ')');
    ok(P.stop === WORDS[lang].stop, lang + ': pageHelp.stop must be "' + WORDS[lang].stop + '" (got ' + JSON.stringify(P.stop) + ')');
    ok(P.aria === WORDS[lang].aria, lang + ': pageHelp.aria must be "' + WORDS[lang].aria + '" (got ' + JSON.stringify(P.aria) + ')');
    ok(P.stop !== P.btn && P.aria !== P.btn && P.aria.length > P.btn.length, lang + ': stop and aria labels must be different, longer descriptions than the button words');
    ok(lookup(packFor(lang), 'textSize.short') === WORDS[lang].text, lang + ': textSize.short must be "' + WORDS[lang].text + '"');
    for (const view of VIEWS) {
      const script = templateFor(lang, view);
      const lines = sentenceCount(script);
      ok(typeof script === 'string' && lines >= 2 && lines <= 4, lang + ' ' + view + ': help script must be 2-4 short sentences (got ' + lines + ')');
      ok(/(make|type|tap|call|choose|check|record|read|save|post|fill|share|ask|press|gusa|andika|piga|chagua|soma|hifadhi|tangaza|uliza)/i.test(script), lang + ' ' + view + ': help script should say what to do next');
      const filled = expectedScript(lang, view);
      ok(!/\{[a-zA-Z]+\}/.test(filled) && filled.indexOf('undefined') === -1, lang + ' ' + view + ': every placeholder must resolve to the on-screen label (got ' + JSON.stringify(filled.slice(0, 120)) + ')');
    }
  }
  ok(expectedLines('en', 'home').join(' ').indexOf('Record today\'s price') !== -1, 'en home: the script must name the on-screen button "Record today\'s price"');
  ok(expectedLines('sw', 'home').join(' ').indexOf('Andika bei ya leo') !== -1, 'sw home: the script must name the on-screen button "Andika bei ya leo"');
  ok(expectedLines('en', 'save').join(' ').indexOf('Download Mavuno offline (one file)') !== -1 && expectedLines('en', 'save').join(' ').indexOf('Download the Android app (APK)') !== -1, 'en save: the script must name both download buttons as they appear on screen');
  ok(expectedLines('en', 'prices').join(' ').indexOf('Save price') !== -1, 'en prices: the script must name the "Save price" button');
  ok(expectedLines('en', 'surplus').join(' ').indexOf('Post food') !== -1 && expectedLines('en', 'surplus').join(' ').indexOf('Share whole list') !== -1, 'en surplus: the script must name "Post food" and "Share whole list"');
  ok(expectedLines('en', 'harvest').join(' ').indexOf('Save harvest') !== -1, 'en harvest: the script must name the "Save harvest" button');
  ok(expectedLines('en', 'home').join(' ').indexOf('My harvest record') !== -1, 'en home: the script must name the "My harvest record" button');

  // --- 4. Draft packs: translated help scripts, review list, no English copied -------------
  section('strings-drafts');
  const added = (PACK_CTX.DRAFT_REVIEW_ROUND15 && PACK_CTX.DRAFT_REVIEW_ROUND15.added) || {};
  for (const lang of DRAFT) {
    const S = PACK_CTX.EXTRA_PACKS[lang] && PACK_CTX.EXTRA_PACKS[lang].strings;
    ok(!!S && !!S.pageHelp, lang + ': draft pack must have pageHelp');
    const P = (S && S.pageHelp) || {};
    ok(P.btn && P.btn !== STR.en.pageHelp.btn && P.stop && P.stop !== STR.en.pageHelp.stop, lang + ': draft must translate the button and stop words (btn=' + JSON.stringify(P.btn) + ')');
    ok(P.aria && P.aria !== STR.en.pageHelp.aria && P.aria !== P.btn, lang + ': draft must translate the aria-label separately from the button words');
    ok(typeof S.textSize.short === 'string' && S.textSize.short.length > 0 && S.textSize.short.length <= 14, lang + ': draft must have a short visible textSize.short word (' + JSON.stringify(S.textSize && S.textSize.short) + ')');
    for (const view of VIEWS) {
      const script = P[view];
      ok(typeof script === 'string' && sentenceCount(script) >= 2 && sentenceCount(script) <= 4, lang + ' ' + view + ': draft help script must be 2-4 sentences (got ' + sentenceCount(script) + ')');
      ok(placeholderNames(script) === placeholderNames(STR.en.pageHelp[view]), lang + ' ' + view + ': draft script must keep the same placeholders as English (' + placeholderNames(script) + ' vs ' + placeholderNames(STR.en.pageHelp[view]) + ')');
      ok(script !== STR.en.pageHelp[view], lang + ' ' + view + ': draft script must be translated, not the English text');
      const filled = expectedScript(lang, view);
      ok(!/\{[a-zA-Z]+\}/.test(filled) && filled.indexOf('undefined') === -1 && filled.length > 20, lang + ' ' + view + ': draft script must fill its placeholders from the draft labels');
    }
    ok(Array.isArray(added[lang]) && REVIEW_KEYS.every(function (k) { return added[lang].indexOf(k) !== -1; }) && added[lang].length === REVIEW_KEYS.length, lang + ': DRAFT_REVIEW_ROUND15 must list the 11 new keys for ' + lang);
  }
  ok(/var DRAFT_REVIEW_ROUND15 = \{/.test(packsJs), 'lang-packs.js must declare DRAFT_REVIEW_ROUND15');
  const reviewPath = 'reports/draft-review-round15.md';
  const review = fs.existsSync(reviewPath) ? fs.readFileSync(reviewPath, 'utf8') : '';
  ok(review.length > 2000, 'reports/draft-review-round15.md must exist and list the new draft strings');
  ok(REVIEW_KEYS.every(function (k) { return review.indexOf('`' + k + '`') !== -1; }), 'reports/draft-review-round15.md must mention all 11 new keys');
  for (const lang of DRAFT) {
    const P = PACK_CTX.EXTRA_PACKS[lang].strings;
    ok(review.indexOf(P.pageHelp.btn) !== -1 && review.indexOf(P.textSize.short) !== -1 && review.indexOf(String(P.pageHelp.about).split('\n')[0]) !== -1, 'reports/draft-review-round15.md must quote the ' + lang + ' draft button word, text-size word and about script');
  }

  // --- 5. Speech wiring in app.js: one shared path, tap only, stops on leave ----------------
  section('speech-wiring');
  ok(/var PAGE_HELP_VIEWS = \['home', 'guide', 'prices', 'surplus', 'harvest', 'save', 'about'\];/.test(app), 'app.js: PAGE_HELP_VIEWS must list the seven views');
  ok((app.match(/speakPageHelp\(/g) || []).length === 2, 'speakPageHelp must only be defined and called from the click handler (' + (app.match(/speakPageHelp\(/g) || []).length + ' occurrences)');
  ok((app.match(/speakRead\(/g) || []).length === 2, 'speakRead must only be defined and called from the read click handler (' + (app.match(/speakRead\(/g) || []).length + ' occurrences)');
  ok((app.match(/startSpeech\(/g) || []).length === 3, 'startSpeech must only be defined and called by speakRead and speakPageHelp (' + (app.match(/startSpeech\(/g) || []).length + ' occurrences)');
  ok(!/setTimeout\([^)]*speak(Read|PageHelp)\(/.test(app) && !/setInterval\([^)]*speak(Read|PageHelp)\(/.test(app), 'app.js must never schedule speech on a timer (never starts on its own)');
  ok(app.indexOf('if (handlePageHelpClick(event)) return;') !== -1 && app.indexOf('if (handlePageHelpClick(event)) return;') < app.indexOf("if (handleReadClick('[data-read]', event)) return;"), 'the document click handler must route [data-page-help] taps to handlePageHelpClick before the Listen handler');
  const fnBody = function (name, endMarker) {
    const s = app.indexOf('function ' + name + '(');
    if (s === -1) return '';
    const e = endMarker ? app.indexOf(endMarker, s) : app.indexOf('\n}', s);
    return e === -1 ? '' : app.slice(s, e);
  };
  const pageHelpBody = fnBody('pageHelpScript');
  ok(Object.keys(PLACEHOLDERS).every(function (name) {
    return new RegExp('\\b' + name + ":\\s*t\\('" + PLACEHOLDERS[name].replace('.', '\\.') + "'\\)").test(pageHelpBody);
  }), 'pageHelpScript must fill every placeholder from the matching on-screen label string');
  const speakHelpBody = fnBody('speakPageHelp');
  ok(/stopReading\(false(?:, true)?\)/.test(speakHelpBody) && /pageHelpScript\(view\)/.test(speakHelpBody) && /startSpeech\('page-' \+ view, script\)/.test(speakHelpBody) && speakHelpBody.indexOf('stopReading(false') < speakHelpBody.indexOf('pageHelpScript(view)'), 'speakPageHelp must stop other speech first (stopReading(false) or stopReading(false, true)), read pageHelpScript(view) and start speech as page-<view>');
  const clickBody = fnBody('handlePageHelpClick');
  ok(clickBody.indexOf("closest('[data-page-help]')") !== -1 && /readState\.speaking && readState\.kind === 'page-' \+ view/.test(clickBody) && clickBody.indexOf('stopReading();') !== -1 && clickBody.indexOf('speakPageHelp(view);') !== -1, 'handlePageHelpClick must stop when the same screen is already speaking, otherwise speak it');
  const updBody = fnBody('updatePageHelpButtons');
  ok(/classList\.toggle\('is-reading', active\)/.test(updBody) && /aria-pressed/.test(updBody) && /innerHTML = pageHelpInner\(active\)/.test(updBody), 'updatePageHelpButtons must toggle the pressed state and swap the icon/words');
  const stopBody = fnBody('stopReading');
  ok(/updateReadButtons\(\)/.test(stopBody) && /updatePageHelpButtons\(\)/.test(stopBody), 'stopReading must reset both the Listen buttons and the "Hear this page" buttons');
  const tabBody = fnBody('setTab');
  ok(/stopReading\(false\)/.test(tabBody) && tabBody.indexOf('stopReading(false)') < tabBody.indexOf('state.tab = tab;'), 'setTab must stop speech when leaving a screen (before changing state.tab)');
  const langBody = fnBody('applyLanguage');
  ok(/updatePageHelpButtons\(\)/.test(langBody), 'applyLanguage must refresh the "Hear this page" words after a language change');
  ok(/function splitScriptLines\(script\)/.test(app) && /u\.rate = 0\.9;/.test(app), 'speech must keep the slow 0.9 rate and split scripts into one short utterance per line');
  ok(/var VOICE_PREFS = \{[\s\S]*?\ben: \['en-ke', 'en-gb', 'en-us', 'en'\][\s\S]*?\bsw: \['sw-ke', 'sw-tz', 'sw'\][\s\S]*?\bki: \[[\s\S]*?\bluo: \[[\s\S]*?\bkam: \[[\s\S]*?\bbxk: \[[\s\S]*?\bso: \[/.test(app), 'VOICE_PREFS must cover all seven languages with en/sw order unchanged');

  // --- 6. Service worker, snapshot, offline file and --check --------------------------------
  section('service-worker');
  ok(sw.indexOf("var CACHE_NAME = '" + CACHE + "';") !== -1, 'sw.js: CACHE_NAME must be ' + CACHE);
  const shellMatch = sw.match(/var APP_SHELL = \[([\s\S]*?)\];/);
  const shellList = shellMatch ? (shellMatch[1].match(/'[^']+'/g) || []).map(function (s) { return s.slice(1, -1); }) : [];
  ok(shellList.length === 11 && SHELL.every(function (f) { return shellList.indexOf(f) !== -1; }), 'sw.js: APP_SHELL must keep the same 11 files (got ' + shellList.length + ')');
  ok(snapshot.length === SNAPSHOT_BYTES && sha256(snapshot.toString('utf8')) === SNAPSHOT_SHA, 'prices-snapshot.js must stay unchanged (' + snapshot.length + ' bytes)');
  ok(readme.indexOf('SHA-256  Mavuno.apk') === -1 || readme.indexOf(APK_SHA) !== -1, 'README APK checksum must stay the Round 8 build');
  ok(fs.existsSync('download/Mavuno.apk') && fs.statSync('download/Mavuno.apk').size === 164745, 'download/Mavuno.apk must stay the Round 8 build (164,745 bytes, not rebuilt)');

  section('offline-file');
  ok((offline.match(/data-page-help="/g) || []).length === 7, 'offline file must contain the 7 "Hear this page" buttons');
  ok(offline.indexOf('>Hear this page<') !== -1, 'offline file must contain the words "Hear this page"');
  for (const marker of ['btn-page-help', 'page-help-row', 'Stop reading', 'Sikiliza ukurasa huu', 'Simamisha kusoma', 'Maandishi', 'icon-btn-with-label', 'text-size-label', 'function speakPageHelp', 'function handlePageHelpClick', 'DRAFT_REVIEW_ROUND15', 'updatePageHelpButtons();']) {
    ok(offline.indexOf(marker) !== -1, 'offline file must contain: ' + marker);
  }
  ok(offline.indexOf('var CACHE_NAME') === -1, 'the one-file offline build does not carry sw.js (sanity)');
  const offlineBytes = Buffer.byteLength(offline, 'utf8');
  out.info.offline = { bytes: offlineBytes, sha256: sha256(offline) };
  ok(offlineBytes < 800 * 1024 && offlineBytes > 400000, 'offline file size must stay between 400,000 and 800 KB (got ' + offlineBytes + ')');

  section('offline-file-command');
  const fresh = spawnSync('python3', ['scripts/build_offline.py', '--check'], { cwd: process.cwd(), encoding: 'utf8' });
  if (fresh.error && fresh.error.code === 'ENOENT') {
    out.skipped.push('python3 not available here: build_offline.py --check was not executed');
    ok(false, 'python3 must be available to run scripts/build_offline.py --check');
  } else {
    ok(fresh.status === 0, 'python3 scripts/build_offline.py --check must exit 0 on the current workspace (got ' + fresh.status + ': ' + String(fresh.stdout || fresh.stderr).trim().slice(0, 200) + ')');
    ok(/^OK: download\/mavuno-offline\.html is up to date/.test(String(fresh.stdout || '')), 'build_offline.py --check should print OK when fresh');
    ok(String(fresh.stdout || '').indexOf(out.info.offline.sha256) !== -1, 'build_offline.py --check should print the SHA-256 of the offline file');
  }

  // --- 7. README and EXPORT.md --------------------------------------------------------------
  section('docs');
  ok(/## Checksums \(final build, Round (?:20|21|22|23)\)/.test(readme), 'README must have the heading "## Checksums (final build, Round 23)"');
  const r18 = readme.match(/\n## Round 23 \(([^)]+)\)([\s\S]*?)(?=\n## |$)/);
  ok(!!r18, 'README must have a "## Round 23 (date)" section');
  if (r18) {
    const b18 = r18[2];
    ok(b18.indexOf(out.info.offline.sha256) !== -1, 'README Round 23 section must record the offline file SHA-256 ' + out.info.offline.sha256);
    ok(b18.indexOf(out.info.offline.bytes.toLocaleString('en-US')) !== -1, 'README Round 23 section must record the offline file size ' + out.info.offline.bytes.toLocaleString('en-US'));
    ok(b18.indexOf(CACHE) !== -1, 'README Round 23 section must name the cache ' + CACHE);
    ok(/my buyers|buyers/i.test(b18) && /r23-check/.test(b18) && /version 3/.test(b18), 'README Round 23 section must describe My buyers, backup version 3 and mention scripts/r23-check.js');
  }
  const r19old = readme.match(/\n## Round 19 \(([^)]+)\)([\s\S]*?)(?=\n## |$)/);
  ok(!!r19old && /r19-check/.test(r19old[2]) && /share|prices/i.test(r19old[2]), 'README must keep the Round 19 share-prices section and its r19-check mention');
  const r17 = readme.match(/\n## Round 17 \(([^)]+)\)([\s\S]*?)(?=\n## |$)/);
  ok(!!r17 && r17[2].length > 2500, 'README must keep the "## Round 17 (date)" section');
  const r16 = readme.match(/\n## Round 16 \(([^)]+)\)([\s\S]*?)(?=\n## |$)/);
  ok(!!r16, 'README must have a "## Round 16 (date)" section');
  if (r16) {
    const body = r16[2];
    ok(body.indexOf('Sell now or store?') !== -1 && body.indexOf('Uza sasa au hifadhi?') !== -1, 'README Round 16 section must quote the button words in English and Kiswahili');
    ok(/28[\s\S]*56|56[\s\S]*28/.test(body) && /5%/.test(body), 'README Round 16 section must state the 28-56 day window and 5% threshold');
    ok(/guide only|only a guide|farmer decides|You decide/i.test(body), 'README Round 16 section must state that it is a guide only from the app\'s past prices and the farmer decides');
    ok(/not rebuilt for Round 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 or 23/.test(body) || /not rebuilt for Round 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 or 23/.test(readme) || /not rebuilt for Round 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 or 23/.test(readme) || /not rebuilt for Round 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 or 23/.test(readme), 'README must state plainly that the APK was not rebuilt for Round 16 (and the current note must now cover Round 18)');
    ok(/--check/.test(body) && /r16-check/.test(body), 'README Round 16 section must mention build_offline.py --check and scripts/r16-check.js');
    ok(/r16 (\d[\d,]*)\/\1/.test(body), 'README Round 16 section must record the final r16 check count as r16 N/N');
    ok(/r8 1,558\/1,558/.test(body) && /r9 306\/306/.test(body) && /r10 450\/450/.test(body) && /r11 406\/406/.test(body) && /r12 595\/595/.test(body) && /r14 440\/440/.test(body) && /r15 1,744\/1,744/.test(body), 'README Round 16 final re-run line must keep the earlier counts (r8 1,558; r9 306; r10 450; r11 406; r12 595; r14 437; r15 1,742)');
  }
  const r15 = readme.match(/\n## Round 15 \(([^)]+)\)([\s\S]*?)(?=\n## |$)/);
  ok(!!r15, 'README must keep the "## Round 15 (date)" section');
  if (r15) {
    const body15 = r15[2];
    ok(body15.indexOf(WORDS.en.btn) !== -1 && body15.indexOf(WORDS.sw.btn) !== -1 && /r15-check/.test(body15), 'README Round 15 section must keep the "Hear this page" button words and scripts/r15-check.js');
    ok(/r15 (\d[\d,]*)\/\1/.test(body15), 'README Round 15 section must keep the final r15 check count as r15 N/N');
  }
  ok(readme.indexOf('mavuno-offline.html` | ' + out.info.offline.bytes.toLocaleString('en-US') + ' bytes') !== -1, 'README top table must show the offline size ' + out.info.offline.bytes.toLocaleString('en-US') + ' bytes');
  ok(readme.indexOf('SHA-256  mavuno-offline.html  ' + out.info.offline.sha256) !== -1, 'README checksum block must show the offline SHA-256');
  ok(readme.indexOf('## Round 14') !== -1 && readme.indexOf('## Round 13') !== -1 && readme.indexOf('## Round 12') !== -1 && readme.indexOf('## What changed in Round 11') !== -1, 'README must keep the Round 11-14 sections');
  ok(/not rebuilt for Round 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 or 23/.test(readme) || /not rebuilt for Round 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 or 23/.test(readme) || /not rebuilt for Round 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22 or 23/.test(readme), 'README build-from-source note must say the APK is not rebuilt for Round 16, 17, 18 or 19');
  ok(/r16-check\.js/.test(readme), 'README rebuild-from-source list must include scripts/r16-check.js');
  ok(exportMd.indexOf('scripts/r16-check.js') !== -1 && exportMd.indexOf('reports/draft-review-round16.md') !== -1, 'EXPORT.md must list scripts/r16-check.js and reports/draft-review-round16.md');
  ok(exportMd.indexOf('round16-check.json') !== -1 && exportMd.indexOf('round16-audit.json') !== -1 && exportMd.indexOf('reports/playtests/round16/') !== -1, 'EXPORT.md must list the Round 16 evidence files');
  ok(exportMd.indexOf(CACHE) !== -1 && (/Rounds 9–18/.test(exportMd) || /Rounds 9–19/.test(exportMd) || /Rounds 9–21/.test(exportMd)), 'EXPORT.md must cover Rounds 9-21 and the ' + CACHE + ' cache');
  ok(['scripts/r18-check.js', 'reports/draft-review-round18.md', 'round18-check.json', 'round18-audit.json', 'r18-contrast.json', 'reports/playtests/round18/', CACHE].every(function (s) { return exportMd.indexOf(s) !== -1; }), 'EXPORT.md must list the Round 18 files and ' + CACHE);
  for (const [file, why] of [['app.js', 'app.js'], ['index.html', 'index.html'], ['styles.css', 'styles.css'], ['sw.js', 'sw.js'], ['lang-packs.js', 'lang-packs.js'], ['download/mavuno-offline.html', 'offline file'], ['download/README.md', 'README']]) {
    const rowRe = new RegExp(file.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') + '[^\\n]*\\|[^\\n]*16');
    ok(rowRe.test(exportMd), 'EXPORT.md changed-files table must mark ' + why + ' as changed in Round 16');
  }
  ok(/176 new files|164 new files|108 new files/.test(exportMd) && /7 Round 16 screenshots/.test(exportMd) && /8 Round 17 screenshots/.test(exportMd) && /36 screenshots/.test(exportMd), 'EXPORT.md summary must count the new files including 7 Round 16, 8 Round 17 and 36 Round 18 screenshots');
  ok(!/Rounds 9–15/.test(exportMd) || /Rounds 9[–-]18/.test(exportMd) || /Rounds 9[–-](?:19|2[0-3])/.test(exportMd), 'EXPORT.md title must cover Rounds 9-21');
}

/* ------------------------------------------------------------------ */
/* Part 2: Node sandbox with a mock speech engine                      */
/* ------------------------------------------------------------------ */

function makeSpeechSandbox() {
  const store = new Map();
  const voices = [];
  const spoken = [];
  const help = {};
  let cancelled = 0;
  const registry = new Map();

  function makeEl(id) {
    const classes = new Set();
    const attrs = {};
    const el = {
      id, hidden: false, textContent: '', innerHTML: '', value: '', className: '', style: {}, dataset: {},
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
      addEventListener() {}, focus() {}, reset() {}, scrollIntoView() {},
      querySelector() { return null; }, querySelectorAll() { return []; }, closest() { return null; }
    };
    return el;
  }
  ['easyRead', 'easyReadNote', 'easyReadList', 'easyReadClose', 'toast', 'view-home', 'view-guide', 'view-prices', 'view-surplus', 'view-harvest', 'view-about', 'view-save'].forEach(function (id) { registry.set(id, makeEl(id)); });
  VIEWS.forEach(function (view) {
    const b = makeEl('help-' + view);
    b.setAttribute('data-page-help', view);
    b.setAttribute('aria-pressed', 'false');
    b._view = view;
    help[view] = b;
  });

  const sandbox = {
    console,
    document: {
      readyState: 'loading', hidden: false, activeElement: null, title: '',
      addEventListener() {},
      getElementById(id) { return registry.get(id) || null; },
      querySelector() { return null; },
      querySelectorAll(sel) { return sel === '[data-page-help]' ? VIEWS.map(function (v) { return help[v]; }) : []; },
      createElement() { return makeEl('__tmp'); },
      documentElement: { lang: 'en', setAttribute() {}, classList: { add() {}, remove() {} } },
      body: { contains() { return true; }, appendChild() {}, removeChild() {} },
      head: { appendChild() {} }
    },
    navigator: { userAgent: '', onLine: true, languages: ['en'], language: 'en' },
    TextEncoder, TextDecoder,
    setTimeout: function () { return 0; },
    clearTimeout: function () {}
  };
  sandbox.window = {
    speechSynthesis: {
      getVoices() { return voices; },
      speak(u) { spoken.push(u); },
      cancel() { cancelled++; }
    },
    SpeechSynthesisUtterance: function (text) { this.text = text; this.lang = ''; this.rate = 1; this.pitch = 1; this.onend = null; this.onerror = null; },
    location: { protocol: 'https:', origin: 'https://mavuno.test', pathname: '/', hostname: 'mavuno.test', hash: '' },
    history: { replaceState() {} },
    localStorage: {
      getItem(k) { return store.has(k) ? store.get(k) : null; },
      setItem(k, v) { store.set(k, String(v)); },
      removeItem(k) { store.delete(k); }
    },
    addEventListener() {},
    matchMedia() { return { matches: false }; },
    scrollTo() {},
    confirm() { return true; },
    setTimeout: function () { return 0; },
    clearTimeout: function () {}
  };
  sandbox.localStorage = sandbox.window.localStorage;
  /* Fake click events for handlePageHelpClick. */
  sandbox.__tap = function (view) {
    return {
      target: { closest: function (sel) { return sel === '[data-page-help]' ? { getAttribute: function () { return view; } } : null; } },
      preventDefault: function () {}
    };
  };
  sandbox.__nomatch = { target: { closest: function () { return null; } }, preventDefault: function () {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('prices-snapshot.js', 'utf8'), sandbox, { filename: 'prices-snapshot.js' });
  vm.runInContext(fs.readFileSync('app.js', 'utf8'), sandbox, { filename: 'app.js' });
  vm.runInContext(fs.readFileSync('lang-packs.js', 'utf8'), sandbox, { filename: 'lang-packs.js' });
  vm.runInContext('cacheElements();', sandbox, { filename: 'cacheElements' });
  return {
    sandbox, voices, spoken, help,
    run: function (code) { return vm.runInContext(code, sandbox); },
    el: function (id) { return registry.get(id); },
    cancelled: function () { return cancelled; }
  };
}

function sandboxChecks() {
  section('sandbox-speech');
  const sb = makeSpeechSandbox();
  const run = sb.run;
  const spoken = sb.spoken;
  const enLines = function (v) { return expectedLines('en', v); };
  const swLines = function (v) { return expectedLines('sw', v); };
  /* The <li> lines of the Easy text panel as plain text (entities decoded). */
  const easyReadItems = function (s) {
    return (String(s.el('easyReadList').innerHTML).match(/<li>[\s\S]*?<\/li>/g) || []).map(function (li) {
      return decodeHtml(li.replace(/^<li>|<\/li>$/g, ''));
    });
  };

  run("state.lang = 'en'; state.region = 'ke'; state.tab = 'home'; updatePageHelpButtons();");
  // 1. Nothing is spoken before a tap, and all seven buttons start with the words.
  ok(spoken.length === 0 && sb.cancelled() === 0, 'sandbox: no speech before a tap');
  ok(VIEWS.every(function (v) {
    return sb.help[v].innerHTML.indexOf('Hear this page') !== -1 && sb.help[v].innerHTML.indexOf('<svg') !== -1 &&
      sb.help[v].getAttribute('aria-pressed') === 'false' && !sb.help[v].classList.contains('is-reading');
  }), 'sandbox: all seven buttons must start with the speaker icon and "Hear this page", aria-pressed false');

  // 2. No voice at all: Easy text opens with the plain English note; button stays "Hear this page".
  run("speakPageHelp('home');");
  ok(spoken.length === 0, 'sandbox: no-voice tap must not call speech');
  ok(sb.el('easyRead').hidden === false, 'sandbox: no-voice tap must open the Easy text panel');
  ok(sb.el('easyReadNote').textContent === 'No English voice was found on this phone. Read the easy text below.', 'sandbox: English no-voice note wrong: ' + JSON.stringify(sb.el('easyReadNote').textContent));
  // The app escapes <li> text with esc(), so "today's" arrives as "today&#39;s" in innerHTML.
  // Decode the entities first and compare the list items as a reader sees them.
  const homeItems = easyReadItems(sb);
  /* Round 21: the Home read-aloud adds one final line for the "Your farm today" card. */
  const homeExtra = homeItems.slice(enLines('home').length);
  ok(homeItems.length === enLines('home').length + 1 && enLines('home').every(function (t, i) { return homeItems[i] === t; }), 'sandbox: Easy text must list the spoken lines with the on-screen button names filled in (got ' + JSON.stringify(homeItems).slice(0, 200) + ')');
  ok(homeExtra.length === 1 && homeExtra[0].indexOf(STR.en.today.title + '. ') === 0 && homeExtra[0].length > (STR.en.today.title + '. ').length, 'sandbox: Easy text last Home line must speak the "Your farm today" card (got ' + JSON.stringify(homeExtra).slice(0, 200) + ')');
  ok(homeItems.join(' ').indexOf('Record today\'s price') !== -1 && homeItems.join(' ').indexOf('My harvest record') !== -1, 'sandbox: Easy text must name the on-screen buttons "Record today\'s price" and "My harvest record"');
  ok(sb.el('easyReadList').innerHTML.indexOf('Record today&#39;s price') !== -1 && sb.el('easyReadList').innerHTML.indexOf('<li>') !== -1, 'sandbox: Easy text innerHTML must escape the apostrophe as &#39; and wrap each line in <li>');
  ok(homeItems[0] === enLines('home')[0], 'sandbox: Easy text must include the first help line');
  ok(run('readState.speaking') === false && run('readState.kind') === null, 'sandbox: no voice must not mark anything as speaking');
  ok(sb.help.home.innerHTML.indexOf('Hear this page') !== -1 && sb.help.home.getAttribute('aria-pressed') === 'false', 'sandbox: no-voice tap must leave the button saying "Hear this page"');
  run('closeEasyRead(false);');
  ok(sb.el('easyRead').hidden === true, 'sandbox: closing Easy text hides it');

  // 3. Matching voices for all seven languages.
  ['en-KE', 'sw-KE', 'ki-KE', 'luo-KE', 'kam-KE', 'bxk-KE', 'so-SO'].forEach(function (lang) { sb.voices.push({ lang: lang, localService: true, name: 'mock ' + lang }); });
  sb.voices.push({ lang: 'fr-FR', localService: true });
  LANGS.forEach(function (lang) {
    ok(run("pickVoice('" + lang + "').lang") === VOICE_LANG[lang], 'sandbox: pickVoice(' + lang + ') must pick the ' + VOICE_LANG[lang] + ' voice');
  });
  ok(run("pickVoice('en').lang") === 'en-KE', 'sandbox: pickVoice(en) must still prefer en-KE');

  // 4. Tap speaks the right lines in the right voice, one short line at a time, rate 0.9.
  run("speakPageHelp('home');");
  ok(spoken.length === 1 && spoken[0].text === enLines('home')[0], 'sandbox: first spoken line must be the first help line (got ' + JSON.stringify(spoken[0] && spoken[0].text) + ')');
  ok(spoken[0].lang === 'en-KE' && spoken[0].rate === 0.9 && spoken[0].pitch === 1 && spoken[0].voice && spoken[0].voice.lang === 'en-KE', 'sandbox: speech must use the en-KE voice at rate 0.9 (got lang ' + spoken[0].lang + ', rate ' + spoken[0].rate + ')');
  ok(run('readState.speaking') === true && run('readState.kind') === 'page-home', 'sandbox: readState must say page-home is speaking');
  ok(sb.help.home.innerHTML.indexOf('Stop reading') !== -1 && sb.help.home.getAttribute('aria-pressed') === 'true' && sb.help.home.classList.contains('is-reading'), 'sandbox: the active button must switch to the stop icon/words and aria-pressed true');
  ok(sb.help.home.innerHTML.indexOf('Hear this page') === -1, 'sandbox: the active button must not still say "Hear this page"');
  ok(sb.help.prices.innerHTML.indexOf('Hear this page') !== -1 && sb.help.prices.getAttribute('aria-pressed') === 'false', 'sandbox: the other six buttons must keep "Hear this page"');
  spoken[0].onend();
  ok(spoken.length === 2 && spoken[1].text === enLines('home')[1], 'sandbox: second spoken line must be the second help line (got ' + JSON.stringify(spoken[1] && spoken[1].text) + ')');
  spoken[1].onend();
  ok(spoken.length === 3 && spoken[2].text === enLines('home')[2], 'sandbox: third spoken line must be the third help line');
  ok(run('readState.speaking') === true, 'sandbox: still speaking until the last line ends');
  spoken[2].onend();
  ok(spoken.length === 4 && spoken[3].text === homeItems[3], 'sandbox: fourth spoken line must be the "Your farm today" line (got ' + JSON.stringify(spoken[3] && spoken[3].text) + ')');
  ok(run('readState.speaking') === true, 'sandbox: still speaking until the today-card line ends');
  spoken[3].onend();
  ok(run('readState.speaking') === false && run('readState.kind') === null, 'sandbox: after the last line, speech must finish cleanly');
  ok(sb.help.home.innerHTML.indexOf('Hear this page') !== -1 && sb.help.home.getAttribute('aria-pressed') === 'false' && !sb.help.home.classList.contains('is-reading'), 'sandbox: after the last line, the button must return to "Hear this page"');
  for (const view of VIEWS) {
    const before = spoken.length;
    run("speakPageHelp('" + view + "');");
    ok(spoken.length === before + 1 && spoken[spoken.length - 1].text === enLines(view)[0], 'sandbox: ' + view + ' must speak its own first line (' + JSON.stringify((spoken[spoken.length - 1] || {}).text || '').slice(0, 80) + ')');
    ok(sb.help[view].innerHTML.indexOf('Stop reading') !== -1 && sb.help[view].getAttribute('aria-pressed') === 'true', 'sandbox: ' + view + ' button must show "Stop reading" while speaking');
    run('stopReading();');
    ok(sb.help[view].innerHTML.indexOf('Hear this page') !== -1 && sb.help[view].getAttribute('aria-pressed') === 'false', 'sandbox: stopReading must reset the ' + view + ' button');
  }

  // 5. Pressing the same button again stops; pressing another screen's button replaces it.
  run("speakPageHelp('prices');");
  let c0 = sb.cancelled(), n0 = spoken.length;
  const t1 = run('var __r = handlePageHelpClick(__tap("prices")); __r;');
  ok(t1 === true, 'sandbox: handlePageHelpClick must report that it handled a help-button tap');
  ok(sb.cancelled() === c0 + 1 && run('readState.speaking') === false && run('readState.kind') === null, 'sandbox: pressing the same button again must cancel speech and clear readState');
  ok(spoken.length === n0 && sb.help.prices.innerHTML.indexOf('Hear this page') !== -1, 'sandbox: pressing again must not start any new speech and must restore the button words');
  const r2 = run('var __r = handlePageHelpClick(__tap("prices")); __r;');
  ok(r2 === true && run('readState.speaking') === true && run('readState.kind') === 'page-prices' && spoken.length === n0 + 1, 'sandbox: tapping again must start speaking prices');
  const r3 = run('var __r = handlePageHelpClick(__tap("about")); __r;');
  ok(r3 === true && run('readState.kind') === 'page-about' && spoken[spoken.length - 1].text === enLines('about')[0], 'sandbox: tapping another screen must switch to that screen\'s help');
  ok(sb.help.prices.innerHTML.indexOf('Hear this page') !== -1 && sb.help.prices.getAttribute('aria-pressed') === 'false' && sb.help.about.innerHTML.indexOf('Stop reading') !== -1, 'sandbox: only the active screen\'s button may show the stop words');
  const c1 = sb.cancelled(), n1 = spoken.length;
  const r4 = run('var __r = handlePageHelpClick(__nomatch); __r;');
  ok(r4 === false && sb.cancelled() === c1 && spoken.length === n1 && run('readState.speaking') === true, 'sandbox: a tap outside any help button must be ignored');
  run('stopReading();');

  // 6. Leaving the screen (tab change) stops speech; re-selecting the same tab does not.
  run("state.tab = 'home';");
  run("speakPageHelp('prices');");
  const c2 = sb.cancelled();
  ok(run('readState.speaking') === true, 'sandbox: prices help must be speaking before changing tab');
  run("setTab('prices');");
  ok(run('readState.speaking') === false && run('readState.kind') === null && sb.cancelled() === c2 + 1, 'sandbox: switching to another tab must cancel speech');
  ok(sb.help.prices.innerHTML.indexOf('Hear this page') !== -1 && sb.help.prices.getAttribute('aria-pressed') === 'false', 'sandbox: switching tab must reset the button on the screen you left');
  run("speakPageHelp('prices');");
  run("setTab('prices', { focus: false });");
  ok(run('readState.speaking') === true && run('readState.kind') === 'page-prices', 'sandbox: re-selecting the same tab must not interrupt the help');
  run('stopReading();');

  // 7. Kiswahili: words, voice, script, stop word.
  run("state.lang = 'sw'; updatePageHelpButtons();");
  ok(VIEWS.every(function (v) { return sb.help[v].innerHTML.indexOf('Sikiliza ukurasa huu') !== -1 && sb.help[v].innerHTML.indexOf('Hear this page') === -1; }), 'sandbox: Kiswahili buttons must say "Sikiliza ukurasa huu"');
  run("speakPageHelp('save');");
  const swLast = spoken[spoken.length - 1];
  ok(swLast.text === swLines('save')[0] && swLast.lang === 'sw-KE' && swLast.rate === 0.9, 'sandbox: Kiswahili help must speak the Kiswahili script with the sw-KE voice');
  ok(swLines('save').join(' ').indexOf('Pakua Mavuno bila mtandao (faili moja)') !== -1 && swLines('save').join(' ').indexOf('Pakua programu ya Android (APK)') !== -1, 'sandbox: Kiswahili save script must use the on-screen Kiswahili download button names');
  ok(sb.help.save.innerHTML.indexOf('Simamisha kusoma') !== -1 && sb.help.save.getAttribute('aria-pressed') === 'true', 'sandbox: Kiswahili active button must say "Simamisha kusoma"');
  run('stopReading();');
  ok(sb.help.save.innerHTML.indexOf('Sikiliza ukurasa huu') !== -1 && sb.help.save.getAttribute('aria-pressed') === 'false', 'sandbox: Kiswahili stop must restore "Sikiliza ukurasa huu"');
  for (const view of VIEWS) {
    ok(swLines(view).length >= 2 && swLines(view).length <= 4 && swLines(view)[0] !== enLines(view)[0] && swLines(view)[0].indexOf('{') === -1, 'sandbox: Kiswahili ' + view + ' script must be 2-4 translated lines with its placeholders filled (' + JSON.stringify(swLines(view)[0]).slice(0, 60) + ')');
  }

  // 8. No voice for the chosen language: Kiswahili note, then a draft language falls back to Easy text.
  const savedVoices = sb.voices.slice();
  sb.voices.length = 0;
  sb.voices.push({ lang: 'en-KE', localService: true });
  run("speakPageHelp('home');");
  ok(sb.el('easyRead').hidden === false && sb.el('easyReadNote').textContent === 'Sauti ya Kiswahili haipatikani kwenye simu hii. Soma maandishi rahisi hapa chini.', 'sandbox: Kiswahili no-voice note wrong: ' + JSON.stringify(sb.el('easyReadNote').textContent));
  ok(easyReadItems(sb).join(' ').indexOf('Andika bei ya leo') !== -1 && run('readState.speaking') === false, 'sandbox: Kiswahili Easy text must use the Kiswahili button name and not mark speech as running');
  run('closeEasyRead(false);');
  sb.voices.length = 0;
  savedVoices.forEach(function (v) { sb.voices.push(v); });

  run("state.lang = 'ki'; updatePageHelpButtons();");
  const kiPack = PACK_CTX.EXTRA_PACKS.ki.strings;
  ok(sb.help.home.innerHTML.indexOf(kiPack.pageHelp.btn) !== -1, 'sandbox: Gikuyu button must show the draft word ' + JSON.stringify(kiPack.pageHelp.btn));
  run("speakPageHelp('about');");
  const kiLast = spoken[spoken.length - 1];
  ok(kiLast.text === expectedLines('ki', 'about')[0] && kiLast.lang === 'ki-KE', 'sandbox: Gikuyu help must speak the draft script with the ki-KE voice');
  ok(sb.help.about.innerHTML.indexOf(kiPack.pageHelp.stop) !== -1, 'sandbox: Gikuyu active button must show the draft stop word');
  run('stopReading();');
  ok(sb.help.about.innerHTML.indexOf(kiPack.pageHelp.btn) !== -1, 'sandbox: stopping must restore the Gikuyu button word');

  // Draft language without a matching voice: plain note names the language, Easy text uses the draft lines.
  const kiVoice = sb.voices.filter(function (v) { return v.lang === 'ki-KE'; })[0];
  sb.voices.splice(sb.voices.indexOf(kiVoice), 1);
  run("speakPageHelp('guide');");
  ok(sb.el('easyRead').hidden === false && sb.el('easyReadNote').textContent === 'No ' + NATIVE.ki + ' voice was found on this phone. Read the easy text below.', 'sandbox: draft no-voice note must name the language (got ' + JSON.stringify(sb.el('easyReadNote').textContent) + ')');
  ok(easyReadItems(sb).join(' ').indexOf(expectedLines('ki', 'guide')[0]) !== -1 && run('readState.speaking') === false, 'sandbox: draft Easy text must list the draft lines');
  run('closeEasyRead(false);');
  sb.voices.push(kiVoice);

  // 9. Phone with no speech engine at all.
  run("state.lang = 'en'; updatePageHelpButtons();");
  const synth = sb.sandbox.window.speechSynthesis;
  sb.sandbox.window.speechSynthesis = null;
  run("speakPageHelp('home');");
  ok(sb.el('easyRead').hidden === false && sb.el('easyReadNote').textContent === 'This phone cannot read aloud. Read the easy text below.' && run('readState.speaking') === false, 'sandbox: a phone with no speech engine must open Easy text with the plain note');
  sb.sandbox.window.speechSynthesis = synth;
  run('closeEasyRead(false);');

  // 10. speech-failed fallback: an error on the utterance opens Easy text rather than hanging.
  const nBefore = spoken.length;
  run("speakPageHelp('harvest');");
  spoken[spoken.length - 1].onerror({ error: 'synthesis-failed' });
  ok(sb.el('easyRead').hidden === false && sb.el('easyReadNote').textContent.indexOf('No English voice') !== -1 && run('readState.speaking') === false, 'sandbox: a speech error must fall back to Easy text with the plain note');
  ok(spoken.length === nBefore + 1, 'sandbox: a speech error must not keep queueing lines');
  run('closeEasyRead(false);');
  // An "interrupted"/"canceled" error after a stop must be ignored (the next screen can still speak).
  run("speakPageHelp('home'); stopReading();");
  spoken[spoken.length - 1].onerror({ error: 'interrupted' });
  ok(sb.el('easyRead').hidden === true && run('readState.speaking') === false, 'sandbox: an interrupted/canceled error must not open Easy text');
}

/* ------------------------------------------------------------------ */
/* Part 3: real browser (Chromium via .test-tools Playwright)          */
/* ------------------------------------------------------------------ */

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

/* Stand-in speech engine installed before the app loads: records every utterance, answers
   getVoices() with one voice per Mavuno language, and can hold utterances so the speaking
   state can be inspected. No real audio is produced. */
function mockSpeech() {
  const all = [
    { lang: 'en-KE', name: 'Mock English (Kenya)', localService: true, default: true },
    { lang: 'sw-KE', name: 'Mock Kiswahili (Kenya)', localService: true },
    { lang: 'ki-KE', name: 'Mock Gikuyu', localService: true },
    { lang: 'luo-KE', name: 'Mock Dholuo', localService: true },
    { lang: 'kam-KE', name: 'Mock Kikamba', localService: true },
    { lang: 'bxk-KE', name: 'Mock Lubukusu', localService: true },
    { lang: 'so-SO', name: 'Mock Soomaali', localService: true }
  ];
  const voices = all.slice();
  const log = {
    spoken: [], cancelled: 0, hold: false,
    clear: function () { voices.length = 0; },
    restore: function () { voices.length = 0; for (let i = 0; i < all.length; i++) voices.push(all[i]); }
  };
  function MockUtterance(text) { this.text = text; this.lang = ''; this.rate = 1; this.pitch = 1; this.voice = null; this.onend = null; this.onerror = null; }
  window.SpeechSynthesisUtterance = MockUtterance;
  const synth = {
    getVoices: function () { return voices; },
    speak: function (u) {
      log.spoken.push({ text: u.text, lang: u.lang, rate: u.rate, voice: u.voice && u.voice.lang });
      if (!log.hold) setTimeout(function () { if (typeof u.onend === 'function') u.onend({}); }, 6);
    },
    cancel: function () { log.cancelled++; },
    pause: function () {}, resume: function () {}
  };
  try { Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true }); }
  catch (e) { window.speechSynthesis = synth; }
  window.__speech = log;
}

function helpBtnInfo(arg) {
  const viewEl = document.getElementById('view-' + arg.view);
  const btns = viewEl ? viewEl.querySelectorAll('[data-page-help]') : [];
  const b = btns[0];
  const r = b ? b.getBoundingClientRect() : null;
  const label = b ? b.querySelector('.page-help-label') : null;
  const lr = label ? label.getBoundingClientRect() : null;
  const svg = b ? b.querySelector('svg') : null;
  return {
    count: btns.length, dataView: b ? b.getAttribute('data-page-help') : '',
    text: b ? (b.innerText || '').replace(/\s+/g, ' ').trim() : '',
    aria: b ? b.getAttribute('aria-label') : '', pressed: b ? b.getAttribute('aria-pressed') : '',
    cls: !!(b && b.classList.contains('is-reading')),
    svg: !!svg, svgHidden: !!(svg && svg.getAttribute('aria-hidden') === 'true'),
    w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0, left: r ? Math.round(r.left) : -1, right: r ? Math.round(r.right) : -1,
    visible: !!(b && r && r.width > 0 && r.height > 0),
    labelText: label ? label.textContent.trim() : '', labelClipped: !!(label && label.scrollWidth > label.clientWidth + 1),
    labelH: lr ? Math.round(lr.height) : 0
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
  const port = Number(argv.port || 3015);
  const BASE = 'http://127.0.0.1:' + port + '/';
  const server = makeServer(port);
  const browser = await chromium.launch();
  const t0 = Date.now();
  const shotsDir = argv.shots ? String(argv.shots) : null;
  if (shotsDir) fs.mkdirSync(shotsDir, { recursive: true });
  const audit = { generatedAt: new Date().toISOString(), viewport: 320, textSize: 'xlarge', note: 'Speech is a mock engine injected before app load; no audio is played.', languages: {}, widths: {} };
  function saveAudit() {
    if (!argv.audit) return;
    try { fs.writeFileSync(String(argv.audit), JSON.stringify(audit, null, 1)); } catch (e) { /* ignore */ }
  }

  function logs(page) {
    const l = { console: [], page: [], failed: [] };
    page.on('console', function (m) { if (m.type() === 'error') l.console.push(m.text().slice(0, 200)); });
    page.on('pageerror', function (e) { l.page.push(String(e && e.message ? e.message : e).slice(0, 200)); });
    page.on('requestfailed', function (r) { if (r.url().indexOf('data:') !== 0) l.failed.push(r.url().slice(0, 100)); });
    return l;
  }
  function clean(l) { return l.console.length === 0 && l.page.length === 0 && l.failed.length === 0; }
  function logText(l) { return JSON.stringify({ c: l.console.slice(0, 2), p: l.page.slice(0, 2), f: l.failed.slice(0, 2) }).slice(0, 260); }
  async function newCtx(width, mobile) {
    const phone = mobile === undefined ? width < 500 : mobile;
    return browser.newContext({ viewport: { width: width, height: phone ? 640 : (width < 1000 ? 1024 : 800) }, deviceScaleFactor: 1, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  }
  async function poll(page, fn, arg, timeout) {
    const end = Date.now() + (timeout || 5000);
    while (Date.now() < end) {
      try { if (await page.evaluate(fn, arg)) return true; } catch (e) { /* keep polling */ }
      await page.waitForTimeout(40);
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
  async function openTab(page, tab) {
    await page.click('#tabbar .tab[data-tab="' + tab + '"]');
    await page.waitForSelector('#view-' + tab + ':not([hidden])', { timeout: 5000 });
    await page.waitForTimeout(40);
  }
  /* Guide and Save have no tab in the tab bar; they open from buttons on Home. */
  async function gotoView(page, view) {
    if (view === 'guide' || view === 'save') {
      const tab = await page.evaluate(function () { return state.tab; });
      if (tab !== 'home') await openTab(page, 'home');
      await page.click(view === 'guide' ? '#view-home [data-open-guide-crop="maize"]' : '#view-home [data-open-save]');
      await page.waitForSelector('#view-' + view + ':not([hidden])', { timeout: 5000 });
      await page.waitForTimeout(40);
    } else {
      await openTab(page, view);
    }
  }
  async function startEn(page) {
    await page.waitForSelector('#welcome:not([hidden])', { timeout: 8000 });
    await page.click('#welcomeLangs .lang-choice[data-lang="en"]');
    await poll(page, function () { return document.documentElement.lang === 'en'; }, null, 8000);
    await page.fill('#welcomeMarket', 'Nakuru');
    await page.click('#welcomeStart');
    await page.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
    await page.waitForTimeout(150);
  }

  /* In-page probe: horizontal overflow, clipped text, bad text, raw keys and icon buttons with no visible word. */
  function probeInPage() {
    const vw = window.innerWidth;
    const res = { vw: vw, docW: document.documentElement.scrollWidth, overflow: [], clipped: [], badText: '', rawKey: '', iconNoWord: [], noName: [] };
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
    const buttons = document.querySelectorAll('button');
    for (let i = 0; i < buttons.length; i++) {
      const b = buttons[i];
      if (!visible(b)) continue;
      const word = (b.innerText || '').trim();
      if (b.querySelector('svg') && !word && res.iconNoWord.length < 4) res.iconNoWord.push((b.id || String(b.className)).slice(0, 30));
      if (!word && !(b.getAttribute('aria-label') || '').trim() && res.noName.length < 4) res.noName.push((b.id || String(b.className)).slice(0, 30));
    }
    const text = document.body ? (document.body.innerText || '') : '';
    const bad = text.match(/\bundefined\b|\bNaN\b|\[object Object\]|Invalid Date|\{[a-zA-Z_][a-zA-Z0-9_]*\}/);
    if (bad) res.badText = bad[0] + ' near "' + text.slice(Math.max(0, bad.index - 20), bad.index + 30).replace(/\s+/g, ' ') + '"';
    const key = text.match(/(?:^|\s)((?:prices|surplus|harvest|home|guide|offlineQueue|draft|share|lang|region|about|save|crops|unitPrice|units|help|sources|textSize|welcome|nav|check|season|install|meta|read|common|pageHelp|textSize)\.[a-zA-Z][a-zA-Z0-9]*)/);
    if (key) res.rawKey = key[1];
    return res;
  }
  async function probeOk(page, label) {
    const p = await page.evaluate(probeInPage);
    ok(p.docW <= p.vw + 1 && p.overflow.length === 0, label + ': no horizontal overflow at ' + p.vw + ' px (doc ' + p.docW + ', ' + p.overflow.join(' | ') + ')');
    ok(p.clipped.length === 0, label + ': no clipped text (' + p.clipped.join(' | ') + ')');
    ok(p.badText === '' && p.rawKey === '', label + ': no undefined/NaN/placeholder text or raw translation keys (' + p.badText + ' ' + p.rawKey + ')');
    ok(p.iconNoWord.length === 0, label + ': every visible icon button shows a visible word (' + p.iconNoWord.join(', ') + ')');
    ok(p.noName.length === 0, label + ': every visible button has visible words or an aria-label (' + p.noName.join(', ') + ')');
  }

  try {
    await server.start();

    /* ---------- A. All 7 languages at 320 px with x-largest text ---------- */
    for (const lang of LANGS) {
      section('lang-' + lang + '-320-xlarge');
      const ctx = await newCtx(320);
      const page = await ctx.newPage();
      page.setDefaultTimeout(6000);
      await page.addInitScript(mockSpeech);
      const l = logs(page);
      const P = packFor(lang);
      const words = {
        btn: P.pageHelp.btn, stop: P.pageHelp.stop, aria: P.pageHelp.aria, text: tOf(lang, 'textSize.short'),
        close: tOf(lang, 'common.close'), readClose: tOf(lang, 'read.close'),
        sizeAria: tOf(lang, 'textSize.label') + ': ' + tOf(lang, 'textSize.xlarge') + '. ' + tOf(lang, 'textSize.tap')
      };
      const aRec = { words: words, topbar: null, views: {}, draftModal: null, langPicker: null, fallback: null };
      audit.languages[lang] = aRec;
      try {
        await page.goto(BASE, { waitUntil: 'load' });
        await page.waitForSelector('#welcome:not([hidden])', { timeout: 8000 });
        await page.click('#welcomeLangs .lang-choice[data-lang="' + lang + '"]');
        await poll(page, function (x) { return document.documentElement.lang === x; }, lang, 8000);
        await page.waitForTimeout(120);

        if (DRAFT.indexOf(lang) !== -1) {
          const dm = await page.evaluate(function () {
            const modal = document.getElementById('draftModal');
            const btn = document.getElementById('draftModalClose');
            if (!modal || modal.hidden || !btn) return null;
            const r = btn.getBoundingClientRect();
            const label = btn.querySelector('.icon-btn-label');
            return {
              text: (btn.innerText || '').replace(/\s+/g, ' ').trim(), aria: btn.getAttribute('aria-label'),
              labelText: label ? label.textContent.trim() : '', h: Math.round(r.height), w: Math.round(r.width),
              right: Math.round(r.right), vw: window.innerWidth, clipped: !!(label && label.scrollWidth > label.clientWidth + 1),
              svg: !!btn.querySelector('svg')
            };
          });
          aRec.draftModal = dm;
          ok(!!dm, lang + ': the draft-language notice must open when the draft language is chosen');
          if (dm) {
            ok(dm.text === words.close && dm.labelText === words.close && dm.svg, lang + ': the draft notice close button must show the X icon and the word "' + words.close + '" (got ' + JSON.stringify(dm.text) + ')');
            ok(dm.aria === words.close, lang + ': the draft notice close button aria-label must be "' + words.close + '" (got ' + JSON.stringify(dm.aria) + ')');
            ok(dm.h >= 48 && dm.w >= 48 && dm.right <= dm.vw + 1 && !dm.clipped, lang + ': the draft notice close button must be at least 48px and fit on screen (' + dm.w + 'x' + dm.h + ')');
          }
          await page.click('#draftModalOk');
          await page.waitForTimeout(60);
        }
        await page.fill('#welcomeMarket', 'Nakuru');
        await page.click('#welcomeStart');
        await page.waitForSelector('#topbar:not([hidden])', { timeout: 8000 });
        await page.waitForTimeout(150);
        await dismissDraft(page);

        // x-largest text. Text size is a scale on <html> (--ts: 1.3); body text stays at 19 px.
        for (let i = 0; i < 4; i++) {
          const cur = await page.evaluate(function () { return document.documentElement.getAttribute('data-text-size'); });
          if (cur === 'xlarge') break;
          await page.click('#textSizeToggle');
          await page.waitForTimeout(100);
        }
        const sizeInfo = await page.evaluate(function () {
          const b = document.getElementById('textSizeToggle');
          const g = b.querySelector('.text-size-glyph'), lab = b.querySelector('.text-size-label');
          const br = b.getBoundingClientRect(), gr = g ? g.getBoundingClientRect() : null, lr = lab ? lab.getBoundingClientRect() : null;
          const rootCs = getComputedStyle(document.documentElement);
          const lead = document.querySelector('#view-home .lead');
          return {
            size: document.documentElement.getAttribute('data-text-size'), font: parseFloat(getComputedStyle(document.body).fontSize),
            ts: parseFloat(rootCs.getPropertyValue('--ts')), stateSize: state.textSize,
            leadFont: lead ? parseFloat(getComputedStyle(lead).fontSize) : 0,
            text: (lab ? lab.textContent : '').trim(), glyph: g ? g.textContent.trim() : '', aria: b.getAttribute('aria-label'),
            w: Math.round(br.width), h: Math.round(br.height), right: Math.round(br.right), left: Math.round(br.left),
            clipped: !!(lab && lab.scrollWidth > lab.clientWidth + 1),
            labelVisible: !!(lab && lr && lr.width > 8 && lr.height > 8), glyphVisible: !!(g && gr && gr.width > 8 && gr.height > 8)
          };
        });
        aRec.textSize = sizeInfo;
        ok(sizeInfo.size === 'xlarge' && sizeInfo.stateSize === 'xlarge' && sizeInfo.ts >= 1.29 && sizeInfo.font >= 19, lang + ': text size must reach x-large at 320 px (--ts ' + sizeInfo.ts + ', body ' + sizeInfo.font + 'px)');
        ok(sizeInfo.leadFont >= 24, lang + ': at x-large the home lead text must actually render larger (' + sizeInfo.leadFont + 'px)');
        ok(sizeInfo.glyph === 'Aa' && sizeInfo.text === words.text && sizeInfo.labelVisible && sizeInfo.glyphVisible, lang + ': the text-size button must show "Aa" and the word "' + words.text + '" (got ' + JSON.stringify(sizeInfo.glyph + ' ' + sizeInfo.text) + ')');
        ok(sizeInfo.w >= 46 && sizeInfo.h >= 46 && sizeInfo.left >= 0 && sizeInfo.right <= 320 && !sizeInfo.clipped, lang + ': the text-size button must fit the 320 px top bar with its word visible (' + sizeInfo.w + 'x' + sizeInfo.h + ')');
        ok(sizeInfo.aria === words.sizeAria, lang + ': the text-size aria-label must say "' + words.sizeAria + '" (got ' + JSON.stringify(sizeInfo.aria) + ')');

        const top = await page.evaluate(function () {
          function rect(el) { if (!el) return null; const r = el.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height) }; }
          const cur = document.getElementById('langCurrent');
          const brandName = document.querySelector('#topbar .brand-name');
          const tb = document.querySelector('#topbar .topbar-inner');
          return {
            vw: window.innerWidth, docW: document.documentElement.scrollWidth, innerW: tb ? Math.round(tb.getBoundingClientRect().width) : 0,
            brand: rect(document.querySelector('#topbar .brand')), actions: rect(document.querySelector('.topbar-actions')),
            lang: rect(document.getElementById('langToggle')), size: rect(document.getElementById('textSizeToggle')),
            cur: rect(cur), curClipped: !!(cur && cur.scrollWidth > cur.clientWidth + 1), curText: cur ? cur.textContent : '',
            langText: (document.getElementById('langToggle').innerText || '').replace(/\s+/g, ' ').trim(),
            brandText: brandName ? brandName.textContent.trim() : ''
          };
        });
        aRec.topbar = top;
        ok(top.docW <= top.vw + 1, lang + ': the page must not scroll sideways at 320 px x-large (doc ' + top.docW + ')');
        ok(top.brand && top.actions && top.brand.r <= top.actions.l + 1, lang + ': the Mavuno brand and the top-bar buttons must not overlap at 320 px x-large (' + JSON.stringify([top.brand, top.actions]) + ')');
        ok(top.actions && top.actions.l >= 0 && top.actions.r <= top.vw + 1 && top.brand && top.brand.l >= 0, lang + ': the top-bar buttons must stay inside 320 px (' + JSON.stringify(top.actions) + ')');
        ok(top.lang && top.size && top.lang.r <= top.size.l + 1 && top.size.r <= top.vw + 1, lang + ': language and text buttons must sit side by side inside the screen (' + JSON.stringify([top.lang, top.size]) + ')');
        ok(top.brandText === 'Mavuno' && top.langText.length > 0 && top.curText === NATIVE[lang], lang + ': the top bar must still show Mavuno and the chosen language (' + JSON.stringify(top.brandText + ' / ' + top.langText) + ')');
        ok(top.curClipped === false, lang + ': the chosen language name must show in full in the top bar at 320 px x-large (not truncated with "...")');
        ok(top.brand && top.brand.h <= 70 && top.actions && top.actions.h <= 70, lang + ': the top bar must stay a single compact row at 320 px x-large (' + JSON.stringify([top.brand && top.brand.h, top.actions && top.actions.h]) + ')');

        // Pass 1: walk all seven screens without tapping anything.
        for (let vi = 0; vi < VIEWS.length; vi++) {
          const view = VIEWS[vi];
          await gotoView(page, view);
          await probeOk(page, lang + ' ' + view + ' @320 x-large');
          const b = await page.evaluate(helpBtnInfo, { view: view });
          ok(b.count === 1 && b.dataView === view && b.visible, lang + ' ' + view + ': must have exactly one visible "Hear this page" button in the view');
          ok(b.text === words.btn && b.labelText === words.btn, lang + ' ' + view + ': the button must show the words "' + words.btn + '" (got ' + JSON.stringify(b.text) + ')');
          ok(b.aria === words.aria, lang + ' ' + view + ': the button aria-label must be "' + words.aria + '" (got ' + JSON.stringify(b.aria) + ')');
          ok(b.svg && b.svgHidden && b.pressed === 'false' && !b.cls && !b.labelClipped && b.labelH >= 16, lang + ' ' + view + ': the button must show the speaker icon and words, start unpressed, and not clip its label');
          ok(b.h >= 48 && b.w >= 240 && b.left >= 0 && b.right <= 321, lang + ' ' + view + ': the button must be a full-width, at least 48px-tall target inside 320 px (' + b.w + 'x' + b.h + ')');
          aRec.views[view] = { button: b };
          if (shotsDir && lang === 'en') {
            await page.screenshot({ path: path.join(shotsDir, ('0' + (vi + 1)).slice(-2) + '-' + view + '-en-320-xlarge.png') });
          }
        }
        // Changing screens calls the app's stop path, which always clears the speech queue
        // (speechSynthesis.cancel()), even when nothing is speaking. What matters is that no
        // utterance is ever queued before a tap, and no button shows the pressed state.
        const idleLog = await page.evaluate(function () { return { spoken: window.__speech.spoken.length, cancelled: window.__speech.cancelled }; });
        aRec.idle = { spoken: idleLog.spoken, cancelled: idleLog.cancelled };
        ok(idleLog.spoken === 0, lang + ': nothing may be spoken while opening all seven screens without tapping (spoken ' + idleLog.spoken + ', cancel ' + idleLog.cancelled + ')');
        saveAudit();

        // Pass 2: on each screen, tap -> speaks; tap again -> stops; tap -> speaks; leave -> stops.
        for (const view of VIEWS) {
          await gotoView(page, view);
          await page.evaluate(function () { window.__speech.hold = true; });
          const before = await page.evaluate(function () { return { n: window.__speech.spoken.length }; });
          await page.click('#view-' + view + ' [data-page-help]');
          const spoke = await poll(page, function (n) { return window.__speech.spoken.length > n; }, before.n, 1200);
          const first = expectedLines(lang, view)[0];
          const s1 = await page.evaluate(function (v) {
            const b = document.querySelector('#view-' + v + ' [data-page-help]');
            const last = window.__speech.spoken[window.__speech.spoken.length - 1] || {};
            return {
              count: window.__speech.spoken.length, text: last.text, lang: last.lang, rate: last.rate, voice: last.voice,
              btnText: b ? (b.innerText || '').replace(/\s+/g, ' ').trim() : '', aria: b ? b.getAttribute('aria-label') : '',
              pressed: b ? b.getAttribute('aria-pressed') : '', cls: !!(b && b.classList.contains('is-reading')),
              speaking: readState.speaking, kind: readState.kind,
              others: document.querySelectorAll('[data-page-help].is-reading').length - (b && b.classList.contains('is-reading') ? 1 : 0)
            };
          }, view);
          ok(spoke && s1.count === before.n + 1 && s1.text === first, lang + ' ' + view + ': tapping must speak the first help line "' + first.slice(0, 70) + '…" (got ' + JSON.stringify((s1.text || '').slice(0, 70)) + ')');
          ok(s1.lang === VOICE_LANG[lang] && s1.rate === 0.9 && s1.voice === VOICE_LANG[lang], lang + ' ' + view + ': speech must use the ' + VOICE_LANG[lang] + ' voice at rate 0.9 (got ' + JSON.stringify([s1.lang, s1.rate, s1.voice]) + ')');
          ok(s1.btnText === words.stop && s1.aria === words.aria && s1.pressed === 'true' && s1.cls && s1.speaking === true && s1.kind === 'page-' + view, lang + ' ' + view + ': while speaking the button must show the stop icon/words "' + words.stop + '", aria-pressed true, and keep its aria-label (got ' + JSON.stringify(s1.btnText) + ')');
          ok(s1.others === 0, lang + ' ' + view + ': no other screen\'s help button may look active while ' + view + ' is speaking');

          // Press again: stops.
          const cBefore = await page.evaluate(function () { return window.__speech.cancelled; });
          await page.click('#view-' + view + ' [data-page-help]');
          await page.waitForTimeout(90);
          const s2 = await page.evaluate(function (v) {
            const b = document.querySelector('#view-' + v + ' [data-page-help]');
            return {
              count: window.__speech.spoken.length, cancelled: window.__speech.cancelled,
              btnText: b ? (b.innerText || '').replace(/\s+/g, ' ').trim() : '', pressed: b ? b.getAttribute('aria-pressed') : '',
              cls: !!(b && b.classList.contains('is-reading')), speaking: readState.speaking, kind: readState.kind
            };
          }, view);
          ok(s2.count === before.n + 1 && s2.cancelled > cBefore && s2.speaking === false && s2.kind === null, lang + ' ' + view + ': pressing the button again must stop speech without starting a new line');
          ok(s2.btnText === words.btn && s2.pressed === 'false' && !s2.cls, lang + ' ' + view + ': after stopping, the button must return to the speaker icon and words "' + words.btn + '"');

          // Tap again, then leave the screen: speech must stop.
          await page.click('#view-' + view + ' [data-page-help]');
          await poll(page, function (n) { return window.__speech.spoken.length > n; }, before.n + 1, 1200);
          const cBefore2 = await page.evaluate(function () { return window.__speech.cancelled; });
          const nextView = VIEWS[(VIEWS.indexOf(view) + 1) % VIEWS.length];
          await gotoView(page, nextView);
          await page.waitForTimeout(60);
          const s3 = await page.evaluate(function (v) {
            const cur = document.querySelector('#view-' + v + ' [data-page-help]');
            return {
              cancelled: window.__speech.cancelled, speaking: readState.speaking, kind: readState.kind,
              allBtn: document.querySelectorAll('[data-page-help].is-reading').length,
              curText: cur ? (cur.innerText || '').replace(/\s+/g, ' ').trim() : '', curPressed: cur ? cur.getAttribute('aria-pressed') : ''
            };
          }, nextView);
          ok(s3.cancelled > cBefore2 && s3.speaking === false && s3.kind === null && s3.allBtn === 0, lang + ' ' + view + ' -> ' + nextView + ': leaving the screen must stop its help and clear every active button');
          ok(s3.curText === words.btn && s3.curPressed === 'false', lang + ' ' + nextView + ': the screen you arrive on must show "' + words.btn + '" and be unpressed');
          aRec.views[view].speech = { firstLine: s1.text, voice: s1.lang, rate: s1.rate, stopWord: s1.btnText, stoppedOnSecondTap: s2.speaking === false, restored: s2.btnText, stoppedOnLeave: s3.speaking === false };
          await page.evaluate(function () { window.__speech.hold = false; });
        }
        saveAudit();

        // Full playback on Home: every line in order, then the button resets.
        await gotoView(page, 'home');
        await page.evaluate(function () { window.__speech.hold = false; window.__speech.spoken.length = 0; window.__speech.cancelled = 0; });
        await page.click('#view-home [data-page-help]');
        const homeLines = expectedLines(lang, 'home');
        const done = await poll(page, function () { return readState.speaking === false && window.__speech.spoken.length >= 1; }, null, 3000);
        await page.waitForTimeout(80);
        const full = await page.evaluate(function () {
          const b = document.querySelector('#view-home [data-page-help]');
          return { texts: window.__speech.spoken.map(function (s) { return s.text; }), speaking: readState.speaking, btnText: (b.innerText || '').replace(/\s+/g, ' ').trim(), pressed: b.getAttribute('aria-pressed'), cls: b.classList.contains('is-reading') };
        });
        ok(done && full.texts.length === homeLines.length && full.texts.every(function (t, i) { return t === homeLines[i]; }) && full.speaking === false, lang + ' home: a full playback must read all ' + homeLines.length + ' lines in order and finish cleanly (got ' + JSON.stringify(full.texts.map(function (t) { return t.slice(0, 24); })) + ')');
        ok(full.btnText === words.btn && full.pressed === 'false' && !full.cls, lang + ' home: after finishing, the button must return to "' + words.btn + '"');
        aRec.fullPlayback = { lines: full.texts.length, ok: full.speaking === false };

        // No-voice fallback in the browser: Easy text panel with its labelled Close button.
        await page.evaluate(function () { window.__speech.clear(); window.__speech.spoken.length = 0; });
        await page.click('#view-home [data-page-help]');
        await page.waitForTimeout(200);
        const fb = await page.evaluate(function () {
          const panel = document.getElementById('easyRead');
          const close = document.getElementById('easyReadClose');
          const label = close ? close.querySelector('.icon-btn-label') : null;
          const r = close ? close.getBoundingClientRect() : null;
          const items = Array.prototype.slice.call(document.querySelectorAll('#easyReadList li')).map(function (li) { return li.textContent; });
          return {
            open: !!panel && !panel.hidden, note: document.getElementById('easyReadNote').textContent, items: items,
            closeText: close ? (close.innerText || '').replace(/\s+/g, ' ').trim() : '', closeLabel: label ? label.textContent.trim() : '',
            closeAria: close ? close.getAttribute('aria-label') : '', closeH: r ? Math.round(r.height) : 0, closeRight: r ? Math.round(r.right) : -1, vw: window.innerWidth,
            closeClipped: !!(label && label.scrollWidth > label.clientWidth + 1),
            spoken: window.__speech.spoken.length, speaking: readState.speaking, btnText: (document.querySelector('#view-home [data-page-help]').innerText || '').replace(/\s+/g, ' ').trim()
          };
        });
        const noVoiceNote = tOf(lang, 'read.noVoice').split('{lang}').join(NATIVE[lang]);
        aRec.fallback = fb;
        ok(fb.open && fb.note === noVoiceNote && fb.spoken === 0 && fb.speaking === false, lang + ': with no voice for ' + lang + ', tapping help must open Easy text with the plain note (got ' + JSON.stringify(fb.note) + ')');
        ok(fb.items.length === homeLines.length && fb.items.every(function (t, i) { return t === homeLines[i]; }), lang + ': Easy text must list the same ' + homeLines.length + ' help lines that would be spoken');
        ok(fb.btnText === words.btn, lang + ': the help button must stay "' + words.btn + '" when Easy text opens instead of speech');
        ok(fb.closeText === words.readClose && fb.closeLabel === words.readClose && fb.closeAria === words.readClose, lang + ': the Easy text Close button must show the word "' + words.readClose + '" and use it as aria-label (got ' + JSON.stringify(fb.closeText + ' / ' + fb.closeAria) + ')');
        ok(fb.closeH >= 48 && fb.closeRight <= fb.vw + 1 && !fb.closeClipped, lang + ': the Easy text Close button must be at least 48px tall and fit on screen (' + fb.closeH + 'px)');
        await probeOk(page, lang + ' home + Easy text');
        await page.click('#easyReadClose');
        await page.waitForTimeout(80);
        const closed = await page.evaluate(function () { return { hidden: document.getElementById('easyRead').hidden, speaking: readState.speaking }; });
        ok(closed.hidden === true && closed.speaking === false, lang + ': tapping the labelled Close button must close the Easy text panel');
        await page.evaluate(function () { window.__speech.restore(); });

        // Language picker close button shows the word too.
        await page.click('#langToggle');
        await page.waitForSelector('#langModal:not([hidden])', { timeout: 4000 });
        await page.waitForTimeout(80);
        const lp = await page.evaluate(function () {
          const btn = document.getElementById('langClose');
          const label = btn ? btn.querySelector('.icon-btn-label') : null;
          const r = btn ? btn.getBoundingClientRect() : null;
          return {
            text: btn ? (btn.innerText || '').replace(/\s+/g, ' ').trim() : '', labelText: label ? label.textContent.trim() : '',
            aria: btn ? btn.getAttribute('aria-label') : '', svg: !!(btn && btn.querySelector('svg')),
            h: r ? Math.round(r.height) : 0, w: r ? Math.round(r.width) : 0, right: r ? Math.round(r.right) : -1, left: r ? Math.round(r.left) : -1, vw: window.innerWidth,
            clipped: !!(label && label.scrollWidth > label.clientWidth + 1)
          };
        });
        aRec.langPicker = lp;
        ok(lp.text === words.close && lp.labelText === words.close && lp.svg, lang + ': the language picker Close button must show the X icon and the word "' + words.close + '" (got ' + JSON.stringify(lp.text) + ')');
        ok(lp.aria === words.close, lang + ': the language picker Close button aria-label must be "' + words.close + '"');
        ok(lp.h >= 48 && lp.w >= 48 && lp.left >= 0 && lp.right <= lp.vw + 1 && !lp.clipped, lang + ': the language picker Close button must be at least 48px and fit inside the screen (' + lp.w + 'x' + lp.h + ')');
        await probeOk(page, lang + ' language picker');
        await page.click('#langClose');
        await page.waitForTimeout(80);
        const lpClosed = await page.evaluate(function () { return document.getElementById('langModal').hidden; });
        ok(lpClosed === true, lang + ': tapping the labelled Close button must close the language picker');
        saveAudit();
        ok(clean(l), lang + ': no console errors, page errors or failed requests (' + logText(l) + ')');
      } catch (e) {
        ok(false, lang + ': browser flow threw: ' + String(e && e.message ? e.message : e).slice(0, 240));
      }
      await ctx.close();
      saveAudit();
    }

    /* ---------- B. 768 px and desktop (1280 px) ---------- */
    for (const width of [768, 1280]) {
      section('width-' + width);
      const ctx = await newCtx(width);
      const page = await ctx.newPage();
      page.setDefaultTimeout(6000);
      await page.addInitScript(mockSpeech);
      const l = logs(page);
      try {
        await page.goto(BASE, { waitUntil: 'load' });
        await startEn(page);
        for (const view of VIEWS) {
          await gotoView(page, view);
          await probeOk(page, 'en ' + view + ' @' + width);
          const b = await page.evaluate(helpBtnInfo, { view: view });
          ok(b.count === 1 && b.visible && b.text === WORDS.en.btn && b.aria === WORDS.en.aria && b.h >= 48 && b.left >= 0 && b.right <= width + 1, 'width ' + width + ' ' + view + ': the "Hear this page" button must be visible, labelled and inside the screen (' + b.w + 'x' + b.h + ')');
        }
        await openTab(page, 'home');
        await page.evaluate(function () { window.__speech.hold = true; });
        await page.click('#view-home [data-page-help]');
        const started = await poll(page, function () { return window.__speech.spoken.length === 1; }, null, 1500);
        ok(started && (await page.evaluate(function () { return window.__speech.spoken[0].text; })) === expectedLines('en', 'home')[0], 'width ' + width + ': tapping on Home must speak the first home help line');
        await openTab(page, 'about');
        await page.waitForTimeout(100);
        const wStop = await page.evaluate(function () { return { speaking: readState.speaking, kind: readState.kind, active: document.querySelectorAll('[data-page-help].is-reading').length }; });
        ok(wStop.speaking === false && wStop.kind === null && wStop.active === 0, 'width ' + width + ': leaving Home must stop the help speech');
        await probeOk(page, 'en about @' + width + ' after stopping');
        audit.widths[width] = { checked: true };
        saveAudit();
        ok(clean(l), 'width ' + width + ': no console errors, page errors or failed requests (' + logText(l) + ')');
      } catch (e) {
        ok(false, 'width ' + width + ': browser flow threw: ' + String(e && e.message ? e.message : e).slice(0, 240));
      }
      await ctx.close();
    }
    await server.stop();
  } finally {
    await browser.close();
    await server.stop();
  }
  out.info.browserSeconds = Math.round((Date.now() - t0) / 50) / 20;
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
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
  console.log('r15-check: ' + out.passed + '/' + out.checks + ' passed, ' + out.failures.length + ' failed');
  for (const k of Object.keys(out.sections)) console.log('  ' + k + ': ' + out.sections[k].passed + '/' + out.sections[k].checks);
  if (out.skipped.length) console.log('  skipped: ' + out.skipped.join('; '));
  if (out.failures.length) {
    console.log('FAILURES:');
    out.failures.slice(0, 60).forEach(function (f) { console.log('  - ' + f); });
  }
  if (!argv.out) console.log('info: ' + JSON.stringify(out.info));
  process.exit(out.failures.length ? 1 : 0);
})();

