import { formatAvg } from '../engine/calc.js';
import { t, localizeName } from '../i18n/i18n.js';
import { escapeHtml, avgColorClass, formatSemesterLabel, ueTypeStyle } from './shared.js';

export function renderSemesterTranscriptHtml(semDef, semRes, sIdx) {
  const semTitle = formatSemesterLabel(semDef, sIdx);

  const headerAccent =
    sIdx === 0
      ? 'bg-brand-slate/10 border-b border-brand-slate/25'
      : 'bg-brand-teal/10 border-b border-brand-teal/25';

  const avgBadgeCls = !semRes.hasGrades
    ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
    : semRes.passed
      ? 'bg-light-success-container dark:bg-dark-success-container text-light-success dark:text-dark-success'
      : 'bg-light-danger-container dark:bg-dark-danger-container text-light-danger dark:text-dark-danger';

  return `
    <section class="rounded-card bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/50 dark:border-white/10 overflow-hidden shadow-sm">
      <div class="px-4 py-3 flex flex-wrap items-center justify-between gap-2 ${headerAccent}">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full font-label text-label-lg ${avgBadgeCls}">
          <span>${escapeHtml(semTitle)}</span>
          <span dir="ltr" class="font-mono font-bold">${formatAvg(semRes.average)}</span>
        </div>

        <span dir="ltr" class="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant/30 dark:border-white/10">
          ${escapeHtml(t('creditsShort', { earned: semRes.earnedCredits, total: semRes.totalCredits }))}
        </span>
      </div>

      <div class="grid grid-cols-[1fr_3.2rem_2.6rem_3.6rem] items-center gap-1.5 px-4 py-2 bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant/30 dark:border-white/10 text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-[10px] tracking-wider uppercase">
        <span>${escapeHtml(t('moduleCol'))}</span>
        <span class="text-center">${escapeHtml(t('creditCol'))}</span>
        <span class="text-center">${escapeHtml(t('coefCol'))}</span>
        <span class="text-end">${escapeHtml(t('avgCol'))}</span>
      </div>

      <div class="flex flex-col">
        ${semDef.ues
          .map((ueDef, uIdx) => {
            const ueRes = semRes.ues[uIdx];
            const uePass = ueRes.hasGrades && ueRes.passed;
            const ueFail = ueRes.hasGrades && !ueRes.passed;
            const ueStyle = ueTypeStyle(ueDef.type);

            const ueRowCls = uePass
              ? 'bg-light-success-container/60 dark:bg-dark-success-container/45 border-s-4 border-s-light-success dark:border-s-dark-success'
              : ueFail
                ? 'bg-light-danger-container/60 dark:bg-dark-danger-container/45 border-s-4 border-s-light-danger dark:border-s-dark-danger'
                : `bg-light-surface-container/60 dark:bg-dark-surface-container-high/60 ${ueStyle.accent}`;

            const ueTitle = ueDef.name
              ? `${ueDef.id} — ${localizeName(ueDef.name)}`
              : `${ueDef.id} — ${t(`ue_${ueDef.type}`)}`;

            return `
              <div>
                <div class="grid grid-cols-[1fr_3.2rem_2.6rem_3.6rem] items-center gap-1.5 px-3.5 py-2.5 ${ueRowCls}">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <span class="px-1.5 py-0.5 rounded-sm font-label text-[10px] font-bold shrink-0 ${ueStyle.badge}">${escapeHtml(ueDef.type)}</span>
                    <span class="font-label text-label-sm font-bold text-light-on-surface dark:text-dark-on-surface truncate">${escapeHtml(ueTitle)}</span>
                  </div>
                  <span dir="ltr" class="text-center font-mono text-mono-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                    ${ueRes.earnedCredits}/${ueRes.totalCredits}
                  </span>
                  <span dir="ltr" class="text-center font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">—</span>
                  <span dir="ltr" class="text-end font-mono text-mono-md font-bold tabular-nums ${avgColorClass(ueRes.average)}">
                    ${formatAvg(ueRes.average)}
                  </span>
                </div>

                <div class="divide-y divide-light-outline-variant/20 dark:divide-white/5">
                  ${ueDef.modules
                    .map((modDef, mIdx) => {
                      const modRes = ueRes.modules[mIdx];
                      const rowTint =
                        mIdx % 2 === 1
                          ? 'bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/40'
                          : 'bg-light-surface-container-lowest dark:bg-dark-surface-container';
                      return `
                        <div class="grid grid-cols-[1fr_3.2rem_2.6rem_3.6rem] items-center gap-1.5 px-4 py-2.5 ${rowTint}">
                          <span class="font-body text-body-md text-light-on-surface dark:text-dark-on-surface leading-snug">
                            ${escapeHtml(localizeName(modDef.name))}
                          </span>
                          <span dir="ltr" class="text-center font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            ${modRes.earnedCredits}
                          </span>
                          <span dir="ltr" class="text-center font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            ${modDef.coef}
                          </span>
                          <span dir="ltr" class="text-end font-mono text-mono-md font-semibold tabular-nums ${avgColorClass(modRes.average)}">
                            ${formatAvg(modRes.average)}
                          </span>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </section>
  `;
}
