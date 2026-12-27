import '@fontsource/outfit/latin-600.css';
import '@fontsource/outfit/latin-700.css';
import '@fontsource/outfit/latin-800.css';
import '@fontsource/outfit/latin-ext-600.css';
import '@fontsource/outfit/latin-ext-700.css';
import '@fontsource/outfit/latin-ext-800.css';
import '@fontsource/manrope/latin-400.css';
import '@fontsource/manrope/latin-500.css';
import '@fontsource/manrope/latin-600.css';
import '@fontsource/manrope/latin-700.css';
import '@fontsource/manrope/latin-ext-400.css';
import '@fontsource/manrope/latin-ext-500.css';
import '@fontsource/manrope/latin-ext-600.css';
import '@fontsource/manrope/latin-ext-700.css';
import '@fontsource/cairo/arabic-400.css';
import '@fontsource/cairo/arabic-600.css';
import '@fontsource/cairo/arabic-700.css';
import './styles/main.css';
import { registerSW } from 'virtual:pwa-register';

import {
  loadLang,
  saveLang,
  loadTheme,
  saveTheme,
  applyTheme,
  loadLastProgram,
  saveLastProgram,
} from './store.js';
import { setLang, cycleNextLang, getLang } from './i18n/i18n.js';
import { hasProgramData } from './data/registry.js';
import { parseHash, navigateTo } from './router.js';
import { runViewTransition } from './ui/shared.js';
import { createSelectScreen } from './ui/select.js';
import { createCalculatorScreen } from './ui/calculator.js';
import { createResultScreen } from './ui/result.js';
import { initStartupUpdates } from './updates/startupUpdates.js';

const appEl = document.getElementById('app');

let currentTheme = loadTheme();
applyTheme(currentTheme);

const initialLang = loadLang();
setLang(initialLang);

function getTheme() {
  return currentTheme;
}

function toggleTheme() {
  currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
  applyTheme(currentTheme);
  saveTheme(currentTheme);
}

function cycleLang() {
  const next = cycleNextLang(getLang());
  setLang(next);
  saveLang(next);
}

let hasRenderedOnce = false;

function renderWithTransition(fn) {
  const useTransition = hasRenderedOnce;
  hasRenderedOnce = true;
  if (useTransition) {
    runViewTransition(fn);
    return;
  }
  fn();
}

function renderCurrentRoute() {
  if (!appEl) {
    console.warn('Missing #app root element; cannot mount InfoCalc.');
    return;
  }
  const { view, programId, semIndex } = parseHash();

  if (view === 'calc' && programId && hasProgramData(programId)) {
    saveLastProgram(programId);
    const screen = createCalculatorScreen({
      programId,
      initialSemIndex: semIndex ?? 0,
      getTheme,
      onToggleTheme: toggleTheme,
      onCycleLang: cycleLang,
      onChangeProgram: () => navigateTo('#/select'),
    });
    if (screen) renderWithTransition(() => screen.render(appEl));
    return;
  }

  if (view === 'result' && programId && hasProgramData(programId)) {
    saveLastProgram(programId);
    const screen = createResultScreen({
      programId,
      getTheme,
      onToggleTheme: toggleTheme,
      onCycleLang: cycleLang,
      onOpenSemester: (idx) => navigateTo(`#/calc/${encodeURIComponent(programId)}?sem=${idx}`),
    });
    if (screen) renderWithTransition(() => screen.render(appEl));
    return;
  }

  if (view === null) {
    const lastProgram = loadLastProgram();
    if (lastProgram && hasProgramData(lastProgram)) {
      navigateTo(`#/calc/${encodeURIComponent(lastProgram)}`);
      return;
    }
    navigateTo('#/select');
    return;
  }

  // Fallback for #/select or unknown/unavailable programId
  if (view !== 'select') {
    navigateTo('#/select');
    return;
  }

  const selectScreen = createSelectScreen({
    getTheme,
    onToggleTheme: toggleTheme,
    onCycleLang: cycleLang,
    initialProgramId: loadLastProgram(),
    onSelectProgram: (selectedId) => {
      saveLastProgram(selectedId);
      navigateTo(`#/calc/${encodeURIComponent(selectedId)}`);
    },
  });
  renderWithTransition(() => selectScreen.render(appEl));
}

window.addEventListener('hashchange', renderCurrentRoute);
renderCurrentRoute();
initStartupUpdates();

// Register Service Worker only on web/PWA (Capacitor native bundles dist/ locally)
if (!window.Capacitor?.isNativePlatform?.()) {
  registerSW({ immediate: true });
}
