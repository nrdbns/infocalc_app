import { describe, it, expect } from 'vitest';
import { validateGradeInput } from './calculator.js';
import { buildPdfTitle } from './pdfExport.js';
import { getProgramContext } from '../data/registry.js';
import { parseHash } from '../router.js';

describe('Grade input validation', () => {
  it('accepts empty, integers, dots, commas, and up to 2 decimals within 0..20', () => {
    expect(validateGradeInput('')).toEqual({ valid: true, isEmpty: true, normalized: '' });
    expect(validateGradeInput('14')).toEqual({ valid: true, isEmpty: false, normalized: '14' });
    expect(validateGradeInput('14.25')).toEqual({
      valid: true,
      isEmpty: false,
      normalized: '14.25',
    });
    expect(validateGradeInput('14,75')).toEqual({
      valid: true,
      isEmpty: false,
      normalized: '14,75',
    });
    expect(validateGradeInput('0')).toEqual({ valid: true, isEmpty: false, normalized: '0' });
    expect(validateGradeInput('20')).toEqual({ valid: true, isEmpty: false, normalized: '20' });
    expect(validateGradeInput('12.')).toEqual({ valid: true, isEmpty: false, normalized: '12.' });
  });

  it('rejects values over 20, negative values, > 2 decimals, and non-numeric input', () => {
    expect(validateGradeInput('20.01').valid).toBe(false);
    expect(validateGradeInput('25').valid).toBe(false);
    expect(validateGradeInput('-1').valid).toBe(false);
    expect(validateGradeInput('12.345').valid).toBe(false);
    expect(validateGradeInput('abc').valid).toBe(false);
    expect(validateGradeInput('.').valid).toBe(false);
  });
});

describe('Hash router', () => {
  it('parses select, calc (with optional sem param), and result routes', () => {
    expect(parseHash('#/select')).toEqual({ view: 'select', programId: null, semIndex: null });
    expect(parseHash('#/calc/informatique-licence-L1')).toEqual({
      view: 'calc',
      programId: 'informatique-licence-L1',
      semIndex: null,
    });
    expect(parseHash('#/calc/informatique-licence-L1?sem=1')).toEqual({
      view: 'calc',
      programId: 'informatique-licence-L1',
      semIndex: 1,
    });
    expect(parseHash('#/result/informatique-licence-L3-si')).toEqual({
      view: 'result',
      programId: 'informatique-licence-L3-si',
      semIndex: null,
    });
    expect(parseHash('')).toEqual({ view: null, programId: null, semIndex: null });
  });
});

describe('PDF title formatting', () => {
  it('includes Master track name in PDF header title', () => {
    const ctx = getProgramContext('informatique-master-M2-ia');
    expect(buildPdfTitle(ctx)).toBe('Master • Informatique • M2 • IA');
  });
});
