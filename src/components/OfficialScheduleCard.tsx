import React from 'react';
import { Group, ScheduleCell, SchoolInfo, Subject, Teacher, TimeSlot, DayOfWeek, DAYS_OF_WEEK } from '../types';
import { STANDARD_TIME_SLOTS } from '../data/initialData';
import { Printer, Download, Shield, Award, CheckCircle, Lock } from 'lucide-react';
import { exportGroupToPdf } from '../utils/exportUtils';

interface OfficialScheduleCardProps {
  group: Group;
  cells: ScheduleCell[];
  subjects: Subject[];
  teachers: Teacher[];
  schoolInfo: SchoolInfo;
  timeSlots?: TimeSlot[];
  onCellClick?: (day: DayOfWeek, slotId: string, cell?: ScheduleCell) => void;
  selectedCell?: { day: DayOfWeek; slotId: string } | null;
  conflictSlotKeys?: Set<string>;
}

export const OfficialScheduleCard: React.FC<OfficialScheduleCardProps> = ({
  group,
  cells,
  subjects,
  teachers,
  schoolInfo,
  timeSlots = STANDARD_TIME_SLOTS,
  onCellClick,
  selectedCell,
  conflictSlotKeys = new Set()
}) => {
  const teacherMap = new Map<string, Teacher>(teachers.map(t => [t.id, t]));
  const subjectMap = new Map<string, Subject>(subjects.map(s => [s.id, s]));

  const getSubjectColor = (subjectId?: string) => {
    if (!subjectId) return 'bg-white';
    const sub = subjectMap.get(subjectId);
    if (!sub) return 'bg-slate-50';
    return sub.color || 'bg-slate-100';
  };

  const handlePrint = () => {
    window.print();
  };

  const handlePdfDownload = () => {
    exportGroupToPdf(group, cells, subjects, teachers, schoolInfo, timeSlots);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-300 shadow-md p-6 max-w-6xl mx-auto printable-card">
      {/* Action Bar (hidden on print) */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 print:hidden">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-slate-900 text-white rounded-md text-xs font-bold uppercase tracking-wider">
            Formato Oficial SEP / BMR
          </span>
          <span className="text-xs text-slate-500 font-medium">
            Grupo <strong className="text-slate-800">{group.name}</strong> • Semestre <strong className="text-slate-800">{group.semester}°</strong>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePdfDownload}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-300"
          >
            <Download className="w-3.5 h-3.5" /> Descargar PDF Oficial
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-800 hover:bg-slate-900 rounded-lg transition-colors"
          >
            <Printer className="w-3.5 h-3.5" /> Imprimir
          </button>
        </div>
      </div>

      {/* Official Institutional Header */}
      <div className="relative mb-6">
        {/* Left Seal Emblem */}
        <div className="absolute left-0 top-0 hidden sm:flex flex-col items-center justify-center w-20 h-20 text-slate-700 border border-slate-300 rounded-lg bg-slate-50/70 p-1">
          <Shield className="w-8 h-8 text-amber-700 mb-0.5" />
          <span className="text-[8px] font-bold text-center leading-none text-slate-700">TAMAULIPAS</span>
          <span className="text-[7px] text-slate-500 text-center leading-none">GOBIERNO</span>
        </div>

        {/* Right Badge */}
        <div className="absolute right-0 top-0 hidden sm:flex flex-col items-center justify-center w-20 h-20 text-slate-700 border border-slate-300 rounded-lg bg-slate-50/70 p-1">
          <Award className="w-8 h-8 text-indigo-800 mb-0.5" />
          <span className="text-[8px] font-bold text-center leading-none text-slate-800">MILITARIZADO</span>
          <span className="text-[7px] text-slate-500 text-center leading-none">REYNOSA</span>
        </div>

        {/* Header Text Center */}
        <div className="text-center px-16">
          <h2 className="text-sm font-bold tracking-wider text-slate-900 uppercase">
            {schoolInfo.secretariat}
          </h2>
          <h3 className="text-xs font-medium text-slate-700 uppercase">
            {schoolInfo.underSecretariat}
          </h3>
          <h4 className="text-[11px] text-slate-600 uppercase">
            {schoolInfo.direction}
          </h4>
          <h1 className="text-base font-extrabold text-slate-900 uppercase mt-1 tracking-wide">
            {schoolInfo.institutionName}
          </h1>
          <p className="text-xs font-semibold text-slate-600">
            {schoolInfo.cct}
          </p>
          <div className="mt-2 inline-block border-b-2 border-slate-900 pb-0.5">
            <h2 className="text-xs font-extrabold uppercase text-slate-900 tracking-wider">
              HORARIO DE CLASES POR MATERIA
            </h2>
          </div>
          <p className="text-xs text-slate-600 font-semibold mt-0.5">
            {schoolInfo.cycle} — {schoolInfo.semesterTerm}
          </p>
        </div>
      </div>

      {/* Metadata Box */}
      <div className="mb-4 grid grid-cols-3 sm:w-72 border border-slate-400 rounded-sm text-xs divide-x divide-slate-400 bg-slate-50">
        <div className="p-1.5 text-center">
          <span className="block font-bold text-[10px] text-slate-600 uppercase">TURNO:</span>
          <span className="font-semibold text-slate-900">{group.shift}</span>
        </div>
        <div className="p-1.5 text-center">
          <span className="block font-bold text-[10px] text-slate-600 uppercase">SEMESTRE:</span>
          <span className="font-semibold text-slate-900">{group.semester}°</span>
        </div>
        <div className="p-1.5 text-center">
          <span className="block font-bold text-[10px] text-slate-600 uppercase">GRUPO:</span>
          <span className="font-bold text-slate-900">{group.name}</span>
        </div>
      </div>

      {/* Official Schedule Table */}
      <div className="overflow-x-auto border border-slate-400 rounded-sm">
        <table className="w-full text-center border-collapse text-xs">
          <thead>
            <tr className="bg-slate-800 text-white font-bold border-b border-slate-400">
              <th className="p-2 border-r border-slate-400 w-28 text-center uppercase tracking-wider text-[11px]">
                HORA
              </th>
              {DAYS_OF_WEEK.map(day => (
                <th key={day} className="p-2 border-r border-slate-400 last:border-r-0 uppercase tracking-wider text-[11px]">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Honors Row */}
            <tr className="bg-slate-100 border-b border-slate-300 font-bold text-slate-800">
              <td className="p-1.5 font-mono text-[10px] border-r border-slate-300 bg-slate-200">
                0700 - 0710
              </td>
              <td colSpan={5} className="p-1.5 text-[11px] tracking-widest text-center uppercase bg-slate-100 text-slate-800 font-bold">
                LISTA, PARTE Y HONORES A LA BANDERA
              </td>
            </tr>

            {/* Standard Slots */}
            {timeSlots.filter(s => !s.isSpecialBlock).map(slot => {
              if (slot.isBreak) {
                return (
                  <tr key={slot.id} className="bg-amber-50 border-b border-slate-300 font-bold">
                    <td className="p-1.5 font-mono text-[10px] border-r border-slate-300 bg-amber-100/70 text-amber-900">
                      {slot.label}
                    </td>
                    <td colSpan={5} className="p-1.5 text-xs tracking-widest text-amber-900 bg-amber-50 font-extrabold uppercase">
                      R E C E S O
                    </td>
                  </tr>
                );
              }

              return (
                <tr key={slot.id} className="border-b border-slate-300 hover:bg-slate-50/50">
                  <td className="p-1.5 font-mono text-[11px] font-semibold border-r border-slate-300 bg-slate-50 text-slate-700 whitespace-nowrap">
                    {slot.label}
                  </td>
                  {DAYS_OF_WEEK.map(day => {
                    const match = cells.find(c => c.groupId === group.id && c.day === day && c.slotId === slot.id);
                    const subject = match?.subjectId ? subjectMap.get(match.subjectId) : null;
                    const teacher = match?.teacherId ? teacherMap.get(match.teacherId) : null;

                    const isSelected = selectedCell?.day === day && selectedCell?.slotId === slot.id;
                    const slotKey = `${group.id}_${day}_${slot.id}`;
                    const hasConflict = conflictSlotKeys.has(slotKey);

                    return (
                      <td
                        key={`${day}-${slot.id}`}
                        onClick={() => onCellClick && onCellClick(day, slot.id, match)}
                        style={{
                          backgroundColor: subject?.color ? subject.color : undefined
                        }}
                        className={`p-1.5 border-r border-slate-300 last:border-r-0 align-middle transition-all cursor-pointer select-none min-h-[50px] ${
                          isSelected ? 'ring-2 ring-indigo-600 z-10' : ''
                        } ${hasConflict ? 'ring-2 ring-rose-500 bg-rose-50' : ''}`}
                      >
                        {subject ? (
                          <div className="flex flex-col items-center justify-center p-0.5 relative">
                            {match?.isLocked && (
                              <span title="Bloque institucional fijado" className="absolute -top-1 -right-1 text-slate-500 bg-white/80 p-0.5 rounded-full shadow-2xs">
                                <Lock className="w-2.5 h-2.5" />
                              </span>
                            )}
                            <span
                              className="font-bold text-[10.5px] leading-tight line-clamp-2"
                              style={{ color: subject.textColor || '#0f172a' }}
                            >
                              {subject.name}
                            </span>
                            {teacher && (
                              <span className="text-[9px] font-semibold text-slate-700 mt-0.5 leading-tight uppercase">
                                {teacher.title} {teacher.name}
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="h-6 flex items-center justify-center text-slate-300 font-mono text-[11px]">
                            —
                          </div>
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

      {/* Footer Signatures matching Document */}
      <div className="mt-8 pt-4 border-t border-slate-300">
        <div className="text-right text-[10px] text-slate-600 mb-6 font-medium">
          {schoolInfo.location}, a {new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}.
        </div>

        <div className="grid grid-cols-2 gap-12 max-w-3xl mx-auto text-center mt-6">
          {/* Director Signature */}
          <div className="flex flex-col items-center">
            <div className="w-56 border-b border-slate-700 mb-2"></div>
            <span className="text-xs font-bold text-slate-900 uppercase">
              {schoolInfo.directorName}
            </span>
            <span className="text-[10px] text-slate-600">
              {schoolInfo.directorTitle}
            </span>
          </div>

          {/* Subdirector Signature */}
          <div className="flex flex-col items-center">
            <div className="w-56 border-b border-slate-700 mb-2"></div>
            <span className="text-xs font-bold text-slate-900 uppercase">
              {schoolInfo.subdirectorName}
            </span>
            <span className="text-[10px] text-slate-600">
              {schoolInfo.subdirectorTitle}
            </span>
          </div>
        </div>

        {/* Motto Watermark */}
        <div className="text-center mt-6 text-[10px] font-extrabold tracking-widest text-slate-400 uppercase">
          ★ {schoolInfo.motto} ★
        </div>
      </div>
    </div>
  );
};
