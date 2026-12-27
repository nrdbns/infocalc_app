/**
 * Pure LMD grade calculation engine (no DOM dependencies).
 */

export const WEIGHT_ORDER = ['ex', 'td', 'tp', 'cc', 'jury'];

export const CYCLE_CONFIG = {
  licence: {
    passAverage: 10,
    debtMinCredits: 30,
  },
  master: {
    passAverage: 10,
    debtMinCredits: 30,
  },
};

/**
 * Returns threshold configuration for a given academic cycle.
 * Falls back to licence thresholds if unknown.
 */
export function getCycleConfig(cycle = 'licence') {
  return CYCLE_CONFIG[cycle] ?? CYCLE_CONFIG.licence;
}

/**
 * Rounds a number to 2 decimal places using magnitude-scaled epsilon adjustment
 * so half-up edge cases like 9.995 round cleanly to 10.00 before threshold checks.
 */
export function round2(value) {
  return Math.round((value + Number.EPSILON * Math.max(1, Math.abs(value))) * 100) / 100;
}

/**
 * Formats a rounded average for display, or returns "--" when null.
 */
export function formatAvg(avg) {
  if (avg === null || avg === undefined || Number.isNaN(avg)) {
    return '--';
  }
  return round2(avg).toFixed(2);
}

/**
 * Parses a raw grade input (string with '.' or ',', or number).
 * Empty or missing values count as 0 with `entered: false`.
 */
export function parseGrade(raw) {
  if (raw === '' || raw === null || raw === undefined) {
    return { entered: false, value: 0 };
  }
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? { entered: true, value: raw } : { entered: false, value: 0 };
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim().replace(',', '.');
    if (trimmed === '') {
      return { entered: false, value: 0 };
    }
    const num = Number(trimmed);
    return Number.isFinite(num) ? { entered: true, value: num } : { entered: false, value: 0 };
  }
  return { entered: false, value: 0 };
}

/**
 * Returns the active weights object for a module given whether optional TP is enabled.
 */
export function getActiveWeights(module, tpEnabled = false) {
  if (module?.tp?.optional && tpEnabled && module.tp.weights) {
    return module.tp.weights;
  }
  return module.weights;
}

/**
 * Returns active weight keys in canonical display order: ex, td, tp, cc, jury.
 */
export function getActiveWeightKeys(module, tpEnabled = false) {
  const weights = getActiveWeights(module, tpEnabled);
  return WEIGHT_ORDER.filter((key) => Object.prototype.hasOwnProperty.call(weights, key));
}

/**
 * Calculates average and pass status for a single module.
 */
export function calculateModule(
  module,
  moduleGrades = {},
  tpEnabled = false,
  config = CYCLE_CONFIG.licence
) {
  const weights = getActiveWeights(module, tpEnabled);
  const keys = getActiveWeightKeys(module, tpEnabled);

  let sum = 0;
  let hasGrades = false;

  for (const key of keys) {
    const { entered, value } = parseGrade(moduleGrades[key]);
    if (entered) {
      hasGrades = true;
    }
    sum += weights[key] * value;
  }

  const rawAverage = hasGrades ? sum : 0;
  const average = hasGrades ? round2(rawAverage) : null;
  const passed = hasGrades ? average >= config.passAverage : false;

  return {
    id: module.id,
    coef: module.coef,
    credits: module.credits,
    hasGrades,
    rawAverage,
    average,
    passed,
    earnedCredits: passed ? module.credits : 0,
    activeWeights: weights,
    activeKeys: keys,
  };
}

/**
 * Calculates average, pass status, and own earned credits for a UE.
 */
export function calculateUE(ue, gradesMap = {}, tpEnabledMap = {}, config = CYCLE_CONFIG.licence) {
  const modules = ue.modules.map((mod) =>
    calculateModule(mod, gradesMap[mod.id], Boolean(tpEnabledMap[mod.id]), config)
  );

  const totalCoef = modules.reduce((acc, m) => acc + m.coef, 0);
  const totalCredits = modules.reduce((acc, m) => acc + m.credits, 0);
  const hasGrades = modules.some((m) => m.hasGrades);

  const weightedSum = modules.reduce((acc, m) => acc + m.rawAverage * m.coef, 0);
  const rawAverage = hasGrades && totalCoef > 0 ? weightedSum / totalCoef : 0;
  const average = hasGrades ? round2(rawAverage) : null;
  const passed = hasGrades ? average >= config.passAverage : false;

  const moduleEarnedCredits = modules.reduce((acc, m) => acc + m.earnedCredits, 0);
  const ownEarnedCredits = !hasGrades ? 0 : passed ? totalCredits : moduleEarnedCredits;

  return {
    id: ue.id,
    type: ue.type,
    hasGrades,
    totalCoef,
    totalCredits,
    rawAverage,
    average,
    passed,
    ownEarnedCredits,
    earnedCredits: ownEarnedCredits,
    modules,
  };
}

/**
 * Calculates semester average, pass status, and earned credits.
 * If semester average >= 10, all semester credits are earned.
 */
export function calculateSemester(
  semester,
  gradesMap = {},
  tpEnabledMap = {},
  config = CYCLE_CONFIG.licence
) {
  const ues = semester.ues.map((ue) => calculateUE(ue, gradesMap, tpEnabledMap, config));

  const totalCoef = ues.reduce((acc, ue) => acc + ue.totalCoef, 0);
  const totalCredits = ues.reduce((acc, ue) => acc + ue.totalCredits, 0);
  const hasGrades = ues.some((ue) => ue.hasGrades);

  const weightedSum = ues.reduce(
    (acc, ue) => acc + ue.modules.reduce((mAcc, m) => mAcc + m.rawAverage * m.coef, 0),
    0
  );
  const rawAverage = hasGrades && totalCoef > 0 ? weightedSum / totalCoef : 0;
  const average = hasGrades ? round2(rawAverage) : null;
  const passed = hasGrades ? average >= config.passAverage : false;

  const resolvedUes = passed ? ues.map((ue) => ({ ...ue, earnedCredits: ue.totalCredits })) : ues;

  const earnedCredits = !hasGrades
    ? 0
    : passed
      ? totalCredits
      : resolvedUes.reduce((acc, ue) => acc + ue.ownEarnedCredits, 0);

  return {
    id: semester.id,
    hasGrades,
    totalCoef,
    totalCredits,
    rawAverage,
    average,
    passed,
    earnedCredits,
    ues: resolvedUes,
  };
}

/**
 * Calculates full program results (semesters, annual average, annual credits, and verdict).
 * Annual average and verdict are computed only when BOTH semesters have at least one entered grade.
 */
export function calculateProgram(program, state = {}, options = {}) {
  const cycle = options.cycle ?? 'licence';
  const config = getCycleConfig(cycle);
  const gradesMap = state.grades ?? {};
  const tpEnabledMap = state.tpEnabled ?? {};

  const semesters = program.semesters.map((sem) =>
    calculateSemester(sem, gradesMap, tpEnabledMap, config)
  );

  const totalCredits = semesters.reduce((acc, s) => acc + s.totalCredits, 0);
  const annualCredits = semesters.reduce((acc, s) => acc + s.earnedCredits, 0);
  const hasAllSemesters = semesters.length > 0 && semesters.every((s) => s.hasGrades);

  let rawAnnualAverage = null;
  let annualAverage = null;
  let verdict = 'pending';

  if (hasAllSemesters) {
    rawAnnualAverage = semesters.reduce((acc, s) => acc + s.rawAverage, 0) / semesters.length;
    annualAverage = round2(rawAnnualAverage);

    if (annualAverage >= config.passAverage) {
      verdict = 'admis';
    } else if (annualCredits >= config.debtMinCredits) {
      verdict = 'dettes';
    } else {
      verdict = 'ajourne';
    }
  }

  return {
    id: program.id,
    cycle,
    config,
    semesters,
    totalCredits,
    annualCredits,
    hasAllSemesters,
    rawAnnualAverage,
    annualAverage,
    verdict,
  };
}

/**
 * Returns true only when every active weight input of every module across all semesters has an entered grade.
 */
export function areAllFieldsFilled(program, state = {}) {
  if (!program?.semesters?.length) return false;
  const gradesMap = state.grades ?? {};
  const tpEnabledMap = state.tpEnabled ?? {};

  for (const sem of program.semesters) {
    for (const ue of sem.ues) {
      for (const mod of ue.modules) {
        const keys = getActiveWeightKeys(mod, Boolean(tpEnabledMap[mod.id]));
        const modGrades = gradesMap[mod.id] ?? {};
        for (const key of keys) {
          if (!parseGrade(modGrades[key]).entered) {
            return false;
          }
        }
      }
    }
  }
  return true;
}

/**
 * Extracts numeric semester index from semester id (e.g. "S3" -> 3) with 1-based fallback.
 */
export function getSemesterNumber(sem, fallbackIndex = 0) {
  const match = typeof sem?.id === 'string' ? sem.id.match(/\d+/) : null;
  return match ? Number(match[0]) : fallbackIndex + 1;
}
