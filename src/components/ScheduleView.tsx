import React, { useState } from 'react';
import { Group, ScheduleCell, SchoolInfo, Subject, SubjectAssignment, Teacher, TimeSlot, DayOfWeek, DAYS_OF_WEEK } from '../types';
import { OfficialScheduleCard } from './OfficialScheduleCard';
import { ConflictAlerts } from './ConflictAlerts';
import { STANDARD_TIME_SLOTS, TEACHING_SLOT_IDS, getTimeSlotsForSemester } from '../data/initialData';
import { exportAllGroupsToPdf, exportGroupToPdf, exportToExcel } from '../utils/exportUtils';
import { detectConflicts } from '../utils/schedulerEngine';
import { 
  Users, UserCheck, Grid3X3, Building2, Download, FileSpreadsheet, 
  Printer, ArrowLeftRight, Lock, Unlock, Trash2, Plus, AlertCircle, CheckCircle2, RefreshCw, Cloud 
} from 'lucide-react';

interface ScheduleViewProps {
  groups: Group[];
  teachers: Teacher[];
  subjects: Subject[];
  assignments: SubjectAssignment[];
  cells: ScheduleCell[];
  schoolInfo: SchoolInfo;
  timeSlots?: TimeSlot[];
  onUpdateCells: (cells: ScheduleCell[]) => void;
  onRunAutoSchedule: () => void;
  onOpenGoogleDrive?: () => void;
}

type ViewMode = 'POR_GRUPO' | 'POR_DOCENTE' | 'MATRIZ_MAESTRA' | 'POR_ESPACIO';

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  groups,
  teachers,
  subjects,
  assignments,
  cells,
  schoolInfo,
  timeSlots = STANDARD_TIME_SLOTS,
  onUpdateCells,
  onRunAutoSchedule,
  onOpenGoogleDrive
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('POR_GRUPO');
  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id || 'bmr-101');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(teachers[0]?.id || '');
  const [selectedDayForMaster, setSelectedDayForMaster] = useState<DayOfWeek>('LUNES');
  const [selectedRoomType, setSelectedRoomType] = useState<string>('PISTA');

  // Interactive Swap / Move selection state
  const [activeCellSelection, setActiveCellSelection] = useState<{
    groupId: string;
    day: DayOfWeek;
    slotId: string;
    cell?: ScheduleCell;
  } | null>(null);

  // Manual Assignment picker modal state
  const [pickerModalSlot, setPickerModalSlot] = useState<{
    groupId: string;
    day: DayOfWeek;
    slotId: string;
  } | null>(null);

  const teacherMap = new Map<string, Teacher>(teachers.map(t => [t.id, t]));
  const subjectMap = new Map<string, Subject>(subjects.map(s => [s.id, s]));
  const groupMap = new Map<string, Group>(groups.map(g => [g.id, g]));

  const currentGroup = groups.find(g => g.id === selectedGroupId) || groups[0];
  const currentTeacher = teachers.find(t => t.id === selectedTeacherId) || teachers[0];

  // Calculate live conflicts
  const conflicts = detectConflicts(cells, teachers, groups, subjects, assignments);
  const conflictSlotKeys = new Set(
    conflicts.map(c => `${c.groupId}_${c.day}_${c.slotId}`)
  );

  // Cell Click Handler (Click-to-Swap / Move / Assign)
  const handleCellClick = (day: DayOfWeek, slotId: string, cell?: ScheduleCell) => {
    if (!activeCellSelection) {
      // First click: select the slot
      setActiveCellSelection({
        groupId: selectedGroupId,
        day,
        slotId,
        cell
      });
    } else {
      // Second click: If clicked the same slot, open subject picker or unselect
      if (
        activeCellSelection.groupId === selectedGroupId &&
        activeCellSelection.day === day &&
        activeCellSelection.slotId === slotId
      ) {
        setPickerModalSlot({ groupId: selectedGroupId, day, slotId });
        setActiveCellSelection(null);
        return;
      }

      // If clicked different slot, SWAP the contents of the two slots for this group!
      const targetCell = cells.find(
        c => c.groupId === selectedGroupId && c.day === day && c.slotId === slotId
      );

      const sourceCell = activeCellSelection.cell;

      let updated = cells.filter(
        c => !(
          (c.groupId === selectedGroupId && c.day === activeCellSelection.day && c.slotId === activeCellSelection.slotId) ||
          (c.groupId === selectedGroupId && c.day === day && c.slotId === slotId)
        )
      );

      // If source had a subject, put it in target
      if (sourceCell && sourceCell.subjectId) {
        updated.push({
          id: `cell-${selectedGroupId}-${day}-${slotId}`,
          groupId: selectedGroupId,
          day,
          slotId,
          subjectId: sourceCell.subjectId,
          teacherId: sourceCell.teacherId,
          isLocked: sourceCell.isLocked
        });
      }

      // If target had a subject, put it in source
      if (targetCell && targetCell.subjectId) {
        updated.push({
          id: `cell-${selectedGroupId}-${activeCellSelection.day}-${activeCellSelection.slotId}`,
          groupId: selectedGroupId,
          day: activeCellSelection.day,
          slotId: activeCellSelection.slotId,
          subjectId: targetCell.subjectId,
          teacherId: targetCell.teacherId,
          isLocked: targetCell.isLocked
        });
      }

      onUpdateCells(updated);
      setActiveCellSelection(null);
    }
  };

  const handleManualAssign = (subjectId: string, teacherId: string) => {
    if (!pickerModalSlot) return;

    let updated = cells.filter(
      c => !(c.groupId === pickerModalSlot.groupId && c.day === pickerModalSlot.day && c.slotId === pickerModalSlot.slotId)
    );

    if (subjectId && teacherId) {
      updated.push({
        id: `cell-${pickerModalSlot.groupId}-${pickerModalSlot.day}-${pickerModalSlot.slotId}`,
        groupId: pickerModalSlot.groupId,
        day: pickerModalSlot.day,
        slotId: pickerModalSlot.slotId,
        subjectId,
        teacherId
      });
    }

    onUpdateCells(updated);
    setPickerModalSlot(null);
  };

  const handleClearSlot = (groupId: string, day: DayOfWeek, slotId: string) => {
    const updated = cells.filter(
      c => !(c.groupId === groupId && c.day === day && c.slotId === slotId)
    );
    onUpdateCells(updated);
    setActiveCellSelection(null);
  };

  const handleToggleLock = (groupId: string, day: DayOfWeek, slotId: string) => {
    const updated = cells.map(c => {
      if (c.groupId === groupId && c.day === day && c.slotId === slotId) {
        return { ...c, isLocked: !c.isLocked };
      }
      return c;
    });
    onUpdateCells(updated);
  };

  return (
    <div className="space-y-6">
      {/* Top View Selector & Export Controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* View Mode Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-full lg:w-auto">
          <button
            type="button"
            onClick={() => setViewMode('POR_GRUPO')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'POR_GRUPO'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" /> Horario por Grupo
          </button>

          <button
            type="button"
            onClick={() => setViewMode('POR_DOCENTE')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'POR_DOCENTE'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-4 h-4" /> Horario por Docente
          </button>

          <button
            type="button"
            onClick={() => setViewMode('MATRIZ_MAESTRA')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'MATRIZ_MAESTRA'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Grid3X3 className="w-4 h-4" /> Matriz Maestra (Panorámica)
          </button>

          <button
            type="button"
            onClick={() => setViewMode('POR_ESPACIO')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'POR_ESPACIO'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4" /> Por Instalación / Cancha
          </button>
        </div>

        {/* Global Export & Actions */}
        <div className="flex items-center gap-2 w-full lg:w-auto justify-end flex-wrap">
          {onOpenGoogleDrive && (
            <button
              type="button"
              onClick={onOpenGoogleDrive}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors shadow-2xs"
              title="Guardar o exportar horarios en Google Drive"
            >
              <Cloud className="w-3.5 h-3.5 text-blue-600" />
              <span>Guardar en Drive</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => exportAllGroupsToPdf(groups, cells, subjects, teachers, schoolInfo, timeSlots)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-300 transition-colors"
            title="Descarga un solo archivo PDF con todos los 9 grupos oficiales"
          >
            <Download className="w-3.5 h-3.5" /> PDF Todos los Grupos
          </button>

          <button
            type="button"
            onClick={() => exportToExcel(groups, teachers, subjects, cells, schoolInfo, timeSlots)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-300 transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" /> Exportar a Excel
          </button>
        </div>
      </div>

      {/* Conflict Alerts Bar */}
      <ConflictAlerts
        conflicts={conflicts}
        teachers={teachers}
        groups={groups}
        subjects={subjects}
        onAutoFix={onRunAutoSchedule}
      />

      {/* Swap / Move instructions banner when active */}
      {activeCellSelection && (
        <div className="bg-indigo-50 border border-indigo-200 p-3 rounded-xl flex items-center justify-between text-xs text-indigo-900 animate-pulse">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-indigo-600" />
            <span>
              Módulo seleccionado: <strong>{activeCellSelection.day} {activeCellSelection.slotId}</strong>. Haga clic en otro módulo para <strong>intercambiar posiciones</strong> o haga clic nuevamente para cambiar la materia.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveCellSelection(null)}
            className="px-2.5 py-1 bg-white border border-indigo-300 rounded-md font-semibold text-[11px] text-indigo-700 hover:bg-indigo-100"
          >
            Cancelar Selección
          </button>
        </div>
      )}

      {/* ----------------- VIEW 1: HORARIO POR GRUPO ----------------- */}
      {viewMode === 'POR_GRUPO' && (
        <div className="space-y-4">
          {/* Sub-selector for Groups */}
          <div className="flex flex-wrap items-center gap-2 bg-white p-3 rounded-xl border border-slate-200">
            <span className="text-xs font-bold text-slate-500 uppercase mr-2">Grupo Activo:</span>
            {groups.map(g => (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  setSelectedGroupId(g.id);
                  setActiveCellSelection(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  selectedGroupId === g.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {g.name} ({g.semester}°)
              </button>
            ))}
          </div>

          {/* Official Schedule Card Layout */}
          {currentGroup && (
            <OfficialScheduleCard
              group={currentGroup}
              cells={cells}
              subjects={subjects}
              teachers={teachers}
              schoolInfo={schoolInfo}
              timeSlots={getTimeSlotsForSemester(currentGroup.semester as (1 | 3 | 5))}
              onCellClick={handleCellClick}
              selectedCell={activeCellSelection}
              conflictSlotKeys={conflictSlotKeys}
            />
          )}
        </div>
      )}

      {/* ----------------- VIEW 2: HORARIO POR DOCENTE ----------------- */}
      {viewMode === 'POR_DOCENTE' && (
        <div className="space-y-4">
          {/* Teacher Selector */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <span className="text-xs font-bold text-slate-500 uppercase">Seleccionar Docente:</span>
              <select
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                className="p-2 text-xs border border-slate-300 rounded-lg bg-white font-semibold text-slate-800"
              >
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.title} {t.name} ({t.role})
                  </option>
                ))}
              </select>
            </div>

            {currentTeacher && (
              <div className="flex items-center gap-4 text-xs">
                <div>
                  <span className="text-slate-500 font-medium">Horas Asignadas: </span>
                  <strong className="text-slate-900">
                    {cells.filter(c => c.teacherId === currentTeacher.id).length} hrs / semana
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Límite Máximo: </span>
                  <strong className="text-slate-900">{currentTeacher.maxWeeklyHours} hrs</strong>
                </div>
              </div>
            )}
          </div>

          {/* Teacher Timetable Grid */}
          <div className="bg-white rounded-xl border border-slate-300 shadow-sm p-6 overflow-x-auto">
            <div className="text-center mb-4">
              <h3 className="text-base font-extrabold text-slate-900 uppercase">
                Horario Individual de Trabajo: {currentTeacher?.title} {currentTeacher?.name}
              </h3>
              <p className="text-xs text-slate-600">
                {currentTeacher?.role} • {schoolInfo.cycle}
              </p>
            </div>

            <table className="w-full text-xs text-center border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-800 text-white font-bold">
                  <th className="p-2.5 border border-slate-400 w-28">Hora</th>
                  {DAYS_OF_WEEK.map(day => (
                    <th key={day} className="p-2.5 border border-slate-400">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {timeSlots.filter(s => !s.isSpecialBlock).map(slot => {
                  if (slot.isBreak) {
                    return (
                      <tr key={slot.id} className="bg-amber-50 font-bold border border-slate-300">
                        <td className="p-2 border border-slate-300 text-amber-900 font-mono text-[11px]">
                          {slot.label}
                        </td>
                        <td colSpan={5} className="p-2 text-amber-900 uppercase tracking-widest text-center text-xs">
                          R E C E S O
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={slot.id} className="border border-slate-200">
                      <td className="p-2 font-mono font-semibold text-slate-700 bg-slate-50 border border-slate-300">
                        {slot.label}
                      </td>
                      {DAYS_OF_WEEK.map(day => {
                        const matchedCells = cells.filter(
                          c => c.teacherId === currentTeacher?.id && c.day === day && c.slotId === slot.id
                        );

                        const isAvailable = currentTeacher?.availability?.[day]?.includes(slot.id);

                        if (matchedCells.length === 0) {
                          return (
                            <td
                              key={`${day}-${slot.id}`}
                              className={`p-2 border border-slate-300 ${
                                isAvailable ? 'bg-white' : 'bg-slate-100 text-slate-400'
                              }`}
                            >
                              <span className="text-slate-300 text-[11px]">
                                {isAvailable ? 'Libre' : 'No disponible'}
                              </span>
                            </td>
                          );
                        }

                        // Has assigned classes
                        return (
                          <td
                            key={`${day}-${slot.id}`}
                            className={`p-2 border border-slate-300 ${
                              matchedCells.length > 1 ? 'bg-rose-100 text-rose-900' : 'bg-indigo-50/80 text-indigo-950'
                            }`}
                          >
                            {matchedCells.map(c => {
                              const s = subjectMap.get(c.subjectId);
                              const g = groupMap.get(c.groupId);
                              return (
                                <div key={c.id} className="p-1">
                                  <div className="font-bold text-xs text-indigo-950">
                                    Grupo: {g?.name || c.groupId}
                                  </div>
                                  <div className="text-[11px] text-indigo-800 font-medium">
                                    {s?.name || 'Materia'}
                                  </div>
                                </div>
                              );
                            })}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ----------------- VIEW 3: MATRIZ MAESTRA (PANORÁMICA) ----------------- */}
      {viewMode === 'MATRIZ_MAESTRA' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-500 uppercase">Día Seleccionado:</span>
              <div className="flex gap-1.5">
                {DAYS_OF_WEEK.map(day => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDayForMaster(day)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      selectedDayForMaster === day
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>
            <span className="text-xs text-slate-500">
              Vista simultánea de los {groups.length} grupos del plantel
            </span>
          </div>

          <div className="bg-white rounded-xl border border-slate-300 shadow-sm p-4 overflow-x-auto">
            <table className="w-full text-xs text-center border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-800 text-white font-bold">
                  <th className="p-2 border border-slate-400 w-24">Hora</th>
                  {groups.map(g => (
                    <th key={g.id} className="p-2 border border-slate-400">
                      {g.name} ({g.semester}°)
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {timeSlots.filter(s => !s.isSpecialBlock).map(slot => {
                  if (slot.isBreak) {
                    return (
                      <tr key={slot.id} className="bg-amber-50 font-bold border border-slate-300">
                        <td className="p-1.5 border border-slate-300 font-mono text-[10px] text-amber-900">
                          {slot.label}
                        </td>
                        <td colSpan={groups.length} className="p-1.5 text-amber-900 uppercase tracking-widest text-center text-xs">
                          R E C E S O
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={slot.id} className="border border-slate-200">
                      <td className="p-1.5 font-mono text-[10.5px] font-semibold text-slate-700 bg-slate-50 border border-slate-300">
                        {slot.label}
                      </td>
                      {groups.map(g => {
                        const match = cells.find(
                          c => c.groupId === g.id && c.day === selectedDayForMaster && c.slotId === slot.id
                        );
                        const subject = match?.subjectId ? subjectMap.get(match.subjectId) : null;
                        const teacher = match?.teacherId ? teacherMap.get(match.teacherId) : null;

                        return (
                          <td
                            key={`${g.id}-${slot.id}`}
                            style={{ backgroundColor: subject?.color || '#ffffff' }}
                            className="p-1 border border-slate-300 align-middle max-w-[130px]"
                          >
                            {subject ? (
                              <div className="flex flex-col items-center">
                                <span
                                  className="font-bold text-[10px] line-clamp-1"
                                  style={{ color: subject.textColor || '#0f172a' }}
                                >
                                  {subject.name}
                                </span>
                                <span className="text-[8.5px] font-semibold text-slate-600 uppercase line-clamp-1">
                                  {teacher ? `${teacher.title} ${teacher.name}` : ''}
                                </span>
                              </div>
                            ) : (
                              <span className="text-slate-300 text-[10px]">—</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ----------------- VIEW 4: POR ESPACIO / INSTALACIÓN ----------------- */}
      {viewMode === 'POR_ESPACIO' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-500 uppercase">Instalación:</span>
              <select
                value={selectedRoomType}
                onChange={(e) => setSelectedRoomType(e.target.value)}
                className="p-2 text-xs border border-slate-300 rounded-lg bg-white font-semibold text-slate-800"
              >
                <option value="PISTA">Pista de Adiestramiento Militar</option>
                <option value="PATIO">Patio de Orden Cerrado / Cancha Ed. Física</option>
                <option value="LAB_COMPUTO">Laboratorio de Cómputo / Programación</option>
                <option value="TALLER_ELEC">Taller de Electrónica</option>
              </select>
            </div>
            <span className="text-xs text-slate-500 font-medium">
              Control de ocupación y prevención de saturación de instalaciones
            </span>
          </div>

          <div className="bg-white rounded-xl border border-slate-300 shadow-sm p-6 overflow-x-auto">
            <h3 className="text-base font-extrabold text-slate-900 uppercase text-center mb-4">
              Ocupación Semanal de Instalación: {selectedRoomType}
            </h3>

            <table className="w-full text-xs text-center border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-800 text-white font-bold">
                  <th className="p-2.5 border border-slate-400 w-28">Hora</th>
                  {DAYS_OF_WEEK.map(day => (
                    <th key={day} className="p-2.5 border border-slate-400">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {timeSlots.filter(s => !s.isSpecialBlock).map(slot => {
                  if (slot.isBreak) {
                    return (
                      <tr key={slot.id} className="bg-amber-50 font-bold border border-slate-300">
                        <td className="p-2 border border-slate-300 text-amber-900 font-mono text-[11px]">
                          {slot.label}
                        </td>
                        <td colSpan={5} className="p-2 text-amber-900 uppercase tracking-widest text-center text-xs">
                          R E C E S O
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={slot.id} className="border border-slate-200">
                      <td className="p-2 font-mono font-semibold text-slate-700 bg-slate-50 border border-slate-300">
                        {slot.label}
                      </td>
                      {DAYS_OF_WEEK.map(day => {
                        const matchingCells = cells.filter(c => {
                          if (c.day !== day || c.slotId !== slot.id) return false;
                          const s = subjectMap.get(c.subjectId);
                          return s?.roomType === selectedRoomType;
                        });

                        if (matchingCells.length === 0) {
                          return (
                            <td key={`${day}-${slot.id}`} className="p-2 border border-slate-300 bg-white">
                              <span className="text-slate-300 text-[11px]">Disponible</span>
                            </td>
                          );
                        }

                        return (
                          <td
                            key={`${day}-${slot.id}`}
                            className={`p-2 border border-slate-300 ${
                              matchingCells.length > 1 ? 'bg-rose-100 text-rose-900' : 'bg-emerald-50 text-emerald-950'
                            }`}
                          >
                            {matchingCells.map(c => {
                              const s = subjectMap.get(c.subjectId);
                              const g = groupMap.get(c.groupId);
                              const t = teacherMap.get(c.teacherId);
                              return (
                                <div key={c.id} className="p-1">
                                  <span className="font-bold text-xs block text-slate-900">
                                    {g?.name} — {s?.name}
                                  </span>
                                  <span className="text-[10px] text-slate-600 block">
                                    {t?.title} {t?.name}
                                  </span>
                                </div>
                              );
                            })}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Manual Slot Assignment / Clear Modal */}
      {pickerModalSlot && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Editar Módulo de Clase
                </h3>
                <p className="text-xs text-slate-500">
                  {groupMap.get(pickerModalSlot.groupId)?.name} • {pickerModalSlot.day} ({pickerModalSlot.slotId})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerModalSlot(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Seleccionar Asignatura Asignada a este Grupo:
              </label>
              <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                {assignments
                  .filter(a => a.groupId === pickerModalSlot.groupId)
                  .map(asg => {
                    const sub = subjectMap.get(asg.subjectId);
                    const tea = teacherMap.get(asg.teacherId);

                    return (
                      <button
                        key={asg.id}
                        type="button"
                        onClick={() => handleManualAssign(asg.subjectId, asg.teacherId)}
                        className="w-full p-2.5 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50 text-left transition-all flex items-center justify-between group"
                      >
                        <div>
                          <div className="font-bold text-xs text-slate-900 group-hover:text-indigo-950">
                            {sub?.name || 'Materia'}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {tea?.title} {tea?.name} ({asg.weeklyHours} hrs/semana)
                          </div>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 rounded-md text-slate-600 group-hover:bg-indigo-200 group-hover:text-indigo-800">
                          Asignar
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  handleClearSlot(pickerModalSlot.groupId, pickerModalSlot.day, pickerModalSlot.slotId);
                  setPickerModalSlot(null);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-lg"
              >
                <Trash2 className="w-3.5 h-3.5" /> Dejar Módulo Vacío
              </button>

              <button
                type="button"
                onClick={() => setPickerModalSlot(null)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
