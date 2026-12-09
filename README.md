# PromptDeck

Offline Android app for prompt presets. Pick a preset, flip its options, add a reference photo, copy or share the finished prompt. It never generates images and never goes online.

## Run it

```
npm install
npm run dev        # web dev server
npm test           # unit tests (vitest)
npm run typecheck  # tsc --noEmit
npm run build      # licenses + config sync + typecheck + vite build
npx cap sync android
```

Android build steps are in `BUILD_APK_AR.md`. Decisions and open items are in `NOTES.md`, per-task history in `PROGRESS.md`.

## Layout

```
src/config.ts        app name, id, version, copyright
src/core/            types, optionParser, compile, storage, backup, faces, detect, photo
src/theme/           tokens, glass, backgrounds, motion, ThemeProvider, Background
src/screens/         Library, Editor, Composer, Settings, Appearance
src/components/      PresetTile, OptionControl, ImagePanel, Sheet, Slider, Switch, icons
src/i18n/            index.ts + locales/{ar-EG,en,de,fr,ja,zh-Hans,ru}.json
src/seed/            game_cover.txt (the Universal Game Cover prompt) + test fixture
public/models/       face-api weights (tiny detector + age/gender)
```

## Add a background artwork

Drop a 1080 × 2340 WebP (400 KB or less) into `src/assets/backgrounds/` and add one line to `backgrounds.ts` with its palette.
