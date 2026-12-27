# InfoCalc

Offline-first Progressive Web App (PWA) for calculating Algerian LMD university semester averages, UE credits, and annual verdicts (**French**, **English**, and **Arabic** with full RTL support).

## Features

- **100% Static & Offline-Ready**: Self-hosted fonts (`Outfit`, `Manrope` with `tabular-nums`, `Cairo`), inline SVG icons, hash routing (`#/select`, `#/calc/<programId>`, `#/result/<programId>`), and Workbox service worker precaching via `vite-plugin-pwa`.
- **Exact LMD Calculation Rules**:
  - Empty inputs count as `0`, displaying `--` until at least one grade is entered.
  - Averages rounded to 2 decimal places (`round2`) before comparisons against `10.00`.
  - Semester and UE credit compensation (`>= 10` awards all semester credits; otherwise UE `>= 10` awards UE credits, else passed modules `>= 10`).
  - Annual average and verdict (`ADMIS`, `DETTES`, `AJOURNÉ`) are computed only once **both** semesters have at least one entered grade; otherwise the verdict remains `En attente`.
  - Supports dynamic evaluation schemes (`ex`, `td`, `tp`, `cc`, `jury`) and optional `tp.optional` toggles per module.
- **Themes & Accessibility**: Dark-first glassmorphism with Light theme support (`prefers-color-scheme` respected on first visit), keyboard arrow-key navigation across grade fields, inline validation, and `localStorage` persistence with safe fallbacks.

## Getting Started

### Prerequisites

- Node.js 18+ (tested with Node 20) and `npm`.

### Local Development

```bash
npm install
npm run dev
```

### Run Tests

```bash
npm test
```

Runs the calculation engine tests (`src/engine/calc.test.js`), UI/router unit tests (`src/ui/calculator.test.js`), registry & i18n tests (`src/data/registry.test.js`), curriculum data validation tests (`src/data/data.test.js`), and DOM UI integration tests (`src/ui/app.integration.test.js`).

### Production Build & Website Folder (`WebsiteVersion/`)

```bash
npm run build        # Builds to dist/ (used by Capacitor)
npm run web:build    # Builds ready-to-deploy static website to WebsiteVersion/
npm run web:preview  # Previews WebsiteVersion/ locally
```

The `WebsiteVersion/` folder contains a standalone, zero-backend static PWA build (`index.html`, `assets/`, `icons/`, `manifest.webmanifest`, `sw.js`) for iPhone, iPad, desktop, and any web browser. You can upload `WebsiteVersion/` directly to Cloudflare Pages, Netlify Drop, Vercel, or GitHub Pages.

---

## How to Test InfoCalc

1. **Automated Unit & UI Integration Tests**:
   ```bash
   npm test
   ```
   Verifies all LMD calculation formulas, rounding edge cases (`9.995`), Licence (`L1`/`L2`/`L3-si` 2026-2027) and Master (`IA`, `SI`, `ISI` M1/M2) data rules, registry availability, and DOM flows (Selector, Calculator, Result breakdown & PDF export, RTL Arabic, light/dark themes).
2. **Manual Browser & Mobile (375px) Testing**:
   ```bash
   npm run build
   npm run preview
   ```
   Open the preview URL (e.g. `http://localhost:4173`), open Chrome DevTools (`F12`), toggle **Device Toolbar** (`Ctrl+Shift+M`), and select **375px** width (e.g. iPhone SE / 375×812).
   - Check the L1 all-`10` scenario (`10.00` S1, `10.00` S2, `10.00` annual, `60/60` credits, `ADMIS`).
   - Toggle `FR → EN → AR` to test Arabic RTL layout and the theme button for Light/Dark modes.
3. **Offline PWA Testing**:
   - In DevTools → **Application** → **Service Workers**, confirm the service worker is `activated and running`.
   - In DevTools → **Network**, switch throttling to **Offline** and reload the page — the full app, fonts, icons, and saved grades load from cache without network access.

---

## How to Turn It Into an App (Installable PWA / Native Wrapper)

InfoCalc is already a full **Progressive Web App (PWA)** (`manifest.webmanifest` + Workbox service worker precaching all assets):

- **Android (Chrome / Edge / Samsung Internet)**: Deploy to HTTPS (e.g. Cloudflare Pages), open the URL, tap the browser menu (`⋮`) → **Install app** / **Add to Home screen**. It installs with the InfoCalc icon and opens fullscreen without browser bars, working completely offline.
- **iPhone / iPad (Safari)**: Open the deployed HTTPS URL in Safari → tap **Share** (`↑`) → **Add to Home Screen**.
- **Desktop (Chrome / Edge)**: Click the **Install InfoCalc** icon in the address bar (`⊕`).
- **Android `.apk` (Offline Bundled Capacitor App)**:
  The Android project is configured in `android/` via Capacitor (`capacitor.config.json`) with **no `INTERNET` permission** (100% offline).
  - **Debug build** (local testing only):
    ```bash
    npm run apk:build
    ```
    Output: `InfoCalc.apk` (from `android/app/build/outputs/apk/debug/app-debug.apk`).
  - **Signed Release build** (recommended for GitHub Releases — avoids debug-key conflicts and reduces false Play Protect warnings):
    1. Generate your personal keystore once (keep it safe and never commit it):
       ```bash
       keytool -genkeypair -v -keystore android/app/infocalc-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias infocalc
       ```
    2. Copy `android/keystore.properties.example` to `android/keystore.properties` and enter your own passwords.
    3. Build the signed release APK:
       ```bash
       npm run apk:release
       ```
    4. Output: `InfoCalc-release.apk`. Always bump `versionCode` and `versionName` in `android/app/build.gradle` before each new release.
    *(If users previously installed a debug-signed build, they must uninstall it once before installing the release-signed APK.)*

---

## Adding a New Year, Specialty, or Master Track

InfoCalc is data-driven: adding a new curriculum requires **only a new data file and one registry entry**, with zero UI or calculation engine changes.

### Step 1: Create the Curriculum Data File

Create a file under `src/data/<specialty>/<cycle>/<id>.js` (for example, `src/data/informatique/master/M1-ia.js`):

```js
export default {
  id: 'informatique-master-M1-ia',
  semesters: [
    {
      id: 'S1',
      ues: [
        {
          id: 'UEF11',
          type: 'UEF',
          name: {
            fr: 'Apprentissage Automatique',
            en: 'Machine Learning',
            ar: 'التعلم الآلي',
          },
          modules: [
            {
              id: 'ml-fondements',
              name: {
                fr: 'Fondements du Machine Learning',
                en: 'Machine Learning Foundations',
                ar: 'أساسيات التعلم الآلي',
              },
              coef: 4,
              credits: 6,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
            // Add remaining modules so S1 totals 18 coefs and 30 credits...
          ],
        },
        // Add UEM, UED, UET...
      ],
    },
    {
      id: 'S2',
      ues: [
        // Add S2 UEs totaling 18 coefs and 30 credits...
      ],
    },
  ],
};
```

**Schema notes:**
- Allowed `weights` keys: `ex` (Examen), `td` (TD), `tp` (TP), `cc` (Contrôle continu), `jury` (Soutenance).
- Weights in each configuration must sum to `1`.
- `ue.name` is optional; if omitted, the UI displays `ue.id` plus the localized UE type label (`UEF`, `UEM`, `UED`, `UET`).
- Module `id` values must be unique within the program.

### Step 2: Register the Program in `src/data/registry.js`

Add or update the entry in `SPECIALTIES` in `src/data/registry.js`:

1. To **activate an existing specialty** (e.g., `mathematiques`), change its `status` from `'coming_soon'` to `'available'` and populate its `cycles.licence` / `cycles.master` arrays.
2. To **add a Master track** under `informatique` → `cycles.master`:

```js
{
  id: 'M1',
  status: 'available',
  names: { fr: 'M1', en: 'M1', ar: 'م1' },
  tracks: [
    {
      id: 'ia',
      status: 'available',
      names: {
        fr: 'Intelligence Artificielle (IA)',
        en: 'Artificial Intelligence (AI)',
        ar: 'الذكاء الاصطناعي',
      },
      shortName: { fr: 'IA', en: 'AI', ar: 'AI' },
      programId: 'informatique-master-M1-ia',
    },
  ],
}
```

### Step 3: Validate With Tests

```bash
npm test
```

`src/data/data.test.js` automatically discovers every program file under `src/data/*/*/*.js` and verifies:
- Each semester totals `18` coefficients (or `program.expectedCoef`, e.g. `17` for Master ISI) and `30` credits.
- All module IDs in the file are unique.
- Every weight configuration sums to `1`.
- Any `tp.optional` block defines a valid `tp` weight.

*(If Master cycle thresholds ever differ from Licence's `10` / `30`, update `CYCLE_CONFIG.master` in `src/engine/calc.js`.)*

---

## Deploying on Cloudflare Pages

InfoCalc compiles to a pure static site with hash routing (`#/...`), so **no server-side rewrite rules are needed**.

### Option A: Git Integration (Cloudflare Dashboard)

1. Push the repository to GitHub or GitLab.
2. In Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Configure the build settings:
   - **Framework preset**: `Vite` (or `None`)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Node version** (Environment variable): `NODE_VERSION = 20`
4. Click **Save and Deploy**.

### Option B: Direct Upload of `WebsiteVersion/` (Cloudflare Pages / Wrangler)

```bash
npm run web:build
npx wrangler pages deploy WebsiteVersion --project-name infocalc
```
*(Or drag-and-drop the `WebsiteVersion/` folder directly in the Cloudflare Pages / Netlify dashboard.)*
