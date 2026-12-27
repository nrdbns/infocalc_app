// InfoCalc — Informatique / Master / M2 Ingénierie des Systèmes d'Information (ISI) (S3, S4)
// Source: Offre de formation Master Professionnalisant ISI (UMMTO) — 17 coefficients, 30 crédits par semestre.

export default {
  id: "informatique-master-M2-isi",
  expectedCoef: 17,
  semesters: [
    {
      id: "S3",
      ues: [
        {
          id: "UEF3",
          type: "UEF",
          modules: [
            {
              id: "reseaux-capteurs",
              name: { fr: "Réseaux de capteurs", en: "Sensor Networks", ar: "شبكات المستشعرات" },
              coef: 2,
              credits: 4,
              weights: { ex: 0.6, tp: 0.4 },
            },
            {
              id: "data-mining-2",
              name: { fr: "Data Mining et aide à la décision II", en: "Data Mining and Decision Support II", ar: "تنقيب البيانات ودعم القرار 2" },
              coef: 2,
              credits: 4,
              weights: { ex: 0.6, td: 0.4 },
            },
            {
              id: "archi-logiciels-2",
              name: { fr: "Architectures logiciels II", en: "Software Architectures II", ar: "معمارية البرمجيات 2" },
              coef: 3,
              credits: 6,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
            {
              id: "recherche-info",
              name: { fr: "Recherche d'information", en: "Information Retrieval", ar: "استرجاع المعلومات" },
              coef: 2,
              credits: 4,
              weights: { ex: 0.6, td: 0.4 },
            },
          ],
        },
        {
          id: "UEM3",
          type: "UEM",
          modules: [
            {
              id: "conduite-projets-2",
              name: { fr: "Conduite de projets informatiques II", en: "IT Project Management II", ar: "إدارة المشاريع المعلوماتية 2" },
              coef: 3,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
            },
            {
              id: "gestion-entreprises",
              name: { fr: "Gestion des entreprises", en: "Business Management", ar: "تسيير المؤسسات" },
              coef: 2,
              credits: 4,
              weights: { ex: 0.6, td: 0.4 },
            },
          ],
        },
        {
          id: "UED3",
          type: "UED",
          modules: [
            {
              id: "droit-info",
              name: { fr: "Droit de l'informatique", en: "IT Law", ar: "قانون الإعلام الآلي" },
              coef: 2,
              credits: 2,
              weights: { ex: 1 },
            },
          ],
        },
        {
          id: "UET3",
          type: "UET",
          modules: [
            {
              id: "anglais-3",
              name: { fr: "Anglais III", en: "English III", ar: "الإنجليزية 3" },
              coef: 1,
              credits: 1,
              weights: { cc: 1 },
            },
          ],
        },
      ],
    },
    {
      id: "S4",
      ues: [
        {
          id: "UEF4",
          type: "UEF",
          name: { fr: "Stage & Mémoire", en: "Internship & Thesis", ar: "التربص ومذكرة التخرج" },
          modules: [
            {
              id: "stage-entreprise",
              name: { fr: "Stage en entreprise", en: "Company Internship & Thesis", ar: "تربص ومذكرة تخرج" },
              coef: 17,
              credits: 30,
              weights: { jury: 1 },
            },
          ],
        },
      ],
    },
  ],
};
