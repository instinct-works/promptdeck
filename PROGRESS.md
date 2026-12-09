# PROGRESS

Every task ends with `npm run typecheck`, `npm test` and `npm run build` passing.

## Task 1 — skeleton, storage, i18n, shell

Vite + React + TS project, `typecheck`/`test`/`build` scripts. Settings in Preferences, presets in `Data/presets.json` via temp file + rename, localStorage on the web. Seven locale files (ar-EG, en, de, fr, ja, zh-Hans, ru), English fallback, device language on first launch, instant switch with `<html lang>` and `dir` (rtl only for ar-EG). Inter + Cairo bundled, CJK left to system fonts. Floating glass bottom bar, screen stubs, Composer/Editor open as full-screen layers.
Checks: 125 keys × 7 languages, key parity and Western digits in ar-EG covered by tests.

## Task 2 — appearance engine

`theme/tokens.ts`, `glass.ts`, `backgrounds.ts`, `ThemeProvider`. Light/Dark tokens as specified, three palettes, custom-photo palette extraction, five glass styles with the exact numbers, fine-tune overrides, CSS variables on `:root`, one `.glass` class, grain from a bundled PNG. Backgrounds: `starry-swirl` (canvas flow field at half scale, 30 fps cap), `starry-still`, `boreas-wind` (12 petals), `le-reve-shapes`. Scrim 35% dark / 35% white. Cross-fade 300 ms on background and mode change.
Note: dynamic colors and app icon switching skipped, see NOTES.md.

## Task 3 — library and preset buttons

Two-column grid (wide spans two, large spans two rows), pinned first then order, search, category chips, long-press menu (Edit / Duplicate / Pin / Delete), edit mode with ±1.2° wiggle, `Reorder` drag, delete with a 6 s undo snackbar, floating + that pastes or writes a prompt, empty state. Editor: title, 66-icon searchable grid plus emoji field, colour swatches plus custom hex, size, style, category, monospace prompt area, live detected-options list with rename, adults-only and dependency link. Seed preset created on first launch when `src/seed/game_cover.txt` is present.

## Task 4 — detection, compile, Composer

`core/optionParser.ts` (zone, control regex, hint on the next line or trailing, toggle/text/choice order, `or write` / `works only when` / `female only` / adults-only heuristics) and `core/compile.ts` (rewrites only control lines, keeps hints and body text, forces OFF on dependency and gate, adds the SUBJECT line, template tags). Composer: morphing header, image panel, option pills with spring knob and haptic, segmented choice with sliding highlight, floating-label text, locked state with one reason, hint sheet, collapsible live preview with 1.2 s highlight, sticky Copy/Share, last values per preset.
Checks: 20 parser/compile tests on the seed fixture, including the brief's compile case (only GAME, ALLURING_EXPRESSION and BODY_NOTES change).

## Task 5 — reference photo and detection

File input (`accept="image/*"`, multiple, no storage permission), up to 4 photos, first is main, object URLs revoked on unmount. `createImageBitmap` with `from-image`, 768 px copy for detection. `core/detect.ts` on `@vladmandic/face-api` with the tiny detector + age/gender model, retry at inputSize 608 / threshold 0.3, models bundled in `public/models`, MIT text in `licenses/`. `core/faces.ts` holds the swappable pure logic: largest face weighted to centre, 85% threshold, Auto/Man/Woman override, adult gate that an under-18 estimate cannot unlock. Share writes JPEG 0.92 to cache, shares text + file, deletes the file.
Checks: 10 unit tests (main face, threshold, gate). Manual five-photo test still to do on the phone.

## Task 6 — motion

`theme/motion.ts` with the exact springs, durations and ease. Tile press 0.97, tile→Composer shared element, sheets rise with `soft` over a fading scrim, toggle knob `snappy` with colour morph and light haptic, 300 ms theme cross-fade, 150 ms language fade, copy icon morphs to a check, required-field shake (±6 px, 220 ms), 1.2 s shimmer, `content-visibility: auto` on tiles, transform/opacity only, Motion setting Full / Reduced / Off defaulting to the device preference.

## Task 7 — data, about, licenses

Export to `.json` through the share sheet (download on the web), import with schema validation plus Merge or Replace, reset app. About: name, version, offline line, third-party list from `src/licenses.json` (built by `scripts/licenses.mjs` at build time), themes note.
Checks: export→import round-trip test, invalid file rejected, junk entries dropped.

## Task 8 — offline hardening and the Android platform

`npx cap add android`, app id and name from `src/config.ts` via `scripts/sync-config.mjs`, `webDir: dist`. INTERNET permission removed, `usesCleartextTraffic=false`. CSP in `index.html` (with `'unsafe-eval'` for tfjs only). Build output scanned: no remote hosts, only namespace and documentation strings. Edge-to-edge with safe-area insets, status bar follows the theme, Android back closes layers before exiting. APK not built here (no SDK / JDK 17+) — `BUILD_APK_AR.md` has the GUI steps.

## Task 9 — Appearance screen

Sits on the background, no app-bar fill. Header with back arrow and 28 sp title. Four glass cards at 16 dp margins, 12 dp gap, radius 28, padding 20, 1 dp edge. Mode pills (Light/Dark, primary fill, `onPrimary` text), divider, glass-buttons switch (default on), background description, 52×112 thumbnail scroller with a trailing + and the full-width photo button, five glass tiles with a live blurred pill preview and a fine-tune disclosure (blur, transparency, saturation, border, grain, corner radius, reset), footer with version and copyright, donate pill only when `config.donateUrl` is set. RTL mirrors the header arrow and row order; + stays last.
Checks: five visibly different tiles, changes apply live and persist.
