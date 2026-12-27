import { getActiveWeightKeys } from '../engine/calc.js';
import { t } from '../i18n/i18n.js';
import { escapeHtml, cssEscape } from './shared.js';

const VALID_TYPING_RE = /^\d*(?:[.,]\d{0,2})?$/;

export const WEIGHT_ACCENTS = {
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

export function renderInputsGridHtml(mod, keys, invalidDrafts, getFieldDraft) {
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

export function bindGradeInputs({
  scopeEl,
  rootContainer,
  invalidDrafts,
  programState,
  findModuleDef,
  hasModuleInvalid,
  persist,
  updateCalculatedViews,
}) {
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
