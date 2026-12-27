import {
  getSpecialties,
  getYears,
  getTracks,
  isYearSelectable,
  isTrackSelectable,
  resolveProgramId,
  getProgramContext,
} from '../data/registry.js';
import { t, localizeName } from '../i18n/i18n.js';
import { bindUtilityControls } from './shared.js';
import {
  renderDepartmentCardsHtml,
  renderDepartmentsPageHtml,
  renderYearsPageHtml,
} from './selectViews.js';

export function createSelectScreen({
  getTheme,
  onToggleTheme,
  onCycleLang,
  onSelectProgram,
  initialProgramId,
}) {
  const ctx = initialProgramId ? getProgramContext(initialProgramId) : null;

  const state = {
    page: 'departments',
    cycleId: ctx?.cycle?.id ?? 'licence',
    specialtyId: ctx?.specialty?.id ?? 'informatique',
    yearId: ctx?.year?.id ?? 'L1',
    trackId: ctx?.track?.id ?? null,
    searchQuery: '',
  };
  let lastRenderedPage = null;

  function syncYearAndTrack() {
    const years = getYears(state.cycleId, state.specialtyId);
    let year = years.find((y) => y.id === state.yearId);
    if (!year) {
      year = years.find((y) => isYearSelectable(y)) ?? years[0] ?? null;
      state.yearId = year?.id ?? null;
    }

    const tracks = year ? getTracks(state.cycleId, state.specialtyId, year.id) : [];
    if (tracks.length > 0) {
      const existing = tracks.find((tr) => tr.id === state.trackId);
      if (!existing) {
        const firstValid = tracks.find((tr) => isTrackSelectable(tr)) ?? tracks[0];
        state.trackId = firstValid?.id ?? null;
      }
    } else {
      state.trackId = null;
    }
  }

  syncYearAndTrack();

  function getSelectionSummaryLabel() {
    const specs = getSpecialties();
    const spec = specs.find((s) => s.id === state.specialtyId);
    const years = getYears(state.cycleId, state.specialtyId);
    const year = years.find((y) => y.id === state.yearId);
    const tracks = year ? getTracks(state.cycleId, state.specialtyId, year.id) : [];
    const track = tracks.find((tr) => tr.id === state.trackId);

    const parts = [];
    if (spec) parts.push(localizeName(spec.shortNames ?? spec.names));
    if (year) parts.push(localizeName(year.names));
    if (track && isTrackSelectable(track)) {
      parts.push(track.shortName ? localizeName(track.shortName) : localizeName(track.names));
    }
    return parts.join(' ');
  }

  function bindDepartmentClicks(container) {
    container.querySelectorAll('[data-spec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        state.specialtyId = btn.dataset.spec;
        state.cycleId = 'licence';
        state.yearId = null;
        state.trackId = null;
        state.page = 'years';
        render(container);
      });
    });
  }

  function renderDepartmentsPage(container, animate = false) {
    container.innerHTML = renderDepartmentsPageHtml({
      searchQuery: state.searchQuery,
      theme: getTheme(),
      animate,
    });

    bindUtilityControls(container, {
      onCycleLang,
      onToggleTheme,
      onRefresh: () => render(container),
    });

    const searchInput = container.querySelector('#specialty-search');
    const specGrid = container.querySelector('#specialty-grid');
    if (searchInput && specGrid) {
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        specGrid.innerHTML = renderDepartmentCardsHtml(state.searchQuery);
        bindDepartmentClicks(container);
      });
    }

    bindDepartmentClicks(container);
  }

  function updateYearSelection(container) {
    syncYearAndTrack();
    const resolvedProgramId = resolveProgramId(
      state.cycleId,
      state.specialtyId,
      state.yearId,
      state.trackId
    );
    const ctaText = resolvedProgramId
      ? t('continueCta', { label: getSelectionSummaryLabel() })
      : t('selectAvailablePrompt');

    container.querySelectorAll('[data-year]').forEach((btn) => {
      if (btn.disabled) return;
      const btnCycle = btn.dataset.cycle || 'licence';
      const selected = btnCycle === state.cycleId && btn.dataset.year === state.yearId;
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
      btn.className = `min-h-[60px] rounded-card border p-3 flex flex-col items-center justify-center gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-colors transition-transform duration-state-change active:scale-[0.97] ${
        selected
          ? 'bg-gradient-to-br from-dark-primary to-brand-gold text-dark-background border-brand-gold shadow-sm'
          : 'bg-light-surface-container-low dark:bg-dark-surface-container-high border-light-outline-variant/50 dark:border-white/10 text-light-on-surface dark:text-dark-on-surface hover:border-brand-gold/50'
      }`;
      const sub = btn.querySelector('[data-year-sub]');
      if (sub) {
        sub.className = `font-mono text-mono-sm ${
          selected
            ? 'text-dark-background/80'
            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
        }`;
      }
    });

    container.querySelectorAll('[data-track]').forEach((btn) => {
      if (btn.disabled) return;
      const selected = state.cycleId === 'master' && btn.dataset.track === state.trackId;
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
      btn.className = `w-full rounded-card border px-4 py-3 flex items-center justify-between gap-2 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-colors transition-transform duration-state-change active:scale-[0.985] ${
        selected
          ? 'bg-gradient-to-r from-dark-primary to-brand-gold text-dark-background border-brand-gold shadow-sm'
          : 'bg-light-surface-container-low dark:bg-dark-surface-container-high border-light-outline-variant/50 dark:border-white/10 text-light-on-surface dark:text-dark-on-surface hover:border-brand-gold/50'
      }`;
      const badge = btn.querySelector('[data-track-badge]');
      if (badge) {
        badge.className = `px-2 py-0.5 rounded-full font-mono text-mono-sm shrink-0 ${
          selected
            ? 'bg-dark-background/15 text-dark-background'
            : 'bg-brand-gold/15 text-light-primary dark:text-dark-primary'
        }`;
      }
    });

    const cta = container.querySelector('#continue-cta');
    if (cta) {
      const labelSpan = cta.querySelector('[data-cta-label]');
      if (labelSpan) labelSpan.textContent = ctaText;
      cta.disabled = !resolvedProgramId;
      cta.className = `w-full min-h-[50px] inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full font-label transition-transform duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold ${
        resolvedProgramId
          ? 'bg-gradient-to-r from-dark-primary to-brand-gold text-dark-background hover:opacity-95 active:scale-[0.98]'
          : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-outline dark:text-dark-outline cursor-not-allowed opacity-70'
      }`;
    }
  }

  function renderYearsPage(container, animate = false) {
    syncYearAndTrack();
    const resolvedProgramId = resolveProgramId(
      state.cycleId,
      state.specialtyId,
      state.yearId,
      state.trackId
    );
    const ctaText = resolvedProgramId
      ? t('continueCta', { label: getSelectionSummaryLabel() })
      : t('selectAvailablePrompt');

    container.innerHTML = renderYearsPageHtml({
      state,
      resolvedProgramId,
      ctaText,
      theme: getTheme(),
      animate,
    });

    bindUtilityControls(container, {
      onCycleLang,
      onToggleTheme,
      onRefresh: () => render(container),
    });

    container.querySelector('#back-to-departments')?.addEventListener('click', () => {
      state.page = 'departments';
      render(container);
    });

    container.querySelectorAll('[data-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        state.cycleId = 'master';
        state.trackId = btn.dataset.track;
        if (state.yearId !== 'M1' && state.yearId !== 'M2') {
          state.yearId = 'M1';
        }
        updateYearSelection(container);
      });
    });

    container.querySelectorAll('[data-year]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        const targetCycle = btn.dataset.cycle || 'licence';
        state.cycleId = targetCycle;
        state.yearId = btn.dataset.year;
        if (targetCycle === 'licence') {
          state.trackId = null;
        } else if (!state.trackId) {
          const tracks = getTracks('master', state.specialtyId, state.yearId);
          state.trackId = tracks.find((tr) => isTrackSelectable(tr))?.id ?? tracks[0]?.id ?? null;
        }
        updateYearSelection(container);
      });
    });

    container.querySelector('#continue-cta')?.addEventListener('click', () => {
      const currentResolved = resolveProgramId(
        state.cycleId,
        state.specialtyId,
        state.yearId,
        state.trackId
      );
      if (currentResolved) {
        onSelectProgram(currentResolved);
      }
    });
  }

  function render(container) {
    const pageChanged = lastRenderedPage !== null && lastRenderedPage !== state.page;
    const isInitial = lastRenderedPage === null;
    lastRenderedPage = state.page;
    const shouldAnimate = isInitial || pageChanged;

    const run = () => {
      if (state.page === 'departments') {
        renderDepartmentsPage(container, shouldAnimate);
      } else {
        renderYearsPage(container, shouldAnimate);
      }
    };

    if (pageChanged && typeof document.startViewTransition === 'function') {
      document.startViewTransition(run);
    } else {
      run();
    }
  }

  return { render };
}
