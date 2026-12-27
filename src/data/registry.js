/**
 * Curriculum Registry: Departments -> Cycles (Licence / Master) -> Years -> Optional Tracks.
 * Adding a new department, year, or track requires only a curriculum data file
 * under src/data/<department>/<cycle>/<file>.js plus one entry here.
 */

const programModules = import.meta.glob('./*/*/*.js', { eager: true });

export const PROGRAMS = {};

for (const [filePath, mod] of Object.entries(programModules)) {
  if (filePath.endsWith('.test.js')) continue;
  const program = mod?.default;
  if (
    program?.id &&
    Array.isArray(program.semesters) &&
    program.semesters.some(
      (sem) =>
        Array.isArray(sem.ues) &&
        sem.ues.some((ue) => Array.isArray(ue.modules) && ue.modules.length > 0)
    )
  ) {
    PROGRAMS[program.id] = program;
  }
}

export const CYCLES = [
  {
    id: 'licence',
    status: 'available',
    names: { fr: 'Licence', en: 'Licence', ar: 'ليسانس' },
    subtitle: {
      fr: 'L1 • L2 • L3 (180 cr.)',
      en: 'L1 • L2 • L3 (180 cr.)',
      ar: 'ل1 • ل2 • ل3 (180 رصيد)',
    },
  },
  {
    id: 'master',
    status: 'available',
    names: { fr: 'Master', en: 'Master', ar: 'ماستر' },
    subtitle: {
      fr: 'M1 • M2 (120 cr.)',
      en: 'M1 • M2 (120 cr.)',
      ar: 'م1 • م2 (120 رصيد)',
    },
  },
];

export const SPECIALTIES = [
  {
    id: 'informatique',
    status: 'available',
    icon: 'terminal',
    names: {
      fr: "Département d'Informatique",
      en: 'Computer Science Department',
      ar: 'قسم الإعلام الآلي',
    },
    shortNames: { fr: 'Informatique', en: 'Computer Science', ar: 'الإعلام الآلي' },
    subtitle: {
      fr: 'Licence L1-L3 • Master IA, SI, ISI',
      en: 'Licence L1-L3 • Master AI, InfoSec, ISI',
      ar: 'ليسانس ل1-ل3 • ماستر IA, SI, ISI',
    },
    cycles: {
      licence: [
        {
          id: 'L1',
          status: 'available',
          names: { fr: 'L1', en: 'L1', ar: 'ل1' },
          semestersLabel: 'S1 • S2',
          programId: 'informatique-licence-L1',
        },
        {
          id: 'L2',
          status: 'available',
          names: { fr: 'L2', en: 'L2', ar: 'ل2' },
          semestersLabel: 'S3 • S4',
          programId: 'informatique-licence-L2',
        },
        {
          id: 'L3',
          status: 'available',
          names: { fr: 'L3', en: 'L3', ar: 'ل3' },
          semestersLabel: 'S5 • S6',
          programId: 'informatique-licence-L3-si',
        },
      ],
      master: [
        {
          id: 'M1',
          status: 'available',
          names: { fr: 'M1', en: 'M1', ar: 'م1' },
          semestersLabel: 'S1 • S2',
          tracks: [
            {
              id: 'ia',
              status: 'available',
              names: {
                fr: 'Intelligence Artificielle',
                en: 'Artificial Intelligence',
                ar: 'الذكاء الاصطناعي',
              },
              shortName: { fr: 'IA', en: 'AI', ar: 'IA' },
              programId: 'informatique-master-M1-ia',
            },
            {
              id: 'si',
              status: 'available',
              names: {
                fr: 'Sécurité Informatique',
                en: 'Computer Security',
                ar: 'الأمن المعلوماتي',
              },
              shortName: { fr: 'Sécurité Info', en: 'Security', ar: 'SI' },
              programId: 'informatique-master-M1-si',
            },
            {
              id: 'isi',
              status: 'available',
              names: {
                fr: "Ingénierie des Systèmes d'Information",
                en: 'Information Systems Engineering',
                ar: 'هندسة أنظمة المعلومات',
              },
              shortName: { fr: 'ISI', en: 'ISI', ar: 'ISI' },
              programId: 'informatique-master-M1-isi',
            },
          ],
        },
        {
          id: 'M2',
          status: 'available',
          names: { fr: 'M2', en: 'M2', ar: 'م2' },
          semestersLabel: 'S3 • S4',
          tracks: [
            {
              id: 'ia',
              status: 'available',
              names: {
                fr: 'Intelligence Artificielle',
                en: 'Artificial Intelligence',
                ar: 'الذكاء الاصطناعي',
              },
              shortName: { fr: 'IA', en: 'AI', ar: 'IA' },
              programId: 'informatique-master-M2-ia',
            },
            {
              id: 'si',
              status: 'available',
              names: {
                fr: 'Sécurité Informatique',
                en: 'Computer Security',
                ar: 'الأمن المعلوماتي',
              },
              shortName: { fr: 'Sécurité Info', en: 'Security', ar: 'SI' },
              programId: 'informatique-master-M2-si',
            },
            {
              id: 'isi',
              status: 'available',
              names: {
                fr: "Ingénierie des Systèmes d'Information",
                en: 'Information Systems Engineering',
                ar: 'هندسة أنظمة المعلومات',
              },
              shortName: { fr: 'ISI', en: 'ISI', ar: 'ISI' },
              programId: 'informatique-master-M2-isi',
            },
          ],
        },
      ],
    },
  },
  {
    id: 'mathematiques',
    status: 'coming_soon',
    icon: 'functions',
    names: {
      fr: 'Département de Mathématiques',
      en: 'Mathematics Department',
      ar: 'قسم الرياضيات',
    },
    shortNames: { fr: 'Mathématiques', en: 'Mathematics', ar: 'الرياضيات' },
    subtitle: { fr: 'Licence • Master', en: 'Licence • Master', ar: 'ليسانس • ماستر' },
    cycles: { licence: [], master: [] },
  },
  {
    id: 'autres-departements',
    status: 'coming_soon',
    icon: 'school',
    names: {
      fr: 'Autres départements',
      en: 'Other departments',
      ar: 'أقسام أخرى',
    },
    shortNames: { fr: 'Autres', en: 'Others', ar: 'أخرى' },
    subtitle: {
      fr: 'Physique • Chimie • Biologie • Génie Civil...',
      en: 'Physics • Chemistry • Biology • Civil Eng...',
      ar: 'الفيزياء • الكيمياء • البيولوجيا • الهندسة المدنية...',
    },
    cycles: { licence: [], master: [] },
  },
];

export function hasProgramData(programId) {
  return Boolean(programId && PROGRAMS[programId]);
}

export function getProgram(programId) {
  return PROGRAMS[programId] ?? null;
}

export function getCycles() {
  return CYCLES;
}

export function getSpecialties() {
  return SPECIALTIES;
}

export function isSpecialtySelectable(specialty) {
  return specialty?.status === 'available';
}

export function getYears(cycleId, specialtyId) {
  const spec = SPECIALTIES.find((s) => s.id === specialtyId);
  if (!spec) return [];
  const years = spec.cycles?.[cycleId];
  if (Array.isArray(years) && years.length > 0) {
    return years;
  }
  return cycleId === 'master'
    ? [
        {
          id: 'M1',
          status: 'coming_soon',
          names: { fr: 'M1', en: 'M1', ar: 'م1' },
          semestersLabel: 'S1 • S2',
        },
        {
          id: 'M2',
          status: 'coming_soon',
          names: { fr: 'M2', en: 'M2', ar: 'م2' },
          semestersLabel: 'S3 • S4',
        },
      ]
    : [
        {
          id: 'L1',
          status: 'coming_soon',
          names: { fr: 'L1', en: 'L1', ar: 'ل1' },
          semestersLabel: 'S1 • S2',
        },
        {
          id: 'L2',
          status: 'coming_soon',
          names: { fr: 'L2', en: 'L2', ar: 'ل2' },
          semestersLabel: 'S3 • S4',
        },
        {
          id: 'L3',
          status: 'coming_soon',
          names: { fr: 'L3', en: 'L3', ar: 'ل3' },
          semestersLabel: 'S5 • S6',
        },
      ];
}

export function isTrackSelectable(track) {
  return track?.status === 'available' && hasProgramData(track.programId);
}

export function isYearSelectable(year) {
  if (!year || year.status !== 'available') return false;
  if (Array.isArray(year.tracks) && year.tracks.length > 0) {
    return year.tracks.some((track) => isTrackSelectable(track));
  }
  return hasProgramData(year.programId);
}

export function getTracks(cycleId, specialtyId, yearId) {
  const years = getYears(cycleId, specialtyId);
  const year = years.find((y) => y.id === yearId);
  return Array.isArray(year?.tracks) ? year.tracks : [];
}

export function resolveProgramId(cycleId, specialtyId, yearId, trackId = null) {
  const spec = SPECIALTIES.find((s) => s.id === specialtyId);
  if (!isSpecialtySelectable(spec)) return null;
  const years = getYears(cycleId, specialtyId);
  const year = years.find((y) => y.id === yearId);
  if (!isYearSelectable(year)) return null;

  if (Array.isArray(year.tracks) && year.tracks.length > 0) {
    const track = year.tracks.find((t) => t.id === trackId);
    return isTrackSelectable(track) ? track.programId : null;
  }
  return hasProgramData(year.programId) ? year.programId : null;
}

export function getProgramContext(programId) {
  const program = getProgram(programId);
  if (!program) return null;

  for (const spec of SPECIALTIES) {
    for (const [cycleId, years] of Object.entries(spec.cycles ?? {})) {
      const cycle = CYCLES.find((c) => c.id === cycleId);
      for (const year of years) {
        if (year.programId === programId) {
          return { cycle, specialty: spec, year, track: null, program };
        }
        if (Array.isArray(year.tracks)) {
          const track = year.tracks.find((t) => t.programId === programId);
          if (track) {
            return { cycle, specialty: spec, year, track, program };
          }
        }
      }
    }
  }
  return { cycle: CYCLES[0], specialty: null, year: null, track: null, program };
}
