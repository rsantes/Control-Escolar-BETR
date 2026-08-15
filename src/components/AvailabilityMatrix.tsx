import React from 'react';
import { DayOfWeek, DAYS_OF_WEEK, Teacher, TimeSlot } from '../types';
import { TEACHING_SLOT_IDS } from '../data/initialData';
import { Check, X, Clock } from 'lucide-react';

interface AvailabilityMatrixProps {
  teacher: Teacher;
  timeSlots: TimeSlot[];
  onSave: (updatedAvailability: Record<DayOfWeek, string[]>) => void;
}

export const AvailabilityMatrix: React.FC<AvailabilityMatrixProps> = ({
  teacher,
  timeSlots,
  onSave
}) => {
  const [availability, setAvailability] = React.useState<Record<DayOfWeek, string[]>>({
    LUNES: teacher.availability?.LUNES || [...TEACHING_SLOT_IDS],
    MARTES: teacher.availability?.MARTES || [...TEACHING_SLOT_IDS],
    MIERCOLES: teacher.availability?.MIERCOLES || [...TEACHING_SLOT_IDS],
    JUEVES: teacher.availability?.JUEVES || [...TEACHING_SLOT_IDS],
    VIERNES: teacher.availability?.VIERNES || [...TEACHING_SLOT_IDS]
  });

  const toggleSlot = (day: DayOfWeek, slotId: string) => {
    const current = availability[day] || [];
    const updated = current.includes(slotId)
      ? current.filter(id => id !== slotId)
      : [...current, slotId];
    
    const newAvail = { ...availability, [day]: updated };
    setAvailability(newAvail);
    onSave(newAvail);
  };

  const toggleDay = (day: DayOfWeek) => {
    const current = availability[day] || [];
    const allSlots = TEACHING_SLOT_IDS;
    const isAllSelected = current.length === allSlots.length;
    const newAvail = {
      ...availability,
      [day]: isAllSelected ? [] : [...allSlots]
    };
    setAvailability(newAvail);
    onSave(newAvail);
  };

  const setAll = (value: boolean) => {
    const newAvail: Record<DayOfWeek, string[]> = {
      LUNES: value ? [...TEACHING_SLOT_IDS] : [],
      MARTES: value ? [...TEACHING_SLOT_IDS] : [],
      MIERCOLES: value ? [...TEACHING_SLOT_IDS] : [],
      JUEVES: value ? [...TEACHING_SLOT_IDS] : [],
      VIERNES: value ? [...TEACHING_SLOT_IDS] : []
    };
    setAvailability(newAvail);
    onSave(newAvail);
  };

  const teachingSlots = timeSlots.filter(s => !s.isSpecialBlock && !s.isBreak);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-600" />
          <h3 className="font-semibold text-slate-800 text-sm">
            Disponibilidad Semanal: {teacher.title} {teacher.name}
          </h3>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setAll(true)}
            className="px-2.5 py-1 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-colors"
          >
            Habilitar Todo
          </button>
          <button
            type="button"
            onClick={() => setAll(false)}
            className="px-2.5 py-1 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-md transition-colors"
          >
            Limpiar Todo
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Haga clic en las casillas para activar o desactivar la disponibilidad horaria del docente. Los módulos en verde indican que el docente puede impartir clase.
      </p>

      <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-xs">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
              <th className="p-2 border-r border-slate-200 w-24 text-center">Hora</th>
              {DAYS_OF_WEEK.map(day => (
                <th key={day} className="p-2 text-center border-r border-slate-200 last:border-r-0">
                  <div className="flex flex-col items-center gap-1">
                    <span>{day}</span>
                    <button
                      type="button"
                      onClick={() => toggleDay(day)}
                      className="text-[10px] text-indigo-600 hover:text-indigo-800 underline font-normal"
                    >
                      Alternar
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {teachingSlots.map(slot => (
              <tr key={slot.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="p-2 font-mono font-medium text-slate-600 border-r border-slate-200 text-center bg-slate-50/50">
                  {slot.label}
                </td>
                {DAYS_OF_WEEK.map(day => {
                  const isAvailable = (availability[day] || []).includes(slot.id);
                  return (
                    <td
                      key={`${day}-${slot.id}`}
                      onClick={() => toggleSlot(day, slot.id)}
                      className={`p-2 text-center border-r border-slate-200 last:border-r-0 cursor-pointer select-none transition-all ${
                        isAvailable
                          ? 'bg-emerald-50/70 hover:bg-emerald-100 text-emerald-800'
                          : 'bg-rose-50/40 hover:bg-rose-100 text-rose-600'
                      }`}
                    >
                      <div className="flex items-center justify-center">
                        {isAvailable ? (
                          <span className="inline-flex items-center gap-1 font-medium text-[11px] text-emerald-700">
                            <Check className="w-3.5 h-3.5" /> Disponible
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-medium text-[11px] text-rose-500">
                            <X className="w-3.5 h-3.5" /> No Disponible
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
