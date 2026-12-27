# InfoCalc

InfoCalc is an offline-first Progressive Web App (PWA) and Android application for calculating Algerian LMD university semester averages, UE credits, and annual verdicts. It supports French, English, and Arabic (RTL).

## What It Does

- Computes module, UE, semester, and annual averages using Algerian LMD rules:
  - Empty grade inputs count as `0`, and `--` is shown until at least one grade is entered.
  - Averages are rounded to 2 decimal places (`round2`) before comparisons against `10.00`.
  - Credit compensation: semester average `>= 10.00` awards all semester credits; otherwise UE average `>= 10.00` awards all UE credits; otherwise passed modules (`>= 10.00`) award their individual credits.
  - Annual average and verdict (`ADMIS`, `DETTES`, `AJOURNÉ`) are calculated only once both semesters have at least one entered grade (otherwise `En attente`).
- Supports dynamic evaluation schemes (`ex`, `td`, `tp`, `cc`, `jury`) and per-module optional `tp` toggles.
- Runs completely locally with `localStorage` persistence, self-hosted fonts (`Outfit`, `Manrope`, `Cairo`), inline SVG icons, and Workbox service worker precaching.
- Exports A4 PDF transcripts via `jsPDF` (including Android share sheet integration) and copies text summaries to the clipboard or Web Share API.
- Checks for new GitHub Releases (`nrdbns/infocalc_app`) on Android startup without blocking launch or requiring a token, and displays bundled "What's New" notes once after an upgrade.

## Supported Curricula

- **Computer Science (`Informatique`)**:
  - **Licence**: `L1` (`S1`/`S2`), `L2` (`S3`/`S4`), `L3` (`S5`/`S6`, SI)
  - **Master**: `M1` (`S1`/`S2`) and `M2` (`S3`/`S4`) for `IA`, `Sécurité Informatique (SI)`, and `ISI`
- Other departments (`Mathématiques`, `Autres départements`) are listed as placeholders (`coming_soon`).

## Screenshots

> Add screenshots under `docs/screenshots/` (`selector.png`, `calculator.png`, `result.png`) and link them here:
>
> - Selector screen (`docs/screenshots/selector.png`)
> - Semester calculator (`docs/screenshots/calculator.png`)
> - Annual result & PDF export (`docs/screenshots/result.png`)

## Project Structure

```text
.
├── android/                  # Capacitor Android wrapper project
├── docs/screenshots/         # README screenshot assets
├── public/                   # Static icons and favicon
├── src/
│   ├── data/                 # Curriculum definitions and registry
│   ├── engine/               # Pure LMD calculation engine and unit tests
│   ├── i18n/                 # French, English, and Arabic translations
│   ├── styles/               # Tailwind entry and custom CSS rules
│   ├── ui/                   # Screen modules, PDF export, and UI tests
│   ├── updates/              # Semver, GitHub release check, and bundled changelog
│   ├── main.js               # App bootstrap and route mounting
│   ├── router.js             # Hash router (#/select, #/calc/<id>, #/result/<id>)
│   ├── store.js              # localStorage wrapper with in-memory fallback
│   └── version.js            # Build-time version exported from package.json
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```

## Prerequisites

- Node.js 20+ and `npm`
- For Android APK builds only: Java 21 JDK and Android SDK (`ANDROID_HOME`)

## Local Development

```bash
git clone https://github.com/nrdbns/infocalc_app.git
cd infocalc_app
npm ci
npm run dev
```

## Testing & Quality Checks

```bash
npm run lint          # ESLint check
npm run format:check  # Prettier formatting check
npm test              # Vitest unit & jsdom integration tests
```

## Building

### Web / PWA Build

```bash
npm run build         # Builds production bundle to dist/
npm run preview       # Previews dist/ locally
npm run web:build     # Builds standalone static PWA to WebsiteVersion/
npm run web:preview   # Previews WebsiteVersion/ locally
```

The `WebsiteVersion/` folder (and `dist/`) contains a static PWA with hash routing (`#/...`) that can be deployed to Cloudflare Pages, Netlify, Vercel, or GitHub Pages without server rewrite rules.

### Android APK Build

1. Debug APK (local testing only, outputs `InfoCalc.apk`):

```bash
npm run apk:build
```

2. Signed Release APK (outputs `InfoCalc-release.apk`):

```bash
keytool -genkeypair -v -keystore android/app/infocalc-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias infocalc
cp android/keystore.properties.example android/keystore.properties
# Edit android/keystore.properties with your keystore passwords
npm run apk:release
```

`android/app/build.gradle` reads `versionName` and computes `versionCode` automatically from `package.json`. Keep `android/keystore.properties` and `*.jks` untracked.

## Adding a Curriculum

InfoCalc is data-driven. See [src/data/COLLECTION_TEMPLATE.md](src/data/COLLECTION_TEMPLATE.md) for the exact file schema and validation rules (`npm test` validates all curriculum files automatically via `src/data/data.test.js`).

## License

Licensed under the [MIT License](LICENSE).
