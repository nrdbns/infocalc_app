import {
  getCycles,
  getSpecialties,
  getYears,
  getTracks,
  isSpecialtySelectable,
  isYearSelectable,
  isTrackSelectable,
  resolveProgramId,
  getProgramContext,
} from '../data/registry.js';
import { t, localizeName } from '../i18n/i18n.js';
import { icons } from './icons.js';
import { escapeHtml, renderFooter, renderTopBar } from './shared.js';

export function createSelectScreen({ getTheme, onToggleTheme, onCycleLang, onSelectProgram, initialProgramId }) {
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

  function renderDepartmentCardsHtml() {
    const q = state.searchQuery.trim().toLowerCase();
    const specs = getSpecialties().filter((spec) => {
      if (!q) return true;
      const haystack = [
        spec.names?.fr,
        spec.names?.en,
        spec.names?.ar,
        spec.shortNames?.fr,
        spec.shortNames?.en,
        spec.shortNames?.ar,
        spec.subtitle?.fr,
        spec.subtitle?.en,
        spec.subtitle?.ar,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    if (specs.length === 0) {
      return `
        <p class="text-center py-gutter-lg font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          ${escapeHtml(t('noSpecialtyResults'))}
        </p>
      `;
    }

    return specs
      .map((spec) => {
        const selectable = isSpecialtySelectable(spec);
        const iconFn = icons[spec.icon] ?? icons.school;

        const cardClasses = selectable
          ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-brand-gold/60 hover:border-brand-gold active:scale-[0.985]'
          : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant/40 dark:border-white/10 opacity-75 cursor-not-allowed';

        return `
          <button
            type="button"
            data-spec="${escapeHtml(spec.id)}"
            ${selectable ? '' : 'disabled aria-disabled="true"'}
            class="w-full rounded-card border p-4 sm:p-5 text-start flex items-center justify-between gap-3 min-h-[72px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-transform duration-state-change ${cardClasses}"
          >
            <div class="flex items-center gap-3.5 min-w-0">
              <span class="inline-flex items-center justify-center w-11 h-11 rounded-lg shrink-0 ${
                selectable
                  ? 'bg-brand-gold/15 text-light-primary dark:text-dark-primary border border-brand-gold/30'
                  : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }">
                ${iconFn('w-5 h-5')}
              </span>
              <div class="flex flex-col gap-0.5 min-w-0">
                <span class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface truncate">
                  ${escapeHtml(localizeName(spec.names))}
                </span>
                <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  ${escapeHtml(localizeName(spec.subtitle))}
                </span>
              </div>
            </div>

            ${
              selectable
                ? `<span class="rtl:rotate-180 inline-flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-r from-dark-primary to-brand-gold text-dark-background shrink-0">
                    ${icons.arrowForward('w-4 h-4')}
                  </span>`
                : `<span class="shrink-0 px-2.5 py-1 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm whitespace-nowrap">
                    ${escapeHtml(t('comingSoon'))}
                  </span>`
            }
          </button>
        `;
      })
      .join('');
  }

  function renderDepartmentsPage(container, animate = false) {
    const leftBadge = `
      <div class="inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/40 dark:border-white/10 max-w-full">
        <span class="text-brand-gold shrink-0">${icons.school('w-4 h-4')}</span>
        <span class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface truncate">LMD</span>
      </div>
    `;

    container.innerHTML = `
      <div class="${animate ? 'ic-screen-enter ' : ''}relative min-h-screen w-full overflow-x-hidden flex flex-col">
        <div class="relative z-10 w-full max-w-lg md:max-w-2xl mx-auto px-4 sm:px-page-margin pt-gutter-lg pb-gutter-xl flex-1 flex flex-col gap-gutter-lg">
          ${renderTopBar({ leftHtml: leftBadge, theme: getTheme() })}

          <!-- Home Welcome Hero Card -->
          <section class="rounded-card bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/50 dark:border-white/10 p-5 flex flex-col gap-3 shadow-sm">
            <div class="flex items-center justify-between gap-3">
              <div class="min-w-0">
                <span class="font-label text-label-sm text-brand-gold uppercase tracking-wider">
                  ${escapeHtml(t('systemBadge'))}
                </span>
                <h1 class="font-display text-display-lg-mobile md:text-display-lg tracking-tight infocalc-title-gradient leading-tight">
                  ${escapeHtml(t('appName'))}
                </h1>
              </div>
              <div class="shrink-0">
                ${icons.logo('w-14 h-14')}
              </div>
            </div>

            <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
              ${escapeHtml(t('heroSubtitle'))}
            </p>

            <div class="flex flex-wrap items-center gap-2 pt-1">
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-success-container/70 dark:bg-dark-success-container/50 text-light-success dark:text-dark-success font-label text-label-sm">
                ${icons.verified('w-3.5 h-3.5')}
                <span>${escapeHtml(t('homeTagExact'))}</span>
              </span>
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-secondary-container/70 dark:bg-dark-secondary-container/60 text-light-secondary dark:text-dark-secondary font-label text-label-sm">
                ${icons.clock('w-3.5 h-3.5')}
                <span>${escapeHtml(t('homeTagOffline'))}</span>
              </span>
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-gold/15 text-light-primary dark:text-dark-primary font-label text-label-sm">
                ${icons.filePdf('w-3.5 h-3.5')}
                <span>${escapeHtml(t('homeTagPdf'))}</span>
              </span>
            </div>
          </section>

          <!-- Departments Section -->
          <section class="flex flex-col gap-gutter-md" aria-labelledby="dep-heading">
            <div class="flex items-center justify-between gap-2">
              <h2 id="dep-heading" class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                ${escapeHtml(t('departmentsTitle'))}
              </h2>
            </div>

            <label class="relative flex items-center w-full">
              <span class="sr-only">${escapeHtml(t('searchSpecialtyLabel'))}</span>
              <span class="absolute start-4 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none inline-flex items-center">
                ${icons.search('w-4 h-4')}
              </span>
              <input
                id="specialty-search"
                type="search"
                value="${escapeHtml(state.searchQuery)}"
                placeholder="${escapeHtml(t('searchSpecialtyPlaceholder'))}"
                class="w-full min-h-[44px] rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/50 dark:border-white/10 ps-11 pe-4 py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/35"
              />
            </label>

            <div id="specialty-grid" class="flex flex-col gap-gutter-md">
              ${renderDepartmentCardsHtml()}
            </div>
          </section>

          ${renderFooter()}
        </div>
      </div>
    `;

    container.querySelector('[data-action="cycle-lang"]')?.addEventListener('click', () => {
      onCycleLang();
      render(container);
    });
    container.querySelector('[data-action="toggle-theme"]')?.addEventListener('click', () => {
      onToggleTheme();
      render(container);
    });

    const searchInput = container.querySelector('#specialty-search');
    const specGrid = container.querySelector('#specialty-grid');
    if (searchInput && specGrid) {
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        specGrid.innerHTML = renderDepartmentCardsHtml();
        bindDepartmentClicks(container);
      });
    }

    bindDepartmentClicks(container);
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
          selected ? 'text-dark-background/80' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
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
    const spec = getSpecialties().find((s) => s.id === state.specialtyId);
    const cycles = getCycles();
    const licenceCycle = cycles.find((c) => c.id === 'licence');
    const masterCycle = cycles.find((c) => c.id === 'master');

    const licenceYears = getYears('licence', state.specialtyId);
    const masterYears = getYears('master', state.specialtyId);
    const masterTracks = masterYears[0]?.tracks ?? [];
    const masterAvailable = masterYears.some((y) => isYearSelectable(y));

    const resolvedProgramId = resolveProgramId(
      state.cycleId,
      state.specialtyId,
      state.yearId,
      state.trackId
    );
    const ctaText = resolvedProgramId
      ? t('continueCta', { label: getSelectionSummaryLabel() })
      : t('selectAvailablePrompt');

    const backBtn = `
      <button
        type="button"
        id="back-to-departments"
        aria-label="${escapeHtml(t('backToDepartments'))}"
        class="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/40 dark:border-white/10 text-light-on-surface dark:text-dark-on-surface hover:border-brand-gold/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-colors duration-state-change max-w-full"
      >
        <span class="rtl:rotate-180 inline-flex items-center shrink-0">${icons.arrowBack('w-4 h-4')}</span>
        <span class="font-label text-label-sm truncate">${escapeHtml(t('backToDepartments'))}</span>
      </button>
    `;

    container.innerHTML = `
      <div class="${animate ? 'ic-screen-enter ' : ''}relative min-h-screen w-full overflow-x-hidden flex flex-col">
        <div class="relative z-10 w-full max-w-lg md:max-w-2xl mx-auto px-4 sm:px-page-margin pt-gutter-lg pb-gutter-xl flex-1 flex flex-col gap-gutter-lg">
          ${renderTopBar({ leftHtml: backBtn, theme: getTheme() })}

          <!-- Chosen Department Header -->
          <section class="flex items-center gap-3 pt-1">
            <span class="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-brand-gold/15 text-light-primary dark:text-dark-primary border border-brand-gold/30 shrink-0">
              ${(icons[spec?.icon] ?? icons.terminal)('w-5 h-5')}
            </span>
            <div class="min-w-0">
              <span class="font-label text-label-sm text-brand-gold uppercase tracking-wider">
                ${escapeHtml(t('systemBadge'))}
              </span>
              <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface truncate">
                ${escapeHtml(localizeName(spec?.names))}
              </h1>
            </div>
          </section>

          <!-- Licence Section (L1, L2, L3) -->
          <section class="rounded-card bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/50 dark:border-white/10 p-4 sm:p-5 flex flex-col gap-gutter-md" aria-labelledby="licence-heading">
            <div>
              <h2 id="licence-heading" class="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                ${escapeHtml(localizeName(licenceCycle?.names))}
              </h2>
              <p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ${escapeHtml(localizeName(licenceCycle?.subtitle))}
              </p>
            </div>

            <div class="grid grid-cols-3 gap-gutter-sm">
              ${licenceYears
                .map((year) => {
                  const selectable = isYearSelectable(year);
                  const selected = selectable && year.id === state.yearId;
                  return `
                    <button
                      type="button"
                      data-cycle="licence"
                      data-year="${escapeHtml(year.id)}"
                      ${selectable ? '' : 'disabled aria-disabled="true"'}
                      aria-pressed="${selectable && state.cycleId === 'licence' && year.id === state.yearId ? 'true' : 'false'}"
                      class="min-h-[60px] rounded-card border p-3 flex flex-col items-center justify-center gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-colors transition-transform duration-state-change active:scale-[0.97] ${
                        selectable && state.cycleId === 'licence' && year.id === state.yearId
                          ? 'bg-gradient-to-br from-dark-primary to-brand-gold text-dark-background border-brand-gold shadow-sm'
                          : selectable
                            ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high border-light-outline-variant/50 dark:border-white/10 text-light-on-surface dark:text-dark-on-surface hover:border-brand-gold/50'
                            : 'bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/50 border-light-outline-variant/20 dark:border-white/5 text-light-outline dark:text-dark-outline opacity-60 cursor-not-allowed'
                      }"
                    >
                      <span class="font-mono text-mono-md font-bold">${escapeHtml(localizeName(year.names))}</span>
                      ${
                        year.semestersLabel
                          ? `<span data-year-sub class="font-mono text-mono-sm ${selectable && state.cycleId === 'licence' && year.id === state.yearId ? 'text-dark-background/80' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}">${escapeHtml(year.semestersLabel)}</span>`
                          : ''
                      }
                    </button>
                  `;
                })
                .join('')}
            </div>
          </section>

          <!-- Master Section (Specialties first, then M1 / M2) -->
          <section class="rounded-card bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/50 dark:border-white/10 p-4 sm:p-5 flex flex-col gap-gutter-md ${masterAvailable ? '' : 'opacity-80'}" aria-labelledby="master-heading">
            <div class="flex items-center justify-between gap-2">
              <div>
                <h2 id="master-heading" class="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  ${escapeHtml(localizeName(masterCycle?.names))}
                </h2>
                <p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  ${escapeHtml(localizeName(masterCycle?.subtitle))}
                </p>
              </div>
              ${
                masterAvailable
                  ? ''
                  : `<span class="px-2.5 py-1 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm whitespace-nowrap">
                      ${escapeHtml(t('comingSoon'))}
                    </span>`
              }
            </div>

            <div class="flex flex-col gap-2">
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ${escapeHtml(t('stepTrackTitle'))}
              </span>
              <div class="flex flex-col gap-2">
                ${masterTracks
                  .map((track) => {
                    const trSelectable = isTrackSelectable(track);
                    const trSelected = trSelectable && state.cycleId === 'master' && state.trackId === track.id;
                    const shortText = track.shortName ? localizeName(track.shortName) : track.id.toUpperCase();
                    return `
                      <button
                        type="button"
                        data-track="${escapeHtml(track.id)}"
                        ${trSelectable ? '' : 'disabled aria-disabled="true"'}
                        aria-pressed="${trSelected ? 'true' : 'false'}"
                        class="w-full rounded-card border px-4 py-3 flex items-center justify-between gap-2 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-colors transition-transform duration-state-change active:scale-[0.985] ${
                          trSelected
                            ? 'bg-gradient-to-r from-dark-primary to-brand-gold text-dark-background border-brand-gold shadow-sm'
                            : trSelectable
                              ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high border-light-outline-variant/50 dark:border-white/10 text-light-on-surface dark:text-dark-on-surface hover:border-brand-gold/50'
                              : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant/30 dark:border-white/10 opacity-70 cursor-not-allowed'
                        }"
                      >
                        <span class="font-body text-body-md font-medium truncate">
                          ${escapeHtml(localizeName(track.names))}
                        </span>
                        ${
                          trSelectable
                            ? `<span data-track-badge class="px-2 py-0.5 rounded-full font-mono text-mono-sm shrink-0 ${
                                trSelected
                                  ? 'bg-dark-background/15 text-dark-background'
                                  : 'bg-brand-gold/15 text-light-primary dark:text-dark-primary'
                              }">${escapeHtml(shortText)}</span>`
                            : `<span class="px-2 py-0.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm whitespace-nowrap">
                                ${escapeHtml(t('comingSoon'))}
                              </span>`
                        }
                      </button>
                    `;
                  })
                  .join('')}
              </div>
            </div>

            <div class="grid grid-cols-2 gap-gutter-sm">
              ${masterYears
                .map((year) => {
                  const selectable = isYearSelectable(year);
                  const selected = selectable && state.cycleId === 'master' && year.id === state.yearId;
                  return `
                    <button
                      type="button"
                      data-cycle="master"
                      data-year="${escapeHtml(year.id)}"
                      ${selectable ? '' : 'disabled aria-disabled="true"'}
                      aria-pressed="${selected ? 'true' : 'false'}"
                      class="min-h-[60px] rounded-card border p-3 flex flex-col items-center justify-center gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-colors transition-transform duration-state-change active:scale-[0.97] ${
                        selected
                          ? 'bg-gradient-to-br from-dark-primary to-brand-gold text-dark-background border-brand-gold shadow-sm'
                          : selectable
                            ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high border-light-outline-variant/50 dark:border-white/10 text-light-on-surface dark:text-dark-on-surface hover:border-brand-gold/50'
                            : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant/25 dark:border-white/5 text-light-outline dark:text-dark-outline cursor-not-allowed'
                      }"
                    >
                      <span class="font-mono text-mono-md font-bold">${escapeHtml(localizeName(year.names))}</span>
                      ${
                        year.semestersLabel
                          ? `<span data-year-sub class="font-mono text-mono-sm ${selected ? 'text-dark-background/80' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}">${escapeHtml(year.semestersLabel)}</span>`
                          : ''
                      }
                    </button>
                  `;
                })
                .join('')}
            </div>
          </section>

          <button
            type="button"
            id="continue-cta"
            ${resolvedProgramId ? '' : 'disabled'}
            class="w-full min-h-[50px] inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full font-label transition-transform duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold ${
              resolvedProgramId
                ? 'bg-gradient-to-r from-dark-primary to-brand-gold text-dark-background hover:opacity-95 active:scale-[0.98]'
                : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-outline dark:text-dark-outline cursor-not-allowed opacity-70'
            }"
          >
            <span data-cta-label class="text-label-lg">${escapeHtml(ctaText)}</span>
            <span class="rtl:rotate-180 inline-flex items-center">${icons.arrowForward('w-5 h-5')}</span>
          </button>

          ${renderFooter()}
        </div>
      </div>
    `;

    container.querySelector('[data-action="cycle-lang"]')?.addEventListener('click', () => {
      onCycleLang();
      render(container);
    });
    container.querySelector('[data-action="toggle-theme"]')?.addEventListener('click', () => {
      onToggleTheme();
      render(container);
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
