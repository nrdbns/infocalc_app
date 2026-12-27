// InfoCalc — Informatique / Master / M1 Intelligence Artificielle (S1, S2)
// Source: Canevas Offre de Formation Master Académique, spécialité Intelligence Artificielle, 2025-2026.

export default {
  id: "informatique-master-M1-ia",
  semesters: [
    {
      id: "S1",
      ues: [
        {
          id: "UEF11",
          type: "UEF",
          modules: [
            {
              id: "algo-complexite",
              name: { fr: "Algorithmique Avancée et Complexité", en: "Advanced Algorithms and Complexity", ar: "الخوارزميات المتقدمة والتعقيد" },
              coef: 3,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
            {
              id: "bd-avancees",
              name: { fr: "Bases de Données Avancées", en: "Advanced Databases", ar: "قواعد البيانات المتقدمة" },
              coef: 3,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
          ],
        },
        {
          id: "UEF12",
          type: "UEF",
          modules: [
            {
              id: "machine-learning",
              name: { fr: "Machine Learning", en: "Machine Learning", ar: "التعلم الآلي" },
              coef: 3,
              credits: 4,
              weights: { ex: 0.6, tp: 0.4 },
            },
            {
              id: "krr",
              name: { fr: "Représentation des connaissances et Raisonnement", en: "Knowledge Representation and Reasoning", ar: "تمثيل المعرفة والاستدلال" },
              coef: 3,
              credits: 4,
              weights: { ex: 0.6, tp: 0.4 },
            },
          ],
        },
        {
          id: "UEM1",
          type: "UEM",
          modules: [
            {
              id: "analyse-donnees",
              name: { fr: "Analyse de Données", en: "Data Analysis", ar: "تحليل البيانات" },
              coef: 2,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
            },
            {
              id: "methodes-optimisation",
              name: { fr: "Méthodes d'optimisation", en: "Optimization Methods", ar: "طرق الاستمثال" },
              coef: 2,
              credits: 4,
              weights: { ex: 0.6, td: 0.4 },
            },
          ],
        },
        {
          id: "UET1",
          type: "UET",
          modules: [
            {
              id: "reseaux-avances",
              name: { fr: "Réseaux avancés", en: "Advanced Networks", ar: "الشبكات المتقدمة" },
              coef: 1,
              credits: 2,
              weights: { ex: 0.6, tp: 0.4 },
            },
          ],
        },
        {
          id: "UED1",
          type: "UED",
          modules: [
            {
              id: "module-choix-s1",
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
      id: "S2",
      ues: [
        {
          id: "UEF21",
          type: "UEF",
          modules: [
            {
              id: "deep-learning",
              name: { fr: "Deep Learning", en: "Deep Learning", ar: "التعلم العميق" },
              coef: 3,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
            {
              id: "sma",
              name: { fr: "Systèmes Multi-Agents", en: "Multi-Agent Systems", ar: "الأنظمة متعددة الوكلاء" },
              coef: 3,
              credits: 4,
              weights: { ex: 0.6, tp: 0.4 },
            },
          ],
        },
        {
          id: "UEF22",
          type: "UEF",
          modules: [
            {
              id: "vision-ordinateur",
              name: { fr: "Vision par ordinateur", en: "Computer Vision", ar: "الرؤية الحاسوبية" },
              coef: 3,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
            {
              id: "gestion-incertain",
              name: { fr: "Gestion de l'incertain", en: "Uncertainty Management", ar: "إدارة اللايقين" },
              coef: 3,
              credits: 4,
              weights: { ex: 0.6, td: 0.4 },
            },
          ],
        },
        {
          id: "UEM2",
          type: "UEM",
          modules: [
            {
              id: "modelisation-simulation",
              name: { fr: "Modélisation et simulation", en: "Modeling and Simulation", ar: "النمذجة والمحاكاة" },
              coef: 2,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
            {
              id: "virtualisation-cloud",
              name: { fr: "Virtualisation et Cloud", en: "Virtualization and Cloud", ar: "الافتراضية والحوسبة السحابية" },
              coef: 2,
              credits: 4,
              weights: { ex: 0.6, tp: 0.4 },
            },
          ],
        },
        {
          id: "UET2",
          type: "UET",
          modules: [
            {
              id: "gestion-projets-info",
              name: { fr: "Gestion de projets informatiques", en: "IT Project Management", ar: "تسيير المشاريع المعلوماتية" },
              coef: 1,
              credits: 2,
              weights: { ex: 0.6, tp: 0.4 },
            },
          ],
        },
        {
          id: "UED2",
          type: "UED",
          modules: [
            {
              id: "module-choix-s2",
              name: { fr: "Un module au choix", en: "Elective Module", ar: "مادة اختيارية" },
              coef: 1,
              credits: 1,
              weights: { ex: 1 },
            },
          ],
        },
      ],
    },
  ],
};
