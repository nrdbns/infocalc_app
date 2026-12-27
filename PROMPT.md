# InfoCalc — build brief

You are building **InfoCalc**, a production-ready, offline-capable PWA that calculates semester and annual averages for Algerian LMD university students (French / English / Arabic). Read this whole file before doing anything. Start by giving me an **implementation plan** and wait for my approval before writing code. Then work phase by phase (see "Phases") and stop after each one.

## 0. What is already in the project folder
- `design-reference/selector.html`, `calculator.html`, `result.html`: Stitch-generated mockups. They are the **visual source of truth** (gold/dark palette, glass cards, radii, spacing, typography, dock, gauge, light and dark themes). Rebuild them as a real data-driven app, keeping the exact look.
- `src/data/informatique/licence/L1.js`, `L2.js`, `L3-si.js`: the **real curriculum data** (Licence Informatique, spécialité SI, 2025-2026). Use them as-is. **Do not change, regenerate or "fix" any number in these files.** If any of these files is missing, stop and ask me.

## 1. Stack
- Vite + vanilla JavaScript (ES modules), no framework. Tailwind CSS compiled at build time (port the tailwind config from the mockups; **no Tailwind CDN**).
- Fully static output, no backend, no database. Deployable on Cloudflare Pages (build `npm run build`, output `dist`).
- Hash routing (`#/select`, `#/calc/<programId>`, `#/result/<programId>`), so no server rewrite rules are needed.
- Self-host fonts (Inter, JetBrains Mono, Cairo for Arabic) and use inline SVG icons (lucide) instead of Google Fonts / Material Symbols, so everything works offline.
- PWA with vite-plugin-pwa: manifest, icons, service worker precaching all assets, offline-first, installable.
- Vitest for unit tests.

## 2. Architecture (adding a specialty/year must need only data files plus one registry entry, with zero UI change)
```
src/
  engine/calc.js, calc.test.js   pure functions, no DOM
  data/registry.js               cycles > specialties > years > optional tracks, with status
  data/informatique/licence/     L1.js, L2.js, L3-si.js (provided)
  data/data.test.js              validates every program file (see 6)
  i18n/fr.js en.js ar.js, i18n.js   t(key), setLang, lang + dir handling
  ui/                            select.js, calculator.js, result.js, shared components
  store.js                       localStorage persistence
  main.js, router.js
```

### Registry
Every node has `id`, `names {fr,en,ar}` and `status: "available" | "coming_soon"`.
- Cycles: Licence (L1, L2, L3) and Master (M1, M2).
- Specialties: **Informatique** is `available`. Mathématiques, Physique, Chimie, Biologie, Génie Civil are `coming_soon`: visible, not selectable, with a "Bientôt disponible" badge.
- Informatique > Licence: L1 and L2 are `available` (no track) and point to `informatique-licence-L1` and `informatique-licence-L2`. L3 has **tracks**: `si` (Systèmes Informatiques) is `available` and points to `informatique-licence-L3-si`; add one `coming_soon` placeholder track named "Autres parcours" / "Other tracks" / "مسارات أخرى".
- Informatique > Master: M1 and M2 exist but are `coming_soon`, with a placeholder track (Master specialties will be added later).
- Selector flow: cycle > specialty > year > track (the track step appears only when the chosen year has tracks, i.e. L3). The CTA label updates live ("Continuer, Informatique L2") and routes to the right program.
- A year or track becomes selectable only when its status is `available` AND its program file exists with modules.

### Program data schema (already used by the provided files)
```js
export default { id, semesters: [ { id: "S1", ues: [ { id: "UEF11", type: "UEF" | "UEM" | "UED" | "UET",
  name?: {fr,en,ar},                       // optional: when missing, show the UE code + its type label
  modules: [ { id, name: {fr,en,ar}, coef, credits,
    weights: { ex?, td?, tp?, cc?, jury? },            // the default evaluation
    tp?: { optional: true, weights: {...} } } ] } ] } ] }  // weights used when the user switches TP on
```
- Weight keys: `ex` Examen, `td` TD, `tp` TP, `cc` single "Contrôle continu" grade, `jury` single "Soutenance" grade.
- The UI renders **one input per key of the active weights**, in the order ex, td, tp, cc, jury, each with a translated label. The TP toggle appears only when `tp.optional` is true; switching it on swaps the active weights to `tp.weights`.
- A module with `weights: { ex: 1 }` shows only the Examen input.
- Weights live in the data, never in the engine. Semester credits and coefficients are computed from the data (never hard-coded 30 / 18 / 60).

## 3. Calculation engine (preserve these rules exactly, with tests)
- Empty fields count as 0. Nothing is displayed ("--") until at least one grade is entered.
- Module average = sum(weight * grade) over the active weights.
- UE average = sum(moduleAvg * coef) / sum(coef). Semester average = sum over all modules of (moduleAvg * coef) / sum(coef).
- Every comparison to 10 is done AFTER rounding to 2 decimals: `Math.round((v + Number.EPSILON) * 100) / 100`.
- Semester credits: if the semester average >= 10, ALL the semester's credits are earned. Otherwise, for each UE: if its average >= 10 the whole UE's credits are earned, else only the credits of each module whose own average >= 10.
- Annual average = mean of the two semester averages. Annual credits = sum of the two semester credits.
- Verdict: ADMIS if annual average >= 10; else DETTES if annual credits >= 30; else AJOURNÉ.
- **One deliberate change from my old code:** the annual average and verdict are shown only when BOTH semesters have at least one grade. If only one semester has grades, show that semester's result, show "--" for the annual average and "En attente" as the verdict (otherwise an empty semester counts as 0 and gives a scary false result).
- Put the thresholds (10 and 30) in a per-cycle config so Master can differ later.
- Tests must cover: every rule above, the rounding edge case (9.995), a module with only `ex`, a module with TP toggled on and off, `cc` and `jury` modules, partial-entry behavior, and a full-year scenario.

## 4. Screens (rebuild from the mockups, no hard-coded sample values)
1. **Selector**: stepper described in section 2, working specialty search, disabled "coming soon" items with badge.
2. **Calculator**: header with the current program and ONE "Changer" control back to the selector. Semester tabs really switch the displayed UEs. Collapsible UE cards with live UE average. Module rows with inputs per section 2. Inputs are `type="text"` `inputMode="decimal"`, accept comma or dot, max 2 decimals, reject values over 20, placeholder "0.00" (carry over the arrow-key navigation: left/right move between fields, up/down move between modules). Inline per-module error for invalid values. Averages are green when >= 10, red when < 10. Sticky bottom dock with real annual average, real credits "X/Y" (Y computed from data) and the verdict pill, linking to the result screen.
3. **Result**: bottom sheet on mobile, centered card on desktop. Gauge computed from data: `stroke-dashoffset = circumference * (1 - avg/20)` with animated fill (no hard-coded offset). Per-semester and per-UE breakdown generated from the data. "Partager" uses `navigator.share` when available, otherwise copies a text summary and shows "Copié !". "Réinitialiser" clears the saved grades of that program through an **in-page** confirmation (no alert/confirm).

## 5. Persistence, i18n, theme
- localStorage (always in try/catch; the app must work if storage fails): language, theme, last selected program, grades per program id. Restore everything on reload.
- Languages: French (default), English, Arabic. A switcher cycles FR / EN / AR, sets `<html lang>` and `dir` (rtl for Arabic), persists the choice. ALL UI strings go through `t()`; module, UE, specialty and track names come from the data `name` objects.
- Use logical Tailwind utilities (ms-*, me-*, ps-*, pe-*, start-*, end-*, text-start) everywhere so RTL works without extra CSS. Keep numbers and inputs LTR. Arabic uses the Cairo font.
- Provide translations for every UI string, UE type labels (UEF fondamentale, UEM méthodologique, UED découverte, UET transversale) and the input labels (Examen, TD, TP, Contrôle continu, Soutenance). Mark any machine-translated Arabic with a `// TO REVIEW` comment.
- Dark by default, light theme working, theme persisted, respects `prefers-color-scheme` on the first visit.
- Accessibility: labels, `aria-expanded` on UE cards, visible focus rings, touch targets >= 44px.
- Footer on every screen: "© 2026 Developed by nrdbns".

## 6. Data validation test (data.test.js)
For every program file: each semester must total 18 coefficients and 30 credits; module ids unique; weights of each active configuration sum to 1; `tp.optional` blocks contain a `tp` weight. The test must pass on the provided files without modifying them.

## 7. Phases (stop and report after each, wait for my "go")
1. Scaffold, engine, engine tests, data validation test.
2. Registry, i18n (fr/en/ar), store.
3. The three screens matching the mockups, wired to the data, RTL and both themes working.
4. PWA (prove it works offline), README, Cloudflare Pages deployment instructions.

## 8. Definition of done
- `npm run build` and `npm test` pass; no console errors.
- Manual scenario: all grades = 10 in S1 and S2 of L1 gives 10.00 for each semester, 30 credits each, annual 10.00, 60 credits, verdict ADMIS.
- Works at a 375px viewport, in Arabic RTL, in light and dark themes, and offline after the first load.
- README explains: how to run, how to add a new year/specialty/Master track (step by step with an example), how to deploy on Cloudflare Pages.
- Final report lists: every assumption you made, every deviation from this brief, and anything I should double-check.
