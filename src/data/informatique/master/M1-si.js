// InfoCalc — Informatique / Master / M1 Sécurité Informatique (S1, S2)
// Source: Canevas Nouvelle Offre de Formation Master Académique, spécialité Sécurité Informatique, 2025-2026.

export default {
  id: "informatique-master-M1-si",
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
              name: { fr: "Algorithmique avancée et complexité", en: "Advanced Algorithms and Complexity", ar: "الخوارزميات المتقدمة والتعقيد" },
              coef: 3,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
            {
              id: "bd-avancees",
              name: { fr: "Bases de données avancées", en: "Advanced Databases", ar: "قواعد البيانات المتقدمة" },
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
              id: "outils-math-crypto",
              name: { fr: "Outils mathématiques pour la cryptographie", en: "Mathematical Tools for Cryptography", ar: "الأدوات الرياضية للتشفير" },
              coef: 3,
              credits: 4,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
            {
              id: "ia-cybersecurite",
              name: { fr: "Intelligence artificielle pour la cybersécurité", en: "AI for Cybersecurity", ar: "الذكاء الاصطناعي للأمن السيبراني" },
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
              id: "intro-securite",
              name: { fr: "Introduction à la sécurité informatique", en: "Introduction to Computer Security", ar: "مدخل إلى الأمن المعلوماتي" },
              coef: 2,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
            },
            {
              id: "piratage-ethique",
              name: { fr: "Piratage éthique et défense des systèmes", en: "Ethical Hacking and System Defense", ar: "الاختراق الأخلاقي وحماية الأنظمة" },
              coef: 2,
              credits: 4,
              weights: { ex: 0.6, tp: 0.4 },
            },
          ],
        },
        {
          id: "UET1",
          type: "UET",
          modules: [
            {
              id: "devops",
              name: { fr: "DevOps", en: "DevOps", ar: "DevOps" },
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
              id: "matiere-choix-s1",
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
      id: "S2",
      ues: [
        {
          id: "UEF21",
          type: "UEF",
          modules: [
            {
              id: "crypto-securite",
              name: { fr: "Cryptographie et sécurité", en: "Cryptography and Security", ar: "التشفير والأمن" },
              coef: 3,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
            {
              id: "sec-criminalistique-bd",
              name: { fr: "Sécurité et criminalistique des bases de données", en: "Database Security and Forensics", ar: "أمن قواعد البيانات والتحقيق الجنائي" },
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
              id: "reseaux-avances-sec",
              name: { fr: "Réseaux avancés et sécurité", en: "Advanced Networks and Security", ar: "الشبكات المتقدمة والأمن" },
              coef: 3,
              credits: 5,
              weights: { ex: 0.6, td: 0.4 },
              tp: { optional: true, weights: { ex: 0.6, td: 0.2, tp: 0.2 } },
            },
            {
              id: "cybercriminalite",
              name: { fr: "Cybercriminalité", en: "Cybercrime", ar: "الجريمة السيبرانية" },
              coef: 3,
              credits: 4,
              weights: { ex: 0.6, tp: 0.4 },
            },
          ],
        },
        {
          id: "UEM2",
          type: "UEM",
          modules: [
            {
              id: "forensique-multimedia",
              name: { fr: "Forensiques multimédia et sécurité", en: "Multimedia Forensics and Security", ar: "الأدلة الجنائية للوسائط المتعددة والأمن" },
              coef: 2,
              credits: 4,
              weights: { ex: 0.6, tp: 0.4 },
            },
            {
              id: "securite-iot",
              name: { fr: "Sécurité de l'IoT", en: "IoT Security", ar: "أمن إنترنت الأشياء" },
              coef: 2,
              credits: 5,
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
              id: "matiere-choix-s2",
              name: { fr: "Matière au choix", en: "Elective Subject", ar: "مادة اختيارية" },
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
