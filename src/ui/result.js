import { calculateProgram, formatAvg, areAllFieldsFilled, getSemesterNumber } from '../engine/calc.js';
import { getProgramContext } from '../data/registry.js';
import { loadProgramState, clearProgramState } from '../store.js';
import { t, getLang, localizeName } from '../i18n/i18n.js';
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

  async function copyToClipboard(text) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  }

  function buildShareText(result, programTitle) {
    const verdictText = t(`verdict_${result.verdict}`);
    const avgStr = formatAvg(result.annualAverage);
    const lines = [
      t('shareSummaryTitle', { program: programTitle }),
      t('shareSummaryLine', {
        avg: avgStr,
        earned: result.annualCredits,
        total: result.totalCredits,
        verdict: verdictText,
      }),
    ];
    for (let i = 0; i < result.semesters.length; i++) {
      const sem = result.semesters[i];
      const semLabel = formatSemesterLabel(sem, i);
      lines.push(`${semLabel}: ${formatAvg(sem.average)}/20 (${sem.earnedCredits}/${sem.totalCredits})`);
    }
    return lines.join('\n');
  }

  function pdfSafeName(nameObj, fallback) {
    const lang = getLang();
    if (lang === 'ar') {
      return nameObj?.fr ?? nameObj?.en ?? fallback;
    }
    return localizeName(nameObj, fallback);
  }

  async function generatePdfDoc(result) {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 14;
    const contentW = pageW - margin * 2;
    let y = 0;

    const specName = ctx.specialty
      ? pdfSafeName(ctx.specialty.shortNames ?? ctx.specialty.names, '')
      : '';
    const yearName = ctx.year ? pdfSafeName(ctx.year.names, '') : '';
    const cycleLabel = ctx.cycle ? pdfSafeName(ctx.cycle.names, 'Licence') : 'Licence';
    const titleStr = [cycleLabel, specName, yearName].filter(Boolean).join(' • ') || program.id;
    const dateStr = new Date().toLocaleDateString('fr-FR');

    // Deep obsidian header banner + gold accent bar
    doc.setFillColor(9, 13, 20);
    doc.rect(0, 0, pageW, 32, 'F');
    doc.setFillColor(229, 169, 60);
    doc.rect(0, 32, pageW, 1.4, 'F');

    // Drawn mini calculator emblem in PDF header
    doc.setFillColor(38, 46, 62);
    doc.setDrawColor(120, 142, 178);
    doc.roundedRect(margin, 6.5, 14, 18, 2.5, 2.5, 'FD');
    doc.setFillColor(10, 14, 23);
    doc.roundedRect(margin + 2, 8.5, 10, 5, 1, 1, 'F');
    doc.setFillColor(229, 169, 60);
    doc.roundedRect(margin + 8.5, 19.2, 3.5, 3.2, 0.8, 0.8, 'F');

    doc.setTextColor(255, 198, 101);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('InfoCalc', margin + 18, 15);

    doc.setTextColor(226, 232, 240);
    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'normal');
    doc.text(`Releve de Notes LMD — ${titleStr}`, margin + 18, 23);

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(8.5);
    doc.text(dateStr, pageW - margin, 15, { align: 'right' });
    doc.text('Systeme LMD Algerie', pageW - margin, 23, { align: 'right' });

    y = 40;

    // Annual Decision Summary Card
    const verdictInfo =
      result.verdict === 'admis'
        ? { label: 'ADMIS', bg: [220, 252, 231], fg: [21, 128, 61] }
        : result.verdict === 'dettes'
          ? { label: 'DETTES', bg: [254, 243, 199], fg: [180, 83, 9] }
          : result.verdict === 'ajourne'
            ? { label: 'AJOURNE', bg: [254, 226, 226], fg: [220, 38, 38] }
            : { label: 'EN ATTENTE', bg: [226, 232, 240], fg: [71, 85, 105] };

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, y, contentW, 22, 3.5, 3.5, 'FD');

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text('MOYENNE ANNUELLE', margin + 6, y + 7.5);
    doc.text('CREDITS ACQUIS', margin + 66, y + 7.5);
    doc.text('DECISION', pageW - margin - 6, y + 7.5, { align: 'right' });

    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text(`${formatAvg(result.annualAverage)} / 20`, margin + 6, y + 16.5);
    doc.text(`${result.annualCredits} / ${result.totalCredits}`, margin + 66, y + 16.5);

    // Decision pill
    doc.setFillColor(...verdictInfo.bg);
    doc.roundedRect(pageW - margin - 42, y + 10, 36, 8.5, 4, 4, 'F');
    doc.setFontSize(10);
    doc.setTextColor(...verdictInfo.fg);
    doc.text(verdictInfo.label, pageW - margin - 24, y + 15.7, { align: 'center' });

    y += 29;

    const addFooter = () => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text('Genere par InfoCalc • © 2026 Developed by nrdbns', pageW / 2, pageH - 8, {
        align: 'center',
      });
    };

    for (let sIdx = 0; sIdx < program.semesters.length; sIdx++) {
      const semDef = program.semesters[sIdx];
      const semRes = result.semesters[sIdx];

      if (y > 235) {
        addFooter();
        doc.addPage();
        y = 16;
      }

      // Distinct header colors per semester (S1 navy-blue, S2 deep-teal)
      const headerRgb = sIdx === 0 ? [23, 37, 64] : [17, 52, 60];
      doc.setFillColor(...headerRgb);
      doc.roundedRect(margin, y, contentW, 10, 2, 2, 'F');
      doc.setTextColor(255, 198, 101);
      doc.setFontSize(10.5);
      doc.setFont('helvetica', 'bold');
      doc.text(`Semestre ${getSemesterNumber(semDef, sIdx)}`, margin + 4, y + 6.6);

      doc.setTextColor(248, 250, 252);
      doc.text(
        `Moyenne: ${formatAvg(semRes.average)} / 20   |   Credits: ${semRes.earnedCredits} / ${semRes.totalCredits}`,
        pageW - margin - 4,
        y + 6.6,
        { align: 'right' }
      );
      y += 13;

      // Table column headers
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, y, contentW, 6.5, 'F');
      doc.setFontSize(7.8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);
      doc.text('MODULE', margin + 3, y + 4.4);
      doc.text('CREDITS', pageW - margin - 44, y + 4.4, { align: 'right' });
      doc.text('COEF', pageW - margin - 24, y + 4.4, { align: 'right' });
      doc.text('MOYENNE', pageW - margin - 3, y + 4.4, { align: 'right' });
      y += 7;

      for (let uIdx = 0; uIdx < semDef.ues.length; uIdx++) {
        const ueDef = semDef.ues[uIdx];
        const ueRes = semRes.ues[uIdx];
        const blockNeeded = 8 + ueDef.modules.length * 7;

        if (y + Math.min(blockNeeded, 24) > pageH - 16) {
          addFooter();
          doc.addPage();
          y = 16;
        }

        const uePass = ueRes.hasGrades && ueRes.passed;
        const ueFail = ueRes.hasGrades && !ueRes.passed;
        if (uePass) doc.setFillColor(220, 252, 231);
        else if (ueFail) doc.setFillColor(254, 226, 226);
        else doc.setFillColor(226, 232, 240);

        doc.rect(margin, y, contentW, 7.5, 'F');
        // Left accent stripe per UE status
        if (uePass) doc.setFillColor(21, 128, 61);
        else if (ueFail) doc.setFillColor(220, 38, 38);
        else doc.setFillColor(100, 116, 139);
        doc.rect(margin, y, 1.5, 7.5, 'F');

        doc.setFontSize(8.8);
        doc.setFont('helvetica', 'bold');
        if (uePass) doc.setTextColor(21, 128, 61);
        else if (ueFail) doc.setTextColor(185, 28, 28);
        else doc.setTextColor(30, 41, 59);

        const ueName = ueDef.name
          ? `(${ueDef.type}) ${ueDef.id} — ${pdfSafeName(ueDef.name, ueDef.id)}`
          : `(${ueDef.type}) ${ueDef.id}`;
        doc.text(ueName.slice(0, 62), margin + 3.5, y + 5.1);
        doc.text(`${ueRes.earnedCredits}/${ueRes.totalCredits}`, pageW - margin - 44, y + 5.1, { align: 'right' });
        doc.text('-', pageW - margin - 24, y + 5.1, { align: 'right' });
        doc.text(formatAvg(ueRes.average), pageW - margin - 3, y + 5.1, { align: 'right' });
        y += 8;

        for (let mIdx = 0; mIdx < ueDef.modules.length; mIdx++) {
          const modDef = ueDef.modules[mIdx];
          const modRes = ueRes.modules[mIdx];

          if (y > pageH - 16) {
            addFooter();
            doc.addPage();
            y = 16;
          }

          if (mIdx % 2 === 1) {
            doc.setFillColor(248, 250, 252);
            doc.rect(margin, y, contentW, 6.8, 'F');
          }

          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.6);
          doc.setTextColor(15, 23, 42);
          const modTitle = pdfSafeName(modDef.name, modDef.id);
          doc.text(modTitle.slice(0, 66), margin + 4.5, y + 4.7);
          doc.text(String(modRes.earnedCredits), pageW - margin - 44, y + 4.7, { align: 'right' });
          doc.text(String(modDef.coef), pageW - margin - 24, y + 4.7, { align: 'right' });

          if (modRes.hasGrades) {
            if (modRes.passed) doc.setTextColor(21, 128, 61);
            else doc.setTextColor(220, 38, 38);
          } else {
            doc.setTextColor(100, 116, 139);
          }
          doc.setFont('helvetica', 'bold');
          doc.text(formatAvg(modRes.average), pageW - margin - 3, y + 4.7, { align: 'right' });

          doc.setDrawColor(226, 232, 240);
          doc.line(margin, y + 6.8, pageW - margin, y + 6.8);
          y += 7;
        }
        y += 1.5;
      }
      y += 5;
    }

    addFooter();
    return doc;
  }

  async function handleExportPdf(result, allFieldsFilled, container) {
    if (!allFieldsFilled) return;
    const doc = await generatePdfDoc(result);
    const fileName = `InfoCalc_${program.id}.pdf`;

    if (typeof window !== 'undefined' && window.InfoCalcBridge?.sharePdf) {
      const dataUri = doc.output('datauristring');
      const base64 = dataUri.split(',')[1];
      if (base64 && window.InfoCalcBridge.sharePdf(base64, fileName)) {
        markPdfReady(container);
        return;
      }
    }

    const blob = doc.output('blob');
    if (typeof File !== 'undefined' && navigator.canShare) {
      try {
        const pdfFile = new File([blob], fileName, { type: 'application/pdf' });
        if (navigator.canShare({ files: [pdfFile] })) {
          await navigator.share({
            title: fileName,
            files: [pdfFile],
          });
          markPdfReady(container);
          return;
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    doc.save(fileName);
    markPdfReady(container);
  }

  function markPdfReady(container) {
    showPdfReady = true;
    const label = container.querySelector('#pdf-text');
    if (label) label.textContent = t('pdfExported');
    if (pdfReadyTimeout) clearTimeout(pdfReadyTimeout);
    pdfReadyTimeout = setTimeout(() => {
      showPdfReady = false;
      const el = container.querySelector('#pdf-text');
      if (el) el.textContent = t('exportPdf');
    }, 2200);
  }

  function renderSemesterTranscriptHtml(semDef, semRes, sIdx) {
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
        <!-- Read-only Transcript Header (no duplicate edit button) -->
        <div class="px-4 py-3 flex flex-wrap items-center justify-between gap-2 ${headerAccent}">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full font-label text-label-lg ${avgBadgeCls}">
            <span>${escapeHtml(semTitle)}</span>
            <span dir="ltr" class="font-mono font-bold">${formatAvg(semRes.average)}</span>
          </div>

          <span dir="ltr" class="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant/30 dark:border-white/10">
            ${escapeHtml(t('creditsShort', { earned: semRes.earnedCredits, total: semRes.totalCredits }))}
          </span>
        </div>

        <!-- Column Headers -->
        <div class="grid grid-cols-[1fr_3.2rem_2.6rem_3.6rem] items-center gap-1.5 px-4 py-2 bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant/30 dark:border-white/10 text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-[10px] tracking-wider uppercase">
          <span>${escapeHtml(t('moduleCol'))}</span>
          <span class="text-center">${escapeHtml(t('creditCol'))}</span>
          <span class="text-center">${escapeHtml(t('coefCol'))}</span>
          <span class="text-end">${escapeHtml(t('avgCol'))}</span>
        </div>

        <!-- UEs & All Modules 1 by 1 -->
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
                  <!-- UE Summary Row -->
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

                  <!-- Individual Modules 1 by 1 -->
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

  function render(container, animate = true) {
    const shouldAnimate = animate && !hasMounted;
    const programState = loadProgramState(program.id);
    const result = calculateProgram(program, programState, { cycle: cycle?.id ?? 'licence' });
    const allFieldsFilled = areAllFieldsFilled(program, programState);
    const programTitle = formatProgramTitle(ctx) || program.id;

    const radius = 60;
    const circumference = Number((2 * Math.PI * radius).toFixed(2));
    const ratio = result.hasAllSemesters && result.annualAverage !== null
      ? Math.min(1, Math.max(0, result.annualAverage / 20))
      : 0;
    const targetOffset = Number((circumference * (1 - ratio)).toFixed(2));
    const creditsPct = result.totalCredits > 0 ? Math.round((result.annualCredits / result.totalCredits) * 100) : 0;

    const gradStart =
      !result.hasAllSemesters
        ? '#94A3B8'
        : result.annualAverage >= result.config.passAverage
          ? '#FFC665'
          : '#FB7185';
    const gradEnd =
      !result.hasAllSemesters
        ? '#60A5FA'
        : result.annualAverage >= result.config.passAverage
          ? '#4ADE80'
          : '#DC2626';

    const closeBtn = `
      <a
        href="#/calc/${encodeURIComponent(program.id)}"
        aria-label="${escapeHtml(t('closeResult'))}"
        class="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/40 dark:border-white/10 text-light-on-surface dark:text-dark-on-surface hover:border-brand-gold/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-colors duration-state-change"
      >
        ${icons.close('w-5 h-5')}
      </a>
    `;

    container.innerHTML = `
      <div class="${shouldAnimate ? 'ic-screen-enter ' : ''}relative min-h-screen w-full overflow-x-hidden flex flex-col justify-end md:justify-center">
        <div class="relative z-10 w-full max-w-lg md:max-w-3xl mx-auto md:my-gutter-xl rounded-t-card md:rounded-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-t md:border border-light-outline-variant/50 dark:border-white/15 px-4 sm:px-page-margin pt-gutter-md pb-gutter-xl shadow-md flex flex-col gap-gutter-lg">
          <!-- Mobile Sheet Handle -->
          <div class="flex justify-center md:hidden" aria-hidden="true">
            <span class="w-12 h-1.5 rounded-full bg-light-outline-variant dark:bg-white/20"></span>
          </div>

          <!-- Top Bar: Close | Centered Logo | Language & Theme -->
          ${renderTopBar({ leftHtml: closeBtn, theme: getTheme() })}

          <!-- Title -->
          <header class="min-w-0 text-center">
            <span class="font-label text-label-sm text-brand-gold uppercase tracking-wider">
              ${escapeHtml(t('resultSubtitle'))}
            </span>
            <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface truncate">
              ${escapeHtml(programTitle)}
            </h1>
          </header>

          <!-- Hero Annual Summary Card (Gauge + Verdict + Credits Progress) -->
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

            <!-- Credits progress bar -->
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

          <!-- ONE Modify Button Per Semester (Clickable Semester Jump Cards) -->
          <section class="grid grid-cols-2 gap-gutter-md" aria-label="${escapeHtml(t('semesterBreakdownLabel'))}">
            ${result.semesters
              .map((sem, idx) => {
                const label = formatSemesterLabel(sem, idx);
                const accent = idx === 0 ? 'border-t-2 border-t-brand-slate' : 'border-t-2 border-t-brand-teal';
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

          <!-- Divided Semester Transcripts (Read-only Webetu-style S1 & S2 tables) -->
          <div class="flex flex-col gap-gutter-lg">
            ${program.semesters
              .map((semDef, sIdx) => renderSemesterTranscriptHtml(semDef, result.semesters[sIdx], sIdx))
              .join('')}
          </div>

          <!-- In-page Reset Confirmation -->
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

          <!-- Actions: Export PDF, Share, Reset -->
          <div class="flex flex-col gap-2">
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm">
              <button
                id="export-pdf-btn"
                type="button"
                ${allFieldsFilled ? '' : 'disabled aria-disabled="true"'}
                class="col-span-2 sm:col-span-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full font-label focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-transform duration-state-change ${
                  allFieldsFilled
                    ? 'bg-gradient-to-r from-dark-primary to-brand-gold text-dark-background hover:opacity-95 active:scale-[0.98]'
                    : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-outline dark:text-dark-outline opacity-60 cursor-not-allowed'
                }"
              >
                ${icons.filePdf('w-5 h-5')}
                <span id="pdf-text" class="font-label text-label-lg">
                  ${escapeHtml(showPdfReady ? t('pdfExported') : t('exportPdf'))}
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
    container.querySelector('[data-action="cycle-lang"]')?.addEventListener('click', () => {
      onCycleLang();
      render(container, false);
    });
    container.querySelector('[data-action="toggle-theme"]')?.addEventListener('click', () => {
      onToggleTheme();
      render(container, false);
    });

    container.querySelectorAll('[data-open-sem]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const semIdx = Number(btn.dataset.openSem);
        if (onOpenSemester) {
          onOpenSemester(semIdx);
        }
      });
    });

    container.querySelector('#export-pdf-btn')?.addEventListener('click', () => {
      handleExportPdf(result, allFieldsFilled, container);
    });

    container.querySelector('#share-btn')?.addEventListener('click', async () => {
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
        await copyToClipboard(text);
        showCopied = true;
        const shareTextEl = container.querySelector('#share-text');
        if (shareTextEl) shareTextEl.textContent = t('copied');
        if (copiedTimeout) clearTimeout(copiedTimeout);
        copiedTimeout = setTimeout(() => {
          showCopied = false;
          const el = container.querySelector('#share-text');
          if (el) el.textContent = t('shareResult');
        }, 2000);
      } catch {
        // Ignore clipboard errors gracefully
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
