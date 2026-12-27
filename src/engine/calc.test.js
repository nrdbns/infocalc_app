import { describe, it, expect } from 'vitest';
import {
  round2,
  formatAvg,
  getActiveWeights,
  getActiveWeightKeys,
  calculateModule,
  calculateProgram,
  getCycleConfig,
  areAllFieldsFilled,
  getSemesterNumber,
} from './calc.js';
import L1 from '../data/informatique/licence/L1.js';
import L3Si from '../data/informatique/licence/L3-si.js';

function fillAllModules(program, gradeValue, semesterIds = null) {
  const grades = {};
  for (const sem of program.semesters) {
    if (semesterIds && !semesterIds.includes(sem.id)) continue;
    for (const ue of sem.ues) {
      for (const mod of ue.modules) {
        grades[mod.id] = {};
        for (const key of Object.keys(mod.weights)) {
          grades[mod.id][key] = gradeValue;
        }
      }
    }
  }
  return grades;
}

describe('LMD Calculation Engine', () => {
  it('rounds 9.995 up to 10.00 before comparing to 10', () => {
    expect(round2(9.995)).toBe(10);
    expect(round2(9.994)).toBe(9.99);

    const mod = {
      id: 'edge-mod',
      coef: 1,
      credits: 4,
      weights: { ex: 1 },
    };
    const res = calculateModule(mod, { ex: 9.995 });
    expect(res.average).toBe(10);
    expect(res.passed).toBe(true);
    expect(res.earnedCredits).toBe(4);
    expect(formatAvg(res.average)).toBe('10.00');
  });

  it('treats empty fields as 0 and returns null / "--" until at least one grade is entered', () => {
    const mod = {
      id: 'analyse1',
      coef: 4,
      credits: 6,
      weights: { ex: 0.6, td: 0.4 },
    };

    const emptyRes = calculateModule(mod, {});
    expect(emptyRes.hasGrades).toBe(false);
    expect(emptyRes.average).toBeNull();
    expect(formatAvg(emptyRes.average)).toBe('--');
    expect(emptyRes.earnedCredits).toBe(0);

    // Only ex entered (10), td empty (counts as 0) => 0.6 * 10 + 0.4 * 0 = 6.00
    const partialRes = calculateModule(mod, { ex: '10', td: '' });
    expect(partialRes.hasGrades).toBe(true);
    expect(partialRes.average).toBe(6);
    expect(partialRes.passed).toBe(false);
    expect(partialRes.earnedCredits).toBe(0);
  });

  it('handles a module with only ex weight', () => {
    const mod = L1.semesters[0].ues[2].modules[0]; // logiciels-libres: weights { ex: 1 }
    expect(getActiveWeightKeys(mod)).toEqual(['ex']);

    const pass = calculateModule(mod, { ex: 12.5 });
    expect(pass.average).toBe(12.5);
    expect(pass.passed).toBe(true);
    expect(pass.earnedCredits).toBe(2);

    const fail = calculateModule(mod, { ex: 9.5 });
    expect(fail.average).toBe(9.5);
    expect(fail.passed).toBe(false);
    expect(fail.earnedCredits).toBe(0);
  });

  it('switches active weights when optional TP is toggled off vs on', () => {
    const asd1 = L1.semesters[0].ues[1].modules[0]; // weights { ex: 0.6, td: 0.4 }, tp.optional { ex: 0.6, td: 0.2, tp: 0.2 }

    expect(getActiveWeights(asd1, false)).toEqual({ ex: 0.6, td: 0.4 });
    expect(getActiveWeightKeys(asd1, false)).toEqual(['ex', 'td']);

    expect(getActiveWeights(asd1, true)).toEqual({ ex: 0.6, td: 0.2, tp: 0.2 });
    expect(getActiveWeightKeys(asd1, true)).toEqual(['ex', 'td', 'tp']);

    const grades = { ex: 12, td: 10, tp: 15 };
    // TP off: 12*0.6 + 10*0.4 = 7.2 + 4.0 = 11.2
    const offRes = calculateModule(asd1, grades, false);
    expect(offRes.average).toBe(11.2);

    // TP on: 12*0.6 + 10*0.2 + 15*0.2 = 7.2 + 2.0 + 3.0 = 12.2
    const onRes = calculateModule(asd1, grades, true);
    expect(onRes.average).toBe(12.2);

    // If only tp is filled while TP toggle is off, active fields have no grades
    const onlyTpOff = calculateModule(asd1, { tp: 15 }, false);
    expect(onlyTpOff.hasGrades).toBe(false);
    expect(onlyTpOff.average).toBeNull();
  });

  it('handles cc and jury modules in L3-SI', () => {
    const redaction = L3Si.semesters[0].ues[3].modules[0]; // weights: { cc: 1 }
    const projet = L3Si.semesters[1].ues[2].modules[0]; // weights: { jury: 1 }

    expect(getActiveWeightKeys(redaction)).toEqual(['cc']);
    expect(getActiveWeightKeys(projet)).toEqual(['jury']);

    const rRes = calculateModule(redaction, { cc: '14,25' });
    expect(rRes.average).toBe(14.25);
    expect(rRes.passed).toBe(true);

    const pRes = calculateModule(projet, { jury: 15.5 });
    expect(pRes.average).toBe(15.5);
    expect(pRes.passed).toBe(true);
    expect(pRes.earnedCredits).toBe(6);
  });

  it('returns pending verdict and null annual average when only one semester has grades', () => {
    const grades = fillAllModules(L1, 14, ['S1']);
    const result = calculateProgram(L1, { grades });

    expect(result.semesters[0].hasGrades).toBe(true);
    expect(result.semesters[0].average).toBe(14);
    expect(result.semesters[0].earnedCredits).toBe(30);

    expect(result.semesters[1].hasGrades).toBe(false);
    expect(result.semesters[1].average).toBeNull();
    expect(result.semesters[1].earnedCredits).toBe(0);

    expect(result.hasAllSemesters).toBe(false);
    expect(result.annualAverage).toBeNull();
    expect(result.annualCredits).toBe(30);
    expect(result.verdict).toBe('pending');
  });

  it('awards full semester credits when semester >= 10, UE credits when UE >= 10, else module credits', () => {
    // S1 in L1 (2026-2027):
    // UEF11 (11cr): analyse1 (coef 4, cr 6), algebre1 (coef 2, cr 5)
    // UEF12 (12cr): asd1 (coef 5, cr 7), structure-machine-1 (coef 3, cr 5)
    // UEM11 (2cr): logiciels-libres (coef 1, cr 2)
    // UET11 (1cr): histoire-algerie (coef 1, cr 1)
    // UED11 (4cr): electricite-generale (coef 2, cr 4)
    const grades = {
      // UEF11 avg = (12*4 + 6*2) / 6 = 60/6 = 10.00 -> UE passes -> all 11 credits earned!
      analyse1: { ex: 12, td: 12 },
      algebre1: { ex: 6, td: 6 },
      // UEF12 avg = (11*5 + 4*3) / 8 = 67/8 = 8.375 -> UE fails -> only asd1 (7 credits) earned
      asd1: { ex: 11, td: 11 },
      'structure-machine-1': { ex: 4, td: 4 },
      // Remaining modules fail
      'logiciels-libres': { ex: 5 },
      'histoire-algerie': { ex: 5 },
      'electricite-generale': { ex: 5, td: 5 },
      // S2 all 5 -> S2 avg = 5 -> 0 credits
      ...fillAllModules(L1, 5, ['S2']),
    };

    const result = calculateProgram(L1, { grades });
    const s1 = result.semesters[0];

    expect(s1.average).toBe(8.17);
    expect(s1.passed).toBe(false);
    expect(s1.ues[0].average).toBe(10);
    expect(s1.ues[0].earnedCredits).toBe(11); // UE compensation (6 + 5)
    expect(s1.ues[1].passed).toBe(false);
    expect(s1.ues[1].earnedCredits).toBe(7); // only asd1
    expect(s1.earnedCredits).toBe(18);

    expect(result.annualCredits).toBe(18);
    expect(result.verdict).toBe('ajourne');
  });

  it('gives DETTES when annual average < 10 and annual credits >= 30', () => {
    const grades = {
      ...fillAllModules(L1, 10, ['S1']), // 30 credits, avg 10
      ...fillAllModules(L1, 8, ['S2']),  // 0 credits, avg 8
    };
    const result = calculateProgram(L1, { grades });

    expect(result.semesters[0].average).toBe(10);
    expect(result.semesters[0].earnedCredits).toBe(30);
    expect(result.semesters[1].average).toBe(8);
    expect(result.semesters[1].earnedCredits).toBe(0);
    expect(result.annualAverage).toBe(9);
    expect(result.annualCredits).toBe(30);
    expect(result.verdict).toBe('dettes');
  });

  it('computes full-year L1 scenario with all grades = 10 as ADMIS with 60 credits', () => {
    const grades = fillAllModules(L1, 10);
    const result = calculateProgram(L1, { grades });

    expect(result.semesters[0].totalCoef).toBe(18);
    expect(result.semesters[0].totalCredits).toBe(30);
    expect(result.semesters[0].average).toBe(10);
    expect(result.semesters[0].earnedCredits).toBe(30);

    expect(result.semesters[1].totalCoef).toBe(18);
    expect(result.semesters[1].totalCredits).toBe(30);
    expect(result.semesters[1].average).toBe(10);
    expect(result.semesters[1].earnedCredits).toBe(30);

    expect(result.totalCredits).toBe(60);
    expect(result.annualAverage).toBe(10);
    expect(result.annualCredits).toBe(60);
    expect(result.verdict).toBe('admis');
  });

  it('exposes per-cycle threshold configuration', () => {
    const licenceCfg = getCycleConfig('licence');
    expect(licenceCfg.passAverage).toBe(10);
    expect(licenceCfg.debtMinCredits).toBe(30);
  });

  it('checks whether all active fields are filled across all semesters and extracts S1-S6 numbers', () => {
    const fullGrades = fillAllModules(L1, 10);
    expect(areAllFieldsFilled(L1, { grades: fullGrades })).toBe(true);

    // Missing one field => false
    const partial = structuredClone(fullGrades);
    delete partial.analyse1.td;
    expect(areAllFieldsFilled(L1, { grades: partial })).toBe(false);

    // Optional TP toggled on without tp grade => false; with tp grade => true
    expect(areAllFieldsFilled(L1, { grades: fullGrades, tpEnabled: { asd1: true } })).toBe(false);
    fullGrades.asd1.tp = 12;
    expect(areAllFieldsFilled(L1, { grades: fullGrades, tpEnabled: { asd1: true } })).toBe(true);

    // Semester number extraction
    expect(getSemesterNumber(L3Si.semesters[0], 0)).toBe(5);
    expect(getSemesterNumber(L3Si.semesters[1], 1)).toBe(6);
  });
});
