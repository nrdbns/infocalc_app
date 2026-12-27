import {
  getActiveWeightKeys,
  calculateProgram,
  formatAvg,
} from '../engine/calc.js';
import { getProgramContext } from '../data/registry.js';
import { loadProgramState, saveProgramState } from '../store.js';
import { t, localizeName } from '../i18n/i18n.js';
import { icons } from './icons.js';
import {
  escapeHtml,
  renderFooter,
  renderTopBar,
  avgColorClass,
  renderVerdictBadge,
  formatProgramTitle,
  formatSemesterLabel,
  ueTypeStyle,
} from './shared.js';

const VALID_TYPING_RE = /^\d*(?:[.,]\d{0,2})?$/;

function cssEscape(value) {
  if (typeof globalThis.CSS?.escape === 'function') {
    return globalThis.CSS.escape(value);
  }
  return String(value).replace(/[^a-zA-Z0-9_-]/g, '\\$&');
}

export function validateGradeInput(raw) {
  const trimmed = String(raw ?? '').trim();
  if (trimmed === '') {
    return { valid: true, isEmpty: true, normalized: '' };
  }
  if (!VALID_TYPING_RE.test(trimmed)) {
    return { valid: false, isEmpty: false, normalized: trimmed };
  }
  if (trimmed === '.' || trimmed === ',') {
    return { valid: false, isEmpty: false, normalized: trimmed };
  }
  const num = Number(trimmed.replace(',', '.'));
  if (!Number.isFinite(num) || num < 0 || num > 20) {
    return { valid: false, isEmpty: false, normalized: trimmed };
  }
  return { valid: true, isEmpty: false, normalized: trimmed };
}

export function createCalculatorScreen({
  programId,
  initialSemIndex = 0,
  getTheme,
  onToggleTheme,
  onCycleLang,
  onChangeProgram,
}) {
  const ctx = getProgramContext(programId);
  if (!ctx) return null;

  const { program, cycle } = ctx;
  let activeSemIndex =
    Number.isInteger(initialSemIndex) && initialSemIndex >= 0 && initialSemIndex < program.semesters.length
      ? initialSemIndex
      : 0;
  const expandedUes = new Set();
  for (const sem of program.semesters) {
    for (const ue of sem.ues) {
      expandedUes.add(ue.id);
    }
  }

  let programState = loadProgramState(program.id);
  let hasMounted = false;
  const invalidDrafts = new Map();

  function persist() {
    saveProgramState(program.id, programState);
  }

  function getFieldDraft(modId, key) {
    const draftKey = `${modId}:${key}`;
    if (invalidDrafts.has(draftKey)) {
      return invalidDrafts.get(draftKey);
    }
    return programState.grades?.[modId]?.[key] ?? '';
  }

  function hasModuleInvalid(modId, keys) {
    return keys.some((k) => invalidDrafts.has(`${modId}:${k}`));
  }

  const WEIGHT_ACCENTS = {
    ex: {
      label: 'text-light-primary dark:text-dark-primary',
      focus: 'focus:border-brand-gold focus:ring-brand-gold/35',
    },
    td: {
      label: 'text-light-secondary dark:text-dark-secondary',
      focus: 'focus:border-brand-slate focus:ring-brand-slate/35',
    },
    tp: {
      label: 'text-teal-700 dark:text-brand-teal',
      focus: 'focus:border-brand-teal focus:ring-brand-teal/35',
    },
    cc: {
      label: 'text-light-tertiary dark:text-dark-tertiary',
      focus: 'focus:border-brand-violet focus:ring-brand-violet/35',
    },
    jury: {
      label: 'text-light-warning dark:text-dark-warning',
      focus: 'focus:border-brand-gold focus:ring-brand-gold/35',
    },
  };

  function renderInputsGridHtml(mod, keys) {
    const colsClass =
      keys.length === 1 ? 'grid-cols-1' : keys.length === 3 ? 'grid-cols-3' : 'grid-cols-2';

    return `
      <div class="grid ${colsClass} gap-gutter-sm mod-inputs-grid">
        ${keys
          .map((key) => {
            const draftKey = `${mod.id}:${key}`;
            const isInvalid = invalidDrafts.has(draftKey);
            const val = getFieldDraft(mod.id, key);
            const accent = WEIGHT_ACCENTS[key] ?? WEIGHT_ACCENTS.ex;
            const borderCls = isInvalid
              ? 'border-light-danger dark:border-dark-danger ring-2 ring-light-danger/30 dark:ring-dark-danger/30'
              : `border-light-outline-variant/50 dark:border-white/10 ${accent.focus} focus:ring-2`;

            return `
              <label class="flex flex-col gap-1">
                <span class="font-label text-label-sm ${accent.label} text-center truncate">
                  ${escapeHtml(t(`weight_${key}`))}
                </span>
                <input
                  type="text"
                  inputmode="decimal"
                  autocomplete="off"
                  autocorrect="off"
                  autocapitalize="off"
                  spellcheck="false"
                  dir="ltr"
                  placeholder="0.00"
                  value="${escapeHtml(val)}"
                  data-mod-id="${escapeHtml(mod.id)}"
                  data-weight-key="${escapeHtml(key)}"
                  aria-invalid="${isInvalid ? 'true' : 'false'}"
                  class="grade-input w-full h-12 rounded-input bg-light-surface-container-low dark:bg-dark-surface-container-lowest border text-center font-mono text-mono-md tabular-nums px-2 focus:outline-none transition-colors duration-state-change ${borderCls}"
                />
              </label>
            `;
          })
          .join('')}
      </div>
    `;
  }

  function getSummaryBoxClasses(semRes) {
    if (!semRes.hasGrades) {
      return 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant/40 dark:border-white/10';
    }
    return semRes.passed
      ? 'bg-light-success-container/20 dark:bg-dark-success-container/35 border-light-success/40 dark:border-dark-success/40'
      : 'bg-light-danger-container/20 dark:bg-dark-danger-container/35 border-light-danger/40 dark:border-dark-danger/40';
  }

  function updateCalculatedViews(container) {
    const calcResult = calculateProgram(program, programState, { cycle: cycle?.id ?? 'licence' });
    const semRes = calcResult.semesters[activeSemIndex];

    const boxCredits = container.querySelector('#box-credits');
    const boxAverage = container.querySelector('#box-average');
    const semCreditsEl = container.querySelector('#sem-credits');
    const semCreditsTotalEl = container.querySelector('#sem-credits-total');
    const semAvgEl = container.querySelector('#sem-average');

    if (semCreditsEl && semCreditsTotalEl && semAvgEl && boxCredits && boxAverage) {
      const nextCreditsStr = String(semRes.earnedCredits);
      const nextCreditsTotalStr = `/ ${semRes.totalCredits}`;
      const nextSemAvgStr = formatAvg(semRes.average);

      if (semCreditsEl.textContent !== nextCreditsStr) semCreditsEl.textContent = nextCreditsStr;
      if (semCreditsTotalEl.textContent !== nextCreditsTotalStr) semCreditsTotalEl.textContent = nextCreditsTotalStr;
      if (semAvgEl.textContent !== nextSemAvgStr) semAvgEl.textContent = nextSemAvgStr;

      const boxCls = `rounded-card border p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-xs transition-colors duration-state-change ${getSummaryBoxClasses(semRes)}`;
      if (boxCredits.className !== boxCls) boxCredits.className = boxCls;
      if (boxAverage.className !== boxCls) boxAverage.className = boxCls;

      const nextCreditsCls = `font-mono text-mono-lg tabular-nums ${
        semRes.hasGrades
          ? semRes.earnedCredits === semRes.totalCredits
            ? 'text-light-success dark:text-dark-success'
            : semRes.earnedCredits > 0
              ? 'text-light-warning dark:text-dark-warning'
              : 'text-light-danger dark:text-dark-danger'
          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
      }`;
      if (semCreditsEl.className !== nextCreditsCls) semCreditsEl.className = nextCreditsCls;

      const nextAvgCls = `font-mono text-mono-lg tabular-nums ${avgColorClass(semRes.average)}`;
      if (semAvgEl.className !== nextAvgCls) semAvgEl.className = nextAvgCls;
    }

    for (const ueRes of semRes.ues) {
      const ueAvgEl = container.querySelector(`[data-ue-avg="${cssEscape(ueRes.id)}"]`);
      if (ueAvgEl) {
        const nextUeAvg = formatAvg(ueRes.average);
        const nextUeCls = `font-mono text-mono-md tabular-nums ${avgColorClass(ueRes.average)}`;
        if (ueAvgEl.textContent !== nextUeAvg) ueAvgEl.textContent = nextUeAvg;
        if (ueAvgEl.className !== nextUeCls) ueAvgEl.className = nextUeCls;
      }
      for (const modRes of ueRes.modules) {
        const modAvgEl = container.querySelector(`[data-mod-avg="${cssEscape(modRes.id)}"]`);
        if (modAvgEl) {
          const nextModAvg = formatAvg(modRes.average);
          const nextModCls = `font-mono text-mono-md tabular-nums ${avgColorClass(modRes.average)}`;
          if (modAvgEl.textContent !== nextModAvg) modAvgEl.textContent = nextModAvg;
          if (modAvgEl.className !== nextModCls) modAvgEl.className = nextModCls;
        }
      }
    }

    const dockAvgEl = container.querySelector('#dock-annual-avg');
    const dockCreditsEl = container.querySelector('#dock-credits');
    const dockVerdictWrap = container.querySelector('#dock-verdict-wrap');

    if (dockAvgEl) {
      const nextDockAvg = formatAvg(calcResult.annualAverage);
      const nextDockCls = `font-mono text-mono-md tabular-nums ${
        calcResult.hasAllSemesters
          ? avgColorClass(calcResult.annualAverage)
          : 'text-light-on-surface dark:text-dark-on-surface'
      }`;
      if (dockAvgEl.textContent !== nextDockAvg) dockAvgEl.textContent = nextDockAvg;
      if (dockAvgEl.className !== nextDockCls) dockAvgEl.className = nextDockCls;
    }
    if (dockCreditsEl) {
      const nextDockCr = `${calcResult.annualCredits}/${calcResult.totalCredits}`;
      if (dockCreditsEl.textContent !== nextDockCr) dockCreditsEl.textContent = nextDockCr;
    }
    if (dockVerdictWrap) {
      const nextVerdictHtml = renderVerdictBadge(calcResult.verdict, 'sm');
      if (dockVerdictWrap.dataset.verdict !== calcResult.verdict) {
        dockVerdictWrap.dataset.verdict = calcResult.verdict;
        dockVerdictWrap.innerHTML = nextVerdictHtml;
      }
    }
  }

  const SEM_TAB_BASE =
    'min-h-[44px] py-gutter-sm px-gutter-md rounded-full transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold';
  const SEM_TAB_ACTIVE =
    'bg-gradient-to-r from-dark-primary to-brand-gold text-dark-background shadow-md shadow-brand-gold/20';
  const SEM_TAB_INACTIVE =
    'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface';

  function renderUeListHtml(activeSem, semRes) {
    return activeSem.ues
      .map((ue, ueIdx) => {
        const ueRes = semRes.ues[ueIdx];
        const isExpanded = expandedUes.has(ue.id);
        const ueStyle = ueTypeStyle(ue.type);
        const ueHeading = ue.name ? localizeName(ue.name) : t(`ue_${ue.type}`);

        return `
          <article class="ue-card rounded-card bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/40 dark:border-white/10 overflow-hidden shadow-sm ${ueStyle.accent}">
            <button
              type="button"
              class="ue-toggle w-full min-h-[56px] p-4 sm:p-5 flex items-center justify-between gap-gutter-md text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-gold"
              data-ue-id="${escapeHtml(ue.id)}"
              aria-expanded="${isExpanded ? 'true' : 'false'}"
            >
              <div class="flex flex-col gap-1 min-w-0">
                <div class="flex items-center gap-gutter-sm flex-wrap">
                  <span class="px-2.5 py-0.5 rounded-full font-label text-label-sm ${ueStyle.badge}">${escapeHtml(ue.id)}</span>
                  <span class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">${escapeHtml(ueHeading)}</span>
                </div>
                <span class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant" dir="ltr">
                  ${escapeHtml(t('coefLabel'))} ${ueRes.totalCoef} • ${ueRes.totalCredits} ${escapeHtml(t('creditsLabel'))}
                </span>
              </div>

              <div class="flex items-center gap-gutter-sm shrink-0">
                <span data-ue-avg="${escapeHtml(ue.id)}" dir="ltr" class="font-mono text-mono-md tabular-nums ${avgColorClass(ueRes.average)}">
                  ${formatAvg(ueRes.average)}
                </span>
                <span class="ue-chevron inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant transition-transform duration-state-change ${isExpanded ? 'rotate-180' : ''}">
                  ${icons.expandMore('w-5 h-5')}
                </span>
              </div>
            </button>

            <div class="ue-body ${isExpanded ? '' : 'hidden'} px-4 sm:px-5 pb-4 sm:pb-5 flex flex-col gap-gutter-md border-t border-light-outline-variant/20 dark:border-white/10 pt-gutter-md">
              ${ue.modules
                .map((mod, mIdx) => {
                  const modRes = ueRes.modules[mIdx];
                  const tpEnabled = Boolean(programState.tpEnabled?.[mod.id]);
                  const keys = getActiveWeightKeys(mod, tpEnabled);
                  const hasInvalid = hasModuleInvalid(mod.id, keys);

                  return `
                    <div class="module-row flex flex-col gap-gutter-sm ${mIdx > 0 ? 'pt-gutter-md border-t border-light-outline-variant/20 dark:border-white/10' : ''}" data-mod-row="${escapeHtml(mod.id)}">
                      <div class="flex items-start justify-between gap-gutter-sm">
                        <div class="min-w-0">
                          <h3 class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                            ${escapeHtml(localizeName(mod.name))}
                          </h3>
                          <p class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant" dir="ltr">
                            ${escapeHtml(t('coefLabel'))} ${mod.coef} | ${mod.credits} ${escapeHtml(t('creditsLabel'))}
                          </p>
                        </div>

                        <div class="flex items-center gap-gutter-sm shrink-0">
                          ${
                            mod.tp?.optional
                              ? `
                            <label class="inline-flex items-center gap-1.5 cursor-pointer min-h-[44px] px-1">
                              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${escapeHtml(t('tpLabel'))}</span>
                              <input
                                type="checkbox"
                                class="tp-toggle sr-only peer"
                                data-mod-id="${escapeHtml(mod.id)}"
                                aria-label="${escapeHtml(t('tpToggleLabel', { module: localizeName(mod.name) }))}"
                                ${tpEnabled ? 'checked' : ''}
                              />
                              <span class="w-9 h-5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-highest peer-checked:bg-brand-gold/40 border border-light-outline-variant/40 dark:border-white/10 relative transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand-gold after:content-[''] after:absolute after:top-1/2 after:-translate-y-1/2 after:start-0.5 after:w-3.5 after:h-3.5 after:rounded-full after:bg-light-on-surface dark:after:bg-dark-on-surface peer-checked:after:translate-x-4 rtl:peer-checked:after:-translate-x-4 after:transition-transform"></span>
                            </label>
                          `
                              : ''
                          }
                          <span data-mod-avg="${escapeHtml(mod.id)}" dir="ltr" class="min-w-[3rem] text-end font-mono text-mono-md tabular-nums ${avgColorClass(modRes.average)}">
                            ${formatAvg(modRes.average)}
                          </span>
                        </div>
                      </div>

                      <div data-inputs-wrap="${escapeHtml(mod.id)}">
                        ${renderInputsGridHtml(mod, keys)}
                      </div>

                      <p data-mod-error="${escapeHtml(mod.id)}" role="alert" class="${hasInvalid ? '' : 'hidden'} font-label text-label-sm text-light-danger dark:text-dark-danger">
                        ${escapeHtml(t('invalidGradeError'))}
                      </p>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </article>
        `;
      })
      .join('');
  }

  function render(container, animate = true) {
    const calcResult = calculateProgram(program, programState, { cycle: cycle?.id ?? 'licence' });
    const activeSem = program.semesters[activeSemIndex];
    const semRes = calcResult.semesters[activeSemIndex];
    const cycleName = cycle ? localizeName(cycle.names) : 'Licence';
    const programTitle = formatProgramTitle(ctx) || program.id;
    const shouldAnimate = animate && !hasMounted;
    const isWeb = !(typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.());

    const homeBtn = `
      <button
        type="button"
        id="change-program-btn"
        aria-label="${escapeHtml(t('homeLabel'))}"
        title="${escapeHtml(t('homeLabel'))}"
        class="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/40 dark:border-white/10 text-light-on-surface dark:text-dark-on-surface hover:border-brand-gold/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-colors duration-state-change"
      >
        ${icons.home('w-5 h-5')}
      </button>
    `;

    container.innerHTML = `
      <div class="${shouldAnimate ? 'ic-screen-enter ' : ''}relative min-h-screen w-full overflow-x-hidden flex flex-col pb-28">
        <div class="relative z-10 w-full max-w-lg md:max-w-3xl mx-auto px-4 sm:px-page-margin pt-gutter-lg pb-gutter-xl flex-1 flex flex-col gap-gutter-lg">
          <!-- Top Bar: Home | Centered Logo | Language & Theme -->
          ${renderTopBar({ leftHtml: homeBtn, theme: getTheme() })}

          <!-- Program Identity Header -->
          <header class="flex flex-col min-w-0">
            <span class="font-label text-label-sm text-light-secondary dark:text-dark-secondary uppercase tracking-wider">
              ${escapeHtml(cycleName)}
            </span>
            <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface truncate">
              ${escapeHtml(programTitle)}
            </h1>
          </header>

          <!-- Semester Tabs -->
          <div role="tablist" aria-label="${escapeHtml(t('semestersLabel'))}" class="grid grid-cols-2 p-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/40 dark:border-white/10 gap-1.5">
            ${program.semesters
              .map((sem, idx) => {
                const selected = idx === activeSemIndex;
                const label = formatSemesterLabel(sem, idx);
                return `
                  <button
                    type="button"
                    role="tab"
                    data-sem-index="${idx}"
                    aria-selected="${selected ? 'true' : 'false'}"
                    class="${SEM_TAB_BASE} ${selected ? SEM_TAB_ACTIVE : SEM_TAB_INACTIVE}"
                  >
                    <span class="font-label text-label-lg">${escapeHtml(label)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>

          <!-- Semester Summary Stat Boxes -->
          <section class="grid grid-cols-2 gap-gutter-md" aria-label="${escapeHtml(t('semesterSummaryLabel'))}">
            <article id="box-credits" class="rounded-card border p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-xs ${getSummaryBoxClasses(semRes)}">
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                ${escapeHtml(t('semesterCredits'))}
              </span>
              <div class="flex items-baseline gap-gutter-xs" dir="ltr">
                <span id="sem-credits" class="font-mono text-mono-lg tabular-nums">${semRes.earnedCredits}</span>
                <span id="sem-credits-total" class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">/ ${semRes.totalCredits}</span>
              </div>
            </article>

            <article id="box-average" class="rounded-card border p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-xs ${getSummaryBoxClasses(semRes)}">
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider">
                ${escapeHtml(t('semesterAverage'))}
              </span>
              <div class="flex items-baseline gap-gutter-xs" dir="ltr">
                <span id="sem-average" class="font-mono text-mono-lg tabular-nums ${avgColorClass(semRes.average)}">${formatAvg(semRes.average)}</span>
                <span class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">/ 20</span>
              </div>
            </article>
          </section>

          <!-- Collapsible UE Cards -->
          <main id="ue-list" class="flex flex-col gap-gutter-md">
            ${renderUeListHtml(activeSem, semRes)}
          </main>

          ${isWeb ? '' : renderFooter()}
        </div>

        <!-- Always-visible Floating Bottom Dock -->
        <div class="${
          isWeb
            ? 'fixed bottom-0 inset-x-0 z-30 px-4 sm:px-page-margin pt-3 pb-[max(0.45rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-light-background via-light-background/85 to-transparent dark:from-dark-background dark:via-dark-background/85 pointer-events-none flex flex-col items-center gap-1.5'
            : 'fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-0 z-30 px-4 sm:px-page-margin pointer-events-none'
        }">
          <a
            href="#/result/${encodeURIComponent(program.id)}"
            aria-label="${escapeHtml(t('viewResultLabel'))}"
            class="pointer-events-auto w-full max-w-lg md:max-w-3xl mx-auto min-h-[58px] rounded-dock bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant/60 dark:border-white/15 px-5 py-3 shadow-md flex items-center justify-between gap-3 hover:border-brand-gold/60 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-transform duration-state-change"
          >
            <div class="flex items-center gap-5 sm:gap-8">
              <div class="flex flex-col">
                <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  ${escapeHtml(t('annualAverage'))}
                </span>
                <span id="dock-annual-avg" dir="ltr" class="font-mono text-mono-md tabular-nums text-light-on-surface dark:text-dark-on-surface">
                  ${formatAvg(calcResult.annualAverage)}
                </span>
              </div>
              <div class="flex flex-col">
                <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  ${escapeHtml(t('creditsDockLabel'))}
                </span>
                <span id="dock-credits" dir="ltr" class="font-mono text-mono-md tabular-nums text-light-on-surface dark:text-dark-on-surface">
                  ${calcResult.annualCredits}/${calcResult.totalCredits}
                </span>
              </div>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <div id="dock-verdict-wrap">
                ${renderVerdictBadge(calcResult.verdict, 'sm')}
              </div>
              <span class="inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ${icons.expandLess('w-5 h-5')}
              </span>
            </div>
          </a>
          ${
            isWeb
              ? `<footer class="w-full max-w-lg md:max-w-3xl text-center">
                  <p class="font-label text-[11px] leading-tight text-light-on-surface-variant/85 dark:text-dark-on-surface-variant/85">
                    ${escapeHtml(t('footerText'))}
                  </p>
                </footer>`
              : ''
          }
        </div>
      </div>
    `;

    hasMounted = true;
    updateCalculatedViews(container);
    bindEvents(container);
  }

  function findModuleDef(modId) {
    for (const sem of program.semesters) {
      for (const ue of sem.ues) {
        const mod = ue.modules.find((m) => m.id === modId);
        if (mod) return mod;
      }
    }
    return null;
  }

  function bindGradeInputs(scopeEl, rootContainer) {
    scopeEl.querySelectorAll('.grade-input').forEach((input) => {
      input.addEventListener('input', () => {
        const modId = input.dataset.modId;
        const key = input.dataset.weightKey;
        const draftKey = `${modId}:${key}`;
        const validation = validateGradeInput(input.value);

        if (!validation.valid) {
          invalidDrafts.set(draftKey, input.value);
          input.setAttribute('aria-invalid', 'true');
          input.classList.remove(
            'border-light-outline-variant/40',
            'dark:border-white/10',
            'focus:border-brand-gold',
            'focus:ring-brand-gold/40'
          );
          input.classList.add(
            'border-light-danger',
            'dark:border-dark-danger',
            'ring-2',
            'ring-light-danger/30',
            'dark:ring-dark-danger/30'
          );
        } else {
          invalidDrafts.delete(draftKey);
          input.setAttribute('aria-invalid', 'false');
          input.classList.remove(
            'border-light-danger',
            'dark:border-dark-danger',
            'ring-2',
            'ring-light-danger/30',
            'dark:ring-dark-danger/30'
          );
          input.classList.add(
            'border-light-outline-variant/40',
            'dark:border-white/10',
            'focus:border-brand-gold',
            'focus:ring-brand-gold/40'
          );

          if (!programState.grades[modId]) {
            programState.grades[modId] = {};
          }
          if (validation.isEmpty) {
            delete programState.grades[modId][key];
          } else {
            programState.grades[modId][key] = validation.normalized;
          }
          persist();
        }

        const mod = findModuleDef(modId);
        const keys = mod ? getActiveWeightKeys(mod, Boolean(programState.tpEnabled?.[modId])) : [];
        const errEl = rootContainer.querySelector(`[data-mod-error="${cssEscape(modId)}"]`);
        if (errEl) {
          errEl.classList.toggle('hidden', !hasModuleInvalid(modId, keys));
        }

        updateCalculatedViews(rootContainer);
      });

      input.addEventListener('keydown', (e) => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
          return;
        }

        const visibleInputs = Array.from(rootContainer.querySelectorAll('.grade-input')).filter(
          (el) => !el.closest('.ue-body.hidden')
        );
        const currentIdx = visibleInputs.indexOf(input);
        if (currentIdx === -1) return;

        if (e.key === 'ArrowRight') {
          const atEnd =
            input.selectionStart === null ||
            (input.selectionStart === input.value.length && input.selectionEnd === input.value.length);
          if (atEnd && currentIdx + 1 < visibleInputs.length) {
            e.preventDefault();
            visibleInputs[currentIdx + 1].focus();
            visibleInputs[currentIdx + 1].select();
          }
          return;
        }

        if (e.key === 'ArrowLeft') {
          const atStart =
            input.selectionStart === null ||
            (input.selectionStart === 0 && input.selectionEnd === 0);
          if (atStart && currentIdx - 1 >= 0) {
            e.preventDefault();
            visibleInputs[currentIdx - 1].focus();
            visibleInputs[currentIdx - 1].select();
          }
          return;
        }

        e.preventDefault();
        const visibleRows = Array.from(rootContainer.querySelectorAll('.module-row')).filter(
          (row) => !row.closest('.ue-body.hidden')
        );
        const currentRow = input.closest('.module-row');
        const rowIdx = visibleRows.indexOf(currentRow);
        if (rowIdx === -1) return;

        const currentRowInputs = Array.from(currentRow.querySelectorAll('.grade-input'));
        const colIdx = currentRowInputs.indexOf(input);
        const targetRowIdx = e.key === 'ArrowDown' ? rowIdx + 1 : rowIdx - 1;

        if (targetRowIdx >= 0 && targetRowIdx < visibleRows.length) {
          const targetInputs = Array.from(visibleRows[targetRowIdx].querySelectorAll('.grade-input'));
          if (targetInputs.length > 0) {
            const target = targetInputs[Math.min(colIdx, targetInputs.length - 1)];
            target.focus();
            target.select();
          }
        }
      });
    });
  }

  function bindUeListEvents(scopeEl, rootContainer) {
    scopeEl.querySelectorAll('.ue-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ueId = btn.dataset.ueId;
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        const nextExpanded = !expanded;
        if (nextExpanded) {
          expandedUes.add(ueId);
        } else {
          expandedUes.delete(ueId);
        }
        btn.setAttribute('aria-expanded', nextExpanded ? 'true' : 'false');
        const body = btn.parentElement.querySelector('.ue-body');
        const chev = btn.querySelector('.ue-chevron');
        body?.classList.toggle('hidden', !nextExpanded);
        chev?.classList.toggle('rotate-180', nextExpanded);
      });
    });

    scopeEl.querySelectorAll('.tp-toggle').forEach((toggle) => {
      toggle.addEventListener('change', () => {
        const modId = toggle.dataset.modId;
        programState.tpEnabled[modId] = toggle.checked;
        persist();

        const mod = findModuleDef(modId);
        const wrap = scopeEl.querySelector(`[data-inputs-wrap="${cssEscape(modId)}"]`);
        if (mod && wrap) {
          const keys = getActiveWeightKeys(mod, toggle.checked);
          wrap.innerHTML = renderInputsGridHtml(mod, keys);
          bindGradeInputs(wrap, rootContainer);

          const errEl = scopeEl.querySelector(`[data-mod-error="${cssEscape(modId)}"]`);
          if (errEl) {
            errEl.classList.toggle('hidden', !hasModuleInvalid(modId, keys));
          }
        }
        updateCalculatedViews(rootContainer);
      });
    });

    bindGradeInputs(scopeEl, rootContainer);
  }

  function switchSemester(container, nextIdx) {
    activeSemIndex = nextIdx;
    container.querySelectorAll('[data-sem-index]').forEach((tab) => {
      const isSelected = Number(tab.dataset.semIndex) === activeSemIndex;
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      tab.className = `${SEM_TAB_BASE} ${isSelected ? SEM_TAB_ACTIVE : SEM_TAB_INACTIVE}`;
    });

    const ueListEl = container.querySelector('#ue-list');
    if (!ueListEl) {
      render(container, false);
      return;
    }

    const calcResult = calculateProgram(program, programState, { cycle: cycle?.id ?? 'licence' });
    const activeSem = program.semesters[activeSemIndex];
    const semRes = calcResult.semesters[activeSemIndex];

    ueListEl.innerHTML = renderUeListHtml(activeSem, semRes);
    bindUeListEvents(ueListEl, container);
    updateCalculatedViews(container);
  }

  function bindEvents(container) {
    container.querySelector('[data-action="cycle-lang"]')?.addEventListener('click', () => {
      onCycleLang();
      render(container, false);
    });
    container.querySelector('[data-action="toggle-theme"]')?.addEventListener('click', () => {
      onToggleTheme();
      render(container, false);
    });
    container.querySelector('#change-program-btn')?.addEventListener('click', () => {
      onChangeProgram();
    });

    container.querySelectorAll('[data-sem-index]').forEach((tab) => {
      tab.addEventListener('click', () => {
        const nextIdx = Number(tab.dataset.semIndex);
        if (!Number.isNaN(nextIdx) && nextIdx !== activeSemIndex) {
          switchSemester(container, nextIdx);
        }
      });
    });

    const ueListEl = container.querySelector('#ue-list') || container;
    bindUeListEvents(ueListEl, container);
  }

  return { render };
}
