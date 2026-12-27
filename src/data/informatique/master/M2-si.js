// InfoCalc — Informatique / Master / M2 Sécurité Informatique (S3, S4)
// Source: Canevas Nouvelle Offre de Formation Master Académique, spécialité Sécurité Informatique, 2025-2026.

export default {
  id: "informatique-master-M2-si",
  semesters: [
    {
      id: "S3",
      ues: [
        {
          id: "UEF31",
          type: "UEF",
          modules: [
            {
              id: "sec-se",
              name: { fr: "Sécurité des systèmes d'exploitation", en: "Operating Systems Security", ar: "أمن أنظمة التشغيل" },
              coef: 3,
              credits: 4,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
            {
              id: "cloud-sec",
              name: { fr: "Virtualisation, Cloud Computing et sécurité", en: "Virtualization, Cloud Computing and Security", ar: "الافتراضية والحوسبة السحابية والأمن" },
              coef: 3,
              credits: 5,
              weights: { ex: 0.6, tp: 0.4 },
            },
          ],
        },
        {
          id: "UEF32",
          type: "UEF",
          modules: [
            {
              id: "auth-controle-acces",
              name: { fr: "Authentification et contrôle d'accès", en: "Authentication and Access Control", ar: "المصادقة والتحكم في الوصول" },
              coef: 3,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
            {
              id: "sec-web-mobile",
              name: { fr: "Sécurité des applications Web et mobiles", en: "Web and Mobile Application Security", ar: "أمن تطبيقات الويب والهاتف" },
              coef: 3,
              credits: 4,
              weights: { ex: 0.6, tp: 0.4 },
            },
          ],
        },
        {
          id: "UEM3",
          type: "UEM",
          modules: [
            {
              id: "criminalistique-numerique",
              name: { fr: "Criminalistique numérique", en: "Digital Forensics", ar: "التحقيق الجنائي الرقمي" },
              coef: 2,
              credits: 4,
              weights: { ex: 0.6, tp: 0.4 },
            },
            {
              id: "surete-sys-repartis",
              name: { fr: "Programmation et sûreté des systèmes répartis", en: "Programming and Safety of Distributed Systems", ar: "برمجة وسلامة الأنظمة الموزعة" },
              coef: 2,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
          ],
        },
        {
          id: "UET3",
          type: "UET",
          modules: [
            {
              id: "methodologie-recherche",
              name: { fr: "Méthodologie de recherche", en: "Research Methodology", ar: "منهجية البحث" },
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
              id: "matiere-choix-s3",
              name: { fr: "Matière au choix", en: "Elective Subject", ar: "مادة اختيارية" },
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
