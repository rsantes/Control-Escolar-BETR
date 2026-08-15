import { DayOfWeek, DAYS_OF_WEEK, Group, ScheduleCell, Subject, SubjectAssignment, Teacher, TimeSlot, ConflictItem, GeneratorOptions } from '../types';
import { TEACHING_SLOT_IDS } from '../data/initialData';

export interface GenerationResult {
  success: boolean;
  cells: ScheduleCell[];
  conflicts: ConflictItem[];
  stats: {
    totalRequiredHours: number;
    totalAssignedHours: number;
    completionPercentage: number;
    teacherGapsCount: number;
    conflictsCount: number;
    qualityScore: number;
    generationTimeMs: number;
  };
}

export function detectConflicts(
  cells: ScheduleCell[],
  teachers: Teacher[],
  groups: Group[],
  subjects: Subject[],
  assignments: SubjectAssignment[]
): ConflictItem[] {
  const conflicts: ConflictItem[] = [];
  const teacherMap = new Map(teachers.map(t => [t.id, t]));
  const groupMap = new Map(groups.map(g => [g.id, g]));
  const subjectMap = new Map(subjects.map(s => [s.id, s]));

  // 1. Check Teacher Double Booking (same day, slot, teacher across different groups)
  const teacherSlotMap = new Map<string, ScheduleCell[]>();
  // 2. Check Group Double Booking (same day, slot, group)
  const groupSlotMap = new Map<string, ScheduleCell[]>();

  cells.forEach(cell => {
    if (!cell.teacherId || !cell.subjectId) return;

    const teacherKey = `${cell.day}_${cell.slotId}_${cell.teacherId}`;
    if (!teacherSlotMap.has(teacherKey)) {
      teacherSlotMap.set(teacherKey, []);
    }
    teacherSlotMap.get(teacherKey)!.push(cell);

    const groupKey = `${cell.day}_${cell.slotId}_${cell.groupId}`;
    if (!groupSlotMap.has(groupKey)) {
      groupSlotMap.set(groupKey, []);
    }
    groupSlotMap.get(groupKey)!.push(cell);

    // 3. Check Teacher Availability
    const teacher = teacherMap.get(cell.teacherId);
    if (teacher && teacher.availability && teacher.availability[cell.day]) {
      const isAvailable = teacher.availability[cell.day].includes(cell.slotId);
      if (!isAvailable) {
        const group = groupMap.get(cell.groupId);
        const subject = subjectMap.get(cell.subjectId);
        conflicts.push({
          id: `avail-${cell.id}`,
          type: 'TEACHER_UNAVAILABLE',
          day: cell.day,
          slotId: cell.slotId,
          teacherId: cell.teacherId,
          groupId: cell.groupId,
          message: `${teacher.title} ${teacher.name} no tiene disponibilidad el ${cell.day} en el horario ${cell.slotId} (Asignado en ${group?.name || cell.groupId} - ${subject?.name || 'Materia'})`,
          severity: 'WARNING'
        });
      }
    }

    // 4. Check Institutional Mandatory Restrictions for Orden Cerrado
    if (cell.subjectId === 'sub-orden-1') {
      const group = groupMap.get(cell.groupId);
      if (cell.slotId !== 'slot-1' || cell.day === 'VIERNES') {
        conflicts.push({
          id: `inst-orden-1-${cell.id}`,
          type: 'TEACHER_UNAVAILABLE',
          day: cell.day,
          slotId: cell.slotId,
          groupId: cell.groupId,
          message: `Violación de Norma Institucional: Instrucción de Orden Cerrado I (${group?.name || '1er Sem'}) debe impartirse de Lunes a Jueves de 07:10 a 08:00 hrs.`,
          severity: 'WARNING'
        });
      }
    }

    if (cell.subjectId === 'sub-orden-3') {
      const group = groupMap.get(cell.groupId);
      if (cell.slotId !== 'slot-2' || cell.day === 'VIERNES') {
        conflicts.push({
          id: `inst-orden-3-${cell.id}`,
          type: 'TEACHER_UNAVAILABLE',
          day: cell.day,
          slotId: cell.slotId,
          groupId: cell.groupId,
          message: `Violación de Norma Institucional: Instrucción de Orden Cerrado III (${group?.name || '3er Sem'}) debe impartirse de Lunes a Jueves de 08:00 a 08:50 hrs.`,
          severity: 'WARNING'
        });
      }
    }

    // 5. Check Primer Semestre Schedule Limit (07:00 a 14:20 hrs -> No slot-9, No slot-10)
    const currentGroup = groupMap.get(cell.groupId);
    if (currentGroup?.semester === 1 && (cell.slotId === 'slot-9' || cell.slotId === 'slot-10')) {
      conflicts.push({
        id: `sem1-limit-${cell.id}`,
        type: 'HOURS_EXCEEDED',
        day: cell.day,
        slotId: cell.slotId,
        groupId: cell.groupId,
        message: `Violación de Horario: El 1er Semestre (${currentGroup.name}) concluye a las 14:20 hrs (no debe tener clases después de las 14:20 hrs).`,
        severity: 'CRITICAL'
      });
    }

    // 6. Check Educación Física before 10:30 hrs (slots 1, 2, 3, 4 only)
    const currentSub = subjectMap.get(cell.subjectId);
    if (cell.subjectId.includes('edfisica') || currentSub?.name.toLowerCase().includes('educación física')) {
      const allowedMorningSlots = ['slot-1', 'slot-2', 'slot-3', 'slot-4'];
      if (!allowedMorningSlots.includes(cell.slotId)) {
        conflicts.push({
          id: `edfisica-morning-${cell.id}`,
          type: 'HOURS_EXCEEDED',
          day: cell.day,
          slotId: cell.slotId,
          groupId: cell.groupId,
          message: `Violación de Norma Institucional: Educación Física (${currentGroup?.name || cell.groupId}) debe impartirse antes de las 10:30 hrs.`,
          severity: 'CRITICAL'
        });
      }
    }
  });

  // Check subject maximum 1 hour per day per group (pedagogical constraint)
  const groupDaySubjectMap = new Map<string, ScheduleCell[]>();
  cells.forEach(cell => {
    if (!cell.subjectId || !cell.groupId) return;
    const key = `${cell.groupId}_${cell.day}_${cell.subjectId}`;
    if (!groupDaySubjectMap.has(key)) {
      groupDaySubjectMap.set(key, []);
    }
    groupDaySubjectMap.get(key)!.push(cell);
  });

  groupDaySubjectMap.forEach((matchedCells, key) => {
    const [groupId, day, subjectId] = key.split('_');
    const subject = subjectMap.get(subjectId);
    const group = groupMap.get(groupId);
    if (matchedCells.length > 1 && subject?.category !== 'ESPECIALIDAD') {
      conflicts.push({
        id: `excess-hours-${key}`,
        type: 'HOURS_EXCEEDED',
        day: day as DayOfWeek,
        slotId: matchedCells[0].slotId,
        groupId,
        message: `Violación Pedagógica: ${group?.name || groupId} tiene ${matchedCells.length} horas de ${subject?.name || subjectId} el ${day} (máximo permitido: 1 hora diaria por materia).`,
        severity: 'CRITICAL'
      });
    }
  });

  // Check teacher collisions
  teacherSlotMap.forEach((matchedCells, key) => {
    if (matchedCells.length > 1) {
      const [day, slotId, teacherId] = key.split('_') as [DayOfWeek, string, string];
      const teacher = teacherMap.get(teacherId);
      const groupNames = matchedCells.map(c => groupMap.get(c.groupId)?.name || c.groupId).join(', ');
      
      if (teacherId !== 't-vacante') {
        conflicts.push({
          id: `t-conflict-${key}`,
          type: 'TEACHER_DOUBLE_BOOKED',
          day,
          slotId,
          teacherId,
          message: `Conflicto de Docente: ${teacher?.title || ''} ${teacher?.name || 'Docente'} tiene clases simultáneas en los grupos [${groupNames}]`,
          severity: 'CRITICAL'
        });
      }
    }
  });

  // Check group collisions
  groupSlotMap.forEach((matchedCells, key) => {
    if (matchedCells.length > 1) {
      const [day, slotId, groupId] = key.split('_') as [DayOfWeek, string, string];
      const group = groupMap.get(groupId);
      const subjectNames = matchedCells.map(c => subjectMap.get(c.subjectId)?.name || c.subjectId).join(' vs ');
      conflicts.push({
        id: `g-conflict-${key}`,
        type: 'GROUP_DOUBLE_BOOKED',
        day,
        slotId,
        groupId,
        message: `Conflicto en Grupo: ${group?.name || groupId} tiene múltiples materias asignadas a la misma hora (${subjectNames})`,
        severity: 'CRITICAL'
      });
    }
  });

  return conflicts;
}

export function calculateQualityScore(
  cells: ScheduleCell[],
  teachers: Teacher[],
  groups: Group[],
  subjects: Subject[],
  assignments: SubjectAssignment[]
): { score: number; teacherGaps: number; totalHours: number; assignedHours: number } {
  const totalHours = assignments.reduce((acc, a) => acc + a.weeklyHours, 0);
  const assignedHours = cells.filter(c => c.subjectId && c.teacherId).length;

  let score = 100;
  const conflicts = detectConflicts(cells, teachers, groups, subjects, assignments);

  const criticalCount = conflicts.filter(c => c.severity === 'CRITICAL').length;
  const warningCount = conflicts.filter(c => c.severity === 'WARNING').length;
  score -= (criticalCount * 20) + (warningCount * 3);

  const missingHours = Math.max(0, totalHours - assignedHours);
  if (totalHours > 0) {
    score -= (missingHours / totalHours) * 30;
  }

  // Teacher Gaps (horas muertas) penalty
  let totalTeacherGaps = 0;
  teachers.forEach(teacher => {
    if (teacher.id === 't-vacante') return;
    DAYS_OF_WEEK.forEach(day => {
      const teacherSlots = cells
        .filter(c => c.teacherId === teacher.id && c.day === day)
        .map(c => TEACHING_SLOT_IDS.indexOf(c.slotId))
        .filter(idx => idx !== -1)
        .sort((a, b) => a - b);

      if (teacherSlots.length > 1) {
        const minSlot = teacherSlots[0];
        const maxSlot = teacherSlots[teacherSlots.length - 1];
        const span = maxSlot - minSlot + 1;
        const gaps = span - teacherSlots.length;
        if (gaps > 0) {
          totalTeacherGaps += gaps;
        }
      }
    });
  });

  score -= Math.min(20, totalTeacherGaps * 1.5);

  return {
    score: Math.max(0, Math.min(100, Math.round(score))),
    teacherGaps: totalTeacherGaps,
    totalHours,
    assignedHours
  };
}

export function generateSchedules(
  groups: Group[],
  subjects: Subject[],
  teachers: Teacher[],
  assignments: SubjectAssignment[],
  options: GeneratorOptions = {
    avoidTeacherDeadHours: true,
    maxConsecutiveHoursPerSubject: 1,
    distributeAcrossWeek: true,
    lockSpecialtyBlocks: true,
    lockMilitaryMorning: true,
    balanceMilitarySubjects: true,
    allowOvertimeIfNecessary: false
  },
  existingCells: ScheduleCell[] = []
): GenerationResult {
  const startTime = performance.now();

  const teacherMap = new Map(teachers.map(t => [t.id, t]));
  const subjectMap = new Map(subjects.map(s => [s.id, s]));
  const groupMap = new Map(groups.map(g => [g.id, g]));

  // Tracking structures
  const workingCells: ScheduleCell[] = [];
  const teacherBusy: Record<string, Record<DayOfWeek, Set<string>>> = {};
  const groupBusy: Record<string, Record<DayOfWeek, Set<string>>> = {};
  const subjectDayCount: Record<string, Record<DayOfWeek, number>> = {};
  const teacherDayCount: Record<string, Record<DayOfWeek, number>> = {};

  teachers.forEach(t => {
    teacherBusy[t.id] = { LUNES: new Set(), MARTES: new Set(), MIERCOLES: new Set(), JUEVES: new Set(), VIERNES: new Set() };
    teacherDayCount[t.id] = { LUNES: 0, MARTES: 0, MIERCOLES: 0, JUEVES: 0, VIERNES: 0 };
  });

  groups.forEach(g => {
    groupBusy[g.id] = { LUNES: new Set(), MARTES: new Set(), MIERCOLES: new Set(), JUEVES: new Set(), VIERNES: new Set() };
  });

  const getSubjectDayKey = (groupId: string, subjectId: string) => `${groupId}__${subjectId}`;

  const placeCell = (groupId: string, day: DayOfWeek, slotId: string, subjectId: string, teacherId: string, isLocked: boolean = false) => {
    const cellId = `cell-${groupId}-${day}-${slotId}`;
    workingCells.push({
      id: cellId,
      groupId,
      day,
      slotId,
      subjectId,
      teacherId,
      isLocked
    });

    groupBusy[groupId][day].add(slotId);
    if (teacherId && teacherBusy[teacherId]) {
      teacherBusy[teacherId][day].add(slotId);
      teacherDayCount[teacherId][day] = (teacherDayCount[teacherId][day] || 0) + 1;
    }

    const sKey = getSubjectDayKey(groupId, subjectId);
    if (!subjectDayCount[sKey]) {
      subjectDayCount[sKey] = { LUNES: 0, MARTES: 0, MIERCOLES: 0, JUEVES: 0, VIERNES: 0 };
    }
    subjectDayCount[sKey][day] = (subjectDayCount[sKey][day] || 0) + 1;
  };

  // 1. Place user-locked existing cells first
  existingCells.filter(c => c.isLocked).forEach(c => {
    placeCell(c.groupId, c.day, c.slotId, c.subjectId, c.teacherId, true);
  });

  // Track remaining hours to place per assignment
  const remainingHours = new Map<string, number>();
  assignments.forEach(asg => {
    const placedCount = workingCells.filter(c => c.groupId === asg.groupId && c.subjectId === asg.subjectId).length;
    remainingHours.set(asg.id, Math.max(0, asg.weeklyHours - placedCount));
  });

  // 2. PRE-ANCHORING INSTITUTIONAL MANDATES
  // =======================================

  // A) Instrucción de Orden Cerrado I (1er Semestre: BMR-101, BMR-102, BMR-103)
  // Lunes a Jueves de 7:10 a 8:00 hrs (slot-1)
  const ordenDays: DayOfWeek[] = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES'];
  groups.filter(g => g.semester === 1).forEach(g => {
    const asg = assignments.find(a => a.groupId === g.id && a.subjectId === 'sub-orden-1');
    if (asg && remainingHours.get(asg.id)! > 0) {
      ordenDays.forEach(day => {
        if (!groupBusy[g.id][day].has('slot-1') && remainingHours.get(asg.id)! > 0) {
          if (!teacherBusy[asg.teacherId] || !teacherBusy[asg.teacherId][day].has('slot-1')) {
            placeCell(g.id, day, 'slot-1', asg.subjectId, asg.teacherId, true);
            remainingHours.set(asg.id, remainingHours.get(asg.id)! - 1);
          }
        }
      });
    }
  });

  // B) Instrucción de Orden Cerrado III (3er Semestre: BMR-301, BMR-302, BMR-303)
  // Lunes a Jueves de 8:00 a 8:50 hrs (slot-2)
  groups.filter(g => g.semester === 3).forEach(g => {
    const asg = assignments.find(a => a.groupId === g.id && a.subjectId === 'sub-orden-3');
    if (asg && remainingHours.get(asg.id)! > 0) {
      ordenDays.forEach(day => {
        if (!groupBusy[g.id][day].has('slot-2') && remainingHours.get(asg.id)! > 0) {
          if (!teacherBusy[asg.teacherId] || !teacherBusy[asg.teacherId][day].has('slot-2')) {
            placeCell(g.id, day, 'slot-2', asg.subjectId, asg.teacherId, true);
            remainingHours.set(asg.id, remainingHours.get(asg.id)! - 1);
          }
        }
      });
    }
  });

  // C) Materias de Especialidad para Tercer Semestre (BMR-301, BMR-302, BMR-303)
  // Lunes, Jueves y Viernes de 12:40 a 15:10 hrs (slot-7, slot-8, slot-9)
  // Martes y Miércoles de 12:40 a 16:00 hrs (slot-7, slot-8, slot-9, slot-10)
  groups.filter(g => g.semester === 3).forEach(g => {
    const asg = assignments.find(a => a.groupId === g.id && a.subjectId === 'sub-especialidad-3');
    if (asg && remainingHours.get(asg.id)! > 0) {
      // Mon, Thu, Fri -> slots 7, 8, 9
      const monThuFri: DayOfWeek[] = ['LUNES', 'JUEVES', 'VIERNES'];
      monThuFri.forEach(day => {
        ['slot-7', 'slot-8', 'slot-9'].forEach(slotId => {
          if (!groupBusy[g.id][day].has(slotId) && remainingHours.get(asg.id)! > 0) {
            placeCell(g.id, day, slotId, asg.subjectId, asg.teacherId, true);
            remainingHours.set(asg.id, remainingHours.get(asg.id)! - 1);
          }
        });
      });

      // Tue, Wed -> slots 7, 8, 9, 10
      const tueWed: DayOfWeek[] = ['MARTES', 'MIERCOLES'];
      tueWed.forEach(day => {
        ['slot-7', 'slot-8', 'slot-9', 'slot-10'].forEach(slotId => {
          if (!groupBusy[g.id][day].has(slotId) && remainingHours.get(asg.id)! > 0) {
            placeCell(g.id, day, slotId, asg.subjectId, asg.teacherId, true);
            remainingHours.set(asg.id, remainingHours.get(asg.id)! - 1);
          }
        });
      });
    }
  });

  // D) Materias de Especialidad para Quinto Semestre (BMR-501, BMR-502, BMR-503)
  // Lunes, Jueves y Viernes de 7:10 a 8:50 hrs (slot-1, slot-2)
  // Martes y Miércoles de 7:10 a 9:40 hrs (slot-1, slot-2, slot-3)
  groups.filter(g => g.semester === 5).forEach(g => {
    const asg = assignments.find(a => a.groupId === g.id && a.subjectId === 'sub-especialidad-5');
    if (asg && remainingHours.get(asg.id)! > 0) {
      // Mon, Thu, Fri -> slots 1, 2
      const monThuFri: DayOfWeek[] = ['LUNES', 'JUEVES', 'VIERNES'];
      monThuFri.forEach(day => {
        ['slot-1', 'slot-2'].forEach(slotId => {
          if (!groupBusy[g.id][day].has(slotId) && remainingHours.get(asg.id)! > 0) {
            placeCell(g.id, day, slotId, asg.subjectId, asg.teacherId, true);
            remainingHours.set(asg.id, remainingHours.get(asg.id)! - 1);
          }
        });
      });

      // Tue, Wed -> slots 1, 2, 3
      const tueWed: DayOfWeek[] = ['MARTES', 'MIERCOLES'];
      tueWed.forEach(day => {
        ['slot-1', 'slot-2', 'slot-3'].forEach(slotId => {
          if (!groupBusy[g.id][day].has(slotId) && remainingHours.get(asg.id)! > 0) {
            placeCell(g.id, day, slotId, asg.subjectId, asg.teacherId, true);
            remainingHours.set(asg.id, remainingHours.get(asg.id)! - 1);
          }
        });
      });
    }
  });

  // 3. REMAINING ASSIGNMENT UNITS EXPANSION
  // ======================================
  interface Unit {
    assignmentId: string;
    groupId: string;
    subjectId: string;
    teacherId: string;
    semester: number;
    category: string;
    priority: number;
  }

  const units: Unit[] = [];
  assignments.forEach(asg => {
    const rem = remainingHours.get(asg.id) || 0;
    if (rem <= 0) return;

    const sub = subjectMap.get(asg.subjectId);
    const teacher = teacherMap.get(asg.teacherId);
    const grp = groupMap.get(asg.groupId);
    if (!sub || !teacher || !grp) return;

    let priority = asg.weeklyHours * 10;
    // High priority to subjects with limited availability teachers
    if (teacher.id === 't-gaitan' || teacher.id === 't-perla' || teacher.id === 't-ferrusquia' || teacher.id === 't-cantu') {
      priority += 120;
    }
    // High priority to Educación Física to place it right after Orden Cerrado
    if (sub.id.includes('edfisica')) {
      priority += 100;
    }
    if (sub.category === 'MILITAR') {
      priority += 50;
    }
    if (sub.weeklyHours >= 4) {
      priority += 30;
    }

    for (let i = 0; i < rem; i++) {
      units.push({
        assignmentId: asg.id,
        groupId: asg.groupId,
        subjectId: asg.subjectId,
        teacherId: asg.teacherId,
        semester: grp.semester,
        category: sub.category,
        priority
      });
    }
  });

  // Sort descending by priority
  units.sort((a, b) => b.priority - a.priority);

  // 4. HEURISTIC SLOT EVALUATOR
  // ===========================
  const evaluateSlot = (unit: Unit, day: DayOfWeek, slotId: string, slotIdx: number): number => {
    const teacher = teacherMap.get(unit.teacherId);
    const subObj = subjectMap.get(unit.subjectId);

    // Hard Check 0: 1er Semestre limit (07:00 to 14:20 hrs -> slot-9 and slot-10 are prohibited)
    if (unit.semester === 1 && (slotId === 'slot-9' || slotId === 'slot-10')) return -1;

    // Hard Check 0.5: Educación Física must be strictly before 10:30 hrs (slots 1, 2, 3, 4 only)
    if (unit.subjectId.includes('edfisica') || subObj?.name.toLowerCase().includes('educación física')) {
      if (!['slot-1', 'slot-2', 'slot-3', 'slot-4'].includes(slotId)) return -1;
    }

    // Hard Check 1: Group must be free
    if (groupBusy[unit.groupId][day].has(slotId)) return -1;

    // Hard Check 2: Teacher must be free (except vacante)
    if (unit.teacherId !== 't-vacante' && teacherBusy[unit.teacherId] && teacherBusy[unit.teacherId][day].has(slotId)) {
      return -1;
    }

    // Hard Check 3: Teacher availability
    if (teacher && teacher.availability && teacher.availability[day]) {
      if (!teacher.availability[day].includes(slotId)) return -1;
    }

    // Hard Check 4: Strict institutional mandate checks for Orden Cerrado
    if (unit.subjectId === 'sub-orden-1') {
      if (slotId !== 'slot-1' || day === 'VIERNES') return -1;
    }
    if (unit.subjectId === 'sub-orden-3') {
      if (slotId !== 'slot-2' || day === 'VIERNES') return -1;
    }

    // Hard Check 5: Avoid same subject more than 1 hour per day (Docentes: max 1 hour class per day per subject)
    const sKey = getSubjectDayKey(unit.groupId, unit.subjectId);
    const daySubjectHours = (subjectDayCount[sKey] && subjectDayCount[sKey][day]) || 0;
    if (daySubjectHours >= 1 && unit.category !== 'ESPECIALIDAD') {
      return -1;
    }

    let score = 50;

    // RULE 1: Educación Física prioritization in morning before 10:30 hrs
    if (unit.subjectId.includes('edfisica') || subObj?.name.toLowerCase().includes('educación física')) {
      if (unit.semester === 1) {
        // Orden Cerrado is slot-1 (07:10-08:00) -> prioritize slot-2 (08:00-08:50), slot-3 (08:50-09:40) or slot-4 (09:40-10:30)
        if (slotId === 'slot-2') score += 150;
        else if (slotId === 'slot-3') score += 120;
        else if (slotId === 'slot-4') score += 90;
        else if (slotId === 'slot-1' && day === 'VIERNES') score += 100;
      } else if (unit.semester === 3) {
        // Orden Cerrado is slot-2 (08:00-08:50) -> prioritize slot-1, slot-3 or slot-4
        if (slotId === 'slot-3') score += 150;
        else if (slotId === 'slot-4') score += 120;
        else if (slotId === 'slot-1') score += 100;
      } else if (unit.semester === 5) {
        // 5th semester: Morning slots
        if (slotId === 'slot-3' || slotId === 'slot-4') score += 120;
        else if (slotId === 'slot-1' || slotId === 'slot-2') score += 100;
      }
    }

    // RULE 2: Avoid teacher consecutive burnout across different classes (keep balanced schedule)
    if (unit.teacherId !== 't-vacante' && teacherBusy[unit.teacherId]) {
      const prevSlot = TEACHING_SLOT_IDS[slotIdx - 1];
      const nextSlot = TEACHING_SLOT_IDS[slotIdx + 1];
      const hasAdjacent = (prevSlot && teacherBusy[unit.teacherId][day].has(prevSlot)) ||
                          (nextSlot && teacherBusy[unit.teacherId][day].has(nextSlot));

      if (options.avoidTeacherDeadHours) {
        // Mild preference for compact block, but not too congested
        if (hasAdjacent) score += 15;
      }
    }

    // RULE 3: Day distribution (spread subjects evenly across week)
    if (options.distributeAcrossWeek) {
      if (daySubjectHours === 0) {
        score += 35; // Strong bonus for spreading on a new day
      } else {
        score -= 50;
      }
    }

    // RULE 4: Teacher specific windows
    if (unit.teacherId === 't-gaitan') {
      // Available 9:40-12:40 (slot-4, slot-5, slot-6)
      if (slotId === 'slot-4' || slotId === 'slot-5' || slotId === 'slot-6') score += 50;
    }

    return score;
  };

  // 5. GREEDY PLACEMENT WITH MULTI-PASS RESOLUTION
  // =============================================
  const unplaced: Unit[] = [];

  for (const unit of units) {
    let bestScore = -1;
    let bestDay: DayOfWeek | null = null;
    let bestSlotId: string | null = null;

    for (const day of DAYS_OF_WEEK) {
      for (let sIdx = 0; sIdx < TEACHING_SLOT_IDS.length; sIdx++) {
        const slotId = TEACHING_SLOT_IDS[sIdx];
        const sc = evaluateSlot(unit, day, slotId, sIdx);
        if (sc > bestScore) {
          bestScore = sc;
          bestDay = day;
          bestSlotId = slotId;
        }
      }
    }

    if (bestDay && bestSlotId && bestScore >= 0) {
      placeCell(unit.groupId, bestDay, bestSlotId, unit.subjectId, unit.teacherId, false);
    } else {
      // Secondary pass: search for any valid slot respecting hard constraints
      let foundFallback = false;
      const sub = subjectMap.get(unit.subjectId);
      for (const day of DAYS_OF_WEEK) {
        // Hard restriction: max 1 hour per subject per day
        const sKey = getSubjectDayKey(unit.groupId, unit.subjectId);
        const dayCount = (subjectDayCount[sKey] && subjectDayCount[sKey][day]) || 0;
        if (dayCount >= 1 && unit.category !== 'ESPECIALIDAD') continue;

        for (const slotId of TEACHING_SLOT_IDS) {
          // Hard restriction: 1er Semestre cannot be placed in slot-9 or slot-10
          if (unit.semester === 1 && (slotId === 'slot-9' || slotId === 'slot-10')) continue;

          // Hard restriction: Educación Física must be before 10:30 hrs
          if ((unit.subjectId.includes('edfisica') || sub?.name.toLowerCase().includes('educación física')) && !['slot-1', 'slot-2', 'slot-3', 'slot-4'].includes(slotId)) {
            continue;
          }

          // Strict institutional mandate: Orden Cerrado cannot be placed in other slots
          if (unit.subjectId === 'sub-orden-1' && (slotId !== 'slot-1' || day === 'VIERNES')) continue;
          if (unit.subjectId === 'sub-orden-3' && (slotId !== 'slot-2' || day === 'VIERNES')) continue;

          if (!groupBusy[unit.groupId][day].has(slotId)) {
            const teacher = teacherMap.get(unit.teacherId);
            const isAvail = !teacher?.availability?.[day] || teacher.availability[day].includes(slotId);
            const isFree = unit.teacherId === 't-vacante' || !teacherBusy[unit.teacherId] || !teacherBusy[unit.teacherId][day].has(slotId);

            if (isAvail && isFree) {
              placeCell(unit.groupId, day, slotId, unit.subjectId, unit.teacherId, false);
              foundFallback = true;
              break;
            }
          }
        }
        if (foundFallback) break;
      }

      if (!foundFallback) {
        unplaced.push(unit);
      }
    }
  }

  const conflicts = detectConflicts(workingCells, teachers, groups, subjects, assignments);
  const quality = calculateQualityScore(workingCells, teachers, groups, subjects, assignments);
  const endTime = performance.now();

  return {
    success: unplaced.length === 0 && conflicts.filter(c => c.severity === 'CRITICAL').length === 0,
    cells: workingCells,
    conflicts,
    stats: {
      totalRequiredHours: quality.totalHours,
      totalAssignedHours: quality.assignedHours,
      completionPercentage: quality.totalHours > 0 ? Math.round((quality.assignedHours / quality.totalHours) * 100) : 100,
      teacherGapsCount: quality.teacherGaps,
      conflictsCount: conflicts.length,
      qualityScore: quality.score,
      generationTimeMs: Math.round(endTime - startTime)
    }
  };
}
