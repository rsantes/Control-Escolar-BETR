import React from 'react';
import { ConflictItem, Group, Teacher, Subject } from '../types';
import { AlertTriangle, AlertCircle, CheckCircle, RefreshCw, X } from 'lucide-react';

interface ConflictAlertsProps {
  conflicts: ConflictItem[];
  teachers: Teacher[];
  groups: Group[];
  subjects: Subject[];
  onAutoFix?: () => void;
  onDismiss?: () => void;
}

export const ConflictAlerts: React.FC<ConflictAlertsProps> = ({
  conflicts,
  teachers,
  groups,
  subjects,
  onAutoFix,
  onDismiss
}) => {
  if (conflicts.length === 0) {
    return (
      <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs">
        <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
        <span className="font-medium">
          ¡Excelente! No se detectaron colisiones de horarios ni sobreposiciones docentes en la distribución actual.
        </span>
      </div>
    );
  }

  const criticalConflicts = conflicts.filter(c => c.severity === 'CRITICAL');
  const warningConflicts = conflicts.filter(c => c.severity === 'WARNING');

  return (
    <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 shadow-xs space-y-3">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <div>
            <h4 className="font-bold text-rose-900 text-sm">
              {criticalConflicts.length} Conflicto(s) Crítico(s) Detectado(s)
              {warningConflicts.length > 0 && ` y ${warningConflicts.length} advertencia(s)`}
            </h4>
            <p className="text-xs text-rose-700">
              Existen docentes con clases simultáneas o asignaciones en horas no disponibles.
            </p>
          </div>
        </div>

        {onAutoFix && (
          <button
            type="button"
            onClick={onAutoFix}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Re-optimizar con Algoritmo
          </button>
        )}
      </div>

      <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
        {conflicts.map(conflict => (
          <div
            key={conflict.id}
            className={`p-2 rounded-md text-xs flex items-start gap-2 border ${
              conflict.severity === 'CRITICAL'
                ? 'bg-rose-100/70 border-rose-300 text-rose-900'
                : 'bg-amber-100/70 border-amber-300 text-amber-900'
            }`}
          >
            {conflict.severity === 'CRITICAL' ? (
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <span className="font-semibold uppercase tracking-wider text-[10px] mr-1.5 opacity-80">
                [{conflict.day}]
              </span>
              <span>{conflict.message}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
