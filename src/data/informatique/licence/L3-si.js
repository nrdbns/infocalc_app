// InfoCalc — Informatique / Licence / L3 Systèmes Informatiques (S5, S6)
// Source: Canevas de mise en conformité, Licence académique Informatique,
// spécialité Systèmes Informatiques (SI), année universitaire 2026-2027.
//
// Component keys used in `weights` (the UI shows one input per key, in this order):
//   ex = Examen, td = TD, tp = TP, cc = Contrôle continu (note unique), jury = Soutenance (note du jury)
// Default rule (canevas): Examen 60 % + Contrôle continu 40 %.
// When `tp.optional` is true, the user can switch TP on: the continu is then split TD 20 % + TP 20 %
// (rule carried over from the original InfoCalc code; the canevas only states "continu 40 %").
// Arabic and English names are machine-translated: TO REVIEW.
// Data decisions to verify against the official bulletin:
//  - S5 Réseaux: coef 4 (semester table, matches UEF51 total 7); the detailed sheet says 3.
//  - S5 Développement d'applications web: coef 3, 5 credits (semester table, matches UEF52 totals); the detailed sheet says coef 2, 4 credits.
//  - S5 Outils de programmation scientifique: coef 2, 4 credits (semester table, matches UEM51 totals); the detailed sheet says coef 1, 2 credits.
//  - S5 Outils de programmation scientifique / Théorie des graphes: canevas does not say which one has TD or TP, so both are offered (TD + optional TP).
//  - S6 Système d'exploitation 2: coef 3 (semester table, matches UEF61 total 6); the detailed sheet says 4.
//  - S5 Rédaction scientifique: continu 100 %. S6 Projet: single jury grade out of 20 (manuscrit 5 + exposé 5 + questions 5 + réalisation 5).
//  - S6 Intelligence métier (BI) and Déontologie: exam 100 %.

export default {
  id: "informatique-licence-L3-si",
  semesters: [
    {
      id: "S5",
      ues: [
      {
        id: "UEF51", type: "UEF",
        modules: [
          { id: "reseaux", name: { fr: "Réseaux", en: "Networks", ar: "الشبكات" }, coef: 4, credits: 5, weights: { ex: 0.6, td: 0.4 }, tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } } },
          { id: "compilation", name: { fr: "Compilation", en: "Compilation", ar: "الترجمة (المترجمات)" }, coef: 3, credits: 5, weights: { ex: 0.6, td: 0.4 }, tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } } },
        ],
      },
      {
        id: "UEF52", type: "UEF",
        modules: [
          { id: "genie-logiciel", name: { fr: "Génie logiciel", en: "Software Engineering", ar: "هندسة البرمجيات" }, coef: 3, credits: 5, weights: { ex: 0.6, td: 0.4 } },
          { id: "dev-web", name: { fr: "Développement d'applications web", en: "Web Application Development", ar: "تطوير تطبيقات الويب" }, coef: 3, credits: 5, weights: { ex: 0.6, tp: 0.4 } },
        ],
      },
      {
        id: "UEM51", type: "UEM",
        modules: [
          { id: "outils-prog-scientifique", name: { fr: "Outils de programmation scientifique", en: "Scientific Programming Tools", ar: "أدوات البرمجة العلمية" }, coef: 2, credits: 4, weights: { ex: 0.6, tp: 0.4 } },
          { id: "theorie-graphes", name: { fr: "Théorie des graphes", en: "Graph Theory", ar: "نظرية المبيانات" }, coef: 2, credits: 4, weights: { ex: 0.6, td: 0.4 } },
        ],
      },
      {
        id: "UET51", type: "UET",
        modules: [
          { id: "redaction-scientifique", name: { fr: "Rédaction scientifique", en: "Scientific Writing", ar: "الكتابة العلمية" }, coef: 1, credits: 2, weights: { cc: 1 } },
        ],
      },
      ],
    },
    {
      id: "S6",
      ues: [
      {
        id: "UEF61", type: "UEF",
        modules: [
          { id: "systeme-exploitation-2", name: { fr: "Système d'exploitation 2", en: "Operating Systems 2", ar: "أنظمة التشغيل 2" }, coef: 3, credits: 5, weights: { ex: 0.6, td: 0.4 }, tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } } },
          { id: "securite-informatique", name: { fr: "Sécurité informatique", en: "Computer Security", ar: "الأمن المعلوماتي" }, coef: 3, credits: 5, weights: { ex: 0.6, tp: 0.4 } },
        ],
      },
      {
        id: "UEF62", type: "UEF",
        modules: [
          { id: "recherche-information", name: { fr: "Recherche d'information", en: "Information Retrieval", ar: "البحث عن المعلومات" }, coef: 3, credits: 5, weights: { ex: 0.6, td: 0.4 } },
          { id: "fondements-ia", name: { fr: "Fondements de l'intelligence artificielle", en: "Foundations of Artificial Intelligence", ar: "أسس الذكاء الاصطناعي" }, coef: 3, credits: 5, weights: { ex: 0.6, tp: 0.4 } },
        ],
      },
      {
        id: "UEM61", type: "UEM",
        modules: [
          { id: "projet", name: { fr: "Projet", en: "Project", ar: "مشروع" }, coef: 4, credits: 6, weights: { jury: 1 } },
          { id: "intelligence-metier", name: { fr: "Intelligence métier (BI)", en: "Business Intelligence (BI)", ar: "ذكاء الأعمال" }, coef: 1, credits: 2, weights: { ex: 1 } },
        ],
      },
      {
        id: "UET61", type: "UET",
        modules: [
          { id: "deontologie", name: { fr: "Déontologie de l'informatique", en: "Computing Ethics and Deontology", ar: "أخلاقيات ومهنية الإعلام الآلي" }, coef: 1, credits: 2, weights: { ex: 1 } },
        ],
      },
      ],
    },
  ],
};
