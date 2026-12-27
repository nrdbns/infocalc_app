import { formatAvg, getSemesterNumber } from '../engine/calc.js';
import { t, getLang, localizeName } from '../i18n/i18n.js';
import { formatSemesterLabel } from './shared.js';

export async function copyToClipboard(text) {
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

export function buildShareText(result, programTitle) {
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
    lines.push(
      `${semLabel}: ${formatAvg(sem.average)}/20 (${sem.earnedCredits}/${sem.totalCredits})`
    );
  }
  return lines.join('\n');
}

function pdfSafeName(nameObj, fallback) {
  // jsPDF's built-in Helvetica lacks Arabic glyphs, so fall back to French/English
  if (getLang() === 'ar') {
    return nameObj?.fr ?? nameObj?.en ?? fallback;
  }
  return localizeName(nameObj, fallback);
}

export function buildPdfTitle(ctx) {
  const specName = ctx.specialty
    ? pdfSafeName(ctx.specialty.shortNames ?? ctx.specialty.names, '')
    : '';
  const yearName = ctx.year ? pdfSafeName(ctx.year.names, '') : '';
  const trackName = ctx.track ? pdfSafeName(ctx.track.shortName ?? ctx.track.names, '') : '';
  const cycleLabel = ctx.cycle ? pdfSafeName(ctx.cycle.names, 'Licence') : 'Licence';
  return [cycleLabel, specName, yearName, trackName].filter(Boolean).join(' • ') || ctx.program.id;
}

export async function generatePdfDoc(ctx, result) {
  const { program } = ctx;
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentW = pageW - margin * 2;

  const titleStr = buildPdfTitle(ctx);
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

  let y = 40;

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
      doc.text(`${ueRes.earnedCredits}/${ueRes.totalCredits}`, pageW - margin - 44, y + 5.1, {
        align: 'right',
      });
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

export async function exportProgramPdf(ctx, result) {
  const doc = await generatePdfDoc(ctx, result);
  const fileName = `InfoCalc_${ctx.program.id}.pdf`;

  if (typeof window !== 'undefined' && window.InfoCalcBridge?.sharePdf) {
    const dataUri = doc.output('datauristring');
    const base64 = dataUri.split(',')[1];
    const ok = Boolean(base64 && window.InfoCalcBridge.sharePdf(base64, fileName));
    return ok ? 'exported' : 'error';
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
        return 'exported';
      }
    } catch (err) {
      if (err?.name === 'AbortError') return 'cancelled';
    }
  }

  doc.save(fileName);
  return 'exported';
}
