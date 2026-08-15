import React, { useState, useEffect } from 'react';
import { 
  Group, 
  Teacher, 
  Subject, 
  SubjectAssignment, 
  ScheduleCell, 
  SchoolInfo, 
  GeneratorOptions 
} from './types';
import { 
  INITIAL_GROUPS, 
  INITIAL_SUBJECTS, 
  INITIAL_TEACHERS, 
  INITIAL_ASSIGNMENTS, 
  INITIAL_SCHOOL_INFO, 
  STANDARD_TIME_SLOTS 
} from './data/initialData';
import { generateSchedules, detectConflicts } from './utils/schedulerEngine';
import { Navbar } from './components/Navbar';
import { ScheduleView } from './components/ScheduleView';
import { TeacherManager } from './components/TeacherManager';
import { AcademicLoadManager } from './components/AcademicLoadManager';
import { SubjectManager } from './components/SubjectManager';
import { SchedulerSettingsModal } from './components/SchedulerSettingsModal';
import { AIOptimizerModal } from './components/AIOptimizerModal';
import { GoogleDriveModal } from './components/GoogleDriveModal';
import { initAuth } from './services/firebaseAuth';
import { User } from 'firebase/auth';
import { Sparkles, CheckCircle2, RotateCcw, Shield } from 'lucide-react';

export default function App() {
  // State initialization with localStorage fallback
  const [schoolInfo, setSchoolInfo] = useState<SchoolInfo>(() => {
    const saved = localStorage.getItem('bmr_school_info_v2');
    return saved ? JSON.parse(saved) : INITIAL_SCHOOL_INFO;
  });

  const [teachers, setTeachers] = useState<Teacher[]>(() => {
    const saved = localStorage.getItem('bmr_teachers_2026_v4');
    return saved ? JSON.parse(saved) : INITIAL_TEACHERS;
  });

  const [groups, setGroups] = useState<Group[]>(() => {
    const saved = localStorage.getItem('bmr_groups_2026_v4');
    return saved ? JSON.parse(saved) : INITIAL_GROUPS;
  });

  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem('bmr_subjects_2026_v4');
    return saved ? JSON.parse(saved) : INITIAL_SUBJECTS;
  });

  const [assignments, setAssignments] = useState<SubjectAssignment[]>(() => {
    const saved = localStorage.getItem('bmr_assignments_2026_v4');
    return saved ? JSON.parse(saved) : INITIAL_ASSIGNMENTS;
  });

  const [generatorOptions, setGeneratorOptions] = useState<GeneratorOptions>({
    avoidTeacherDeadHours: true,
    maxConsecutiveHoursPerSubject: 1,
    distributeAcrossWeek: true,
    lockSpecialtyBlocks: true,
    lockMilitaryMorning: true,
    balanceMilitarySubjects: true,
    allowOvertimeIfNecessary: false
  });

  const [cells, setCells] = useState<ScheduleCell[]>(() => {
    const saved = localStorage.getItem('bmr_schedule_cells_v4');
    if (saved) return JSON.parse(saved);

    // If fresh, run generator immediately
    const generated = generateSchedules(
      INITIAL_GROUPS,
      INITIAL_SUBJECTS,
      INITIAL_TEACHERS,
      INITIAL_ASSIGNMENTS,
      {
        avoidTeacherDeadHours: true,
        maxConsecutiveHoursPerSubject: 1,
        distributeAcrossWeek: true,
        lockSpecialtyBlocks: true,
        lockMilitaryMorning: true,
        balanceMilitarySubjects: true,
        allowOvertimeIfNecessary: false
      },
      []
    );
    return generated.cells;
  });

  // UI and Integration state
  const [currentTab, setCurrentTab] = useState<'HORARIOS' | 'DOCENTES' | 'CARGA_ACADEMICA' | 'MATERIAS'>('HORARIOS');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAIAssistantModal, setShowAIAssistantModal] = useState(false);
  const [showGoogleDriveModal, setShowGoogleDriveModal] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Initialize Firebase Auth listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (user) => {
        setCurrentUser(user);
      },
      () => {
        setCurrentUser(null);
      }
    );
    return () => unsubscribe();
  }, []);

  // Persistence effects
  useEffect(() => {
    localStorage.setItem('bmr_teachers_2026_v4', JSON.stringify(teachers));
  }, [teachers]);

  useEffect(() => {
    localStorage.setItem('bmr_groups_2026_v4', JSON.stringify(groups));
  }, [groups]);

  useEffect(() => {
    localStorage.setItem('bmr_subjects_2026_v4', JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem('bmr_assignments_2026_v4', JSON.stringify(assignments));
  }, [assignments]);

  useEffect(() => {
    localStorage.setItem('bmr_schedule_cells_v4', JSON.stringify(cells));
  }, [cells]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Restore state from Google Drive backup
  const handleRestoreState = (state: {
    teachers: Teacher[];
    groups: Group[];
    subjects: Subject[];
    assignments: SubjectAssignment[];
    cells: ScheduleCell[];
  }) => {
    setTeachers(state.teachers);
    setGroups(state.groups);
    setSubjects(state.subjects);
    setAssignments(state.assignments);
    setCells(state.cells);
    showToast('¡Datos y horarios restaurados desde Google Drive!');
  };

  // Run the greedy & heuristic auto scheduler engine
  const handleAutoGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      try {
        const result = generateSchedules(
          groups,
          subjects,
          teachers,
          assignments,
          generatorOptions,
          []
        );

        setCells(result.cells);
        setIsGenerating(false);

        if (result.conflicts.length === 0) {
          showToast(`¡Horarios generados con éxito! Puntuación de calidad: ${result.stats.qualityScore}%`);
        } else {
          showToast(`Horarios generados (${result.stats.completionPercentage}% completado con ${result.conflicts.length} alertas).`);
        }
      } catch (err: any) {
        setIsGenerating(false);
        showToast(`Error al generar: ${err.message}`);
      }
    }, 250);
  };

  // Reset to initial official plantillas
  const handleResetToDefaults = () => {
    if (confirm('¿Restablecer toda la plantilla, asignaciones y horarios al estado oficial original de BMR 2026-2027?')) {
      localStorage.clear();
      setTeachers(INITIAL_TEACHERS);
      setGroups(INITIAL_GROUPS);
      setSubjects(INITIAL_SUBJECTS);
      setAssignments(INITIAL_ASSIGNMENTS);

      const generated = generateSchedules(
        INITIAL_GROUPS,
        INITIAL_SUBJECTS,
        INITIAL_TEACHERS,
        INITIAL_ASSIGNMENTS,
        generatorOptions,
        []
      );
      setCells(generated.cells);
      showToast('Se restablecieron los datos oficiales del Bachillerato Militarizado Reynosa.');
    }
  };

  // Teacher handlers
  const handleAddTeacher = (newTeacher: Teacher) => {
    setTeachers(prev => [...prev, newTeacher]);
    showToast(`Docente ${newTeacher.name} registrado.`);
  };

  const handleUpdateTeacher = (updated: Teacher) => {
    setTeachers(prev => prev.map(t => t.id === updated.id ? updated : t));
  };

  const handleDeleteTeacher = (teacherId: string) => {
    setTeachers(prev => prev.filter(t => t.id !== teacherId));
    setAssignments(prev => prev.filter(a => a.teacherId !== teacherId));
    setCells(prev => prev.filter(c => c.teacherId !== teacherId));
    showToast('Docente eliminado de la plantilla.');
  };

  // Subject handlers
  const handleAddSubject = (newSubject: Subject) => {
    setSubjects(prev => [...prev, newSubject]);
    showToast(`Asignatura ${newSubject.name} agregada.`);
  };

  const handleUpdateSubject = (updated: Subject) => {
    setSubjects(prev => prev.map(s => s.id === updated.id ? updated : s));
  };

  const handleDeleteSubject = (subjectId: string) => {
    setSubjects(prev => prev.filter(s => s.id !== subjectId));
    setAssignments(prev => prev.filter(a => a.subjectId !== subjectId));
    setCells(prev => prev.filter(c => c.subjectId !== subjectId));
    showToast('Asignatura eliminada.');
  };

  // Group handlers
  const handleAddGroup = (newGroup: Group) => {
    setGroups(prev => [...prev, newGroup]);
    showToast(`Grupo ${newGroup.name} creado.`);
  };

  const handleDeleteGroup = (groupId: string) => {
    setGroups(prev => prev.filter(g => g.id !== groupId));
    setAssignments(prev => prev.filter(a => a.groupId !== groupId));
    setCells(prev => prev.filter(c => c.groupId !== groupId));
    showToast('Grupo eliminado.');
  };

  const conflicts = detectConflicts(cells, teachers, groups, subjects, assignments);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Institutional Top Navbar */}
      <Navbar
        currentTab={currentTab}
        onChangeTab={setCurrentTab}
        schoolInfo={schoolInfo}
        currentUser={currentUser}
        onOpenGoogleDrive={() => setShowGoogleDriveModal(true)}
        onOpenSettings={() => setShowSettingsModal(true)}
        onOpenAIAssistant={() => setShowAIAssistantModal(true)}
        onAutoGenerate={handleAutoGenerate}
        isGenerating={isGenerating}
        totalConflicts={conflicts.filter(c => c.severity === 'CRITICAL').length}
      />

      {/* Main Content View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {currentTab === 'HORARIOS' && (
          <ScheduleView
            groups={groups}
            teachers={teachers}
            subjects={subjects}
            assignments={assignments}
            cells={cells}
            schoolInfo={schoolInfo}
            timeSlots={STANDARD_TIME_SLOTS}
            onUpdateCells={setCells}
            onRunAutoSchedule={handleAutoGenerate}
            onOpenGoogleDrive={() => setShowGoogleDriveModal(true)}
          />
        )}

        {currentTab === 'DOCENTES' && (
          <TeacherManager
            teachers={teachers}
            cells={cells}
            timeSlots={STANDARD_TIME_SLOTS}
            onAddTeacher={handleAddTeacher}
            onUpdateTeacher={handleUpdateTeacher}
            onDeleteTeacher={handleDeleteTeacher}
          />
        )}

        {currentTab === 'CARGA_ACADEMICA' && (
          <AcademicLoadManager
            groups={groups}
            subjects={subjects}
            teachers={teachers}
            assignments={assignments}
            onUpdateAssignments={setAssignments}
            onAddGroup={handleAddGroup}
            onDeleteGroup={handleDeleteGroup}
          />
        )}

        {currentTab === 'MATERIAS' && (
          <SubjectManager
            subjects={subjects}
            onAddSubject={handleAddSubject}
            onUpdateSubject={handleUpdateSubject}
            onDeleteSubject={handleDeleteSubject}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 px-4 text-center text-xs text-slate-500 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-amber-600" />
            <span className="font-semibold text-slate-700">
              {schoolInfo.institutionName} • Ciclo Escolar 2026 - 2027
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleResetToDefaults}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 transition-colors"
              title="Restablecer plantilla y horarios a los valores iniciales"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Restablecer Valores Oficiales
            </button>
            <span className="text-slate-300">|</span>
            <span className="font-medium text-slate-600">
              Clave C.C.T. {schoolInfo.cct}
            </span>
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-2 text-xs font-medium z-50 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Scheduler Heuristics Settings Modal */}
      {showSettingsModal && (
        <SchedulerSettingsModal
          options={generatorOptions}
          onChangeOptions={setGeneratorOptions}
          onClose={() => setShowSettingsModal(false)}
          onGenerateWithSettings={handleAutoGenerate}
        />
      )}

      {/* AI Assistant & Auditor Modal */}
      {showAIAssistantModal && (
        <AIOptimizerModal
          cells={cells}
          teachers={teachers}
          groups={groups}
          subjects={subjects}
          assignments={assignments}
          onClose={() => setShowAIAssistantModal(false)}
        />
      )}

      {/* Google Drive Integration & Sync Modal */}
      <GoogleDriveModal
        isOpen={showGoogleDriveModal}
        onClose={() => setShowGoogleDriveModal(false)}
        currentUser={currentUser}
        onAuthChange={setCurrentUser}
        groups={groups}
        teachers={teachers}
        subjects={subjects}
        assignments={assignments}
        cells={cells}
        schoolInfo={schoolInfo}
        onRestoreState={handleRestoreState}
        onShowToast={showToast}
      />
    </div>
  );
}
