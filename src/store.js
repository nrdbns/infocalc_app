/**
 * Safe localStorage wrapper with in-memory fallback.
 * All storage calls are wrapped in try/catch so the app works even if storage is disabled or throws.
 */

const STORAGE_KEYS = {
  lang: 'infocalc.lang',
  theme: 'infocalc.theme',
  lastProgram: 'infocalc.lastProgram',
  programs: 'infocalc.programs',
  lastSeenVersion: 'infocalc.lastSeenVersion',
};

const memoryFallback = new Map();

function readRaw(key) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const value = window.localStorage.getItem(key);
      if (value !== null) return value;
    }
  } catch {
    // Ignore storage errors and fall back to memory
  }
  return memoryFallback.has(key) ? memoryFallback.get(key) : null;
}

function writeRaw(key, value) {
  memoryFallback.set(key, value);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage errors; memoryFallback preserves state for this session
  }
}

export function loadLang() {
  const stored = readRaw(STORAGE_KEYS.lang);
  return stored === 'fr' || stored === 'en' || stored === 'ar' ? stored : 'fr';
}

export function saveLang(lang) {
  writeRaw(STORAGE_KEYS.lang, lang);
}

export function loadTheme() {
  const stored = readRaw(STORAGE_KEYS.theme);
  if (stored === 'dark' || stored === 'light') {
    return stored;
  }
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      if (window.matchMedia('(prefers-color-scheme: light)').matches) {
        return 'light';
      }
    }
  } catch {
    // Ignore matchMedia errors
  }
  return 'dark';
}

export function saveTheme(theme) {
  writeRaw(STORAGE_KEYS.theme, theme === 'light' ? 'light' : 'dark');
}

export function applyTheme(theme) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme !== 'light');
}

export function loadLastProgram() {
  return readRaw(STORAGE_KEYS.lastProgram);
}

export function saveLastProgram(programId) {
  if (programId) {
    writeRaw(STORAGE_KEYS.lastProgram, programId);
  }
}

function readAllPrograms() {
  const raw = readRaw(STORAGE_KEYS.programs);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function loadProgramState(programId) {
  const all = readAllPrograms();
  const entry = all[programId];
  if (!entry || typeof entry !== 'object') {
    return { grades: {}, tpEnabled: {} };
  }
  return {
    grades: entry.grades && typeof entry.grades === 'object' ? entry.grades : {},
    tpEnabled: entry.tpEnabled && typeof entry.tpEnabled === 'object' ? entry.tpEnabled : {},
  };
}

export function saveProgramState(programId, state) {
  const all = readAllPrograms();
  all[programId] = {
    grades: state?.grades ?? {},
    tpEnabled: state?.tpEnabled ?? {},
  };
  writeRaw(STORAGE_KEYS.programs, JSON.stringify(all));
}

export function clearProgramState(programId) {
  const all = readAllPrograms();
  delete all[programId];
  writeRaw(STORAGE_KEYS.programs, JSON.stringify(all));
}

export function loadLastSeenVersion() {
  return readRaw(STORAGE_KEYS.lastSeenVersion);
}

export function saveLastSeenVersion(version) {
  if (version) {
    writeRaw(STORAGE_KEYS.lastSeenVersion, String(version));
  }
}
