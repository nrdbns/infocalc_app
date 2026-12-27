// InfoCalc — Informatique / Licence / L2 (S3, S4)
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
//  - S3 Algorithmique 3: coef 4 (semester table, matches UEF31 total 7); the detailed sheet says 5.
//  - S3 POO 1: coef 4 (semester table, matches UEF32 total 6); the detailed sheet says 3.
//  - S4 POO 2: coef 3 (detailed sheet, matches UEF42 total 6); the semester table says 4.
//  - POO 1 / POO 2 have TP hours but no TD hours: the 40 % continu is the TP mark.
//  - Méthodes numériques / Probabilités et statistique 1: the canevas does not say clearly whether continu is TD or TP, so both are offered (TD + optional TP).
//  - S4 Entreprenariat: exam 100 % (the canevas labels it UED411 by mistake; it belongs to UET41).

export default {
  id: "informatique-licence-L2",
  semesters: [
    {
      id: "S3",
      ues: [
      {
        id: "UEF31", type: "UEF",
        modules: [
          { id: "architecture-ordinateurs", name: { fr: "Architecture des ordinateurs", en: "Computer Architecture", ar: "هندسة الحواسيب" }, coef: 3, credits: 5, weights: { ex: 0.6, td: 0.4 }, tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } } },
          { id: "asd3", name: { fr: "Algorithmique et structure de données 3", en: "Algorithms and Data Structures 3", ar: "الخوارزميات وهياكل المعطيات 3" }, coef: 4, credits: 6, weights: { ex: 0.6, td: 0.4 }, tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } } },
        ],
      },
      {
        id: "UEF32", type: "UEF",
        modules: [
          { id: "systemes-information", name: { fr: "Systèmes d'information", en: "Information Systems", ar: "نظم المعلومات" }, coef: 2, credits: 4, weights: { ex: 0.6, td: 0.4 } },
          { id: "poo1", name: { fr: "Programmation orientée objet 1", en: "Object-Oriented Programming 1", ar: "البرمجة كائنية التوجه 1" }, coef: 4, credits: 5, weights: { ex: 0.6, tp: 0.4 } },
        ],
      },
      {
        id: "UEM31", type: "UEM",
        modules: [
          { id: "methodes-numeriques", name: { fr: "Méthodes numériques", en: "Numerical Methods", ar: "الطرق العددية" }, coef: 2, credits: 4, weights: { ex: 0.6, tp: 0.4 } },
          { id: "proba-stat-1", name: { fr: "Probabilités et statistique 1", en: "Probability and Statistics 1", ar: "الاحتمالات والإحصاء 1" }, coef: 2, credits: 4, weights: { ex: 0.6, td: 0.4 } },
        ],
      },
      {
        id: "UET31", type: "UET",
        modules: [
          { id: "gestion-projets", name: { fr: "Gestion de projets", en: "Project Management", ar: "تسيير المشاريع" }, coef: 1, credits: 2, weights: { ex: 0.6, tp: 0.4 } },
        ],
      },
      ],
    },
    {
      id: "S4",
      ues: [
      {
        id: "UEF41", type: "UEF",
        modules: [
          { id: "systeme-exploitation-1", name: { fr: "Système d'exploitation 1", en: "Operating Systems 1", ar: "أنظمة التشغيل 1" }, coef: 4, credits: 5, weights: { ex: 0.6, td: 0.4 }, tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } } },
          { id: "theorie-langages", name: { fr: "Théorie des langages", en: "Language Theory", ar: "نظرية اللغات" }, coef: 3, credits: 5, weights: { ex: 0.6, td: 0.4 } },
        ],
      },
      {
        id: "UEF42", type: "UEF",
        modules: [
          { id: "bases-donnees", name: { fr: "Bases de données", en: "Databases", ar: "قواعد البيانات" }, coef: 3, credits: 5, weights: { ex: 0.6, td: 0.4 }, tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } } },
          { id: "poo2", name: { fr: "Programmation orientée objet 2", en: "Object-Oriented Programming 2", ar: "البرمجة كائنية التوجه 2" }, coef: 3, credits: 5, weights: { ex: 0.6, tp: 0.4 } },
        ],
      },
      {
        id: "UEM41", type: "UEM",
        modules: [
          { id: "programmation-lineaire", name: { fr: "Programmation linéaire", en: "Linear Programming", ar: "البرمجة الخطية" }, coef: 2, credits: 4, weights: { ex: 0.6, td: 0.4 } },
          { id: "proba-stat-2", name: { fr: "Probabilités et statistique 2", en: "Probability and Statistics 2", ar: "الاحتمالات والإحصاء 2" }, coef: 2, credits: 4, weights: { ex: 0.6, td: 0.4 } },
        ],
      },
      {
        id: "UET41", type: "UET",
        modules: [
          { id: "entreprenariat", name: { fr: "Entreprenariat", en: "Entrepreneurship", ar: "ريادة الأعمال" }, coef: 1, credits: 2, weights: { ex: 1 } },
        ],
      },
      ],
    },
  ],
};
