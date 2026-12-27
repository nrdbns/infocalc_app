// InfoCalc — Informatique / Master / M2 Intelligence Artificielle (S3, S4)
// Source: Canevas Offre de Formation Master Académique, spécialité Intelligence Artificielle, 2025-2026.

export default {
  id: "informatique-master-M2-ia",
  semesters: [
    {
      id: "S3",
      ues: [
        {
          id: "UEF31",
          type: "UEF",
          modules: [
            {
              id: "ia-generative",
              name: { fr: "Intelligence artificielle générative", en: "Generative Artificial Intelligence", ar: "الذكاء الاصطناعي التوليدي" },
              coef: 3,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
            {
              id: "metaheuristiques",
              name: { fr: "Méta-heuristiques et algorithmes évolutionnaires", en: "Metaheuristics and Evolutionary Algorithms", ar: "الطرق الاستدلالية الفائقة والخوارزميات التطورية" },
              coef: 3,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
          ],
        },
        {
          id: "UEF32",
          type: "UEF",
          modules: [
            {
              id: "apprentissage-renforcement",
              name: { fr: "Apprentissage par Renforcement", en: "Reinforcement Learning", ar: "التعلم المعزز" },
              coef: 3,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
            {
              id: "reconnaissance-formes",
              name: { fr: "Reconnaissance des formes", en: "Pattern Recognition", ar: "التعرف على الأنماط" },
              coef: 3,
              credits: 3,
              weights: { ex: 0.6, tp: 0.4 },
            },
          ],
        },
        {
          id: "UEM3",
          type: "UEM",
          modules: [
            {
              id: "nlp",
              name: { fr: "Natural Language Processing", en: "Natural Language Processing", ar: "معالجة اللغة الطبيعية" },
              coef: 2,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
            {
              id: "prog-contraintes",
              name: { fr: "Programmation par Contraintes", en: "Constraint Programming", ar: "البرمجة بالقيود" },
              coef: 2,
              credits: 4,
              weights: { ex: 0.6, td: 0.4 },
            },
          ],
        },
        {
          id: "UET3",
          type: "UET",
          modules: [
            {
              id: "methodologies-recherche",
              name: { fr: "Méthodologies de recherche", en: "Research Methodologies", ar: "منهجية البحث" },
              coef: 1,
              credits: 2,
              weights: { ex: 1 },
            },
          ],
        },
        {
          id: "UED3",
          type: "UED",
          modules: [
            {
              id: "module-choix-s3",
              name: { fr: "Un module au choix", en: "Elective Module", ar: "مادة اختيارية" },
              coef: 1,
              credits: 1,
              weights: { ex: 1 },
            },
          ],
        },
      ],
    },
    {
      id: "S4",
      ues: [
        {
          id: "UEM4",
          type: "UEM",
          name: { fr: "Projet de fin d'études", en: "Graduation Project", ar: "مشروع التخرج" },
          modules: [
            {
              id: "pfe-memoire",
              name: { fr: "PFE avec Mémoire", en: "Master Thesis (PFE)", ar: "مذكرة نهاية الدراسة" },
              coef: 18,
              credits: 30,
              weights: { jury: 1 },
            },
          ],
        },
      ],
    },
  ],
};
