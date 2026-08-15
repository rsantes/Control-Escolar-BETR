import React from 'react';
import { GeneratorOptions } from '../types';
import { Settings2, X, Sliders, ShieldCheck, Clock, Check, Sparkles } from 'lucide-react';

interface SchedulerSettingsModalProps {
  options: GeneratorOptions;
  onChangeOptions: (options: GeneratorOptions) => void;
  onClose: () => void;
  onGenerateWithSettings: () => void;
}

export const SchedulerSettingsModal: React.FC<SchedulerSettingsModalProps> = ({
  options,
  onChangeOptions,
  onClose,
  onGenerateWithSettings
}) => {
  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-900 text-base">
              Parámetros del Algoritmo Generador
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-600">
          Ajuste las reglas heurísticas y pedagógicas para que el motor matemático genere la combinación óptima de horarios sin colisiones.
        </p>

        {/* Institutional Locks Notice */}
        <div className="p-3 bg-indigo-50/70 rounded-xl border border-indigo-200 text-xs text-indigo-900 space-y-2">
          <div className="flex items-center gap-2 font-bold text-indigo-950">
            <ShieldCheck className="w-4 h-4 text-indigo-700" />
            <span>Restricciones Institucionales Fijadas (BMR 2026-2027)</span>
          </div>
          <ul className="text-[11px] text-indigo-900 space-y-1 list-disc list-inside">
            <li><span className="font-semibold">Horario 1.° Semestre (Reducido):</span> 07:00 a 14:20 hrs (BMR-101, 102, 103). Salida a las 14:20 hrs.</li>
            <li><span className="font-semibold">Educación Física:</span> Impartición obligatoria antes de las 10:30 hrs en todos los semestres.</li>
            <li><span className="font-semibold">Límite Diario por Materia:</span> Máximo 1 hora clase al día por materia impartida por docente.</li>
            <li><span className="font-semibold">Orden Cerrado I (1.° Semestre):</span> Lunes a Jueves de 07:10 a 08:00 hrs (BMR-101, 102, 103).</li>
            <li><span className="font-semibold">Orden Cerrado III (3.° Semestre):</span> Lunes a Jueves de 08:00 a 08:50 hrs (BMR-301, 302, 303).</li>
            <li><span className="font-semibold">Recesos Escalonados:</span> 1.° Sem (10:30-11:00), 3.° Sem (11:20-11:50), 5.° Sem (12:10-12:40).</li>
            <li><span className="font-semibold">Especialidades Técnicas:</span> 3.° Sem vespertino (12:40-15:10/16:00) y 5.° Sem matutino (07:10-08:50/09:40).</li>
          </ul>
        </div>

        <div className="space-y-3">
          {/* Option 1: Dead hours */}
          <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={options.avoidTeacherDeadHours}
              onChange={(e) => onChangeOptions({ ...options, avoidTeacherDeadHours: e.target.checked })}
              className="mt-1 w-4 h-4 text-indigo-600 rounded-sm border-slate-300 focus:ring-indigo-500"
            />
            <div>
              <span className="text-xs font-bold text-slate-900 block">
                Minimizar Horas Muertas (Huecos) de Docentes
              </span>
              <span className="text-[11px] text-slate-500 block">
                Prioriza que las horas asignadas a un mismo docente en un día sean continuas o con el menor número de huecos posibles.
              </span>
            </div>
          </label>

          {/* Option 2: Max consecutive hours */}
          <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">
                Máximo de Horas Continuas por Asignatura al Día
              </span>
              <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded-md font-mono text-xs font-bold">
                {options.maxConsecutiveHoursPerSubject} {options.maxConsecutiveHoursPerSubject === 1 ? 'hora' : 'horas'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Evita la fatiga del estudiante limitando la cantidad máxima de módulos seguidos de una misma materia en un mismo día.
            </p>
            <div className="flex gap-2 pt-1">
              {[1, 2, 3].map(hrs => (
                <button
                  key={hrs}
                  type="button"
                  onClick={() => onChangeOptions({ ...options, maxConsecutiveHoursPerSubject: hrs })}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    options.maxConsecutiveHoursPerSubject === hrs
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {hrs} {hrs === 1 ? 'Módulo (50 min)' : 'Módulos'}
                </button>
              ))}
            </div>
          </div>

          {/* Option 3: Distribute across week */}
          <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={options.distributeAcrossWeek}
              onChange={(e) => onChangeOptions({ ...options, distributeAcrossWeek: e.target.checked })}
              className="mt-1 w-4 h-4 text-indigo-600 rounded-sm border-slate-300 focus:ring-indigo-500"
            />
            <div>
              <span className="text-xs font-bold text-slate-900 block">
                Distribución Homogénea Semanal
              </span>
              <span className="text-[11px] text-slate-500 block">
                Reparte materias de 3, 4 y 5 horas a lo largo de los 5 días de la semana en lugar de concentrarlas en pocos días.
              </span>
            </div>
          </label>

          {/* Option 4: Balance military subjects */}
          <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={options.balanceMilitarySubjects}
              onChange={(e) => onChangeOptions({ ...options, balanceMilitarySubjects: e.target.checked })}
              className="mt-1 w-4 h-4 text-indigo-600 rounded-sm border-slate-300 focus:ring-indigo-500"
            />
            <div>
              <span className="text-xs font-bold text-slate-900 block">
                Optimización de Instrucción Militar y Educación Física
              </span>
              <span className="text-[11px] text-slate-500 block">
                Programa actividades físicas de alta exigencia (Pista de Adiestramiento, Orden Cerrado) en horarios tempranos o adecuados.
              </span>
            </div>
          </label>

          {/* Option 5: Anchor specialty blocks */}
          <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={options.lockSpecialtyBlocks}
              onChange={(e) => onChangeOptions({ ...options, lockSpecialtyBlocks: e.target.checked })}
              className="mt-1 w-4 h-4 text-indigo-600 rounded-sm border-slate-300 focus:ring-indigo-500"
            />
            <div>
              <span className="text-xs font-bold text-slate-900 block">
                Bloques de Especialidad Técnica (Electrónica, Programación, RH)
              </span>
              <span className="text-[11px] text-slate-500 block">
                Concentra las prácticas de especialidad técnica en bloques designados de laboratorio y cómputo.
              </span>
            </div>
          </label>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            Guardar y Cerrar
          </button>
          <button
            type="button"
            onClick={() => {
              onGenerateWithSettings();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors"
          >
            <Sparkles className="w-4 h-4" /> Generar Horarios Ahora
          </button>
        </div>
      </div>
    </div>
  );
};
