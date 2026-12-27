// InfoCalc — Informatique / Master / M1 Ingénierie des Systèmes d'Information (ISI) (S1, S2)
// Source: Offre de formation Master Professionnalisant ISI (UMMTO) — 17 coefficients, 30 crédits par semestre.

export default {
  id: "informatique-master-M1-isi",
  expectedCoef: 17,
  semesters: [
    {
      id: "S1",
      ues: [
        {
          id: "UEF1",
          type: "UEF",
          modules: [
            {
              id: "assurance-qualite",
              name: { fr: "Assurance et qualité du logiciel", en: "Software Quality Assurance", ar: "ضمان وجودة البرمجيات" },
              coef: 2,
              credits: 4,
              weights: { ex: 0.6, td: 0.4 },
            },
            {
              id: "systeme-exploitation",
              name: { fr: "Système d'exploitation", en: "Operating Systems", ar: "أنظمة التشغيل" },
              coef: 2,
              credits: 4,
              weights: { ex: 0.6, td: 0.4 },
            },
            {
              id: "bd-avancees",
              name: { fr: "Base de données avancées", en: "Advanced Databases", ar: "قواعد البيانات المتقدمة" },
              coef: 3,
              credits: 6,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
            {
              id: "reseaux-ntic",
              name: { fr: "Réseaux NTIC", en: "Networks & ICT", ar: "الشبكات وتكنولوجيات الإعلام" },
              coef: 2,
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
              name: { fr: "Analyse de données", en: "Data Analysis", ar: "تحليل البيانات" },
              coef: 2,
              credits: 4,
              weights: { ex: 0.6, td: 0.4 },
            },
            {
              id: "securite-info",
              name: { fr: "Sécurité informatique", en: "Computer Security", ar: "الأمن المعلوماتي" },
              coef: 3,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
            },
          ],
        },
        {
          id: "UED1",
          type: "UED",
          modules: [
            {
              id: "recherche-op",
              name: { fr: "Recherche Opérationnelle", en: "Operations Research", ar: "بحوث العمليات" },
              coef: 1,
              credits: 1,
              weights: { ex: 1 },
            },
          ],
        },
        {
          id: "UET1",
          type: "UET",
          modules: [
            {
              id: "tec",
              name: { fr: "Technique d'expression et de communication", en: "Expression and Communication Techniques", ar: "تقنيات التعبير والتواصل" },
              coef: 1,
              credits: 1,
              weights: { ex: 1 },
            },
            {
              id: "anglais-1",
              name: { fr: "Anglais I", en: "English I", ar: "الإنجليزية 1" },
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
          id: "UEF2",
          type: "UEF",
          modules: [
            {
              id: "data-mining-1",
              name: { fr: "Data Mining et aide à la décision", en: "Data Mining and Decision Support", ar: "تنقيب البيانات ودعم القرار" },
              coef: 2,
              credits: 4,
              weights: { ex: 0.6, td: 0.4 },
            },
            {
              id: "fondement-ia",
              name: { fr: "Fondement de l'IA", en: "Foundations of AI", ar: "أسس الذكاء الاصطناعي" },
              coef: 2,
              credits: 4,
              weights: { ex: 0.6, td: 0.4 },
            },
            {
              id: "archi-logiciels-1",
              name: { fr: "Architectures de logiciels I", en: "Software Architectures I", ar: "معمارية البرمجيات 1" },
              coef: 3,
              credits: 6,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
            {
              id: "isi",
              name: { fr: "Ingénierie des Systèmes d'Information", en: "Information Systems Engineering", ar: "هندسة أنظمة المعلومات" },
              coef: 2,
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
              id: "prog-temps-reel",
              name: { fr: "Programmation temps réel", en: "Real-Time Programming", ar: "البرمجة في الزمن الحقيقي" },
              coef: 2,
              credits: 4,
              weights: { ex: 0.6, td: 0.4 },
            },
            {
              id: "conduite-projets-1",
              name: { fr: "Conduite de projets Informatiques I", en: "IT Project Management I", ar: "إدارة المشاريع المعلوماتية 1" },
              coef: 3,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
            },
          ],
        },
        {
          id: "UET2",
          type: "UET",
          modules: [
            {
              id: "anglais-2",
              name: { fr: "Anglais II", en: "English II", ar: "الإنجليزية 2" },
              coef: 2,
              credits: 2,
              weights: { ex: 0.6, td: 0.4 },
            },
            {
              id: "entreprenariat",
              name: { fr: "Entreprenariat et création d'entreprises", en: "Entrepreneurship and Business Creation", ar: "ريادة الأعمال وإنشاء المؤسسات" },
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
