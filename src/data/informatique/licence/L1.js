// InfoCalc — Informatique / Licence / L1 (S1, S2)
// Source: Canevas de mise en conformité (Intégration Histoire d'Algérie & Citoyenneté et Patriotisme),
// Licence académique Informatique — Systèmes Informatiques (SI), année universitaire 2026-2027.
//
// Component keys used in `weights` (the UI shows one input per key, in this order):
//   ex = Examen, td = TD, tp = TP, cc = Contrôle continu (note unique), jury = Soutenance (note du jury)
// Default rule (canevas): Examen 60 % + Contrôle continu 40 %.
// When `tp.optional` is true, the user can switch TP on: the continu is then split TD 20 % + TP 20 %
// (rule carried over from the original InfoCalc code; the canevas only states "continu 40 %").
// Arabic and English names are machine-translated: TO REVIEW.
// L1 matches the grades structure of the original InfoCalc (60/40, TP toggle on Algorithmique 1 and 2).
// TO CONFIRM: whether L1 and L2 are a common trunk shared with other L3 tracks (e.g. ISIL); the canevas only covers SI.

export default {
  id: "informatique-licence-L1",
  semesters: [
    {
      id: "S1",
      ues: [
      {
        id: "UEF11", type: "UEF",
        name: { fr: "Mathématiques 1", en: "Mathematics 1", ar: "الرياضيات 1" },
        modules: [
          { id: "analyse1", name: { fr: "Analyse 1", en: "Analysis 1", ar: "التحليل 1" }, coef: 4, credits: 6, weights: { ex: 0.6, td: 0.4 } },
          { id: "algebre1", name: { fr: "Algèbre 1", en: "Algebra 1", ar: "الجبر 1" }, coef: 2, credits: 5, weights: { ex: 0.6, td: 0.4 } },
        ],
      },
      {
        id: "UEF12", type: "UEF",
        name: { fr: "Informatique 1", en: "Computer Science 1", ar: "الإعلام الآلي 1" },
        modules: [
          { id: "asd1", name: { fr: "Algorithmique et structure de données 1", en: "Algorithms and Data Structures 1", ar: "الخوارزميات وهياكل المعطيات 1" }, coef: 5, credits: 7, weights: { ex: 0.6, td: 0.4 }, tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } } },
          { id: "structure-machine-1", name: { fr: "Structure machine 1", en: "Computer Structure 1", ar: "بنية الآلة 1" }, coef: 3, credits: 5, weights: { ex: 0.6, td: 0.4 } },
        ],
      },
      {
        id: "UEM11", type: "UEM",
        modules: [
          { id: "logiciels-libres", name: { fr: "Logiciels libres (Open source)", en: "Free Software (Open Source)", ar: "البرمجيات الحرة (المصدر المفتوح)" }, coef: 1, credits: 2, weights: { ex: 1 } },
        ],
      },
      {
        id: "UET11", type: "UET",
        modules: [
          { id: "histoire-algerie", name: { fr: "Histoire d'Algérie", en: "History of Algeria", ar: "تاريخ الجزائر" }, coef: 1, credits: 1, weights: { ex: 1 } },
        ],
      },
      {
        id: "UED11", type: "UED",
        modules: [
          { id: "electricite-generale", name: { fr: "Électricité générale", en: "General Electricity", ar: "الكهرباء العامة" }, coef: 2, credits: 4, weights: { ex: 0.6, td: 0.4 } },
        ],
      },
      ],
    },
    {
      id: "S2",
      ues: [
      {
        id: "UEF21", type: "UEF",
        name: { fr: "Mathématiques 2", en: "Mathematics 2", ar: "الرياضيات 2" },
        modules: [
          { id: "analyse2", name: { fr: "Analyse 2", en: "Analysis 2", ar: "التحليل 2" }, coef: 4, credits: 6, weights: { ex: 0.6, td: 0.4 } },
          { id: "algebre2", name: { fr: "Algèbre 2", en: "Algebra 2", ar: "الجبر 2" }, coef: 2, credits: 4, weights: { ex: 0.6, td: 0.4 } },
        ],
      },
      {
        id: "UEF22", type: "UEF",
        name: { fr: "Informatique 2", en: "Computer Science 2", ar: "الإعلام الآلي 2" },
        modules: [
          { id: "asd2", name: { fr: "Algorithmique et structure de données 2", en: "Algorithms and Data Structures 2", ar: "الخوارزميات وهياكل المعطيات 2" }, coef: 5, credits: 7, weights: { ex: 0.6, td: 0.4 }, tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } } },
          { id: "structure-machine-2", name: { fr: "Structure machine 2", en: "Computer Structure 2", ar: "بنية الآلة 2" }, coef: 3, credits: 5, weights: { ex: 0.6, td: 0.4 } },
        ],
      },
      {
        id: "UEM21", type: "UEM",
        modules: [
          { id: "logique-mathematique", name: { fr: "Logique mathématique", en: "Mathematical Logic", ar: "المنطق الرياضي" }, coef: 1, credits: 2, weights: { ex: 0.6, td: 0.4 } },
          { id: "intro-ia", name: { fr: "Introduction à l'intelligence artificielle", en: "Introduction to Artificial Intelligence", ar: "مدخل إلى الذكاء الاصطناعي" }, coef: 1, credits: 2, weights: { ex: 0.6, tp: 0.4 } },
        ],
      },
      {
        id: "UET21", type: "UET",
        modules: [
          { id: "electronique-fondamentale", name: { fr: "Électronique fondamentale", en: "Fundamental Electronics", ar: "الإلكترونيك الأساسي" }, coef: 1, credits: 3, weights: { ex: 0.6, td: 0.4 } },
          { id: "citoyennete-patriotisme", name: { fr: "Citoyenneté et patriotisme", en: "Citizenship and Patriotism", ar: "الوطنية والمواطنة" }, coef: 1, credits: 1, weights: { ex: 1 } },
        ],
      },
      ],
    },
  ],
};
