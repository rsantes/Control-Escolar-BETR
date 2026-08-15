import React, { useState } from 'react';
import { Teacher, ScheduleCell, TimeSlot, DayOfWeek } from '../types';
import { AvailabilityMatrix } from './AvailabilityMatrix';
import { UserCheck, Plus, Search, Edit3, Trash2, Calendar, Clock, DollarSign, Award, X, Check, Building, Users } from 'lucide-react';
import { TEACHING_SLOT_IDS, INITIAL_ADMINISTRATIVE_STAFF, AdministrativeStaff } from '../data/initialData';

interface TeacherManagerProps {
  teachers: Teacher[];
  cells: ScheduleCell[];
  timeSlots: TimeSlot[];
  onAddTeacher: (teacher: Teacher) => void;
  onUpdateTeacher: (teacher: Teacher) => void;
  onDeleteTeacher: (teacherId: string) => void;
}

export const TeacherManager: React.FC<TeacherManagerProps> = ({
  teachers,
  cells,
  timeSlots,
  onAddTeacher,
  onUpdateTeacher,
  onDeleteTeacher
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'DOCENTES' | 'ADMINISTRATIVOS'>('DOCENTES');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTeacherForAvail, setSelectedTeacherForAvail] = useState<Teacher | null>(null);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // New Teacher Form State
  const [formData, setFormData] = useState<Partial<Teacher>>({
    title: 'Lic.',
    name: '',
    rfc: '',
    curp: '',
    role: 'Docente',
    monthlySalary: 9600,
    maxWeeklyHours: 20,
    color: '#3B82F6'
  });

  const filteredTeachers = teachers.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.rfc.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredStaff = INITIAL_ADMINISTRATIVE_STAFF.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTeacherAssignedHours = (teacherId: string) => {
    return cells.filter(c => c.teacherId === teacherId && c.subjectId).length;
  };

  const handleSaveTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) return;

    if (isAddingNew) {
      const newTeacher: Teacher = {
        id: `t-custom-${Date.now()}`,
        rfc: formData.rfc || 'XAXX010101000',
        curp: formData.curp || 'XAXX010101XXXXXX00',
        name: formData.name.trim(),
        title: formData.title || 'Prof.',
        role: formData.role || 'Docente',
        monthlySalary: Number(formData.monthlySalary) || 9600,
        maxWeeklyHours: Number(formData.maxWeeklyHours) || 20,
        availability: {
          LUNES: [...TEACHING_SLOT_IDS],
          MARTES: [...TEACHING_SLOT_IDS],
          MIERCOLES: [...TEACHING_SLOT_IDS],
          JUEVES: [...TEACHING_SLOT_IDS],
          VIERNES: [...TEACHING_SLOT_IDS]
        },
        color: formData.color || '#6366F1'
      };
      onAddTeacher(newTeacher);
      setIsAddingNew(false);
    } else if (editingTeacher) {
      const updated: Teacher = {
        ...editingTeacher,
        name: formData.name?.trim() || editingTeacher.name,
        title: formData.title || editingTeacher.title,
        rfc: formData.rfc || editingTeacher.rfc,
        curp: formData.curp || editingTeacher.curp,
        role: formData.role || editingTeacher.role,
        monthlySalary: Number(formData.monthlySalary) || editingTeacher.monthlySalary,
        maxWeeklyHours: Number(formData.maxWeeklyHours) || editingTeacher.maxWeeklyHours,
        color: formData.color || editingTeacher.color
      };
      onUpdateTeacher(updated);
      setEditingTeacher(null);
    }

    setFormData({
      title: 'Lic.',
      name: '',
      rfc: '',
      curp: '',
      role: 'Docente',
      monthlySalary: 9600,
      maxWeeklyHours: 20,
      color: '#3B82F6'
    });
  };

  const startEdit = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setFormData({
      title: teacher.title,
      name: teacher.name,
      rfc: teacher.rfc,
      curp: teacher.curp,
      role: teacher.role,
      monthlySalary: teacher.monthlySalary,
      maxWeeklyHours: teacher.maxWeeklyHours,
      color: teacher.color
    });
    setIsAddingNew(false);
  };

  const totalAssignedStaffHours = teachers.reduce((acc, t) => acc + getTeacherAssignedHours(t.id), 0);
  const totalSalaries = teachers.reduce((acc, t) => acc + (t.monthlySalary || 0), 0);

  return (
    <div className="space-y-6">
      {/* Top Header & Summary metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-indigo-50 text-indigo-700 rounded-lg">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Total Docentes Activos</p>
            <h3 className="text-xl font-bold text-slate-800">{teachers.length} docentes</h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-700 rounded-lg">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Horas Impartidas / Semana</p>
            <h3 className="text-xl font-bold text-slate-800">{totalAssignedStaffHours} hrs frente a grupo</h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-amber-50 text-amber-700 rounded-lg">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Proyección Nómina Docente</p>
            <h3 className="text-xl font-bold text-slate-800">${totalSalaries.toLocaleString('es-MX')} MXN</h3>
          </div>
        </div>
      </div>

      {/* Sub tabs: Docentes vs Administrativos */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveSubTab('DOCENTES')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors ${
            activeSubTab === 'DOCENTES'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Users className="w-4 h-4" /> Personal Docente e Instructores ({teachers.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('ADMINISTRATIVOS')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors ${
            activeSubTab === 'ADMINISTRATIVOS'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Building className="w-4 h-4" /> Personal Directivo, Administrativo y de Apoyo ({INITIAL_ADMINISTRATIVE_STAFF.length})
        </button>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={activeSubTab === 'DOCENTES' ? "Buscar docente por nombre, RFC o materia..." : "Buscar puesto o empleado..."}
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {activeSubTab === 'DOCENTES' && (
          <button
            type="button"
            onClick={() => {
              setIsAddingNew(true);
              setEditingTeacher(null);
              setFormData({
                title: 'Lic.',
                name: '',
                rfc: '',
                curp: '',
                role: 'Docente de Asignatura',
                monthlySalary: 9600,
                maxWeeklyHours: 20,
                color: '#3B82F6'
              });
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" /> Registrar Nuevo Docente
          </button>
        )}
      </div>

      {activeSubTab === 'DOCENTES' ? (
        /* Teachers Table */
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                  <th className="p-3">Docente</th>
                  <th className="p-3">RFC / CURP</th>
                  <th className="p-3">Función / Puesto</th>
                  <th className="p-3 text-center">Carga Horaria</th>
                  <th className="p-3 text-center">Disponibilidad</th>
                  <th className="p-3 text-right">Sueldo Estimado</th>
                  <th className="p-3 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTeachers.map(teacher => {
                  const assigned = getTeacherAssignedHours(teacher.id);
                  const max = teacher.maxWeeklyHours || 20;
                  const percent = Math.min(100, Math.round((assigned / max) * 100));

                  let statusBadge = (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                      {assigned} / {max} hrs
                    </span>
                  );

                  if (assigned > max) {
                    statusBadge = (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-100 text-rose-800">
                        Sobrecarga ({assigned} / {max} hrs)
                      </span>
                    );
                  } else if (assigned === 0 && teacher.id !== 't-vacante') {
                    statusBadge = (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">
                        Sin Carga (0 hrs)
                      </span>
                    );
                  }

                  return (
                    <tr key={teacher.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-3 font-medium text-slate-800">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: teacher.color }}
                          />
                          <div>
                            <span className="font-semibold text-slate-900">
                              {teacher.title} {teacher.name}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 font-mono text-[11px] text-slate-600">
                        <div>{teacher.rfc || '—'}</div>
                        <div className="text-[10px] text-slate-400">{teacher.curp || ''}</div>
                      </td>
                      <td className="p-3 text-slate-600 max-w-xs truncate">
                        {teacher.role}
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex flex-col items-center gap-1">
                          {statusBadge}
                          <div className="w-24 bg-slate-200 h-1.5 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${
                                assigned > max ? 'bg-rose-500' : 'bg-emerald-500'
                              }`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => setSelectedTeacherForAvail(teacher)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium text-[11px] transition-colors"
                        >
                          <Calendar className="w-3 h-3 text-indigo-600" /> Horarios
                        </button>
                      </td>
                      <td className="p-3 text-right font-medium text-slate-700">
                        {teacher.monthlySalary ? `$${teacher.monthlySalary.toLocaleString('es-MX')}` : '—'}
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(teacher)}
                            title="Editar Docente"
                            className="p-1 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {teacher.id !== 't-vacante' && (
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm(`¿Eliminar docente ${teacher.name}?`)) {
                                  onDeleteTeacher(teacher.id);
                                }
                              }}
                              title="Eliminar Docente"
                              className="p-1 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Administrative Staff Table */
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                  <th className="p-3">Nombre</th>
                  <th className="p-3">Cargo / Puesto</th>
                  <th className="p-3">Categoría</th>
                  <th className="p-3 text-center">Jornada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStaff.map(staff => (
                  <tr key={staff.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-3 font-semibold text-slate-900">
                      {staff.name}
                    </td>
                    <td className="p-3 text-slate-700 font-medium">
                      {staff.role}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        staff.type === 'DIRECTIVO' 
                          ? 'bg-blue-100 text-blue-800' 
                          : staff.type === 'ADMINISTRATIVO' 
                          ? 'bg-purple-100 text-purple-800' 
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {staff.type}
                      </span>
                    </td>
                    <td className="p-3 text-center text-slate-600 font-medium">
                      {staff.scheduleType}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal for Add / Edit Teacher */}
      {(isAddingNew || editingTeacher) && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-slate-900 text-base">
                {isAddingNew ? 'Registrar Nuevo Docente' : `Editar Docente: ${editingTeacher?.name}`}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsAddingNew(false);
                  setEditingTeacher(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTeacher} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Título / Grado</label>
                  <select
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full p-2 text-xs border border-slate-300 rounded-lg"
                  >
                    <option value="Lic.">Lic.</option>
                    <option value="Ing.">Ing.</option>
                    <option value="Bióloga">Bióloga</option>
                    <option value="Biólogo">Biólogo</option>
                    <option value="Mtro.">Mtro.</option>
                    <option value="Mtra.">Mtra.</option>
                    <option value="Dr.">Dr.</option>
                    <option value="Sgto 1/o.">Sgto 1/o.</option>
                    <option value="Capitán 1/o.">Capitán 1/o.</option>
                    <option value="Técnico">Técnico</option>
                    <option value="Prof.">Prof.</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre Completo *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ej. Juan Pérez González"
                    className="w-full p-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">RFC</label>
                  <input
                    type="text"
                    value={formData.rfc}
                    onChange={(e) => setFormData({ ...formData, rfc: e.target.value.toUpperCase() })}
                    placeholder="GARY840902186"
                    className="w-full p-2 text-xs border border-slate-300 rounded-lg font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">CURP</label>
                  <input
                    type="text"
                    value={formData.curp}
                    onChange={(e) => setFormData({ ...formData, curp: e.target.value.toUpperCase() })}
                    placeholder="GARY840902MTSTYSO1"
                    className="w-full p-2 text-xs border border-slate-300 rounded-lg font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Puesto / Función Institucional</label>
                <input
                  type="text"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  placeholder="Docente de Inglés / Asignatura Militar"
                  className="w-full p-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Max Horas / Sem</label>
                  <input
                    type="number"
                    min={1}
                    max={48}
                    value={formData.maxWeeklyHours}
                    onChange={(e) => setFormData({ ...formData, maxWeeklyHours: Number(e.target.value) })}
                    className="w-full p-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Sueldo Mensual ($)</label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={formData.monthlySalary}
                    onChange={(e) => setFormData({ ...formData, monthlySalary: Number(e.target.value) })}
                    className="w-full p-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Color Identificador</label>
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="w-full h-8 p-0.5 border border-slate-300 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingNew(false);
                    setEditingTeacher(null);
                  }}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs"
                >
                  {isAddingNew ? 'Guardar Docente' : 'Actualizar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal for Teacher Availability Grid */}
      {selectedTeacherForAvail && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-slate-900 text-base">
                Disponibilidad Horaria: {selectedTeacherForAvail.title} {selectedTeacherForAvail.name}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedTeacherForAvail(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <AvailabilityMatrix
              teacher={selectedTeacherForAvail}
              timeSlots={timeSlots}
              onSave={(updatedAvail) => {
                const updated: Teacher = {
                  ...selectedTeacherForAvail,
                  availability: updatedAvail
                };
                onUpdateTeacher(updated);
                setSelectedTeacherForAvail(updated);
              }}
            />

            <div className="flex justify-end pt-4 mt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setSelectedTeacherForAvail(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs"
              >
                Cerrar y Aplicar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
