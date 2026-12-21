# Mavuno — what changed since project import (Rounds 9–13)

One line per file, newest round first inside each section. The workspace has no git history, so this list was compiled from the Round 9–13 notes in `download/README.md`, the check scripts and the files themselves.

**Summary:** 10 new files (plus 10 Round 13 screenshots in `reports/playtests/round13/`), 13 changed files, **0 deleted files**.

## New files

| File | Round | Why it exists |
|---|---|---|
| `EXPORT.md` | 13 | This export list: every file added, changed or deleted since import. |
| `reports/playtests/round13-audit.json` | 13 | Raw results of the phone-width (360×640) end-to-end audit in all 7 languages: welcome, every view, translations, overflow, tap targets, dates, price/post saving, sharing, helplines, install tip, offline save and sync. |
| `reports/playtests/round13/01-welcome-en.png` | 13 | Screenshot: welcome screen, English, phone width. |
| `reports/playtests/round13/02-home-en.png` | 13 | Screenshot: Home, English. |
| `reports/playtests/round13/02-home-so.png` | 13 | Screenshot: Home, Somali (draft notice and draft bar at phone width). |
| `reports/playtests/round13/03-prices-en.png` | 13 | Screenshot: Prices, English. |
| `reports/playtests/round13/03-prices-sw.png` | 13 | Screenshot: Prices, Kiswahili. |
| `reports/playtests/round13/03-prices-so.png` | 13 | Screenshot: Prices, Somali. |
| `reports/playtests/round13/04-about-en.png` | 13 | Screenshot: About with the install tip, English. |
| `reports/playtests/round13/04-about-so.png` | 13 | Screenshot: About, Somali. |
| `reports/playtests/round13/06-prices-offline-en.png` | 13 | Screenshot: price saved offline with the fixed "Saved on this phone, not sent yet" label. |
| `reports/playtests/round13/07-surplus-share-en.png` | 13 | Screenshot: Surplus "Share whole list" panel with WhatsApp, SMS, copy and QR code. |
| `scripts/r9-check.js` | 9 | Dependency-free check for Round 9: snapshot invariants, translation keys, read-aloud/share strings, sandbox tests of the new home, easy-text panel and share texts, offline file and README checksum. |
| `scripts/r10-check.js` | 10 | Dependency-free check for Round 10: draft-language notice, draft bar, About notice, reviewer list, cache, offline hash and unchanged WFP data. |
| `reports/draft-review-round10.md` | 10 | Reviewer list of the Round 10 strings that still need a fluent speaker's check in the five draft languages (and Kiswahili). |
| `scripts/r11-check.js` | 11 | Dependency-free check for Round 11: PWA manifest and icons, CSP, two deferred scripts, service worker shell, lazy `lang-packs.js`, install tip, offline queue and labels, APK notes, offline file under 600 KB. |
| `lang-packs.js` | 11 | The five draft-language packs moved out of `app.js`; fetched only when a draft language is chosen so first load is about 34% smaller. Also holds `DRAFT_REVIEW_ROUND11`. Required next to `app.js` and inlined by `scripts/build_offline.py`. |
| `reports/draft-review-round11.md` | 11 | Reviewer list of the eight new Round 11 UI strings (install tip, offline queue label, language load error) in the five draft languages. |
| `scripts/r12-check.js` | 12 | Check for Round 12: snapshot dates and every price row, the "as of" date wiring, helpline entries and README notes; with network it fetches HDX metadata/CSVs and the four official helpline pages (`--offline` skips the network part). |
| `reports/price-check-round12.md` | 12 | Record of the 21 December 2026 check: source pages, Kenya CSV URL and row count, all 300 snapshot rows traced to source rows, helpline pages verified, nothing removed or changed. |

(The temporary Round 13 audit script `scripts/tmp-r13-e2e.js` was used to produce the `round13` records and then deleted, so it is not part of the export.)

## Changed files

| File | Rounds | Why it changed |
|---|---|---|
| `styles.css` | 9, 10, 11, 13 | R9: 19px body text, 48px controls, 64px main Home button, 52px Listen buttons, darker WhatsApp green, wrapping share rows. R10: draft notice, draft bar and About notice styles. R11: install tip, `.offline-pill` / `.offline-pill-small` offline labels. R13: `.offline-pill` changed from a 999px pill to a 14px rounded rectangle (padding 4px 12px) so the two-line "Saved on this phone, not sent yet" label at 360 px is no longer clipped by the border. |
| `sw.js` | 9, 10, 11, 13 | R9: cache bumped to `mavuno-v10`. R10: cache bumped again. R11: cache `mavuno-v12` with 11 app-shell files (adds `./lang-packs.js`). R13: cache bumped to `mavuno-v13` so phones that installed earlier (cache-first worker) fetch the fixed `styles.css`; same 11 files. |
| `scripts/update_prices.py` | 13 | Rewritten: writes the full three-country `PRICE_SNAPSHOTS` object (`ke`, `et`, `mw`) plus `PRICE_SNAPSHOT = PRICE_SNAPSHOTS.ke` and stops with an error if a country is missing (it could drop Ethiopia and Malawi before). New options: cache folder, `--offline`, `--out`, `--retrieved YYYY-MM-DD`, `--check`. Verified byte-identical to `prices-snapshot.js`. |
| `download/mavuno-offline.html` | 9, 10, 11, 13 | One-file app rebuilt after each app change. R9: 504,030 bytes. R11: 539,913 bytes (now inlines `lang-packs.js`). R13: 540,068 bytes, SHA-256 `4612837f85bfa8e98e595227fa97c56db572abc9ae709553c6ba3b08f612e73f` (fixed `.offline-pill` CSS). Unchanged in R12. |
| `download/Mavuno.apk` | — | **Not changed since import.** Still the Round 8 build (164,745 bytes, SHA-256 `fabbf6dd9d697d5fe8139798606be68dbf5dbefc72956443465555a03eb8c912`); no JDK/Android SDK in this workspace to rebuild it. Embedded offline file is the older Round 8 copy. |
| `download/README.md` | 9, 10, 11, 12, 13 | Kept current every round: size and SHA-256 table, checksum block (now "final build, Round 13"), Round 9/11/12/13 change notes, honest limits, and rebuild-from-source steps (Round 13 documents the new `update_prices.py` options and `--check`). |
| `app.js` | 9, 10, 11 | R9: simpler Home, read-aloud with easy-text fallback, one-tap WhatsApp/SMS price sharing, month card and price view wording. R10: draft-language notice, draft bar, About notice and `DRAFT_REVIEW_ROUND10` keys. R11: install tip, offline queue (`mavuno.v1.queue`) with pending labels, lazy loading of `lang-packs.js` (draft packs moved out; 391,348 → 233,590 bytes). Not changed in R12 or R13. |
| `index.html` | 9, 10, 11 | R9: new Home layout, easy-text panel, Listen buttons, source links. R10: draft notice dialog and draft bar markup. R11: install-tip boxes on Home and About, stricter CSP with `manifest-src`/`worker-src`, only two deferred scripts (`prices-snapshot.js`, `app.js`), `lang-packs.js` no longer loaded up front. Not changed in R12 or R13. |
| `scripts/build_offline.py` | 11 | Also inlines `lang-packs.js` into the one-file HTML (and its CSP/links for the standalone file), so draft languages work from `file://`. |
| `scripts/r8-check.js` | 9, 11 | R9: browser section now skips cleanly with a note when `.test-tools` (Playwright) is absent while snapshot and download checks still run. R11 follow-up: `setLang` helper clicks the draft notice "OK" button so draft languages can be selected in the browser test. |
| `scripts/r9-check.js` | 13 | Service-worker cache expectation updated from `mavuno-v12` to `mavuno-v13`. |
| `scripts/r10-check.js` | 13 | Service-worker cache expectation updated from `mavuno-v12` to `mavuno-v13`. |
| `scripts/r11-check.js` | 13 | Expects cache `mavuno-v13`; accepts the README checksum heading `(final build, Round 13)`; reads the current offline size and SHA-256 from the README Round 13 section while still requiring the Round 11 notes to mention `mavuno-v12` and `129,602`. |

## Deleted files

**None.** No file that existed at project import was removed in Rounds 9–13.

The only files removed were temporary test helpers created during this work: the Round 13 audit script `scripts/tmp-r13-e2e.js`, and `.test-tools/` / `node_modules/` browser-test installs that were never part of the workspace (they are listed in `.gitignore` and only exist inside throwaway Linux check jobs).

## Not listed (cannot be confirmed from workspace records)

There is no git history in this workspace. These files are used by the app and covered by the Round 11 checks, but the notes do not say they changed in Rounds 9–13, and the Round 8/9 notes mention "10 app-shell files" which matches the manifest and four icons already being cached, so they are treated as unchanged:

- `manifest.webmanifest` — PWA install metadata (name, `./` start and scope, standalone, colours, 192 + 512 any and 512 maskable icons).
- `icons/favicon.svg`, `icons/icon-192.png`, `icons/icon-512.png`, `icons/apple-touch-icon.png` — app icons.
- `scripts/make_icons.py`, `vercel.json`, `.gitignore`, `.vercelignore` — build/cache helper and hosting config; no Round 9–13 change recorded.

`prices-snapshot.js` (11,913 bytes, SHA-256 `4807df7207fa7e9dff192745e674498e38e797618a149692577b50467b6fb1fc`) was **not changed** in Rounds 9–13: it still holds the 20 December 2026 retrieval of the WFP data dated 15 November 2026. Round 12 re-checked it and Round 13 confirmed the rewritten `scripts/update_prices.py` regenerates it byte-for-byte.

## Quick check list for the exported copy

```bash
node scripts/r9-check.js
node scripts/r10-check.js
node scripts/r11-check.js
node scripts/r12-check.js --offline     # add no flag for the live HDX + helpline check
python3 scripts/update_prices.py --check   # online; exit 0 means prices-snapshot.js matches the source
python3 scripts/build_offline.py          # rebuild once more if anything in the app changes
```
