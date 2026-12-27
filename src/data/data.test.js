import { describe, it, expect } from 'vitest';

const VALID_WEIGHT_KEYS = new Set(['ex', 'td', 'tp', 'cc', 'jury']);

const modulesMap = import.meta.glob('./*/*/*.js', { eager: true });
const programs = Object.entries(modulesMap)
  .filter(([filePath]) => !filePath.endsWith('.test.js'))
  .map(([filePath, mod]) => ({ filePath, program: mod.default }));

function sumWeights(weights) {
  return Object.values(weights).reduce((acc, w) => acc + w, 0);
}

describe('Curriculum program data validation', () => {
  it('discovers all provided curriculum program files', () => {
    expect(programs.length).toBeGreaterThanOrEqual(9);
  });

  for (const { filePath, program } of programs) {
    describe(`${program?.id ?? filePath}`, () => {
      it('has valid program id and semesters', () => {
        expect(typeof program.id).toBe('string');
        expect(program.id.length).toBeGreaterThan(0);
        expect(Array.isArray(program.semesters)).toBe(true);
        expect(program.semesters.length).toBe(2);
      });

      it('has unique module ids across the program', () => {
        const seenIds = new Set();
        for (const sem of program.semesters) {
          for (const ue of sem.ues) {
            for (const mod of ue.modules) {
              expect(seenIds.has(mod.id)).toBe(false);
              seenIds.add(mod.id);
            }
          }
        }
      });

      it('totals expected coefficients (18 default, 17 for ISI) and 30 credits per semester', () => {
        const expectedCoef = program.expectedCoef ?? 18;
        for (const sem of program.semesters) {
          let totalCoef = 0;
          let totalCredits = 0;
          for (const ue of sem.ues) {
            for (const mod of ue.modules) {
              totalCoef += mod.coef;
              totalCredits += mod.credits;
            }
          }
          expect(totalCoef, `${program.id} ${sem.id} coef`).toBe(expectedCoef);
          expect(totalCredits, `${program.id} ${sem.id} credits`).toBe(30);
        }
      });

      it('has weights summing to 1 and valid tp.optional blocks', () => {
        for (const sem of program.semesters) {
          for (const ue of sem.ues) {
            for (const mod of ue.modules) {
              const keys = Object.keys(mod.weights);
              expect(keys.length).toBeGreaterThan(0);
              for (const k of keys) {
                expect(VALID_WEIGHT_KEYS.has(k)).toBe(true);
                expect(mod.weights[k]).toBeGreaterThan(0);
              }
              expect(sumWeights(mod.weights)).toBeCloseTo(1, 9);

              if (mod.tp?.optional) {
                expect(mod.tp.weights).toBeDefined();
                const tpKeys = Object.keys(mod.tp.weights);
                expect(tpKeys).toContain('tp');
                expect(mod.tp.weights.tp).toBeGreaterThan(0);
                for (const k of tpKeys) {
                  expect(VALID_WEIGHT_KEYS.has(k)).toBe(true);
                  expect(mod.tp.weights[k]).toBeGreaterThan(0);
                }
                expect(sumWeights(mod.tp.weights)).toBeCloseTo(1, 9);
              }
            }
          }
        }
      });
    });
  }
});
