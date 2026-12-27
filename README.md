# InfoCalc

[![CI](https://github.com/nrdbns/infocalc_app/actions/workflows/ci.yml/badge.svg)](https://github.com/nrdbns/infocalc_app/actions/workflows/ci.yml)
[![Latest Release](https://img.shields.io/github/v/release/nrdbns/infocalc_app)](https://github.com/nrdbns/infocalc_app/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

InfoCalc is an offline-first Android app and Progressive Web App (PWA) for calculating Algerian LMD university semester averages, UE credits, and annual verdicts. It supports **French**, **English**, and **Arabic (RTL)**.

## Download & Use

### Android (APK)

1. Download the latest `.apk` file from [GitHub Releases](https://github.com/nrdbns/infocalc_app/releases/latest).
2. Open the downloaded APK on your Android phone and confirm installation.
3. The app works completely offline and checks GitHub Releases on startup (without blocking launch) to notify you when a newer version is available.

### iPhone, iPad & Desktop (Web App / PWA)

- **Open online**: [https://nrdbns.github.io/infocalc_app/](https://nrdbns.github.io/infocalc_app/)
  - **iPhone / iPad (Safari)**: tap **Share** → **Add to Home Screen**.
  - **Desktop / Android Chrome / Edge**: click **Install** in the address bar or browser menu.
  - Once installed, the app runs offline via its Service Worker cache.
- **Self-host / Offline Archive**: download `InfoCalc-web-*.zip` from [GitHub Releases](https://github.com/nrdbns/infocalc_app/releases/latest) and deploy the extracted files to any static host (Cloudflare Pages, Netlify, Vercel, or GitHub Pages).

## Features & LMD Calculation Rules

- **Exact LMD rules**:
  - Empty grade inputs count as `0`, displaying `--` until at least one grade is entered.
  - Module, UE, semester, and annual averages are rounded to 2 decimal places (`round2`) before comparisons against `10.00`.
  - Credit compensation: semester average `>= 10.00` awards all semester credits; otherwise UE average `>= 10.00` awards all UE credits; otherwise passed modules (`>= 10.00`) award their individual credits.
  - Annual average and verdict (`ADMIS`, `DETTES`, `AJOURNÉ`) appear once both semesters have at least one grade; otherwise the status stays `En attente`.
- **Dynamic evaluation schemes**: supports `ex`, `td`, `tp`, `cc`, and `jury` weights plus optional per-module `TP` toggles.
- **PDF & Share**: exports an A4 PDF transcript (`jsPDF` + native Android share sheet) and copies plain-text summaries.
- **Local privacy**: zero backend, zero tracking — all grades, language, and theme settings stay in local device storage.

## Supported Curricula

| Department | Cycle | Programs |
| --- | --- | --- |
| Computer Science (`Informatique`) | Licence | `L1` (`S1`/`S2`), `L2` (`S3`/`S4`), `L3` (`S5`/`S6`, SI) |
| Computer Science (`Informatique`) | Master | `M1` (`S1`/`S2`) & `M2` (`S3`/`S4`) — `IA`, `Sécurité Informatique (SI)`, `ISI` |
| Other Departments | Licence / Master | Listed as `Coming soon` placeholders — [request a curriculum](../../issues/new?template=curriculum_request.yml) |

## Screenshots

> Place screenshots in `docs/screenshots/` (`selector.png`, `calculator.png`, `result.png`) and embed them here:
>
> - Program selector (`docs/screenshots/selector.png`)
> - Semester calculator (`docs/screenshots/calculator.png`)
> - Annual summary & PDF export (`docs/screenshots/result.png`)

---

## Development & Building from Source

### Prerequisites

- Node.js 20+ and `npm`
- For Android APK builds only: Java 21 JDK and Android SDK (`ANDROID_HOME`)

### Setup & Commands

```bash
git clone https://github.com/nrdbns/infocalc_app.git
cd infocalc_app
npm ci
npm run dev
```

```bash
npm run lint          # ESLint check
npm run format:check  # Prettier formatting check
npm test              # Vitest unit & jsdom integration tests
npm run build         # Production PWA build -> dist/
npm run web:build     # Standalone static website -> WebsiteVersion/
```

### Android APK Build

```bash
# Debug APK -> InfoCalc.apk
npm run apk:build

# Signed Release APK -> InfoCalc-release.apk
keytool -genkeypair -v -keystore android/app/infocalc-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias infocalc
cp android/keystore.properties.example android/keystore.properties
# Edit android/keystore.properties with your keystore passwords
npm run apk:release
```

`android/app/build.gradle` reads `versionName` and computes `versionCode` from `package.json`. Keep `android/keystore.properties` and `*.jks` untracked.

### Project Structure

```text
.
├── .github/                  # CI, GitHub Pages, Release workflows, issue/PR templates
├── android/                  # Capacitor Android wrapper
├── docs/screenshots/         # README screenshot assets
├── public/                   # Static icons and favicon
├── src/
│   ├── data/                 # Curriculum definitions and registry
│   ├── engine/               # Pure LMD calculation engine and tests
│   ├── i18n/                 # French, English, and Arabic translations
│   ├── styles/               # Tailwind entry and custom CSS rules
│   ├── ui/                   # Screen modules, PDF export, and UI tests
│   ├── updates/              # Semver, GitHub release check, and bundled changelog
│   ├── main.js               # App bootstrap and route mounting
│   ├── router.js             # Hash router (#/select, #/calc/<id>, #/result/<id>)
│   ├── store.js              # localStorage wrapper with in-memory fallback
│   └── version.js            # Build-time version exported from package.json
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
└── package.json
```

## Contributing & License

See [CONTRIBUTING.md](CONTRIBUTING.md) and [src/data/COLLECTION_TEMPLATE.md](src/data/COLLECTION_TEMPLATE.md) for adding curricula or submitting pull requests.

Licensed under the [MIT License](LICENSE).
