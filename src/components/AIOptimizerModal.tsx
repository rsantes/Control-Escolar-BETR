import React, { useState } from 'react';
import { Group, ScheduleCell, Subject, SubjectAssignment, Teacher } from '../types';
import { Sparkles, Bot, CheckCircle2, RefreshCw, Send, X, AlertTriangle, Lightbulb } from 'lucide-react';

interface AIOptimizerModalProps {
  cells: ScheduleCell[];
  teachers: Teacher[];
  groups: Group[];
  subjects: Subject[];
  assignments: SubjectAssignment[];
  onClose: () => void;
}

export const AIOptimizerModal: React.FC<AIOptimizerModalProps> = ({
  cells,
  teachers,
  groups,
  subjects,
  assignments,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'AUDIT' | 'CHAT'>('AUDIT');
  const [auditResult, setAuditResult] = useState<string | null>(null);
  const [isLoadingAudit, setIsLoadingAudit] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    {
      sender: 'ai',
      text: '¡Saludos! Soy su Asistente de Planificación Académica con Inteligencia Artificial para el Bachillerato Militarizado Reynosa. Puedo orientarle en la optimización de cargas docentes, distribución pedagógica de asignaturas teóricas vs prácticas/militares o resolver dudas específicas de horarios. ¿En qué le puedo asistir hoy?'
    }
  ]);
  const [userPrompt, setUserPrompt] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  const handleRunAudit = async () => {
    setIsLoadingAudit(true);
    setAuditResult(null);

    try {
      const scheduleSummary = {
        totalCells: cells.length,
        totalTeachers: teachers.length,
        totalGroups: groups.length,
        totalAssignments: assignments.length,
        teachersSummary: teachers.map(t => ({
          name: `${t.title} ${t.name}`,
          role: t.role,
          hoursAssigned: cells.filter(c => c.teacherId === t.id).length,
          maxHours: t.maxWeeklyHours
        })),
        groupsSummary: groups.map(g => ({
          group: g.name,
          semester: g.semester,
          hoursAssigned: cells.filter(c => c.groupId === g.id).length
        }))
      };

      const res = await fetch('/api/ai/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teachers,
          groups,
          assignments,
          scheduleData: scheduleSummary,
          prompt: 'Realizar una auditoría institucional pedagógica exhaustiva de la distribución de horarios del ciclo escolar 2026-2027'
        })
      });

      const data = await res.json();
      if (data.success) {
        setAuditResult(data.analysis);
      } else {
        setAuditResult(`Error en la consulta: ${data.error || 'No se pudo generar el análisis.'}`);
      }
    } catch (err: any) {
      setAuditResult(`Error de conexión al procesar auditoría: ${err.message}`);
    } finally {
      setIsLoadingAudit(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userPrompt.trim() || isChatLoading) return;

    const userText = userPrompt.trim();
    setUserPrompt('');
    setChatMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setIsChatLoading(true);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          context: {
            totalGrupos: groups.map(g => g.name),
            docentes: teachers.map(t => `${t.title} ${t.name} (${t.role})`),
            totalHorasAsignadas: cells.length
          }
        })
      });

      const data = await res.json();
      if (data.success) {
        setChatMessages(prev => [...prev, { sender: 'ai', text: data.reply }]);
      } else {
        setChatMessages(prev => [
          ...prev,
          { sender: 'ai', text: `Lo siento, ocurrió un problema: ${data.error || 'Error desconocido'}` }
        ]);
      }
    } catch (err: any) {
      setChatMessages(prev => [
        ...prev,
        { sender: 'ai', text: `Error de comunicación con el servicio de IA: ${err.message}` }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-3xl w-full h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600 rounded-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">
                Asesor Académico & Auditor de Horarios con IA
              </h3>
              <p className="text-[11px] text-slate-300">
                Impulsado por Google Gemini 3.7 Flash • Bachillerato Militarizado Reynosa
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-4">
          <button
            type="button"
            onClick={() => setActiveTab('AUDIT')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'AUDIT'
                ? 'border-indigo-600 text-indigo-600 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Auditoría Pedagógica del Horario
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('CHAT')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'CHAT'
                ? 'border-indigo-600 text-indigo-600 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Consulta & Asesoría en Tiempo Real
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          {activeTab === 'AUDIT' ? (
            <div className="space-y-4 max-w-2xl mx-auto">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs text-center space-y-3">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto">
                  <Lightbulb className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-slate-900 text-base">
                  Auditoría Integral de Calidad Institucional
                </h4>
                <p className="text-xs text-slate-600">
                  La Inteligencia Artificial analizará la fatiga estudiantil, huecos en jornadas docentes, balance de asignaturas físicas vs académicas y coherencia con la normativa del Bachillerato Militarizado.
                </p>

                <button
                  type="button"
                  disabled={isLoadingAudit}
                  onClick={handleRunAudit}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md transition-all"
                >
                  {isLoadingAudit ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Analizando Horarios Institucionales...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" /> Iniciar Auditoría Pedagógica con IA
                    </>
                  )}
                </button>
              </div>

              {auditResult && (
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 text-indigo-800 font-bold text-sm pb-2 border-b border-slate-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Informe de Auditoría y Recomendaciones</span>
                  </div>
                  <div className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                    {auditResult}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col h-full space-y-4">
              <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl p-3.5 text-xs ${
                        msg.sender === 'user'
                          ? 'bg-indigo-600 text-white rounded-br-none'
                          : 'bg-white text-slate-800 border border-slate-200 shadow-xs rounded-bl-none'
                      }`}
                    >
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                    </div>
                  </div>
                ))}
                {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white text-slate-500 border border-slate-200 rounded-2xl p-3 text-xs flex items-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                      <span>El asesor IA está redactando la recomendación...</span>
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={handleSendChat} className="flex gap-2 pt-2 border-t border-slate-200">
                <input
                  type="text"
                  value={userPrompt}
                  onChange={(e) => setUserPrompt(e.target.value)}
                  placeholder="Escriba su consulta académica o solicitud de ajuste..."
                  className="flex-1 p-2.5 text-xs border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-white"
                />
                <button
                  type="submit"
                  disabled={!userPrompt.trim() || isChatLoading}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" /> Enviar
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
