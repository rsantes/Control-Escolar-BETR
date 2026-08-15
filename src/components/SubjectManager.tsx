import React, { useState } from 'react';
import { Subject, SubjectCategory } from '../types';
import { BookOpen, Plus, Search, Edit3, Trash2, Shield, Laptop, Heart, Users, X } from 'lucide-react';

interface SubjectManagerProps {
  subjects: Subject[];
  onAddSubject: (subject: Subject) => void;
  onUpdateSubject: (subject: Subject) => void;
  onDeleteSubject: (subjectId: string) => void;
}

export const SubjectManager: React.FC<SubjectManagerProps> = ({
  subjects,
  onAddSubject,
  onUpdateSubject,
  onDeleteSubject
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSemester, setSelectedSemester] = useState<number | 'ALL'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<SubjectCategory | 'ALL'>('ALL');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  const [formData, setFormData] = useState<Partial<Subject>>({
    code: '',
    name: '',
    semester: 1,
    category: 'ACADEMICA',
    weeklyHours: 4,
    color: '#DBEAFE',
    textColor: '#1E40AF',
    roomType: 'AULA'
  });

  const filtered = subjects.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSem = selectedSemester === 'ALL' || s.semester === selectedSemester;
    const matchesCat = selectedCategory === 'ALL' || s.category === selectedCategory;
    return matchesSearch && matchesSem && matchesCat;
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) return;

    if (isAddingNew) {
      const newSubject: Subject = {
        id: `sub-${Date.now()}`,
        code: formData.code?.trim() || `MAT-${Date.now().toString().slice(-4)}`,
        name: formData.name.trim(),
        semester: Number(formData.semester) as 1 | 3 | 5,
        category: formData.category || 'ACADEMICA',
        weeklyHours: Number(formData.weeklyHours) || 3,
        color: formData.color || '#DBEAFE',
        textColor: formData.textColor || '#1E40AF',
        roomType: formData.roomType || 'AULA'
      };
      onAddSubject(newSubject);
      setIsAddingNew(false);
    } else if (editingSubject) {
      const updated: Subject = {
        ...editingSubject,
        code: formData.code?.trim() || editingSubject.code,
        name: formData.name?.trim() || editingSubject.name,
        semester: Number(formData.semester) as 1 | 3 | 5,
        category: formData.category || editingSubject.category,
        weeklyHours: Number(formData.weeklyHours) || editingSubject.weeklyHours,
        color: formData.color || editingSubject.color,
        textColor: formData.textColor || editingSubject.textColor,
        roomType: formData.roomType || editingSubject.roomType
      };
      onUpdateSubject(updated);
      setEditingSubject(null);
    }

    setFormData({
      code: '',
      name: '',
      semester: 1,
      category: 'ACADEMICA',
      weeklyHours: 4,
      color: '#DBEAFE',
      textColor: '#1E40AF',
      roomType: 'AULA'
    });
  };

  const getCategoryIcon = (category: SubjectCategory) => {
    switch (category) {
      case 'MILITAR':
        return <Shield className="w-4 h-4 text-slate-700" />;
      case 'ESPECIALIDAD':
        return <Laptop className="w-4 h-4 text-purple-700" />;
      case 'SOCIOEMOCIONAL':
        return <Heart className="w-4 h-4 text-rose-600" />;
      case 'TUTORIA':
        return <Users className="w-4 h-4 text-amber-600" />;
      default:
        return <BookOpen className="w-4 h-4 text-blue-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nombre o clave..."
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))}
            className="p-2 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value="ALL">Todos los Semestres</option>
            <option value={1}>1er Semestre</option>
            <option value={3}>3er Semestre</option>
            <option value={5}>5º Semestre</option>
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as any)}
            className="p-2 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value="ALL">Todas las Categorías</option>
            <option value="ACADEMICA">Académicas</option>
            <option value="MILITAR">Militares</option>
            <option value="ESPECIALIDAD">Especialidades</option>
            <option value="SOCIOEMOCIONAL">Socioemocionales</option>
            <option value="TUTORIA">Tutorías</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsAddingNew(true);
            setEditingSubject(null);
            setFormData({
              code: '',
              name: '',
              semester: 1,
              category: 'ACADEMICA',
              weeklyHours: 4,
              color: '#DBEAFE',
              textColor: '#1E40AF',
              roomType: 'AULA'
            });
          }}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" /> Agregar Materia
        </button>
      </div>

      {/* Grid of Subjects */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(subject => (
          <div
            key={subject.id}
            className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 flex flex-col justify-between hover:shadow-md transition-shadow"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700">
                  {subject.code}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  Semestre {subject.semester}°
                </span>
              </div>

              <div
                className="p-3 rounded-lg border border-slate-200/80 mb-3"
                style={{ backgroundColor: subject.color }}
              >
                <div className="flex items-center gap-2 mb-1">
                  {getCategoryIcon(subject.category)}
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                    {subject.category}
                  </span>
                </div>
                <h4
                  className="font-bold text-sm leading-snug"
                  style={{ color: subject.textColor || '#0f172a' }}
                >
                  {subject.name}
                </h4>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-600">
              <div className="flex items-center gap-3">
                <span className="font-semibold text-slate-800">
                  {subject.weeklyHours} hrs/semana
                </span>
                <span className="text-slate-400">•</span>
                <span className="capitalize text-slate-500">
                  {subject.roomType || 'Aula'}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingSubject(subject);
                    setFormData({
                      code: subject.code,
                      name: subject.name,
                      semester: subject.semester,
                      category: subject.category,
                      weeklyHours: subject.weeklyHours,
                      color: subject.color,
                      textColor: subject.textColor,
                      roomType: subject.roomType
                    });
                    setIsAddingNew(false);
                  }}
                  className="p-1 text-slate-400 hover:text-indigo-600 rounded-md transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`¿Eliminar la materia ${subject.name}?`)) {
                      onDeleteSubject(subject.id);
                    }
                  }}
                  className="p-1 text-slate-400 hover:text-rose-600 rounded-md transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {(isAddingNew || editingSubject) && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-slate-900 text-base">
                {isAddingNew ? 'Nueva Materia del Plan de Estudios' : `Editar Materia: ${editingSubject?.name}`}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsAddingNew(false);
                  setEditingSubject(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Clave / Código</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="LENG-1"
                    className="w-full p-2 text-xs border border-slate-300 rounded-lg uppercase"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre de la Asignatura *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Pensamiento Matemático I"
                    className="w-full p-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Semestre</label>
                  <select
                    value={formData.semester}
                    onChange={(e) => setFormData({ ...formData, semester: Number(e.target.value) as any })}
                    className="w-full p-2 text-xs border border-slate-300 rounded-lg"
                  >
                    <option value={1}>1er Semestre</option>
                    <option value={3}>3er Semestre</option>
                    <option value={5}>5º Semestre</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Categoría</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full p-2 text-xs border border-slate-300 rounded-lg"
                  >
                    <option value="ACADEMICA">Académica</option>
                    <option value="MILITAR">Militar</option>
                    <option value="ESPECIALIDAD">Especialidad</option>
                    <option value="SOCIOEMOCIONAL">Socioemocional</option>
                    <option value="TUTORIA">Tutoría</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Horas / Sem</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={formData.weeklyHours}
                    onChange={(e) => setFormData({ ...formData, weeklyHours: Number(e.target.value) })}
                    className="w-full p-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Instalación / Espacio</label>
                  <select
                    value={formData.roomType}
                    onChange={(e) => setFormData({ ...formData, roomType: e.target.value as any })}
                    className="w-full p-2 text-xs border border-slate-300 rounded-lg"
                  >
                    <option value="AULA">Aula Regular</option>
                    <option value="PATIO">Patio / Cancha Cívico-Militar</option>
                    <option value="PISTA">Pista de Adiestramiento</option>
                    <option value="LAB_COMPUTO">Laboratorio de Cómputo</option>
                    <option value="TALLER_ELEC">Taller de Electrónica</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Color de Fondo en Horario</label>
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
                    setEditingSubject(null);
                  }}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs"
                >
                  {isAddingNew ? 'Guardar Materia' : 'Actualizar Materia'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
