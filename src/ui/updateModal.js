import { t } from '../i18n/i18n.js';
import { icons } from './icons.js';
import { escapeHtml } from './shared.js';

const MODAL_ROOT_ID = 'infocalc-update-modal';

function removeExistingModal() {
  document.getElementById(MODAL_ROOT_ID)?.remove();
}

function mountDialog({ title, badge, bodyHtml, actionsHtml, onClose }) {
  removeExistingModal();

  const overlay = document.createElement('div');
  overlay.id = MODAL_ROOT_ID;
  overlay.className =
    'fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm ic-screen-enter';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'update-modal-title');

  overlay.innerHTML = `
    <div class="w-full max-w-md rounded-card bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-white/15 p-5 shadow-xl flex flex-col gap-4">
      <div class="flex items-start justify-between gap-3">
        <div class="flex flex-col gap-1 min-w-0">
          ${
            badge
              ? `<span class="inline-flex self-start items-center px-2.5 py-0.5 rounded-full bg-brand-gold/15 text-light-primary dark:text-dark-primary border border-brand-gold/30 font-mono text-label-sm">
                  ${escapeHtml(badge)}
                </span>`
              : ''
          }
          <h2 id="update-modal-title" class="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            ${escapeHtml(title)}
          </h2>
        </div>
        <button
          type="button"
          data-modal-close
          aria-label="${escapeHtml(t('whatsNewClose'))}"
          class="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold shrink-0"
        >
          ${icons.close('w-4 h-4')}
        </button>
      </div>

      ${bodyHtml}

      <div class="flex items-center justify-end gap-gutter-sm pt-1">
        ${actionsHtml}
      </div>
    </div>
  `;

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKeyDown);
    overlay.remove();
    onClose?.();
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      close();
    }
  };

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      close();
    }
  });
  overlay.querySelector('[data-modal-close]')?.addEventListener('click', close);
  document.addEventListener('keydown', onKeyDown);
  document.body.appendChild(overlay);

  return { overlay, close };
}

export function showUpdateAvailableModal({ version, summary, releaseUrl, onClose } = {}) {
  const safeSummary = summary || t('updateDefaultSummary');
  const { overlay, close } = mountDialog({
    title: t('updateAvailableTitle'),
    badge: t('updateVersionBadge', { version }),
    bodyHtml: `
      <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
        ${escapeHtml(safeSummary)}
      </p>
    `,
    actionsHtml: `
      <button
        type="button"
        id="update-later-btn"
        class="min-h-[44px] px-gutter-lg rounded-full bg-light-surface-container dark:bg-dark-surface-container-high border border-light-outline-variant/40 dark:border-white/10 font-label text-label-lg text-light-on-surface dark:text-dark-on-surface hover:border-brand-gold/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
      >
        ${escapeHtml(t('updateLater'))}
      </button>
      <a
        id="update-now-link"
        href="${escapeHtml(releaseUrl)}"
        target="_blank"
        rel="noopener noreferrer"
        class="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-gutter-xl rounded-full bg-gradient-to-r from-dark-primary to-brand-gold text-dark-background font-label text-label-lg hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
      >
        <span>${escapeHtml(t('updateAction'))}</span>
        <span class="rtl:rotate-180 inline-flex items-center">${icons.arrowForward('w-4 h-4')}</span>
      </a>
    `,
    onClose,
  });

  overlay.querySelector('#update-later-btn')?.addEventListener('click', close);
  overlay.querySelector('#update-now-link')?.addEventListener('click', close);
  return { overlay, close };
}

export function showWhatsNewModal({ version, entries = [], onClose } = {}) {
  const listHtml = entries
    .map(
      (entry) => `
        <div class="flex flex-col gap-1.5">
          ${
            entries.length > 1
              ? `<span class="font-mono text-mono-sm font-semibold text-brand-gold" dir="ltr">v${escapeHtml(entry.version)}</span>`
              : ''
          }
          <ul class="list-disc ps-5 flex flex-col gap-1.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
            ${entry.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
          </ul>
        </div>
      `
    )
    .join('');

  const { overlay, close } = mountDialog({
    title: t('whatsNewTitle'),
    badge: t('whatsNewSubtitle', { version }),
    bodyHtml: `<div class="flex flex-col gap-3 max-h-[55vh] overflow-y-auto">${listHtml}</div>`,
    actionsHtml: `
      <button
        type="button"
        id="whats-new-close-btn"
        class="min-h-[44px] px-gutter-xl rounded-full bg-gradient-to-r from-dark-primary to-brand-gold text-dark-background font-label text-label-lg hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
      >
        ${escapeHtml(t('whatsNewClose'))}
      </button>
    `,
    onClose,
  });

  overlay.querySelector('#whats-new-close-btn')?.addEventListener('click', close);
  return { overlay, close };
}
