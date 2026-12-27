import { icons } from './icons.js';
import { t, getLang, localizeName } from '../i18n/i18n.js';
import { getSemesterNumber } from '../engine/calc.js';

export const ICON_BTN_CLASSES =
  'inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/40 dark:border-white/10 text-light-on-surface dark:text-dark-on-surface hover:border-brand-gold/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-colors duration-state-change';

export function cssEscape(value) {
  if (typeof globalThis.CSS?.escape === 'function') {
    return globalThis.CSS.escape(value);
  }
  return String(value).replace(/[^a-zA-Z0-9_-]/g, '\\$&');
}

export function runViewTransition(fn) {
  if (typeof document !== 'undefined' && typeof document.startViewTransition === 'function') {
    try {
      document.startViewTransition(fn);
      return;
    } catch (err) {
      console.warn('View transition failed, rendering immediately:', err);
    }
  }
  fn();
}

export function bindUtilityControls(container, { onCycleLang, onToggleTheme, onRefresh }) {
  container.querySelector('[data-action="cycle-lang"]')?.addEventListener('click', () => {
    onCycleLang();
    onRefresh();
  });
  container.querySelector('[data-action="toggle-theme"]')?.addEventListener('click', () => {
    onToggleTheme();
    onRefresh();
  });
}

export function formatSemesterLabel(sem, fallbackIndex = 0) {
  const num = getSemesterNumber(sem, fallbackIndex);
  return t('semesterTab', { n: num });
}

export function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderFooter() {
  return `
    <footer class="mt-auto pt-gutter-sm pb-gutter-xs text-center">
      <p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        ${escapeHtml(t('footerText'))}
      </p>
    </footer>
  `;
}

export function renderUtilityControls(theme) {
  const lang = getLang().toUpperCase();
  const isDark = theme !== 'light';
  return `
    <div class="flex items-center gap-gutter-sm shrink-0">
      <button
        type="button"
        data-action="cycle-lang"
        aria-label="${escapeHtml(t('switchLangLabel'))}"
        class="${ICON_BTN_CLASSES} px-gutter-md"
      >
        <span class="font-label text-label-sm leading-none">${escapeHtml(lang)}</span>
      </button>

      <button
        type="button"
        data-action="toggle-theme"
        aria-label="${escapeHtml(t('switchThemeLabel'))}"
        class="${ICON_BTN_CLASSES}"
      >
        ${isDark ? icons.sun('w-5 h-5') : icons.moon('w-5 h-5')}
      </button>
    </div>
  `;
}

export function renderTopBar({ leftHtml = '', theme }) {
  return `
    <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 w-full">
      <div class="justify-self-start min-w-0 max-w-full">
        ${leftHtml}
      </div>
      <div class="justify-self-center shrink-0">
        ${icons.logo('w-10 h-10')}
      </div>
      <div class="justify-self-end shrink-0">
        ${renderUtilityControls(theme)}
      </div>
    </div>
  `;
}

export function ueTypeStyle(type) {
  switch (type) {
    case 'UEF':
      return {
        badge:
          'bg-brand-gold/20 text-light-primary dark:text-dark-primary border border-brand-gold/30',
        accent: 'border-s-4 border-s-brand-gold',
      };
    case 'UEM':
      return {
        badge:
          'bg-brand-slate/20 text-light-secondary dark:text-dark-secondary border border-brand-slate/30',
        accent: 'border-s-4 border-s-brand-slate',
      };
    case 'UED':
      return {
        badge:
          'bg-brand-violet/20 text-light-tertiary dark:text-dark-tertiary border border-brand-violet/30',
        accent: 'border-s-4 border-s-brand-violet',
      };
    case 'UET':
    default:
      return {
        badge: 'bg-brand-teal/20 text-teal-700 dark:text-brand-teal border border-brand-teal/30',
        accent: 'border-s-4 border-s-brand-teal',
      };
  }
}

export function avgColorClass(avg) {
  if (avg === null || avg === undefined) {
    return 'text-light-on-surface-variant dark:text-dark-on-surface-variant';
  }
  return avg >= 10
    ? 'text-light-success dark:text-dark-success'
    : 'text-light-danger dark:text-dark-danger';
}

export function verdictBadgeConfig(verdict) {
  switch (verdict) {
    case 'admis':
      return {
        classes:
          'bg-light-success-container/40 dark:bg-dark-success-container/70 border-light-success/40 dark:border-dark-success/40 text-light-success dark:text-dark-success',
        icon: icons.verified('w-4 h-4'),
        label: t('verdict_admis'),
      };
    case 'dettes':
      return {
        classes:
          'bg-light-warning-container/60 dark:bg-dark-warning-container/70 border-light-warning/40 dark:border-dark-warning/40 text-light-warning dark:text-dark-warning',
        icon: icons.alert('w-4 h-4'),
        label: t('verdict_dettes'),
      };
    case 'ajourne':
      return {
        classes:
          'bg-light-danger-container/50 dark:bg-dark-danger-container/70 border-light-danger/40 dark:border-dark-danger/40 text-light-danger dark:text-dark-danger',
        icon: icons.alert('w-4 h-4'),
        label: t('verdict_ajourne'),
      };
    default:
      return {
        classes:
          'bg-light-surface-container-high dark:bg-dark-surface-container-high border-light-outline-variant/40 dark:border-white/15 text-light-on-surface-variant dark:text-dark-on-surface-variant',
        icon: icons.clock('w-4 h-4'),
        label: t('verdict_pending'),
      };
  }
}

export function renderVerdictBadge(verdict, size = 'sm') {
  const cfg = verdictBadgeConfig(verdict);
  const pad = size === 'lg' ? 'px-gutter-lg py-gutter-xs' : 'px-gutter-md py-gutter-xs';
  const textToken = size === 'lg' ? 'text-label-lg' : 'text-label-sm';
  return `
    <span role="status" class="inline-flex items-center gap-gutter-xs whitespace-nowrap ${pad} rounded-full border ${cfg.classes}">
      ${cfg.icon}
      <span class="font-label ${textToken} uppercase tracking-wider leading-none">${escapeHtml(cfg.label)}</span>
    </span>
  `;
}

export function formatProgramTitle(ctx) {
  if (!ctx) return '';
  const parts = [];
  if (ctx.specialty) {
    parts.push(localizeName(ctx.specialty.shortNames ?? ctx.specialty.names));
  }
  if (ctx.year) parts.push(localizeName(ctx.year.names));
  if (ctx.track) {
    const trackLabel = ctx.track.shortName
      ? localizeName(ctx.track.shortName)
      : localizeName(ctx.track.names);
    parts.push(trackLabel);
  }
  return parts.join(' • ');
}
