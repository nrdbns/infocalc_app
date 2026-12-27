# Changelog

All notable changes to InfoCalc are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/).

## [1.1.0] - 2026-12-27

### Added

- Master Computer Science curricula for M1 and M2 (`IA`, `Sécurité Informatique`, `ISI`).
- Updated Licence L1, L2, and L3-SI curricula for the 2026-2027 academic year.
- Unified semantic versioning from `package.json` across Vite (`__APP_VERSION__`) and Android Gradle (`versionName` and `versionCode`).
- Non-blocking GitHub Release update check on Android startup (`nrdbns/infocalc_app`) and one-time bundled "What's New" modal on upgrade.
- Loading and error feedback states for PDF export and summary sharing.
- ESLint and Prettier configuration with `npm run lint` and `npm run format:check`.

### Fixed

- Included Master specialty track name in exported PDF titles.
- Preserved per-evaluation focus border colors (`EX`, `TD`, `TP`, `CC`, `JURY`) after invalid grade recovery.

## [1.0.0] - 2026-12-12

### Added

- Offline-first Progressive Web App and Capacitor Android wrapper for Algerian LMD grade calculation.
- Licence Informatique (`L1`, `L2`, `L3-SI`) calculation engine with 2-decimal rounding, UE/semester credit compensation, optional `TP` toggles, and `ADMIS` / `DETTES` / `AJOURNÉ` verdicts.
- Annual summary view with gauge, semester transcript breakdown, `jsPDF` export, share sheet support, `localStorage` persistence, dark/light themes, and French/English/Arabic (RTL) localization.
