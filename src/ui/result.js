import { calculateProgram, formatAvg, areAllFieldsFilled } from '../engine/calc.js';
import { getProgramContext } from '../data/registry.js';
import { loadProgramState, clearProgramState } from '../store.js';
import { t } from '../i18n/i18n.js';
import { icons } from './icons.js';
import {
  ICON_BTN_CLASSES,
  escapeHtml,
  renderFooter,
  renderTopBar,
  bindUtilityControls,
  avgColorClass,
  renderVerdictBadge,
  formatProgramTitle,
  formatSemesterLabel,
} from './shared.js';
import { buildShareText, copyToClipboard, exportProgramPdf } from './pdfExport.js';
import { renderSemesterTranscriptHtml } from './resultTranscript.js';

export function createResultScreen({
  programId,
  getTheme,
  onToggleTheme,
  onCycleLang,
  onOpenSemester,
}) {
  const ctx = getProgramContext(programId);
  if (!ctx) return null;

  const { program, cycle } = ctx;
  let confirmingReset = false;
  let hasMounted = false;
  let copiedTimeout = null;
  let showCopied = false;
  let pdfReadyTimeout = null;
  let showPdfReady = false;
  let isExportingPdf = false;
  let actionError = '';

  function showActionError(container, message) {
    actionError = message;
    const errEl = container.querySelector('#result-action-error');
    if (errEl) {
      errEl.textContent = message;
      errEl.classList.toggle('hidden', !message);
    }
  }

  function setPdfButtonState(container, { loading = false, ready = false, enabled = true } = {}) {
    isExportingPdf = loading;
    showPdfReady = ready;
    const btn = container.querySelector('#export-pdf-btn');
    const label = container.querySelector('#pdf-text');
    if (btn) {
      btn.disabled = !enabled || loading;
      btn.setAttribute('aria-busy', loading ? 'true' : 'false');
    }
    if (label) {
      label.textContent = loading ? t('pdfGenerating') : ready ? t('pdfExported') : t('exportPdf');
    }
  }

  function markPdfReady(container) {
    setPdfButtonState(container, { loading: false, ready: true, enabled: true });
    if (pdfReadyTimeout) clearTimeout(pdfReadyTimeout);
    pdfReadyTimeout = setTimeout(() => {
      setPdfButtonState(container, { loading: false, ready: false, enabled: true });
    }, 2200);
  }

  function render(container, animate = true) {
    const shouldAnimate = animate && !hasMounted;
    const programState = loadProgramState(program.id);
    const result = calculateProgram(program, programState, { cycle: cycle?.id ?? 'licence' });
    const allFieldsFilled = areAllFieldsFilled(program, programState);
    const programTitle = formatProgramTitle(ctx) || program.id;

    const radius = 60;
    const circumference = Number((2 * Math.PI * radius).toFixed(2));
    const ratio =
      result.hasAllSemesters && result.annualAverage !== null
        ? Math.min(1, Math.max(0, result.annualAverage / 20))
        : 0;
    const targetOffset = Number((circumference * (1 - ratio)).toFixed(2));
    const creditsPct =
      result.totalCredits > 0 ? Math.round((result.annualCredits / result.totalCredits) * 100) : 0;

    const gradStart = !result.hasAllSemesters
      ? '#94A3B8'
      : result.annualAverage >= result.config.passAverage
        ? '#FFC665'
        : '#FB7185';
    const gradEnd = !result.hasAllSemesters
      ? '#60A5FA'
      : result.annualAverage >= result.config.passAverage
        ? '#4ADE80'
        : '#DC2626';

    const closeBtn = `
      <a
        href="#/calc/${encodeURIComponent(program.id)}"
        aria-label="${escapeHtml(t('closeResult'))}"
        class="${ICON_BTN_CLASSES}"
      >
        ${icons.close('w-5 h-5')}
      </a>
    `;

    container.innerHTML = `
      <div class="${shouldAnimate ? 'ic-screen-enter ' : ''}relative min-h-screen w-full overflow-x-hidden flex flex-col justify-end md:justify-center">
        <div class="relative z-10 w-full max-w-lg md:max-w-3xl mx-auto md:my-gutter-xl rounded-t-card md:rounded-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-t md:border border-light-outline-variant/50 dark:border-white/15 px-4 sm:px-page-margin pt-gutter-md pb-gutter-xl shadow-md flex flex-col gap-gutter-lg">
          <div class="flex justify-center md:hidden" aria-hidden="true">
            <span class="w-12 h-1.5 rounded-full bg-light-outline-variant dark:bg-white/20"></span>
          </div>

          ${renderTopBar({ leftHtml: closeBtn, theme: getTheme() })}

          <header class="min-w-0 text-center">
            <span class="font-label text-label-sm text-brand-gold uppercase tracking-wider">
              ${escapeHtml(t('resultSubtitle'))}
            </span>
            <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface truncate">
              ${escapeHtml(programTitle)}
            </h1>
          </header>

          <section class="rounded-card bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/40 dark:border-white/10 p-5 flex flex-col items-center gap-gutter-md" aria-label="${escapeHtml(t('annualAverageLabel'))}">
            <div class="relative w-40 h-40 flex items-center justify-center">
              <svg class="w-40 h-40 -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
                <defs>
                  <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="${gradStart}"></stop>
                    <stop offset="100%" stop-color="${gradEnd}"></stop>
                  </linearGradient>
                </defs>
                <circle
                  cx="70"
                  cy="70"
                  r="${radius}"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="10"
                  class="text-light-surface-container-high dark:text-white/10"
                ></circle>
                <circle
                  id="gauge-arc"
                  cx="70"
                  cy="70"
                  r="${radius}"
                  fill="none"
                  stroke="url(#gaugeGrad)"
                  stroke-width="10"
                  stroke-linecap="round"
                  stroke-dasharray="${circumference}"
                  stroke-dashoffset="${shouldAnimate ? circumference : targetOffset}"
                  data-target-offset="${targetOffset}"
                  class="${shouldAnimate ? 'transition-[stroke-dashoffset] duration-gauge-fill delay-gauge-fill ease-gauge-fill' : ''}"
                ></circle>
              </svg>
              <div class="absolute inset-0 flex flex-col items-center justify-center" dir="ltr">
                <span class="font-mono text-mono-lg tabular-nums ${avgColorClass(result.annualAverage)}">
                  ${formatAvg(result.annualAverage)}
                </span>
                <span class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  / 20.00
                </span>
              </div>
            </div>

            <div class="flex flex-wrap items-center justify-center gap-gutter-md">
              ${renderVerdictBadge(result.verdict, 'lg')}
              <span class="font-mono text-mono-sm font-semibold text-light-on-surface dark:text-dark-on-surface" dir="ltr">
                ${escapeHtml(t('creditsAcquired', { earned: result.annualCredits, total: result.totalCredits }))}
              </span>
            </div>

            <div class="w-full max-w-xs h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-highest overflow-hidden">
              <div class="h-full rounded-full bg-gradient-to-r from-brand-gold to-dark-success transition-all duration-500" style="width: ${creditsPct}%"></div>
            </div>

            ${
              !result.hasAllSemesters
                ? `<p class="text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
                    ${escapeHtml(t('pendingHint'))}
                  </p>`
                : ''
            }
          </section>

          <section class="grid grid-cols-2 gap-gutter-md" aria-label="${escapeHtml(t('semesterBreakdownLabel'))}">
            ${result.semesters
              .map((sem, idx) => {
                const label = formatSemesterLabel(sem, idx);
                const accent =
                  idx === 0 ? 'border-t-2 border-t-brand-slate' : 'border-t-2 border-t-brand-teal';
                return `
                  <button
                    type="button"
                    data-open-sem="${idx}"
                    class="rounded-card bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/50 dark:border-white/10 hover:border-brand-gold/70 active:scale-[0.98] p-4 flex flex-col gap-1.5 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-transform duration-state-change shadow-sm ${accent}"
                  >
                    <div class="flex items-center justify-between gap-1 w-full">
                      <span class="font-label text-label-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        ${escapeHtml(label)}
                      </span>
                      <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-gold/15 text-light-primary dark:text-dark-primary font-label text-[10px] shrink-0">
                        ${icons.edit('w-3 h-3')}
                        <span>${escapeHtml(t('modifyLabel'))}</span>
                      </span>
                    </div>
                    <span dir="ltr" class="font-mono text-mono-lg tabular-nums ${avgColorClass(sem.average)}">
                      ${formatAvg(sem.average)}
                    </span>
                    <span dir="ltr" class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      ${escapeHtml(t('creditsShort', { earned: sem.earnedCredits, total: sem.totalCredits }))}
                    </span>
                  </button>
                `;
              })
              .join('')}
          </section>

          <div class="flex flex-col gap-gutter-lg">
            ${program.semesters
              .map((semDef, sIdx) =>
                renderSemesterTranscriptHtml(semDef, result.semesters[sIdx], sIdx)
              )
              .join('')}
          </div>

          ${
            confirmingReset
              ? `
            <div role="alertdialog" aria-labelledby="reset-confirm-title" class="rounded-card bg-light-danger-container/50 dark:bg-dark-danger-container/40 border border-light-danger/50 dark:border-dark-danger/50 p-gutter-lg flex flex-col gap-gutter-md">
              <div class="flex flex-col gap-gutter-xs">
                <h3 id="reset-confirm-title" class="font-title text-title-sm text-light-danger dark:text-dark-danger">
                  ${escapeHtml(t('resetConfirmTitle'))}
                </h3>
                <p class="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  ${escapeHtml(t('resetConfirmDesc'))}
                </p>
              </div>
              <div class="flex items-center justify-end gap-gutter-sm">
                <button
                  type="button"
                  id="cancel-reset-btn"
                  class="min-h-[44px] px-gutter-lg rounded-full bg-light-surface-container dark:bg-dark-surface-container-high border border-light-outline-variant/40 dark:border-white/10 font-label text-label-lg text-light-on-surface dark:text-dark-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                >
                  ${escapeHtml(t('cancelReset'))}
                </button>
                <button
                  type="button"
                  id="confirm-reset-btn"
                  class="min-h-[44px] px-gutter-lg rounded-full bg-light-danger dark:bg-dark-danger text-light-on-danger dark:text-dark-on-danger font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                >
                  ${escapeHtml(t('confirmReset'))}
                </button>
              </div>
            </div>
          `
              : ''
          }

          <div class="flex flex-col gap-2">
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm">
              <button
                id="export-pdf-btn"
                type="button"
                ${allFieldsFilled && !isExportingPdf ? '' : 'disabled aria-disabled="true"'}
                aria-busy="${isExportingPdf ? 'true' : 'false'}"
                class="col-span-2 sm:col-span-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full font-label focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-transform duration-state-change ${
                  allFieldsFilled
                    ? 'bg-gradient-to-r from-dark-primary to-brand-gold text-dark-background hover:opacity-95 active:scale-[0.98]'
                    : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-outline dark:text-dark-outline opacity-60 cursor-not-allowed'
                }"
              >
                ${icons.filePdf('w-5 h-5')}
                <span id="pdf-text" class="font-label text-label-lg">
                  ${escapeHtml(isExportingPdf ? t('pdfGenerating') : showPdfReady ? t('pdfExported') : t('exportPdf'))}
                </span>
              </button>

              <button
                id="share-btn"
                type="button"
                class="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-light-secondary-container/70 dark:bg-dark-secondary-container/70 border border-light-secondary/30 dark:border-dark-secondary/30 text-light-secondary dark:text-dark-secondary font-label hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-transform duration-state-change"
              >
                ${icons.share('w-5 h-5')}
                <span id="share-text" class="font-label text-label-lg">
                  ${escapeHtml(showCopied ? t('copied') : t('shareResult'))}
                </span>
              </button>

              <button
                id="reset-btn"
                type="button"
                class="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-light-danger-container/50 dark:bg-dark-danger-container/40 border border-light-danger/30 dark:border-dark-danger/30 text-light-danger dark:text-dark-danger font-label hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-transform duration-state-change"
              >
                ${icons.reset('w-5 h-5')}
                <span class="font-label text-label-lg">${escapeHtml(t('resetGrades'))}</span>
              </button>
            </div>
            ${
              !allFieldsFilled
                ? `<p class="text-center font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    ${escapeHtml(t('pdfDisabledHint'))}
                  </p>`
                : ''
            }
            <p id="result-action-error" role="alert" class="${actionError ? '' : 'hidden '}text-center font-label text-label-sm text-light-danger dark:text-dark-danger">
              ${escapeHtml(actionError)}
            </p>
          </div>

          ${renderFooter()}
        </div>
      </div>
    `;

    if (shouldAnimate) {
      const arc = container.querySelector('#gauge-arc');
      if (arc) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            arc.style.strokeDashoffset = arc.dataset.targetOffset;
          });
        });
      }
    }

    hasMounted = true;
    bindEvents(container, result, allFieldsFilled, programTitle);
  }

  function bindEvents(container, result, allFieldsFilled, programTitle) {
    bindUtilityControls(container, {
      onCycleLang,
      onToggleTheme,
      onRefresh: () => render(container, false),
    });

    container.querySelectorAll('[data-open-sem]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const semIdx = Number(btn.dataset.openSem);
        if (onOpenSemester) {
          onOpenSemester(semIdx);
        }
      });
    });

    container.querySelector('#export-pdf-btn')?.addEventListener('click', async () => {
      if (!allFieldsFilled || isExportingPdf) return;
      showActionError(container, '');
      setPdfButtonState(container, { loading: true, ready: false, enabled: true });
      try {
        const status = await exportProgramPdf(ctx, result);
        if (status === 'exported') {
          markPdfReady(container);
        } else if (status === 'error') {
          setPdfButtonState(container, { loading: false, ready: false, enabled: true });
          showActionError(container, t('pdfExportError'));
        } else {
          setPdfButtonState(container, { loading: false, ready: false, enabled: true });
        }
      } catch (err) {
        console.error('PDF export failed:', err);
        setPdfButtonState(container, { loading: false, ready: false, enabled: true });
        showActionError(container, t('pdfExportError'));
      }
    });

    container.querySelector('#share-btn')?.addEventListener('click', async () => {
      showActionError(container, '');
      const text = buildShareText(result, programTitle);
      if (navigator.share) {
        try {
          await navigator.share({
            title: t('shareSummaryTitle', { program: programTitle }),
            text,
          });
          return;
        } catch (err) {
          if (err?.name === 'AbortError') return;
        }
      }

      try {
        const copied = await copyToClipboard(text);
        if (!copied) {
          showActionError(container, t('shareError'));
          return;
        }
        showCopied = true;
        const shareTextEl = container.querySelector('#share-text');
        if (shareTextEl) shareTextEl.textContent = t('copied');
        if (copiedTimeout) clearTimeout(copiedTimeout);
        copiedTimeout = setTimeout(() => {
          showCopied = false;
          const el = container.querySelector('#share-text');
          if (el) el.textContent = t('shareResult');
        }, 2000);
      } catch (err) {
        console.error('Share/clipboard copy failed:', err);
        showActionError(container, t('shareError'));
      }
    });

    container.querySelector('#reset-btn')?.addEventListener('click', () => {
      confirmingReset = true;
      render(container, false);
    });

    container.querySelector('#cancel-reset-btn')?.addEventListener('click', () => {
      confirmingReset = false;
      render(container, false);
    });

    container.querySelector('#confirm-reset-btn')?.addEventListener('click', () => {
      clearProgramState(program.id);
      confirmingReset = false;
      render(container, false);
    });
  }

  return { render };
}
