---
name: "InfoCalc — LMD Glassmorphism Design System"
description: "Premium dark-first glassmorphism design system for InfoCalc, an Algerian LMD university grade calculator built for clarity, precision, and effortless mobile-first calculation."
---

## Overview

InfoCalc is an academic companion for Algerian LMD university students (Licence and Master) across every specialty and year. The interface combines **Editorial Dark Glassmorphism** with **Swiss Academic Precision**: a deep obsidian-slate canvas (`#0B0E14`) with subtle warm champagne-gold (`#E5A93C`) and cool steel-slate (`#3A4A5F`) ambient depth, frosted translucent cards with crisp 1px borders, generous 24px corners, and high-legibility tabular monospace numbers.

The experience feels calm, trustworthy, and bespoke—never flashy or generic—giving students immediate confidence when calculating semester averages, UE credits, and annual LMD verdicts.

## Colors

The color system is **dark-mode first** with full **light-mode** support. Deep obsidian slate (`#0B0E14`) anchors the canvas, while warm champagne gold (`#E5A93C` / `#FFC665`) and cool mineral slate (`#B7C8E1`) define primary actions, focus rings, and ambient depth. Semantic status colors (`success`, `warning`, `danger`) are reserved strictly for academic verdicts, credit thresholds (`≥ 10` vs `< 10`), and validation states.

```yaml
colors:
  brand-bg: "#0B0E14"
  brand-gold: "#E5A93C"
  brand-slate: "#79B8FE"
  light:
    primary: "#7E5700"
    on-primary: "#FFFFFF"
    primary-container: "#E5A93C"
    on-primary-container: "#5E4000"
    secondary: "#505F76"
    on-secondary: "#FFFFFF"
    secondary-container: "#D0E1FB"
    on-secondary-container: "#54647A"
    tertiary: "#0B61A2"
    on-tertiary: "#FFFFFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F9F9FF"
    on-background: "#191C22"
    surface: "#F9F9FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F2F3FC"
    surface-container: "#ECEDF6"
    surface-container-high: "#E6E8F1"
    surface-container-highest: "#E1E2EB"
    on-surface: "#191C22"
    on-surface-variant: "#504535"
    outline: "#827563"
    outline-variant: "#D4C4B0"
    success: "#006E2F"
    on-success: "#FFFFFF"
    success-container: "#6BFF8F"
    on-success-container: "#002109"
    warning: "#855300"
    on-warning: "#FFFFFF"
    warning-container: "#FFDDB8"
    on-warning-container: "#2A1700"
    danger: "#B91A24"
    on-danger: "#FFFFFF"
    danger-container: "#FFDAD7"
    on-danger-container: "#410004"
  dark:
    primary: "#FFC665"
    on-primary: "#432C00"
    primary-container: "#E5A93C"
    on-primary-container: "#5E4000"
    secondary: "#B7C8E1"
    on-secondary: "#213145"
    secondary-container: "#3A4A5F"
    on-secondary-container: "#A9BAD3"
    tertiary: "#AFD2FF"
    on-tertiary: "#003258"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0B0E14"
    on-background: "#E1E2EB"
    surface: "#10131A"
    surface-container-lowest: "#0B0E14"
    surface-container-low: "#191C22"
    surface-container: "#1D2026"
    surface-container-high: "#272A31"
    surface-container-highest: "#32353C"
    on-surface: "#E1E2EB"
    on-surface-variant: "#D4C4B0"
    outline: "#9D8F7C"
    outline-variant: "#504535"
    success: "#4AE176"
    on-success: "#003915"
    success-container: "#005321"
    on-success-container: "#6BFF8F"
    warning: "#FFB95F"
    on-warning: "#472A00"
    warning-container: "#653E00"
    on-warning-container: "#FFDDB8"
    danger: "#FFB3AD"
    on-danger: "#68000A"
    danger-container: "#930013"
    on-danger-container: "#FFDAD7"
```

## Typography

**Inter** handles all French and multilingual UI copy, headings, and labels with clean geometric clarity. **JetBrains Mono** is used exclusively for numeric grades, coefficients, credits, averages, and numeric inputs with `tabular-nums` alignment so columns of grades never jitter as values update.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 40px
    fontWeight: 800
    lineHeight: 46px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 30px
    fontWeight: 800
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.2px
  title-sm:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-lg:
    fontFamily: "JetBrains Mono"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.5px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
```

## Layout & Spacing

InfoCalc uses a **mobile-first fluid single-column layout** (`max-w-lg mx-auto` on mobile/tablet, expanding cleanly to `max-w-3xl` or two-column summary grids on desktop `md:` / `lg:`). A strict 4px/8px spacing rhythm ensures airy breathing room around glass cards and prevents cramped numeric inputs. Bottom-docked screens reserve `pb-32` so content never hides behind the floating dock.

All layouts support logical directional properties (`ms-`, `me-`, `ps-`, `pe-`, `text-start`, `text-end`) so switching `<html dir="rtl">` for Arabic works seamlessly.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 20px
```

## Elevation & Depth

Depth is achieved through **layered frosted glassmorphism** rather than heavy drop shadows:
- **Canvas Layer:** Deep `#0B0E14` background with two soft, blurred ambient gradient orbs (`#E5A93C` champagne gold and `#79B8FE` steel slate at low opacity with large blur) behind the content.
- **Glass Cards:** Semi-transparent surface (`bg-dark-surface-container/60` in dark mode, `bg-light-surface-container-lowest/80` in light mode) with `backdrop-blur-xl` and crisp `1px` translucent borders (`border-white/10` in dark mode, `border-light-outline-variant/40` in light mode).
- **Floating Bottom Dock:** Stronger frosted blur (`backdrop-blur-2xl`), subtle inner top highlight, and `30px` pill radius floating `16px` above the bottom viewport edge.
- **Focus Glow:** Numeric grade inputs emit a soft champagne-gold ring and glow (`focus:ring-2 focus:ring-brand-gold/40`) when active.

## Shapes

Generous, friendly, modern radii define every container: `24px` (`rounded-card`) for glass cards and bottom sheets, `30px` (`rounded-dock`) for the floating bottom dock, `14px` (`rounded-input`) for grade inputs and inner controls, and `9999px` (`rounded-full`) for segmented pills, verdict badges, and primary gradient buttons.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  input: 14px
  lg: 18px
  card: 24px
  dock: 30px
  full: 9999px
```

## Motion & Micro-interaction

Micro-interactions are crisp and responsive: collapsible UE accordions, segmented tab transitions, TP toggle switches, and the animated circular annual average gauge in the result summary. Only `transform`, `opacity`, `stroke-dashoffset`, and color properties are animated.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  gauge-fill:
    duration: 700ms
    delay: 80ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
```

## Voice & Content Strategy

- **Language:** French by default (authentic Algerian LMD academic terminology: *Licence, Master, Semestre 1, Semestre 2, UEF, UEM, UED, UET, Coef, Crédits, Examen, TD, TP, Moyenne, Admis, Dettes, Ajourné, En attente*), structured for effortless Arabic RTL switching.
- **Tone:** Clear, encouraging, and academic—never overly casual or robotic.
- **Numbers:** Grades are formatted to two decimal places (`14.25`), validated between `0` and `20`, and displayed in `JetBrains Mono` with `tabular-nums`.
- **Footer:** Always includes `© 2026 Developed by nrdbns` in a subtle, legible muted tone.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
