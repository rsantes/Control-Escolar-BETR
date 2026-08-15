import { DayOfWeek, Group, SchoolInfo, Subject, Teacher, TimeSlot, SubjectAssignment, ScheduleCell } from '../types';

export const INITIAL_SCHOOL_INFO: SchoolInfo = {
  state: "Tamaulipas",
  secretariat: "Secretaría de Educación Tamaulipas",
  underSecretariat: "Subsecretaría de Educación Media Superior y Superior",
  direction: "Dirección de Educación Media Superior",
  institutionName: "Bachillerato Militarizado Reynosa",
  cct: "C.C.T. 28ECT0003J",
  cycle: "CICLO ESCOLAR 2026 - 2027",
  semesterTerm: "SEMESTRE 'A'",
  location: "Cd. Reynosa, Tamps.",
  directorName: "Capitán 1/o. A.B. Tomás Blanco de León",
  directorTitle: "Director del Bachillerato Militarizado Reynosa",
  subdirectorName: "Mtro. Ricardo Aguilar Santes",
  subdirectorTitle: "Subdirector Académico",
  motto: "DISCIPLINA - HONRADEZ - IGUALDAD"
};

export const STANDARD_TIME_SLOTS: TimeSlot[] = [
  { id: 'slot-0', order: 0, label: '0700 - 0710', startTime: '07:00', endTime: '07:10', isSpecialBlock: true },
  { id: 'slot-1', order: 1, label: '0710 - 0800', startTime: '07:10', endTime: '08:00' },
  { id: 'slot-2', order: 2, label: '0800 - 0850', startTime: '08:00', endTime: '08:50' },
  { id: 'slot-3', order: 3, label: '0850 - 0940', startTime: '08:50', endTime: '09:40' },
  { id: 'slot-4', order: 4, label: '0940 - 1030', startTime: '09:40', endTime: '10:30' },
  { id: 'slot-5', order: 5, label: '1030 - 1120', startTime: '10:30', endTime: '11:20' },
  { id: 'slot-6', order: 6, label: '1120 - 1210', startTime: '11:20', endTime: '12:10' },
  { id: 'slot-break', order: 7, label: '1210 - 1240', startTime: '12:10', endTime: '12:40', isBreak: true },
  { id: 'slot-7', order: 8, label: '1240 - 1330', startTime: '12:40', endTime: '13:30' },
  { id: 'slot-8', order: 9, label: '1330 - 1420', startTime: '13:30', endTime: '14:20' },
  { id: 'slot-9', order: 10, label: '1420 - 1510', startTime: '14:20', endTime: '15:10' },
  { id: 'slot-10', order: 11, label: '1510 - 1600', startTime: '15:10', endTime: '16:00' }
];

export const SEMESTER_1_TIME_SLOTS: TimeSlot[] = [
  { id: 'slot-0', order: 0, label: '0700 - 0710', startTime: '07:00', endTime: '07:10', isSpecialBlock: true },
  { id: 'slot-1', order: 1, label: '0710 - 0800', startTime: '07:10', endTime: '08:00' },
  { id: 'slot-2', order: 2, label: '0800 - 0850', startTime: '08:00', endTime: '08:50' },
  { id: 'slot-3', order: 3, label: '0850 - 0940', startTime: '08:50', endTime: '09:40' },
  { id: 'slot-4', order: 4, label: '0940 - 1030', startTime: '09:40', endTime: '10:30' },
  { id: 'slot-break-1', order: 5, label: '1030 - 1100', startTime: '10:30', endTime: '11:00', isBreak: true },
  { id: 'slot-5', order: 6, label: '1100 - 1150', startTime: '11:00', endTime: '11:50' },
  { id: 'slot-6', order: 7, label: '1150 - 1240', startTime: '11:50', endTime: '12:40' },
  { id: 'slot-7', order: 8, label: '1240 - 1330', startTime: '12:40', endTime: '13:30' },
  { id: 'slot-8', order: 9, label: '1330 - 1420', startTime: '13:30', endTime: '14:20' }
];

export const SEMESTER_3_TIME_SLOTS: TimeSlot[] = [
  { id: 'slot-0', order: 0, label: '0700 - 0710', startTime: '07:00', endTime: '07:10', isSpecialBlock: true },
  { id: 'slot-1', order: 1, label: '0710 - 0800', startTime: '07:10', endTime: '08:00' },
  { id: 'slot-2', order: 2, label: '0800 - 0850', startTime: '08:00', endTime: '08:50' },
  { id: 'slot-3', order: 3, label: '0850 - 0940', startTime: '08:50', endTime: '09:40' },
  { id: 'slot-4', order: 4, label: '0940 - 1030', startTime: '09:40', endTime: '10:30' },
  { id: 'slot-5', order: 5, label: '1030 - 1120', startTime: '10:30', endTime: '11:20' },
  { id: 'slot-break-3', order: 6, label: '1120 - 1150', startTime: '11:20', endTime: '11:50', isBreak: true },
  { id: 'slot-6', order: 7, label: '1150 - 1240', startTime: '11:50', endTime: '12:40' },
  { id: 'slot-7', order: 8, label: '1240 - 1330', startTime: '12:40', endTime: '13:30' },
  { id: 'slot-8', order: 9, label: '1330 - 1420', startTime: '13:30', endTime: '14:20' },
  { id: 'slot-9', order: 10, label: '1420 - 1510', startTime: '14:20', endTime: '15:10' },
  { id: 'slot-10', order: 11, label: '1510 - 1600', startTime: '15:10', endTime: '16:00' }
];

export const SEMESTER_5_TIME_SLOTS: TimeSlot[] = [
  { id: 'slot-0', order: 0, label: '0700 - 0710', startTime: '07:00', endTime: '07:10', isSpecialBlock: true },
  { id: 'slot-1', order: 1, label: '0710 - 0800', startTime: '07:10', endTime: '08:00' },
  { id: 'slot-2', order: 2, label: '0800 - 0850', startTime: '08:00', endTime: '08:50' },
  { id: 'slot-3', order: 3, label: '0850 - 0940', startTime: '08:50', endTime: '09:40' },
  { id: 'slot-4', order: 4, label: '0940 - 1030', startTime: '09:40', endTime: '10:30' },
  { id: 'slot-5', order: 5, label: '1030 - 1120', startTime: '10:30', endTime: '11:20' },
  { id: 'slot-6', order: 6, label: '1120 - 1210', startTime: '11:20', endTime: '12:10' },
  { id: 'slot-break-5', order: 7, label: '1210 - 1240', startTime: '12:10', endTime: '12:40', isBreak: true },
  { id: 'slot-7', order: 8, label: '1240 - 1330', startTime: '12:40', endTime: '13:30' },
  { id: 'slot-8', order: 9, label: '1330 - 1420', startTime: '13:30', endTime: '14:20' },
  { id: 'slot-9', order: 10, label: '1420 - 1510', startTime: '14:20', endTime: '15:10' },
  { id: 'slot-10', order: 11, label: '1510 - 1600', startTime: '15:10', endTime: '16:00' }
];

export const getTimeSlotsForSemester = (semester: 1 | 3 | 5): TimeSlot[] => {
  if (semester === 1) return SEMESTER_1_TIME_SLOTS;
  if (semester === 3) return SEMESTER_3_TIME_SLOTS;
  return SEMESTER_5_TIME_SLOTS;
};

export const TEACHING_SLOT_IDS = ['slot-1', 'slot-2', 'slot-3', 'slot-4', 'slot-5', 'slot-6', 'slot-7', 'slot-8', 'slot-9', 'slot-10'];

const emptyAvailability = (): Record<DayOfWeek, string[]> => ({
  LUNES: [...TEACHING_SLOT_IDS],
  MARTES: [...TEACHING_SLOT_IDS],
  MIERCOLES: [...TEACHING_SLOT_IDS],
  JUEVES: [...TEACHING_SLOT_IDS],
  VIERNES: [...TEACHING_SLOT_IDS]
});

export const INITIAL_TEACHERS: Teacher[] = [
  {
    id: 't-gaitan',
    rfc: 'GARY840902186',
    curp: 'GARY840902MTSTYSO1',
    name: 'Yessica Alejandra Gaitán Reyes',
    title: 'Lic.',
    role: 'Docente de Lengua y Humanidades',
    monthlySalary: 10400,
    maxWeeklyHours: 13,
    availability: {
      LUNES: ['slot-4', 'slot-5', 'slot-6'],
      MARTES: ['slot-4', 'slot-5', 'slot-6'],
      MIERCOLES: ['slot-4', 'slot-5', 'slot-6'],
      JUEVES: ['slot-4', 'slot-5', 'slot-6'],
      VIERNES: ['slot-4', 'slot-5', 'slot-6']
    },
    color: '#3B82F6' // Blue
  },
  {
    id: 't-zamora',
    rfc: 'ZAWG8001102A1',
    curp: 'ZAWG800110MBSMRN03',
    name: 'Ginger Zamora Warner',
    title: 'Lic.',
    role: 'Docente de Inglés I, III y V',
    monthlySalary: 26400,
    maxWeeklyHours: 33,
    availability: emptyAvailability(),
    color: '#8B5CF6' // Purple
  },
  {
    id: 't-perla',
    rfc: 'EIRP791201QY1',
    curp: 'EIRP791201MTSSYR07',
    name: 'Perla Edith Espinosa Reyes',
    title: 'Ing.',
    role: 'Docente de Matemáticas I y V',
    monthlySalary: 21600,
    maxWeeklyHours: 27,
    availability: {
      LUNES: ['slot-4', 'slot-5', 'slot-6', 'slot-7', 'slot-8', 'slot-9', 'slot-10'],
      MARTES: ['slot-4', 'slot-5', 'slot-6', 'slot-7', 'slot-8', 'slot-9', 'slot-10'],
      MIERCOLES: ['slot-4', 'slot-5', 'slot-6', 'slot-7', 'slot-8', 'slot-9', 'slot-10'],
      JUEVES: ['slot-4', 'slot-5', 'slot-6', 'slot-7', 'slot-8', 'slot-9', 'slot-10'],
      VIERNES: ['slot-4', 'slot-5', 'slot-6', 'slot-7', 'slot-8', 'slot-9', 'slot-10']
    },
    color: '#EC4899' // Pink
  },
  {
    id: 't-thare',
    rfc: 'PAET731123JF1',
    curp: 'PAET731123HPLRSH00',
    name: 'Tharé Paredes Espinosa',
    title: 'Lic.',
    role: 'Docente de Cultura Digital I y Temas de Física V',
    monthlySalary: 14400,
    maxWeeklyHours: 18,
    availability: emptyAvailability(),
    color: '#06B6D4' // Cyan
  },
  {
    id: 't-cantu',
    rfc: 'CAGD650129BB9',
    curp: 'CAGD650129MTSNNL02',
    name: 'Ma. Dolores Cantú González',
    title: 'Bióloga',
    role: 'Docente de Ciencias Naturales, Ecosistemas y Energía',
    monthlySalary: 28800,
    maxWeeklyHours: 36,
    availability: {
      LUNES: ['slot-1', 'slot-2', 'slot-3', 'slot-4', 'slot-5', 'slot-6', 'slot-7', 'slot-8', 'slot-9'],
      MARTES: ['slot-1', 'slot-2', 'slot-3', 'slot-4', 'slot-5', 'slot-6', 'slot-7', 'slot-8', 'slot-9'],
      MIERCOLES: ['slot-1', 'slot-2', 'slot-3', 'slot-4', 'slot-5', 'slot-6', 'slot-7', 'slot-8', 'slot-9'],
      JUEVES: ['slot-1', 'slot-2', 'slot-3', 'slot-4', 'slot-5', 'slot-6', 'slot-7', 'slot-8', 'slot-9'],
      VIERNES: ['slot-1', 'slot-2', 'slot-3', 'slot-4', 'slot-5', 'slot-6', 'slot-7', 'slot-8', 'slot-9']
    },
    color: '#10B981' // Green
  },
  {
    id: 't-guzman',
    rfc: 'GUVD7305228L2',
    curp: 'GUVD730522MVZZRL07',
    name: 'Dalia Imelda Guzmán Virgen',
    title: 'Lic.',
    role: 'Docente de Lengua y Humanidades',
    monthlySalary: 10400,
    maxWeeklyHours: 13,
    availability: emptyAvailability(),
    color: '#F59E0B' // Amber
  },
  {
    id: 't-garcia-nev',
    rfc: 'GANE650726M43',
    curp: 'GANE650726HTSRVD07',
    name: 'Edmundo García Nevares',
    title: 'Lic.',
    role: 'Docente de Humanidades y Admon. Recursos Humanos',
    monthlySalary: 24800,
    maxWeeklyHours: 31,
    availability: emptyAvailability(),
    color: '#6366F1' // Indigo
  },
  {
    id: 't-ferrusquia',
    rfc: 'FESI770602GI2',
    curp: 'FESI770602MTSRLL08',
    name: 'Ileana Yadira Ferrusquía Salinas',
    title: 'Lic.',
    role: 'Docente de Ciencias Sociales, Civismo e Historia',
    monthlySalary: 21600,
    maxWeeklyHours: 27,
    availability: {
      LUNES: ['slot-3', 'slot-4', 'slot-5', 'slot-6', 'slot-7', 'slot-8'],
      MARTES: ['slot-3', 'slot-4', 'slot-5', 'slot-6', 'slot-7', 'slot-8'],
      MIERCOLES: ['slot-3', 'slot-4', 'slot-5', 'slot-6', 'slot-7', 'slot-8'],
      JUEVES: ['slot-3', 'slot-4', 'slot-5', 'slot-6', 'slot-7', 'slot-8'],
      VIERNES: ['slot-1', 'slot-2', 'slot-3', 'slot-4', 'slot-5', 'slot-6', 'slot-7', 'slot-8', 'slot-9', 'slot-10']
    },
    color: '#14B8A6' // Teal
  },
  {
    id: 't-milagros',
    rfc: 'ROAM801103G48',
    curp: 'ROAM801103MTSDRL09',
    name: 'Milagros Rodríguez Armendáriz',
    title: 'Lic.',
    role: 'Docente de Formación Socioemocional I, III y V',
    monthlySalary: 19200,
    maxWeeklyHours: 24,
    availability: emptyAvailability(),
    color: '#F97316' // Orange
  },
  {
    id: 't-manzanares',
    rfc: 'MARG691211SJ2',
    curp: 'MARG691211MTSNYD08',
    name: 'Guadalupe Nereyda Manzanares Reyes',
    title: 'Ing.',
    role: 'Docente de Matemáticas III y Especialidad: Programación V',
    monthlySalary: 19200,
    maxWeeklyHours: 24,
    availability: emptyAvailability(),
    color: '#2563EB' // Royal Blue
  },
  {
    id: 't-sgto-malaga',
    rfc: 'MABI760410BX9',
    curp: 'MABI760410HVZLXSO4',
    name: 'Ismael Málaga Baxin',
    title: 'Sgto 1/o.',
    role: 'Instructor Militar (Liderazgo, Orden Cerrado, Ed. Física)',
    monthlySalary: 25600,
    maxWeeklyHours: 32,
    availability: emptyAvailability(),
    color: '#4B5563' // Gray/Slate
  },
  {
    id: 't-sgto-juarez',
    rfc: 'JUHJ670416TL7',
    curp: 'JUHJ670416HGTRRL08',
    name: 'Julián Juárez Hernández',
    title: 'Sgto 1/o.',
    role: 'Instructor Militar (Pista de Adiestramiento, Liderazgo, Ed. Física)',
    monthlySalary: 25600,
    maxWeeklyHours: 32,
    availability: emptyAvailability(),
    color: '#374151' // Dark Slate
  },
  {
    id: 't-sgto-gonzalez',
    rfc: 'GOGA770326231',
    curp: 'GOGA770326HTSNRR04',
    name: 'Armando González García',
    title: 'Sgto 1/o.',
    role: 'Instructor Militar (Técnicas de Supervivencia, Primeros Auxilios, Ed. Física)',
    monthlySalary: 25600,
    maxWeeklyHours: 32,
    availability: emptyAvailability(),
    color: '#1F2937' // Neutral Dark
  },
  {
    id: 't-diaz-martinez',
    rfc: 'DIMJ620520AD7',
    curp: 'DIMJ620520HTSZRNO7',
    name: 'Juan Héctor Díaz Martínez',
    title: 'Técnico',
    role: 'Docente de Especialidad: Electrónica (3er Semestre)',
    monthlySalary: 13600,
    maxWeeklyHours: 17,
    availability: emptyAvailability(),
    color: '#EA580C' // Rust
  },
  {
    id: 't-zuniga',
    rfc: 'ZULE920202FF5',
    curp: 'ZULE920202MTSXPL00',
    name: 'Elaine de Jesús Zúñiga López',
    title: 'Ing.',
    role: 'Docente de Especialidad: Programación (3er Semestre)',
    monthlySalary: 13600,
    maxWeeklyHours: 17,
    availability: emptyAvailability(),
    color: '#059669' // Emerald
  },
  {
    id: 't-segura',
    rfc: 'SEMI920629NV8',
    curp: 'SEMI920629MTSGJS06',
    name: 'Isela Iveth Segura Mejía',
    title: 'Lic.',
    role: 'Docente de Especialidad: Admon. de Recursos Humanos (3er Semestre)',
    monthlySalary: 13600,
    maxWeeklyHours: 17,
    availability: emptyAvailability(),
    color: '#9333EA' // Purple
  },
  {
    id: 't-fernandez-salazar',
    rfc: 'FESE830813LV1',
    curp: 'FESE830813HTSRLN09',
    name: 'Enrique Fernandez Salazar',
    title: 'Ing.',
    role: 'Docente de Especialidad: Electrónica (5to Semestre)',
    monthlySalary: 9600,
    maxWeeklyHours: 12,
    availability: emptyAvailability(),
    color: '#D97706' // Ochre
  },
  {
    id: 't-arratia',
    rfc: 'AAGB871002H31',
    curp: 'AAGB871002MTSRR00',
    name: 'Berenice Arratia García',
    title: 'Lic.',
    role: 'Tutora de Grupos (1er Semestre) - Tiempo Completo',
    monthlySalary: 16000,
    maxWeeklyHours: 6,
    availability: emptyAvailability(),
    color: '#D946EF' // Fuchsia
  },
  {
    id: 't-berrones',
    rfc: 'BERJ870212714',
    curp: 'BERJ870212HTSRVC04',
    name: 'Jacinto Damián Berrones Rivera',
    title: 'Lic.',
    role: 'Tutor de Grupos (3er Semestre) - Tiempo Completo',
    monthlySalary: 16000,
    maxWeeklyHours: 6,
    availability: emptyAvailability(),
    color: '#E11D48' // Rose
  },
  {
    id: 't-villanueva',
    rfc: 'VIGN890415HQ2',
    curp: 'VIGN890415HTSLLR03',
    name: 'Nestor Alejandro Villanueva Gatica',
    title: 'Lic.',
    role: 'Tutor de Grupos (5to Semestre) - Tiempo Completo',
    monthlySalary: 16000,
    maxWeeklyHours: 6,
    availability: emptyAvailability(),
    color: '#84CC16' // Lime
  },
  {
    id: 't-vacante',
    rfc: 'VACANTE000000',
    curp: 'VACANTE000000000000',
    name: 'Vacante Institucional (Ed. Física III)',
    title: 'Prof.',
    role: 'Docente Suplente / Por Asignar',
    monthlySalary: 9600,
    maxWeeklyHours: 12,
    availability: emptyAvailability(),
    color: '#9CA3AF' // Neutral
  }
];

export interface AdministrativeStaff {
  id: string;
  name: string;
  role: string;
  type: 'DIRECTIVO' | 'ADMINISTRATIVO' | 'APOYO';
  scheduleType: string;
}

export const INITIAL_ADMINISTRATIVE_STAFF: AdministrativeStaff[] = [
  { id: 'staff-1', name: 'Tomás Blanco De León', role: 'Director', type: 'DIRECTIVO', scheduleType: 'Tiempo Completo' },
  { id: 'staff-2', name: 'Diana Carmina Flores Figueroa', role: 'Secretaria de la Dirección', type: 'ADMINISTRATIVO', scheduleType: 'Tiempo Completo' },
  { id: 'staff-3', name: 'Ricardo Aguilar Santes', role: 'Subdirector Académico', type: 'DIRECTIVO', scheduleType: 'Tiempo Completo' },
  { id: 'staff-4', name: 'Valeria González Muñoz', role: 'Asistente Subdirección Académica', type: 'ADMINISTRATIVO', scheduleType: 'Tiempo Completo' },
  { id: 'staff-5', name: 'VACANTE', role: 'Subdirector Administrativo', type: 'DIRECTIVO', scheduleType: 'Tiempo Completo' },
  { id: 'staff-6', name: 'Paulina Guadalupe Celis Rosendez', role: 'Asistente Subdirección Administrativa', type: 'ADMINISTRATIVO', scheduleType: 'Tiempo Completo' },
  { id: 'staff-7', name: 'VACANTE', role: 'Intendente', type: 'APOYO', scheduleType: 'Tiempo Completo' },
  { id: 'staff-8', name: 'Miguel Linares Málaga', role: 'Intendente (propuesta)', type: 'APOYO', scheduleType: 'Tiempo Completo' },
  { id: 'staff-9', name: 'VACANTE', role: 'Velador', type: 'APOYO', scheduleType: 'Tiempo Completo' }
];

export const INITIAL_SUBJECTS: Subject[] = [
  // 1er Semestre
  { id: 'sub-lengua-1', code: 'LENG-1', name: 'Lengua y Comunicación I', semester: 1, category: 'ACADEMICA', weeklyHours: 3, color: '#DBEAFE', textColor: '#1E40AF', roomType: 'AULA' },
  { id: 'sub-ingles-1', code: 'ING-1', name: 'Inglés I', semester: 1, category: 'ACADEMICA', weeklyHours: 3, color: '#EDE9FE', textColor: '#5B21B6', roomType: 'AULA' },
  { id: 'sub-mate-1', code: 'MAT-1', name: 'Pensamiento Matemático I', semester: 1, category: 'ACADEMICA', weeklyHours: 4, color: '#FCE7F3', textColor: '#9D174D', roomType: 'AULA' },
  { id: 'sub-digital-1', code: 'DIG-1', name: 'Cultura Digital I', semester: 1, category: 'ACADEMICA', weeklyHours: 3, color: '#CFFAFE', textColor: '#155E75', roomType: 'LAB_COMPUTO' },
  { id: 'sub-naturales-1', code: 'NAT-1', name: 'Ciencias Naturales, Exp. y Tec. I', semester: 1, category: 'ACADEMICA', weeklyHours: 4, color: '#D1FAE5', textColor: '#065F46', roomType: 'AULA' },
  { id: 'sub-humanidades-1', code: 'HUM-1', name: 'Pensamiento Filosófico y Hum. I', semester: 1, category: 'ACADEMICA', weeklyHours: 4, color: '#FEF3C7', textColor: '#92400E', roomType: 'AULA' },
  { id: 'sub-sociales-1', code: 'SOC-1', name: 'Ciencias Sociales I', semester: 1, category: 'ACADEMICA', weeklyHours: 2, color: '#CCFBF1', textColor: '#115E59', roomType: 'AULA' },
  { id: 'sub-socioemocional-1', code: 'SOCIO-1', name: 'Formación Socioemocional I', semester: 1, category: 'SOCIOEMOCIONAL', weeklyHours: 3, color: '#FFEDD5', textColor: '#9A3412', roomType: 'AULA' },
  { id: 'sub-liderazgo-1', code: 'LID-1', name: 'Liderazgo I', semester: 1, category: 'MILITAR', weeklyHours: 4, color: '#F3F4F6', textColor: '#1F2937', roomType: 'AULA' },
  { id: 'sub-orden-1', code: 'ORD-1', name: 'Instrucción de Orden Cerrado I', semester: 1, category: 'MILITAR', weeklyHours: 4, color: '#E5E7EB', textColor: '#111827', roomType: 'PATIO' },
  { id: 'sub-edfisica-1', code: 'EDF-1', name: 'Educación Física I', semester: 1, category: 'MILITAR', weeklyHours: 4, color: '#FEE2E2', textColor: '#991B1B', roomType: 'PATIO' },
  { id: 'sub-civismo-1', code: 'CIV-1', name: 'Civismo I', semester: 1, category: 'MILITAR', weeklyHours: 4, color: '#E0E7FF', textColor: '#3730A3', roomType: 'AULA' },
  { id: 'sub-tutoria-1', code: 'TUT-1', name: 'Tutoría', semester: 1, category: 'TUTORIA', weeklyHours: 1, color: '#F1F5F9', textColor: '#334155', roomType: 'AULA' },

  // 3er Semestre
  { id: 'sub-lengua-3', code: 'LENG-3', name: 'Lengua y Comunicación III', semester: 3, category: 'ACADEMICA', weeklyHours: 3, color: '#DBEAFE', textColor: '#1E40AF', roomType: 'AULA' },
  { id: 'sub-ingles-3', code: 'ING-3', name: 'Inglés III', semester: 3, category: 'ACADEMICA', weeklyHours: 3, color: '#EDE9FE', textColor: '#5B21B6', roomType: 'AULA' },
  { id: 'sub-mate-3', code: 'MAT-3', name: 'Pensamiento Matemático III', semester: 3, category: 'ACADEMICA', weeklyHours: 4, color: '#FCE7F3', textColor: '#9D174D', roomType: 'AULA' },
  { id: 'sub-ecosistemas-3', code: 'ECO-3', name: 'Ciencias Naturales, Exp. y Tec. III', semester: 3, category: 'ACADEMICA', weeklyHours: 4, color: '#D1FAE5', textColor: '#065F46', roomType: 'AULA' },
  { id: 'sub-humanidades-3', code: 'HUM-3', name: 'Pensamiento Filosófico y Hum. III', semester: 3, category: 'ACADEMICA', weeklyHours: 5, color: '#FEF3C7', textColor: '#92400E', roomType: 'AULA' },
  { id: 'sub-socioemocional-3', code: 'SOCIO-3', name: 'Formación Socioemocional III', semester: 3, category: 'SOCIOEMOCIONAL', weeklyHours: 2, color: '#FFEDD5', textColor: '#9A3412', roomType: 'AULA' },
  { id: 'sub-especialidad-3', code: 'ESP-3', name: 'Especialidad (Electrónica / Prog / RH)', semester: 3, category: 'ESPECIALIDAD', weeklyHours: 17, color: '#FDF4FF', textColor: '#86198F', roomType: 'LAB_COMPUTO' },
  { id: 'sub-liderazgo-3', code: 'LID-3', name: 'Liderazgo III', semester: 3, category: 'MILITAR', weeklyHours: 4, color: '#F3F4F6', textColor: '#1F2937', roomType: 'AULA' },
  { id: 'sub-orden-3', code: 'ORD-3', name: 'Instrucción de Orden Cerrado III', semester: 3, category: 'MILITAR', weeklyHours: 4, color: '#E5E7EB', textColor: '#111827', roomType: 'PATIO' },
  { id: 'sub-edfisica-3', code: 'EDF-3', name: 'Educación Física III', semester: 3, category: 'MILITAR', weeklyHours: 4, color: '#FEE2E2', textColor: '#991B1B', roomType: 'PATIO' },
  { id: 'sub-tutoria-3', code: 'TUT-3', name: 'Tutoría', semester: 3, category: 'TUTORIA', weeklyHours: 1, color: '#F1F5F9', textColor: '#334155', roomType: 'AULA' },

  // 5to Semestre
  { id: 'sub-ingles-5', code: 'ING-5', name: 'Inglés V', semester: 5, category: 'ACADEMICA', weeklyHours: 5, color: '#EDE9FE', textColor: '#5B21B6', roomType: 'AULA' },
  { id: 'sub-mate-5', code: 'MAT-5', name: 'Temas Selectos de Matemáticas II', semester: 5, category: 'ACADEMICA', weeklyHours: 5, color: '#FCE7F3', textColor: '#9D174D', roomType: 'AULA' },
  { id: 'sub-historia-5', code: 'HIST-5', name: 'Conciencia Histórica II', semester: 5, category: 'ACADEMICA', weeklyHours: 3, color: '#FEF9C3', textColor: '#854D0E', roomType: 'AULA' },
  { id: 'sub-energia-5', code: 'ENE-5', name: 'La Energía en los Procesos de la Vida', semester: 5, category: 'ACADEMICA', weeklyHours: 4, color: '#D1FAE5', textColor: '#065F46', roomType: 'AULA' },
  { id: 'sub-fisica-5', code: 'FIS-5', name: 'Temas de Física', semester: 5, category: 'ACADEMICA', weeklyHours: 3, color: '#CFFAFE', textColor: '#155E75', roomType: 'AULA' },
  { id: 'sub-socioemocional-5', code: 'SOCIO-5', name: 'Recursos Socioemocionales V', semester: 5, category: 'SOCIOEMOCIONAL', weeklyHours: 3, color: '#FFEDD5', textColor: '#9A3412', roomType: 'AULA' },
  { id: 'sub-especialidad-5', code: 'ESP-5', name: 'Especialidad (Electrónica / Prog / RH)', semester: 5, category: 'ESPECIALIDAD', weeklyHours: 12, color: '#FDF4FF', textColor: '#86198F', roomType: 'LAB_COMPUTO' },
  { id: 'sub-supervivencia-5', code: 'SUP-5', name: 'Técnicas de Supervivencia y 1ros Aux.', semester: 5, category: 'MILITAR', weeklyHours: 4, color: '#F3F4F6', textColor: '#1F2937', roomType: 'AULA' },
  { id: 'sub-pista-5', code: 'PIST-5', name: 'Paso de la Pista de Adiestramiento I', semester: 5, category: 'MILITAR', weeklyHours: 4, color: '#E5E7EB', textColor: '#111827', roomType: 'PISTA' },
  { id: 'sub-edfisica-5', code: 'EDF-5', name: 'Educación Física V', semester: 5, category: 'MILITAR', weeklyHours: 4, color: '#FEE2E2', textColor: '#991B1B', roomType: 'PATIO' },
  { id: 'sub-tutoria-5', code: 'TUT-5', name: 'Tutoría', semester: 5, category: 'TUTORIA', weeklyHours: 1, color: '#F1F5F9', textColor: '#334155', roomType: 'AULA' }
];

export const INITIAL_GROUPS: Group[] = [
  { id: 'bmr-101', name: 'BMR-101', semester: 1, shift: 'MATUTINO', classroom: 'Aula 101', studentCount: 38 },
  { id: 'bmr-102', name: 'BMR-102', semester: 1, shift: 'MATUTINO', classroom: 'Aula 102', studentCount: 37 },
  { id: 'bmr-103', name: 'BMR-103', semester: 1, shift: 'MATUTINO', classroom: 'Aula 103', studentCount: 36 },
  
  { id: 'bmr-301', name: 'BMR-301', semester: 3, shift: 'MATUTINO', classroom: 'Aula 301', studentCount: 35, specialty: 'Electrónica / Prog / RH' },
  { id: 'bmr-302', name: 'BMR-302', semester: 3, shift: 'MATUTINO', classroom: 'Aula 302', studentCount: 34, specialty: 'Electrónica / Prog / RH' },
  { id: 'bmr-303', name: 'BMR-303', semester: 3, shift: 'MATUTINO', classroom: 'Aula 303', studentCount: 35, specialty: 'Electrónica / Prog / RH' },
  
  { id: 'bmr-501', name: 'BMR-501', semester: 5, shift: 'MATUTINO', classroom: 'Aula 501', studentCount: 32, specialty: 'Electrónica / Prog / RH' },
  { id: 'bmr-502', name: 'BMR-502', semester: 5, shift: 'MATUTINO', classroom: 'Aula 502', studentCount: 30, specialty: 'Electrónica / Prog / RH' },
  { id: 'bmr-503', name: 'BMR-503', semester: 5, shift: 'MATUTINO', classroom: 'Aula 503', studentCount: 31, specialty: 'Electrónica / Prog / RH' }
];

// Official Assignments per 2026-2027 Plantilla Laboral
export const INITIAL_ASSIGNMENTS: SubjectAssignment[] = [
  // --- 1er Semestre (BMR-101) ---
  { id: 'as-101-1', groupId: 'bmr-101', subjectId: 'sub-lengua-1', teacherId: 't-gaitan', weeklyHours: 3 },
  { id: 'as-101-2', groupId: 'bmr-101', subjectId: 'sub-ingles-1', teacherId: 't-zamora', weeklyHours: 3 },
  { id: 'as-101-3', groupId: 'bmr-101', subjectId: 'sub-mate-1', teacherId: 't-perla', weeklyHours: 4 },
  { id: 'as-101-4', groupId: 'bmr-101', subjectId: 'sub-digital-1', teacherId: 't-thare', weeklyHours: 3 },
  { id: 'as-101-5', groupId: 'bmr-101', subjectId: 'sub-naturales-1', teacherId: 't-cantu', weeklyHours: 4 },
  { id: 'as-101-6', groupId: 'bmr-101', subjectId: 'sub-humanidades-1', teacherId: 't-gaitan', weeklyHours: 4 },
  { id: 'as-101-7', groupId: 'bmr-101', subjectId: 'sub-sociales-1', teacherId: 't-ferrusquia', weeklyHours: 2 },
  { id: 'as-101-8', groupId: 'bmr-101', subjectId: 'sub-socioemocional-1', teacherId: 't-milagros', weeklyHours: 3 },
  { id: 'as-101-9', groupId: 'bmr-101', subjectId: 'sub-liderazgo-1', teacherId: 't-sgto-malaga', weeklyHours: 4 },
  { id: 'as-101-10', groupId: 'bmr-101', subjectId: 'sub-orden-1', teacherId: 't-sgto-juarez', weeklyHours: 4 },
  { id: 'as-101-11', groupId: 'bmr-101', subjectId: 'sub-edfisica-1', teacherId: 't-sgto-juarez', weeklyHours: 4 },
  { id: 'as-101-12', groupId: 'bmr-101', subjectId: 'sub-civismo-1', teacherId: 't-ferrusquia', weeklyHours: 4 },
  { id: 'as-101-13', groupId: 'bmr-101', subjectId: 'sub-tutoria-1', teacherId: 't-arratia', weeklyHours: 1 },

  // --- 1er Semestre (BMR-102) ---
  { id: 'as-102-1', groupId: 'bmr-102', subjectId: 'sub-lengua-1', teacherId: 't-gaitan', weeklyHours: 3 },
  { id: 'as-102-2', groupId: 'bmr-102', subjectId: 'sub-ingles-1', teacherId: 't-zamora', weeklyHours: 3 },
  { id: 'as-102-3', groupId: 'bmr-102', subjectId: 'sub-mate-1', teacherId: 't-perla', weeklyHours: 4 },
  { id: 'as-102-4', groupId: 'bmr-102', subjectId: 'sub-digital-1', teacherId: 't-thare', weeklyHours: 3 },
  { id: 'as-102-5', groupId: 'bmr-102', subjectId: 'sub-naturales-1', teacherId: 't-cantu', weeklyHours: 4 },
  { id: 'as-102-6', groupId: 'bmr-102', subjectId: 'sub-humanidades-1', teacherId: 't-guzman', weeklyHours: 4 },
  { id: 'as-102-7', groupId: 'bmr-102', subjectId: 'sub-sociales-1', teacherId: 't-ferrusquia', weeklyHours: 2 },
  { id: 'as-102-8', groupId: 'bmr-102', subjectId: 'sub-socioemocional-1', teacherId: 't-milagros', weeklyHours: 3 },
  { id: 'as-102-9', groupId: 'bmr-102', subjectId: 'sub-liderazgo-1', teacherId: 't-sgto-malaga', weeklyHours: 4 },
  { id: 'as-102-10', groupId: 'bmr-102', subjectId: 'sub-orden-1', teacherId: 't-sgto-malaga', weeklyHours: 4 },
  { id: 'as-102-11', groupId: 'bmr-102', subjectId: 'sub-edfisica-1', teacherId: 't-sgto-malaga', weeklyHours: 4 },
  { id: 'as-102-12', groupId: 'bmr-102', subjectId: 'sub-civismo-1', teacherId: 't-ferrusquia', weeklyHours: 4 },
  { id: 'as-102-13', groupId: 'bmr-102', subjectId: 'sub-tutoria-1', teacherId: 't-arratia', weeklyHours: 1 },

  // --- 1er Semestre (BMR-103) ---
  { id: 'as-103-1', groupId: 'bmr-103', subjectId: 'sub-lengua-1', teacherId: 't-gaitan', weeklyHours: 3 },
  { id: 'as-103-2', groupId: 'bmr-103', subjectId: 'sub-ingles-1', teacherId: 't-zamora', weeklyHours: 3 },
  { id: 'as-103-3', groupId: 'bmr-103', subjectId: 'sub-mate-1', teacherId: 't-perla', weeklyHours: 4 },
  { id: 'as-103-4', groupId: 'bmr-103', subjectId: 'sub-digital-1', teacherId: 't-thare', weeklyHours: 3 },
  { id: 'as-103-5', groupId: 'bmr-103', subjectId: 'sub-naturales-1', teacherId: 't-cantu', weeklyHours: 4 },
  { id: 'as-103-6', groupId: 'bmr-103', subjectId: 'sub-humanidades-1', teacherId: 't-garcia-nev', weeklyHours: 4 },
  { id: 'as-103-7', groupId: 'bmr-103', subjectId: 'sub-sociales-1', teacherId: 't-ferrusquia', weeklyHours: 2 },
  { id: 'as-103-8', groupId: 'bmr-103', subjectId: 'sub-socioemocional-1', teacherId: 't-milagros', weeklyHours: 3 },
  { id: 'as-103-9', groupId: 'bmr-103', subjectId: 'sub-liderazgo-1', teacherId: 't-sgto-malaga', weeklyHours: 4 },
  { id: 'as-103-10', groupId: 'bmr-103', subjectId: 'sub-orden-1', teacherId: 't-sgto-gonzalez', weeklyHours: 4 },
  { id: 'as-103-11', groupId: 'bmr-103', subjectId: 'sub-edfisica-1', teacherId: 't-sgto-gonzalez', weeklyHours: 4 },
  { id: 'as-103-12', groupId: 'bmr-103', subjectId: 'sub-civismo-1', teacherId: 't-ferrusquia', weeklyHours: 4 },
  { id: 'as-103-13', groupId: 'bmr-103', subjectId: 'sub-tutoria-1', teacherId: 't-arratia', weeklyHours: 1 },

  // --- 3er Semestre (BMR-301) ---
  { id: 'as-301-1', groupId: 'bmr-301', subjectId: 'sub-lengua-3', teacherId: 't-guzman', weeklyHours: 3 },
  { id: 'as-301-2', groupId: 'bmr-301', subjectId: 'sub-ingles-3', teacherId: 't-zamora', weeklyHours: 3 },
  { id: 'as-301-3', groupId: 'bmr-301', subjectId: 'sub-mate-3', teacherId: 't-manzanares', weeklyHours: 4 },
  { id: 'as-301-4', groupId: 'bmr-301', subjectId: 'sub-ecosistemas-3', teacherId: 't-cantu', weeklyHours: 4 },
  { id: 'as-301-5', groupId: 'bmr-301', subjectId: 'sub-humanidades-3', teacherId: 't-garcia-nev', weeklyHours: 5 },
  { id: 'as-301-6', groupId: 'bmr-301', subjectId: 'sub-socioemocional-3', teacherId: 't-milagros', weeklyHours: 2 },
  { id: 'as-301-7', groupId: 'bmr-301', subjectId: 'sub-especialidad-3', teacherId: 't-diaz-martinez', weeklyHours: 17 },
  { id: 'as-301-8', groupId: 'bmr-301', subjectId: 'sub-liderazgo-3', teacherId: 't-sgto-juarez', weeklyHours: 4 },
  { id: 'as-301-9', groupId: 'bmr-301', subjectId: 'sub-orden-3', teacherId: 't-sgto-juarez', weeklyHours: 4 },
  { id: 'as-301-10', groupId: 'bmr-301', subjectId: 'sub-edfisica-3', teacherId: 't-vacante', weeklyHours: 4 },
  { id: 'as-301-11', groupId: 'bmr-301', subjectId: 'sub-tutoria-3', teacherId: 't-berrones', weeklyHours: 1 },

  // --- 3er Semestre (BMR-302) ---
  { id: 'as-302-1', groupId: 'bmr-302', subjectId: 'sub-lengua-3', teacherId: 't-guzman', weeklyHours: 3 },
  { id: 'as-302-2', groupId: 'bmr-302', subjectId: 'sub-ingles-3', teacherId: 't-zamora', weeklyHours: 3 },
  { id: 'as-302-3', groupId: 'bmr-302', subjectId: 'sub-mate-3', teacherId: 't-manzanares', weeklyHours: 4 },
  { id: 'as-302-4', groupId: 'bmr-302', subjectId: 'sub-ecosistemas-3', teacherId: 't-cantu', weeklyHours: 4 },
  { id: 'as-302-5', groupId: 'bmr-302', subjectId: 'sub-humanidades-3', teacherId: 't-garcia-nev', weeklyHours: 5 },
  { id: 'as-302-6', groupId: 'bmr-302', subjectId: 'sub-socioemocional-3', teacherId: 't-milagros', weeklyHours: 2 },
  { id: 'as-302-7', groupId: 'bmr-302', subjectId: 'sub-especialidad-3', teacherId: 't-zuniga', weeklyHours: 17 },
  { id: 'as-302-8', groupId: 'bmr-302', subjectId: 'sub-liderazgo-3', teacherId: 't-sgto-gonzalez', weeklyHours: 4 },
  { id: 'as-302-9', groupId: 'bmr-302', subjectId: 'sub-orden-3', teacherId: 't-sgto-gonzalez', weeklyHours: 4 },
  { id: 'as-302-10', groupId: 'bmr-302', subjectId: 'sub-edfisica-3', teacherId: 't-vacante', weeklyHours: 4 },
  { id: 'as-302-11', groupId: 'bmr-302', subjectId: 'sub-tutoria-3', teacherId: 't-berrones', weeklyHours: 1 },

  // --- 3er Semestre (BMR-303) ---
  { id: 'as-303-1', groupId: 'bmr-303', subjectId: 'sub-lengua-3', teacherId: 't-guzman', weeklyHours: 3 },
  { id: 'as-303-2', groupId: 'bmr-303', subjectId: 'sub-ingles-3', teacherId: 't-zamora', weeklyHours: 3 },
  { id: 'as-303-3', groupId: 'bmr-303', subjectId: 'sub-mate-3', teacherId: 't-manzanares', weeklyHours: 4 },
  { id: 'as-303-4', groupId: 'bmr-303', subjectId: 'sub-ecosistemas-3', teacherId: 't-cantu', weeklyHours: 4 },
  { id: 'as-303-5', groupId: 'bmr-303', subjectId: 'sub-humanidades-3', teacherId: 't-garcia-nev', weeklyHours: 5 },
  { id: 'as-303-6', groupId: 'bmr-303', subjectId: 'sub-socioemocional-3', teacherId: 't-milagros', weeklyHours: 2 },
  { id: 'as-303-7', groupId: 'bmr-303', subjectId: 'sub-especialidad-3', teacherId: 't-segura', weeklyHours: 17 },
  { id: 'as-303-8', groupId: 'bmr-303', subjectId: 'sub-liderazgo-3', teacherId: 't-sgto-malaga', weeklyHours: 4 },
  { id: 'as-303-9', groupId: 'bmr-303', subjectId: 'sub-orden-3', teacherId: 't-sgto-malaga', weeklyHours: 4 },
  { id: 'as-303-10', groupId: 'bmr-303', subjectId: 'sub-edfisica-3', teacherId: 't-vacante', weeklyHours: 4 },
  { id: 'as-303-11', groupId: 'bmr-303', subjectId: 'sub-tutoria-3', teacherId: 't-berrones', weeklyHours: 1 },

  // --- 5to Semestre (BMR-501) ---
  { id: 'as-501-1', groupId: 'bmr-501', subjectId: 'sub-ingles-5', teacherId: 't-zamora', weeklyHours: 5 },
  { id: 'as-501-2', groupId: 'bmr-501', subjectId: 'sub-mate-5', teacherId: 't-perla', weeklyHours: 5 },
  { id: 'as-501-3', groupId: 'bmr-501', subjectId: 'sub-historia-5', teacherId: 't-ferrusquia', weeklyHours: 3 },
  { id: 'as-501-4', groupId: 'bmr-501', subjectId: 'sub-energia-5', teacherId: 't-cantu', weeklyHours: 4 },
  { id: 'as-501-5', groupId: 'bmr-501', subjectId: 'sub-fisica-5', teacherId: 't-thare', weeklyHours: 3 },
  { id: 'as-501-6', groupId: 'bmr-501', subjectId: 'sub-socioemocional-5', teacherId: 't-milagros', weeklyHours: 3 },
  { id: 'as-501-7', groupId: 'bmr-501', subjectId: 'sub-especialidad-5', teacherId: 't-fernandez-salazar', weeklyHours: 12 },
  { id: 'as-501-8', groupId: 'bmr-501', subjectId: 'sub-supervivencia-5', teacherId: 't-sgto-gonzalez', weeklyHours: 4 },
  { id: 'as-501-9', groupId: 'bmr-501', subjectId: 'sub-pista-5', teacherId: 't-sgto-juarez', weeklyHours: 4 },
  { id: 'as-501-10', groupId: 'bmr-501', subjectId: 'sub-edfisica-5', teacherId: 't-sgto-juarez', weeklyHours: 4 },
  { id: 'as-501-11', groupId: 'bmr-501', subjectId: 'sub-tutoria-5', teacherId: 't-villanueva', weeklyHours: 1 },

  // --- 5to Semestre (BMR-502) ---
  { id: 'as-502-1', groupId: 'bmr-502', subjectId: 'sub-ingles-5', teacherId: 't-zamora', weeklyHours: 5 },
  { id: 'as-502-2', groupId: 'bmr-502', subjectId: 'sub-mate-5', teacherId: 't-perla', weeklyHours: 5 },
  { id: 'as-502-3', groupId: 'bmr-502', subjectId: 'sub-historia-5', teacherId: 't-ferrusquia', weeklyHours: 3 },
  { id: 'as-502-4', groupId: 'bmr-502', subjectId: 'sub-energia-5', teacherId: 't-cantu', weeklyHours: 4 },
  { id: 'as-502-5', groupId: 'bmr-502', subjectId: 'sub-fisica-5', teacherId: 't-thare', weeklyHours: 3 },
  { id: 'as-502-6', groupId: 'bmr-502', subjectId: 'sub-socioemocional-5', teacherId: 't-milagros', weeklyHours: 3 },
  { id: 'as-502-7', groupId: 'bmr-502', subjectId: 'sub-especialidad-5', teacherId: 't-manzanares', weeklyHours: 12 },
  { id: 'as-502-8', groupId: 'bmr-502', subjectId: 'sub-supervivencia-5', teacherId: 't-sgto-gonzalez', weeklyHours: 4 },
  { id: 'as-502-9', groupId: 'bmr-502', subjectId: 'sub-pista-5', teacherId: 't-sgto-juarez', weeklyHours: 4 },
  { id: 'as-502-10', groupId: 'bmr-502', subjectId: 'sub-edfisica-5', teacherId: 't-sgto-gonzalez', weeklyHours: 4 },
  { id: 'as-502-11', groupId: 'bmr-502', subjectId: 'sub-tutoria-5', teacherId: 't-villanueva', weeklyHours: 1 },

  // --- 5to Semestre (BMR-503) ---
  { id: 'as-503-1', groupId: 'bmr-503', subjectId: 'sub-ingles-5', teacherId: 't-zamora', weeklyHours: 5 },
  { id: 'as-503-2', groupId: 'bmr-503', subjectId: 'sub-mate-5', teacherId: 't-perla', weeklyHours: 5 },
  { id: 'as-503-3', groupId: 'bmr-503', subjectId: 'sub-historia-5', teacherId: 't-ferrusquia', weeklyHours: 3 },
  { id: 'as-503-4', groupId: 'bmr-503', subjectId: 'sub-energia-5', teacherId: 't-cantu', weeklyHours: 4 },
  { id: 'as-503-5', groupId: 'bmr-503', subjectId: 'sub-fisica-5', teacherId: 't-thare', weeklyHours: 3 },
  { id: 'as-503-6', groupId: 'bmr-503', subjectId: 'sub-socioemocional-5', teacherId: 't-milagros', weeklyHours: 3 },
  { id: 'as-503-7', groupId: 'bmr-503', subjectId: 'sub-especialidad-5', teacherId: 't-garcia-nev', weeklyHours: 12 },
  { id: 'as-503-8', groupId: 'bmr-503', subjectId: 'sub-supervivencia-5', teacherId: 't-sgto-gonzalez', weeklyHours: 4 },
  { id: 'as-503-9', groupId: 'bmr-503', subjectId: 'sub-pista-5', teacherId: 't-sgto-juarez', weeklyHours: 4 },
  { id: 'as-503-10', groupId: 'bmr-503', subjectId: 'sub-edfisica-5', teacherId: 't-sgto-malaga', weeklyHours: 4 },
  { id: 'as-503-11', groupId: 'bmr-503', subjectId: 'sub-tutoria-5', teacherId: 't-villanueva', weeklyHours: 1 }
];
