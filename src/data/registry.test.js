import { describe, it, expect, beforeEach } from 'vitest';
import {
  CYCLES,
  SPECIALTIES,
  getYears,
  getTracks,
  isSpecialtySelectable,
  isYearSelectable,
  resolveProgramId,
  getProgramContext,
} from './registry.js';
import { setLang, getDir, t, localizeName } from '../i18n/i18n.js';
import { loadProgramState, saveProgramState, clearProgramState } from '../store.js';

describe('Curriculum registry', () => {
  it('exposes Licence and Master cycles and expected departments', () => {
    expect(CYCLES.map((c) => c.id)).toEqual(['licence', 'master']);
    expect(SPECIALTIES.map((s) => s.id)).toEqual([
      'informatique',
      'mathematiques',
      'autres-departements',
    ]);
    const info = SPECIALTIES.find((s) => s.id === 'informatique');
    const math = SPECIALTIES.find((s) => s.id === 'mathematiques');
    expect(isSpecialtySelectable(info)).toBe(true);
    expect(isSpecialtySelectable(math)).toBe(false);
  });

  it('resolves Licence L1-L3 and Master IA/SI/ISI tracks while blocking coming_soon departments', () => {
    expect(resolveProgramId('licence', 'informatique', 'L1')).toBe('informatique-licence-L1');
    expect(resolveProgramId('licence', 'informatique', 'L2')).toBe('informatique-licence-L2');
    expect(resolveProgramId('licence', 'informatique', 'L3')).toBe('informatique-licence-L3-si');

    expect(resolveProgramId('master', 'informatique', 'M1', 'ia')).toBe(
      'informatique-master-M1-ia'
    );
    expect(resolveProgramId('master', 'informatique', 'M2', 'ia')).toBe(
      'informatique-master-M2-ia'
    );
    expect(resolveProgramId('master', 'informatique', 'M1', 'si')).toBe(
      'informatique-master-M1-si'
    );
    expect(resolveProgramId('master', 'informatique', 'M2', 'si')).toBe(
      'informatique-master-M2-si'
    );
    expect(resolveProgramId('master', 'informatique', 'M1', 'isi')).toBe(
      'informatique-master-M1-isi'
    );
    expect(resolveProgramId('master', 'informatique', 'M2', 'isi')).toBe(
      'informatique-master-M2-isi'
    );

    expect(resolveProgramId('master', 'informatique', 'M1', 'unknown')).toBeNull();
    expect(resolveProgramId('licence', 'mathematiques', 'L1')).toBeNull();

    expect(getTracks('licence', 'informatique', 'L3')).toEqual([]);
    expect(getTracks('master', 'informatique', 'M1').map((tr) => tr.id)).toEqual([
      'ia',
      'si',
      'isi',
    ]);

    const masterYears = getYears('master', 'informatique');
    expect(masterYears.every((y) => isYearSelectable(y))).toBe(true);
  });

  it('returns program context for header and cycle thresholds', () => {
    const ctx = getProgramContext('informatique-licence-L3-si');
    expect(ctx?.cycle?.id).toBe('licence');
    expect(ctx?.specialty?.id).toBe('informatique');
    expect(ctx?.year?.id).toBe('L3');
    expect(ctx?.track).toBeNull();

    const masterCtx = getProgramContext('informatique-master-M2-ia');
    expect(masterCtx?.cycle?.id).toBe('master');
    expect(masterCtx?.specialty?.id).toBe('informatique');
    expect(masterCtx?.year?.id).toBe('M2');
    expect(masterCtx?.track?.id).toBe('ia');
  });
});

describe('i18n and store', () => {
  beforeEach(() => {
    setLang('fr');
  });

  it('handles fr, en, ar translations and RTL direction', () => {
    expect(getDir('fr')).toBe('ltr');
    expect(t('verdict_admis')).toBe('ADMIS');

    setLang('en');
    expect(getDir()).toBe('ltr');
    expect(t('weight_ex')).toBe('Exam');

    setLang('ar');
    expect(getDir()).toBe('rtl');
    expect(t('ue_UEF')).toBe('أساسية');
  });

  it('saves, loads, and clears program state safely even without window.localStorage', () => {
    saveProgramState('informatique-licence-L1', {
      grades: { analyse1: { ex: '12', td: '14' } },
      tpEnabled: { asd1: true },
    });
    expect(loadProgramState('informatique-licence-L1')).toEqual({
      grades: { analyse1: { ex: '12', td: '14' } },
      tpEnabled: { asd1: true },
    });
    clearProgramState('informatique-licence-L1');
    expect(loadProgramState('informatique-licence-L1')).toEqual({
      grades: {},
      tpEnabled: {},
    });
  });

  it('falls back cleanly on localizeName and malformed JSON in localStorage', () => {
    setLang('ar');
    expect(localizeName({ fr: 'Algèbre', en: 'Algebra' }, 'Fallback')).toBe('Algèbre');
    expect(localizeName({ en: 'Algebra' }, 'Fallback')).toBe('Algebra');
    expect(localizeName(null, 'Fallback')).toBe('Fallback');

    const originalWindow = globalThis.window;
    try {
      globalThis.window = {
        localStorage: {
          getItem: () => '{broken-json',
          setItem: () => {},
        },
      };
      expect(loadProgramState('informatique-licence-L1')).toEqual({
        grades: {},
        tpEnabled: {},
      });
    } finally {
      globalThis.window = originalWindow;
    }
  });
});
