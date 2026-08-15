import React from 'react';
import { SchoolInfo } from '../types';
import { Shield, Sparkles, Sliders, Calendar, Users, BookOpen, Layers, RefreshCw, Cloud, CheckCircle2 } from 'lucide-react';
import { User } from 'firebase/auth';

interface NavbarProps {
  currentTab: 'HORARIOS' | 'DOCENTES' | 'CARGA_ACADEMICA' | 'MATERIAS';
  onChangeTab: (tab: 'HORARIOS' | 'DOCENTES' | 'CARGA_ACADEMICA' | 'MATERIAS') => void;
  schoolInfo: SchoolInfo;
  currentUser: User | null;
  onOpenGoogleDrive: () => void;
  onOpenSettings: () => void;
  onOpenAIAssistant: () => void;
  onAutoGenerate: () => void;
  isGenerating: boolean;
  totalConflicts: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onChangeTab,
  schoolInfo,
  currentUser,
  onOpenGoogleDrive,
  onOpenSettings,
  onOpenAIAssistant,
  onAutoGenerate,
  isGenerating,
  totalConflicts
}) => {
  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-md">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-500 to-amber-400 flex items-center justify-center shadow-md">
              <Shield className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-sm sm:text-base tracking-wide text-white">
                  {schoolInfo.institutionName}
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-md">
                  CCT: {schoolInfo.cct}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
                Generador Automático de Horarios • {schoolInfo.cycle}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {/* Google Drive Integration Button */}
            <button
              type="button"
              onClick={onOpenGoogleDrive}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shadow-xs border ${
                currentUser
                  ? 'bg-blue-950/80 text-blue-200 border-blue-600/50 hover:bg-blue-900'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
              }`}
              title="Sincronizar y respaldar horarios en Google Drive"
            >
              <Cloud className={`w-3.5 h-3.5 ${currentUser ? 'text-blue-400' : 'text-slate-400'}`} />
              <span className="hidden sm:inline">Google Drive</span>
              {currentUser && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block ml-0.5" title="Conectado" />
              )}
            </button>

            {/* AI Assistant Button */}
            <button
              type="button"
              onClick={onOpenAIAssistant}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-200 bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700/50 rounded-lg transition-all shadow-xs"
              title="Auditoría de horarios y asistente con Inteligencia Artificial Gemini"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden md:inline">Auditoría IA</span>
            </button>

            {/* Scheduler Settings */}
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors"
              title="Configurar restricciones y heurísticas del algoritmo"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Parámetros</span>
            </button>

            {/* 1-Click Auto Scheduler Button */}
            <button
              type="button"
              disabled={isGenerating}
              onClick={onAutoGenerate}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-300 hover:from-amber-300 hover:to-amber-200 disabled:opacity-50 rounded-lg shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>{isGenerating ? 'Generando...' : 'Generar Horarios'}</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center space-x-1 border-t border-slate-800/80 pt-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => onChangeTab('HORARIOS')}
            className={`flex items-center gap-2 py-2.5 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
              currentTab === 'HORARIOS'
                ? 'border-amber-400 text-amber-400 bg-slate-800/50 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Horarios & Formato Oficial SEP</span>
            {totalConflicts > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] bg-rose-500 text-white rounded-full font-bold">
                {totalConflicts}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('DOCENTES')}
            className={`flex items-center gap-2 py-2.5 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
              currentTab === 'DOCENTES'
                ? 'border-amber-400 text-amber-400 bg-slate-800/50 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Plantilla Docente & Disponibilidad</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('CARGA_ACADEMICA')}
            className={`flex items-center gap-2 py-2.5 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
              currentTab === 'CARGA_ACADEMICA'
                ? 'border-amber-400 text-amber-400 bg-slate-800/50 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Carga Académica por Grupo</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('MATERIAS')}
            className={`flex items-center gap-2 py-2.5 px-4 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
              currentTab === 'MATERIAS'
                ? 'border-amber-400 text-amber-400 bg-slate-800/50 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Catálogo de Asignaturas</span>
          </button>
        </div>
      </div>
    </header>
  );
};
