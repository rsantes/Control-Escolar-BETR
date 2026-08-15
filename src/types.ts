export type DayOfWeek = 'LUNES' | 'MARTES' | 'MIERCOLES' | 'JUEVES' | 'VIERNES';

export const DAYS_OF_WEEK: DayOfWeek[] = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES'];

export interface TimeSlot {
  id: string;
  order: number;
  label: string; // e.g. "0710 - 0800"
  startTime: string; // "07:10"
  endTime: string; // "08:00"
  isBreak?: boolean;
  isSpecialBlock?: boolean; // e.g. "0700 - 0710: LISTA, PARTE Y HONORES A LA BANDERA"
}

export type SubjectCategory = 
  | 'ACADEMICA'
  | 'MILITAR'
  | 'ESPECIALIDAD'
  | 'TUTORIA'
  | 'SOCIOEMOCIONAL';

export interface Subject {
  id: string;
  code: string;
  name: string;
  shortName?: string;
  semester: 1 | 3 | 5;
  category: SubjectCategory;
  weeklyHours: number;
  color: string; // HEX or Tailwind color class
  textColor?: string;
  roomType?: 'AULA' | 'PATIO' | 'PISTA' | 'LAB_COMPUTO' | 'TALLER_ELEC';
}

export interface Teacher {
  id: string;
  rfc: string;
  curp: string;
  name: string;
  title: string; // e.g. "Lic.", "Ing.", "Sgto 1/o.", "Bióloga"
  role: string;
  monthlySalary?: number;
  maxWeeklyHours: number;
  assignedHours?: number;
  phone?: string;
  email?: string;
  // DayOfWeek -> Array of TimeSlot IDs when available (empty means all available)
  availability: Record<DayOfWeek, string[]>;
  color: string;
}

export interface Group {
  id: string;
  name: string; // e.g. "BMR-101"
  semester: 1 | 3 | 5;
  shift: 'MATUTINO';
  classroom: string;
  studentCount?: number;
  specialty?: string;
}

export interface SubjectAssignment {
  id: string;
  groupId: string;
  subjectId: string;
  teacherId: string;
  weeklyHours: number;
}

export interface ScheduleCell {
  id: string;
  groupId: string;
  day: DayOfWeek;
  slotId: string;
  subjectId: string;
  teacherId: string;
  room?: string;
  isLocked?: boolean;
}

export interface ConflictItem {
  id: string;
  type: 'TEACHER_DOUBLE_BOOKED' | 'GROUP_DOUBLE_BOOKED' | 'TEACHER_UNAVAILABLE' | 'HOURS_EXCEEDED' | 'ROOM_OVERLOAD';
  day: DayOfWeek;
  slotId: string;
  teacherId?: string;
  groupId?: string;
  message: string;
  severity: 'CRITICAL' | 'WARNING';
}

export interface GeneratorOptions {
  avoidTeacherDeadHours: boolean;
  maxConsecutiveHoursPerSubject: number;
  distributeAcrossWeek: boolean;
  lockSpecialtyBlocks: boolean; // Keep Especialidades on dedicated blocks
  lockMilitaryMorning: boolean; // Flag honors or morning formations
  balanceMilitarySubjects: boolean; // Distribute physical activities
  allowOvertimeIfNecessary: boolean;
}

export interface SchoolInfo {
  state: string; // "Tamaulipas"
  secretariat: string; // "Secretaría de Educación Tamaulipas"
  underSecretariat: string; // "Subsecretaría de Educación Media Superior y Superior"
  direction: string; // "Dirección de Educación Media Superior"
  institutionName: string; // "Bachillerato Militarizado Reynosa"
  cct: string; // "C.C.T. 28ECT0003J"
  cycle: string; // "CICLO ESCOLAR 2026 - 2027"
  semesterTerm: string; // "SEMESTRE 'A'"
  location: string; // "Cd. Reynosa, Tamps."
  directorName: string; // "Capitán 1/o. A.B. Tomás Blanco de León"
  directorTitle: string; // "Director del Bachillerato Militarizado Reynosa"
  subdirectorName: string; // "Mtro. Ricardo Aguilar Santes"
  subdirectorTitle: string; // "Subdirector Académico"
  motto: string; // "DISCIPLINA - HONRADEZ - IGUALDAD"
}
