// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createSelectScreen } from './select.js';
import { createCalculatorScreen } from './calculator.js';
import { createResultScreen } from './result.js';
import { setLang, cycleNextLang, getLang } from '../i18n/i18n.js';
import { applyTheme, clearProgramState, loadProgramState } from '../store.js';

describe('InfoCalc UI Integration (Selector, Calculator, Result, RTL, Theme)', () => {
  let root;
  let theme;

  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    root = document.getElementById('app');
    theme = 'dark';
    applyTheme(theme);
    setLang('fr');
    window.localStorage.clear();
    clearProgramState('informatique-licence-L1');
    clearProgramState('informatique-licence-L3-si');
  });

  function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme(theme);
  }

  function cycleLang() {
    setLang(cycleNextLang(getLang()));
  }

  it('Selector: starts on departments page, filters, opens Informatique Licence L1/L2/L3 & Master IA/SI/ISI tracks', () => {
    const onSelectProgram = vi.fn();
    const selector = createSelectScreen({
      getTheme: () => theme,
      onToggleTheme: toggleTheme,
      onCycleLang: cycleLang,
      onSelectProgram,
      initialProgramId: null,
    });
    selector.render(root);

    // First page shows departments; Mathematiques & Autres are coming soon
    const mathBtn = root.querySelector('[data-spec="mathematiques"]');
    const otherBtn = root.querySelector('[data-spec="autres-departements"]');
    expect(mathBtn.disabled).toBe(true);
    expect(mathBtn.textContent).toContain('Bientôt disponible');
    expect(otherBtn.disabled).toBe(true);

    // Search filters departments
    const search = root.querySelector('#specialty-search');
    search.value = 'math';
    search.dispatchEvent(new Event('input'));
    expect(root.querySelector('[data-spec="mathematiques"]')).not.toBeNull();
    expect(root.querySelector('[data-spec="informatique"]')).toBeNull();

    search.value = '';
    search.dispatchEvent(new Event('input'));

    // Click Informatique to open Licence L1/L2/L3 + Master specialties & M1/M2
    root.querySelector('[data-spec="informatique"]').click();
    expect(root.querySelector('[data-year="L1"]')).not.toBeNull();
    expect(root.querySelector('[data-year="L2"]')).not.toBeNull();
    expect(root.querySelector('[data-year="L3"]')).not.toBeNull();
    expect(root.querySelector('[data-year="M1"]').disabled).toBe(false);
    expect(root.querySelector('[data-year="M2"]').disabled).toBe(false);
    expect(root.querySelector('#continue-cta').textContent).toContain('Informatique L1');

    // Selecting L3 behaves directly like L1/L2
    root.querySelector('[data-year="L3"]').click();
    expect(root.querySelector('#continue-cta').textContent).toContain('Informatique L3');

    root.querySelector('#continue-cta').click();
    expect(onSelectProgram).toHaveBeenCalledWith('informatique-licence-L3-si');

    // Selecting Master specialty then M2 resolves Master M2 IA
    root.querySelector('[data-track="ia"]').click();
    root.querySelector('[data-year="M2"]').click();
    expect(root.querySelector('#continue-cta').textContent).toContain('Informatique M2 IA');
    root.querySelector('#continue-cta').click();
    expect(onSelectProgram).toHaveBeenCalledWith('informatique-master-M2-ia');

    // Switching Master specialty to ISI keeps Master selected
    root.querySelector('[data-track="isi"]').click();
    root.querySelector('#continue-cta').click();
    expect(onSelectProgram).toHaveBeenCalledWith('informatique-master-M2-isi');

    // Back button returns to departments page
    root.querySelector('#back-to-departments').click();
    expect(root.querySelector('[data-spec="informatique"]')).not.toBeNull();
  });

  it('Calculator: validates grades, handles TP toggle, arrow keys, and L1 all-10s scenario', () => {
    const onChangeProgram = vi.fn();
    const calc = createCalculatorScreen({
      programId: 'informatique-licence-L1',
      getTheme: () => theme,
      onToggleTheme: toggleTheme,
      onCycleLang: cycleLang,
      onChangeProgram,
    });
    calc.render(root);

    expect(root.querySelectorAll('#change-program-btn').length).toBe(1);
    expect(root.querySelector('#sem-average').textContent.trim()).toBe('--');
    expect(root.querySelector('#dock-annual-avg').textContent.trim()).toBe('--');
    expect(root.querySelector('#dock-verdict-wrap').textContent).toContain('En attente');

    // On web, footer signature sits directly underneath the floating stats dock
    const dockLink = root.querySelector('a[href="#/result/informatique-licence-L1"]');
    const webFooter = root.querySelector('footer');
    expect(webFooter).not.toBeNull();
    expect(dockLink.parentElement.contains(webFooter)).toBe(true);
    expect(dockLink.nextElementSibling).toBe(webFooter);

    const s1Inputs = root.querySelectorAll('.grade-input');
    for (const inp of s1Inputs) {
      inp.value = '10';
      inp.dispatchEvent(new Event('input'));
    }

    expect(root.querySelector('#sem-average').textContent.trim()).toBe('10.00');
    expect(root.querySelector('#sem-credits').textContent.trim()).toBe('30');
    expect(root.querySelector('#dock-annual-avg').textContent.trim()).toBe('--');
    expect(root.querySelector('#dock-verdict-wrap').textContent).toContain('En attente');

    const firstInput = root.querySelector('.grade-input');
    firstInput.value = '25';
    firstInput.dispatchEvent(new Event('input'));
    const modId = firstInput.dataset.modId;
    const errEl = root.querySelector(`[data-mod-error="${modId}"]`);
    expect(errEl.classList.contains('hidden')).toBe(false);

    firstInput.value = '10';
    firstInput.dispatchEvent(new Event('input'));
    expect(errEl.classList.contains('hidden')).toBe(true);

    // TD input keeps its slate focus accent after invalid -> valid recovery
    const tdInput = root.querySelector('.grade-input[data-weight-key="td"]');
    tdInput.value = '22';
    tdInput.dispatchEvent(new Event('input'));
    expect(tdInput.classList.contains('border-light-danger')).toBe(true);
    tdInput.value = '12';
    tdInput.dispatchEvent(new Event('input'));
    expect(tdInput.classList.contains('focus:border-brand-slate')).toBe(true);
    tdInput.value = '10';
    tdInput.dispatchEvent(new Event('input'));

    firstInput.focus();
    firstInput.setSelectionRange(firstInput.value.length, firstInput.value.length);
    firstInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(root.querySelectorAll('.grade-input')[1]);

    const asd1Toggle = root.querySelector('.tp-toggle[data-mod-id="asd1"]');
    expect(asd1Toggle.checked).toBe(false);
    expect(root.querySelectorAll('[data-mod-row="asd1"] .grade-input').length).toBe(2);
    asd1Toggle.checked = true;
    asd1Toggle.dispatchEvent(new Event('change'));
    expect(root.querySelectorAll('[data-mod-row="asd1"] .grade-input').length).toBe(3);
    asd1Toggle.checked = false;
    asd1Toggle.dispatchEvent(new Event('change'));

    root.querySelector('[data-sem-index="1"]').click();
    const s2Inputs = root.querySelectorAll('.grade-input');
    for (const inp of s2Inputs) {
      inp.value = '10';
      inp.dispatchEvent(new Event('input'));
    }

    expect(root.querySelector('#sem-average').textContent.trim()).toBe('10.00');
    expect(root.querySelector('#sem-credits').textContent.trim()).toBe('30');
    expect(root.querySelector('#dock-annual-avg').textContent.trim()).toBe('10.00');
    expect(root.querySelector('#dock-credits').textContent.trim()).toBe('60/60');
    expect(root.querySelector('#dock-verdict-wrap').textContent).toContain('ADMIS');
  });

  it('Result: renders divided S1/S2 module breakdown, clickable semester cards, PDF export, share, reset, RTL, theme', async () => {
    const calc = createCalculatorScreen({
      programId: 'informatique-licence-L1',
      getTheme: () => theme,
      onToggleTheme: toggleTheme,
      onCycleLang: cycleLang,
      onChangeProgram: () => {},
    });
    calc.render(root);
    for (const inp of root.querySelectorAll('.grade-input')) {
      inp.value = '10';
      inp.dispatchEvent(new Event('input'));
    }
    root.querySelector('[data-sem-index="1"]').click();
    for (const inp of root.querySelectorAll('.grade-input')) {
      inp.value = '10';
      inp.dispatchEvent(new Event('input'));
    }

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const onOpenSemester = vi.fn();

    const resultScreen = createResultScreen({
      programId: 'informatique-licence-L1',
      getTheme: () => theme,
      onToggleTheme: toggleTheme,
      onCycleLang: cycleLang,
      onOpenSemester,
    });
    resultScreen.render(root);

    const arc = root.querySelector('#gauge-arc');
    expect(Number(arc.dataset.targetOffset)).toBeCloseTo(Math.PI * 60, 1);
    expect(root.textContent).toContain('10.00');
    expect(root.textContent).toContain('60 / 60');
    expect(root.textContent).toContain('ADMIS');

    // Divided S1 & S2 lists with every module 1 by 1
    expect(root.textContent).toContain('Analyse 1');
    expect(root.textContent).toContain('Algorithmique et structure de données 1');
    expect(root.textContent).toContain('Analyse 2');
    expect(root.textContent).toContain('Électronique fondamentale');

    // Clicking Semestre 1 or Semestre 2 jumps directly to that semester (only ONE modify button per semester)
    expect(root.querySelectorAll('[data-open-sem="0"]').length).toBe(1);
    expect(root.querySelectorAll('[data-open-sem="1"]').length).toBe(1);
    root.querySelector('[data-open-sem="0"]').click();
    root.querySelector('[data-open-sem="1"]').click();
    expect(onOpenSemester).toHaveBeenNthCalledWith(1, 0);
    expect(onOpenSemester).toHaveBeenNthCalledWith(2, 1);

    // Export PDF button is enabled when all fields are filled
    expect(root.querySelector('#export-pdf-btn').disabled).toBe(false);

    // Android PdfBridge failure surfaces inline error feedback
    window.InfoCalcBridge = { sharePdf: vi.fn(() => false) };
    root.querySelector('#export-pdf-btn').click();
    await new Promise((r) => setTimeout(r, 30));
    const pdfErrEl = root.querySelector('#result-action-error');
    expect(pdfErrEl.classList.contains('hidden')).toBe(false);
    expect(pdfErrEl.textContent).toContain('PDF');
    delete window.InfoCalcBridge;

    // Partial/empty grades keep Export PDF disabled
    const partialResult = createResultScreen({
      programId: 'informatique-licence-L3-si',
      getTheme: () => theme,
      onToggleTheme: toggleTheme,
      onCycleLang: cycleLang,
      onOpenSemester,
    });
    partialResult.render(root);
    expect(root.querySelector('#export-pdf-btn').disabled).toBe(true);
    expect(root.textContent).toContain('Semestre 5');
    expect(root.textContent).toContain('Semestre 6');
    expect(root.textContent).not.toContain('Semestre 1 ·');

    // Re-render full L1 result for remaining checks
    resultScreen.render(root);

    // Share copies summary and shows "Copié !"
    root.querySelector('#share-btn').click();
    await new Promise((r) => setTimeout(r, 0));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(root.querySelector('#share-text').textContent.trim()).toBe('Copié !');

    // Cycle language FR -> EN -> AR (RTL)
    root.querySelector('[data-action="cycle-lang"]').click();
    expect(document.documentElement.getAttribute('lang')).toBe('en');
    expect(document.documentElement.getAttribute('dir')).toBe('ltr');

    root.querySelector('[data-action="cycle-lang"]').click();
    expect(document.documentElement.getAttribute('lang')).toBe('ar');
    expect(document.documentElement.getAttribute('dir')).toBe('rtl');
    expect(root.textContent).toContain('ناجح');

    // Toggle theme dark -> light
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    root.querySelector('[data-action="toggle-theme"]').click();
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    // In-page reset confirmation
    root.querySelector('#reset-btn').click();
    expect(root.querySelector('[role="alertdialog"]')).not.toBeNull();
    root.querySelector('#cancel-reset-btn').click();
    expect(Object.keys(loadProgramState('informatique-licence-L1').grades).length).toBeGreaterThan(
      0
    );

    root.querySelector('#reset-btn').click();
    root.querySelector('#confirm-reset-btn').click();
    expect(loadProgramState('informatique-licence-L1').grades).toEqual({});
    expect(root.textContent).toContain('--');
  });

  it('Master M2 IA & L1 2026-2027: verifies updated L1 modules and Master S3/S4 PFE calculation', () => {
    // Verify L1 2026-2027 new modules appear in S1 and S2
    const l1Calc = createCalculatorScreen({
      programId: 'informatique-licence-L1',
      getTheme: () => theme,
      onToggleTheme: toggleTheme,
      onCycleLang: cycleLang,
      onChangeProgram: () => {},
    });
    l1Calc.render(root);
    expect(root.textContent).toContain("Histoire d'Algérie");
    root.querySelector('[data-sem-index="1"]').click();
    expect(root.textContent).toContain('Citoyenneté et patriotisme');

    // Verify Master M2 IA (S3 + S4 PFE avec Mémoire)
    clearProgramState('informatique-master-M2-ia');
    const m2Calc = createCalculatorScreen({
      programId: 'informatique-master-M2-ia',
      getTheme: () => theme,
      onToggleTheme: toggleTheme,
      onCycleLang: cycleLang,
      onChangeProgram: () => {},
    });
    m2Calc.render(root);
    for (const inp of root.querySelectorAll('.grade-input')) {
      inp.value = '12';
      inp.dispatchEvent(new Event('input'));
    }
    expect(root.querySelector('#sem-average').textContent.trim()).toBe('12.00');
    expect(root.querySelector('#sem-credits').textContent.trim()).toBe('30');

    // Switch to S4 (PFE avec Mémoire)
    root.querySelector('[data-sem-index="1"]').click();
    expect(root.textContent).toContain('PFE avec Mémoire');
    const s4Inputs = root.querySelectorAll('.grade-input');
    expect(s4Inputs.length).toBe(1);
    s4Inputs[0].value = '16';
    s4Inputs[0].dispatchEvent(new Event('input'));

    expect(root.querySelector('#sem-average').textContent.trim()).toBe('16.00');
    expect(root.querySelector('#dock-annual-avg').textContent.trim()).toBe('14.00');
    expect(root.querySelector('#dock-credits').textContent.trim()).toBe('60/60');
    expect(root.querySelector('#dock-verdict-wrap').textContent).toContain('ADMIS');
  });
});
