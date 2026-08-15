import React, { useState } from 'react';
import { Group, Subject, SubjectAssignment, Teacher } from '../types';
import { Layers, Plus, Trash2, CheckCircle2, AlertCircle, RefreshCw, UserPlus } from 'lucide-react';

interface AcademicLoadManagerProps {
  groups: Group[];
  subjects: Subject[];
  teachers: Teacher[];
  assignments: SubjectAssignment[];
  onUpdateAssignments: (assignments: SubjectAssignment[]) => void;
  onAddGroup: (group: Group) => void;
  onDeleteGroup: (groupId: string) => void;
}

export const AcademicLoadManager: React.FC<AcademicLoadManagerProps> = ({
  groups,
  subjects,
  teachers,
  assignments,
  onUpdateAssignments,
  onAddGroup,
  onDeleteGroup
}) => {
  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id || 'bmr-101');
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupSemester, setNewGroupSemester] = useState<1 | 3 | 5>(1);

  const selectedGroup = groups.find(g => g.id === selectedGroupId) || groups[0];
  const teacherMap = new Map(teachers.map(t => [t.id, t]));
  const subjectMap = new Map(subjects.map(s => [s.id, s]));

  // Get subjects corresponding to selected group's semester
  const groupSubjects = subjects.filter(s => s.semester === selectedGroup?.semester);

  // Get current assignments for selected group
  const groupAssignments = assignments.filter(a => a.groupId === selectedGroupId);

  const handleTeacherChange = (subjectId: string, teacherId: string, weeklyHours: number) => {
    const existingIndex = assignments.findIndex(
      a => a.groupId === selectedGroupId && a.subjectId === subjectId
    );

    let updated: SubjectAssignment[];
    if (existingIndex >= 0) {
      updated = [...assignments];
      updated[existingIndex] = {
        ...updated[existingIndex],
        teacherId,
        weeklyHours
      };
    } else {
      updated = [
        ...assignments,
        {
          id: `asg-${selectedGroupId}-${subjectId}`,
          groupId: selectedGroupId,
          subjectId,
          teacherId,
          weeklyHours
        }
      ];
    }
    onUpdateAssignments(updated);
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    const newGroup: Group = {
      id: `bmr-custom-${Date.now()}`,
      name: newGroupName.trim(),
      semester: newGroupSemester,
      shift: 'MATUTINO',
      classroom: `Aula ${newGroupName.trim()}`
    };

    onAddGroup(newGroup);
    setSelectedGroupId(newGroup.id);
    setNewGroupName('');
  };

  const totalAssignedHours = groupAssignments.reduce((acc, a) => acc + a.weeklyHours, 0);
  const totalSubjectHours = groupSubjects.reduce((acc, s) => acc + s.weeklyHours, 0);

  return (
    <div className="space-y-6">
      {/* Top Group Selector Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <span className="text-xs font-bold text-slate-500 uppercase mr-2">Grupo:</span>
          {groups.map(group => (
            <button
              key={group.id}
              type="button"
              onClick={() => setSelectedGroupId(group.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedGroupId === group.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {group.name} ({group.semester}°)
            </button>
          ))}
        </div>

        {/* Quick Add Group */}
        <form onSubmit={handleCreateGroup} className="flex items-center gap-2 w-full md:w-auto">
          <input
            type="text"
            placeholder="Nuevo Grupo (ej. BMR-104)"
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
            className="p-1.5 text-xs border border-slate-300 rounded-lg w-36"
          />
          <select
            value={newGroupSemester}
            onChange={(e) => setNewGroupSemester(Number(e.target.value) as any)}
            className="p-1.5 text-xs border border-slate-300 rounded-lg"
          >
            <option value={1}>1°</option>
            <option value={3}>3°</option>
            <option value={5}>5°</option>
          </select>
          <button
            type="submit"
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-medium inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Agregar
          </button>
        </form>
      </div>

      {/* Selected Group Header & Status */}
      {selectedGroup && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-200 gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">
                  Carga Académica: {selectedGroup.name}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
                  Semestre {selectedGroup.semester}°
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                  Turno {selectedGroup.shift}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Asigne los docentes titulares para cada una de las materias correspondientes a la malla curricular.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-xs text-slate-500 font-medium">Horas Curriculares:</span>
                <div className="text-sm font-bold text-slate-900">
                  {totalAssignedHours} / {totalSubjectHours} hrs semanales
                </div>
              </div>

              {groups.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`¿Eliminar grupo ${selectedGroup.name}?`)) {
                      onDeleteGroup(selectedGroup.id);
                      setSelectedGroupId(groups.find(g => g.id !== selectedGroup.id)?.id || '');
                    }
                  }}
                  className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  title="Eliminar este grupo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Table of subjects for this group */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                  <th className="p-3">Clave</th>
                  <th className="p-3">Asignatura</th>
                  <th className="p-3">Tipo / Categoría</th>
                  <th className="p-3 text-center">Horas / Sem</th>
                  <th className="p-3">Docente Titular Asignado</th>
                  <th className="p-3 text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {groupSubjects.map(subject => {
                  const currentAsg = groupAssignments.find(a => a.subjectId === subject.id);
                  const assignedTeacherId = currentAsg?.teacherId || '';
                  const assignedTeacher = teacherMap.get(assignedTeacherId);

                  return (
                    <tr key={subject.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="p-3 font-mono font-bold text-slate-600">
                        {subject.code}
                      </td>
                      <td className="p-3 font-medium text-slate-900">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: subject.textColor || '#3B82F6' }}
                          />
                          <span>{subject.name}</span>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-slate-100 text-slate-700">
                          {subject.category}
                        </span>
                      </td>
                      <td className="p-3 text-center font-bold text-slate-800">
                        {subject.weeklyHours} hrs
                      </td>
                      <td className="p-3">
                        <select
                          value={assignedTeacherId}
                          onChange={(e) => handleTeacherChange(subject.id, e.target.value, subject.weeklyHours)}
                          className={`w-full max-w-sm p-2 text-xs border rounded-lg transition-colors ${
                            assignedTeacherId
                              ? 'border-slate-300 bg-white text-slate-900'
                              : 'border-amber-300 bg-amber-50 text-amber-800'
                          }`}
                        >
                          <option value="">-- Seleccionar Docente --</option>
                          {teachers.map(teacher => (
                            <option key={teacher.id} value={teacher.id}>
                              {teacher.title} {teacher.name} ({teacher.role})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3 text-center">
                        {assignedTeacherId ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold text-[11px]">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Asignada
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-600 font-semibold text-[11px]">
                            <AlertCircle className="w-3.5 h-3.5" /> Pendiente
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
