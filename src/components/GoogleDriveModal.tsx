import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  Cloud,
  CloudUpload,
  CloudDownload,
  FolderPlus,
  Trash2,
  ExternalLink,
  RefreshCw,
  X,
  FileSpreadsheet,
  FileText,
  Database,
  CheckCircle2,
  AlertTriangle,
  LogOut,
  FolderOpen
} from 'lucide-react';
import {
  googleSignIn,
  logoutGoogle,
  getAccessToken
} from '../services/firebaseAuth';
import {
  DriveFile,
  getOrCreateAppFolder,
  listDriveFiles,
  uploadJsonBackup,
  uploadBlobFile,
  getFileContent,
  deleteDriveFile,
  APP_FOLDER_NAME
} from '../services/googleDriveService';
import {
  generateAllGroupsPdfBlob,
  generateScheduleXlsxBlob
} from '../utils/exportUtils';
import {
  Group,
  ScheduleCell,
  SchoolInfo,
  Subject,
  SubjectAssignment,
  Teacher
} from '../types';

interface GoogleDriveModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onAuthChange: (user: User | null) => void;
  // Current app state to backup/export
  groups: Group[];
  teachers: Teacher[];
  subjects: Subject[];
  assignments: SubjectAssignment[];
  cells: ScheduleCell[];
  schoolInfo: SchoolInfo;
  onRestoreState: (state: {
    teachers: Teacher[];
    groups: Group[];
    subjects: Subject[];
    assignments: SubjectAssignment[];
    cells: ScheduleCell[];
  }) => void;
  onShowToast: (message: string) => void;
}

export const GoogleDriveModal: React.FC<GoogleDriveModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onAuthChange,
  groups,
  teachers,
  subjects,
  assignments,
  cells,
  schoolInfo,
  onRestoreState,
  onShowToast
}) => {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isSaving, setIsSaving] = useState<'json' | 'pdf' | 'xlsx' | null>(null);
  const [driveFiles, setDriveFiles] = useState<DriveFile[]>([]);
  const [folderId, setFolderId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Destructive action confirmation dialog state
  const [fileToDelete, setFileToDelete] = useState<DriveFile | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Restore confirmation dialog state
  const [fileToRestore, setFileToRestore] = useState<DriveFile | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);

  // Load files when modal opens or user logs in
  useEffect(() => {
    if (isOpen && currentUser) {
      loadDriveFiles();
    }
  }, [isOpen, currentUser]);

  const loadDriveFiles = async () => {
    setErrorMsg(null);
    setIsLoadingFiles(true);
    try {
      const token = await getAccessToken();
      if (!token) {
        throw new Error('No hay sesión activa de Google Drive.');
      }

      // Find or create the dedicated folder
      const fId = await getOrCreateAppFolder(token);
      setFolderId(fId);

      // List files in folder
      const files = await listDriveFiles(token, fId);
      setDriveFiles(files);
    } catch (err: any) {
      console.error('Error loading files:', err);
      setErrorMsg(err.message || 'Error al conectar con Google Drive');
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setErrorMsg(null);
    try {
      const res = await googleSignIn();
      if (res?.user) {
        onAuthChange(res.user);
        onShowToast(`Conectado a Google Drive como ${res.user.displayName || res.user.email}`);
        await loadDriveFiles();
      }
    } catch (err: any) {
      console.error('Sign in error:', err);
      setErrorMsg(err.message || 'No se pudo completar el inicio de sesión con Google');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logoutGoogle();
      onAuthChange(null);
      setDriveFiles([]);
      setFolderId(null);
      onShowToast('Sesión de Google Drive cerrada.');
    } catch (err: any) {
      console.error('Logout error:', err);
    }
  };

  // Upload Complete JSON Snapshot
  const handleSaveJsonBackup = async () => {
    setIsSaving('json');
    setErrorMsg(null);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Inicie sesión en Google Drive primero.');

      const dateStr = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const fileName = `Respaldo_Horarios_BMR_${dateStr}.json`;

      const backupPayload = {
        app: 'BMR Horarios Escolares',
        version: '2026-2027',
        timestamp: new Date().toISOString(),
        schoolInfo,
        teachers,
        groups,
        subjects,
        assignments,
        cells
      };

      await uploadJsonBackup(token, fileName, backupPayload, folderId || undefined);
      onShowToast(`Respaldo guardado exitosamente en Google Drive: ${fileName}`);
      await loadDriveFiles();
    } catch (err: any) {
      console.error('Save error:', err);
      setErrorMsg(err.message || 'Error al guardar respaldo');
    } finally {
      setIsSaving(null);
    }
  };

  // Upload PDF Schedule to Drive
  const handleSavePdf = async () => {
    setIsSaving('pdf');
    setErrorMsg(null);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Inicie sesión en Google Drive primero.');

      const pdfBlob = generateAllGroupsPdfBlob(groups, cells, subjects, teachers, schoolInfo);
      const dateStr = new Date().toISOString().slice(0, 10);
      const fileName = `Horarios_Oficiales_BMR_${schoolInfo.cycle.replace(/\s+/g, '_')}_${dateStr}.pdf`;

      await uploadBlobFile(token, fileName, pdfBlob, 'application/pdf', folderId || undefined);
      onShowToast(`Documento PDF subido a Google Drive: ${fileName}`);
      await loadDriveFiles();
    } catch (err: any) {
      console.error('PDF upload error:', err);
      setErrorMsg(err.message || 'Error al subir PDF a Google Drive');
    } finally {
      setIsSaving(null);
    }
  };

  // Upload Excel Schedule to Drive
  const handleSaveXlsx = async () => {
    setIsSaving('xlsx');
    setErrorMsg(null);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Inicie sesión en Google Drive primero.');

      const xlsxBlob = generateScheduleXlsxBlob(groups, teachers, subjects, cells, schoolInfo);
      const dateStr = new Date().toISOString().slice(0, 10);
      const fileName = `Plantilla_Horarios_BMR_${schoolInfo.cycle.replace(/\s+/g, '_')}_${dateStr}.xlsx`;

      await uploadBlobFile(
        token,
        fileName,
        xlsxBlob,
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        folderId || undefined
      );
      onShowToast(`Archivo Excel subido a Google Drive: ${fileName}`);
      await loadDriveFiles();
    } catch (err: any) {
      console.error('Excel upload error:', err);
      setErrorMsg(err.message || 'Error al subir Excel a Google Drive');
    } finally {
      setIsSaving(null);
    }
  };

  // Confirm and execute delete file
  const confirmDeleteFile = async () => {
    if (!fileToDelete) return;
    setIsDeleting(true);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Inicie sesión en Google Drive primero.');

      await deleteDriveFile(token, fileToDelete.id);
      onShowToast(`Archivo eliminado de Google Drive: ${fileToDelete.name}`);
      setFileToDelete(null);
      await loadDriveFiles();
    } catch (err: any) {
      console.error('Delete error:', err);
      setErrorMsg(err.message || 'Error al eliminar archivo');
    } finally {
      setIsDeleting(false);
    }
  };

  // Confirm and execute restore backup
  const confirmRestoreFile = async () => {
    if (!fileToRestore) return;
    setIsRestoring(true);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Inicie sesión en Google Drive primero.');

      const data = await getFileContent(token, fileToRestore.id);
      if (!data || !data.teachers || !data.groups || !data.cells) {
        throw new Error('El archivo seleccionado no tiene una estructura de respaldo válida.');
      }

      onRestoreState({
        teachers: data.teachers,
        groups: data.groups,
        subjects: data.subjects,
        assignments: data.assignments,
        cells: data.cells
      });

      onShowToast(`Respaldo restaurado con éxito desde "${fileToRestore.name}".`);
      setFileToRestore(null);
      onClose();
    } catch (err: any) {
      console.error('Restore error:', err);
      setErrorMsg(err.message || 'Error al restaurar archivo');
    } finally {
      setIsRestoring(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-3xl w-full overflow-hidden my-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-400/40 flex items-center justify-center text-blue-300 shadow-inner">
              <Cloud className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Sincronización con Google Drive
              </h2>
              <p className="text-xs text-slate-300">
                Almacenamiento seguro en la nube, respaldos completos y exportación oficial
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Error Message */}
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-rose-800 text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Account Status / Sign in Card */}
          {!currentUser ? (
            <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto shadow-xs">
                <CloudUpload className="w-6 h-6" />
              </div>
              <div className="max-w-md mx-auto">
                <h3 className="text-sm font-bold text-slate-900">
                  Conecta tu cuenta de Google
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Guarda automáticamente tus horarios oficiales SEP, respaldos de plantilla docente y descárgalos en cualquier momento con permiso del usuario.
                </p>
              </div>

              {/* Official Google Sign In Button */}
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={isSigningIn}
                  className="inline-flex items-center gap-3 px-5 py-2.5 bg-white hover:bg-slate-50 active:bg-slate-100 border border-slate-300 rounded-xl shadow-xs text-xs font-semibold text-slate-700 transition-all hover:shadow-md cursor-pointer disabled:opacity-60"
                >
                  <svg className="w-4 h-4" viewBox="0 0 48 48">
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </svg>
                  <span>{isSigningIn ? 'Iniciando sesión...' : 'Iniciar sesión con Google'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Connected User Banner */}
              <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt={currentUser.displayName || 'Google User'}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full border border-emerald-300"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm">
                      {(currentUser.displayName || currentUser.email || 'U')[0].toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        {currentUser.displayName || 'Usuario de Google'}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold bg-emerald-100 text-emerald-800 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> Conectado
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">{currentUser.email}</p>
                    <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <FolderOpen className="w-3 h-3 text-amber-600" />
                      Carpeta destino: <span className="font-semibold text-slate-700">{APP_FOLDER_NAME}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-600 hover:bg-white border border-slate-200 rounded-lg transition-colors shadow-2xs"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Desconectar</span>
                </button>
              </div>

              {/* Quick Actions to Save to Drive */}
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">
                  Acciones Rápidas en Google Drive
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* JSON Backup Button */}
                  <button
                    type="button"
                    onClick={handleSaveJsonBackup}
                    disabled={isSaving !== null}
                    className="p-3.5 bg-indigo-50/70 hover:bg-indigo-50 border border-indigo-200 rounded-xl text-left transition-all hover:shadow-xs group disabled:opacity-50"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                        <Database className="w-4 h-4" />
                      </div>
                      <CloudUpload className="w-4 h-4 text-indigo-500 group-hover:scale-110 transition-transform" />
                    </div>
                    <p className="font-bold text-xs text-indigo-950 mt-2.5">
                      {isSaving === 'json' ? 'Guardando...' : 'Guardar Respaldo'}
                    </p>
                    <p className="text-[10px] text-indigo-700 mt-0.5">
                      Copia completa de docentes, materias y horarios (.json)
                    </p>
                  </button>

                  {/* PDF Schedule Button */}
                  <button
                    type="button"
                    onClick={handleSavePdf}
                    disabled={isSaving !== null}
                    className="p-3.5 bg-rose-50/70 hover:bg-rose-50 border border-rose-200 rounded-xl text-left transition-all hover:shadow-xs group disabled:opacity-50"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-8 h-8 rounded-lg bg-rose-600 text-white flex items-center justify-center">
                        <FileText className="w-4 h-4" />
                      </div>
                      <CloudUpload className="w-4 h-4 text-rose-500 group-hover:scale-110 transition-transform" />
                    </div>
                    <p className="font-bold text-xs text-rose-950 mt-2.5">
                      {isSaving === 'pdf' ? 'Subiendo PDF...' : 'Subir Horarios PDF'}
                    </p>
                    <p className="text-[10px] text-rose-700 mt-0.5">
                      Formato oficial institucional SEP de todos los grupos
                    </p>
                  </button>

                  {/* Excel Schedule Button */}
                  <button
                    type="button"
                    onClick={handleSaveXlsx}
                    disabled={isSaving !== null}
                    className="p-3.5 bg-emerald-50/70 hover:bg-emerald-50 border border-emerald-200 rounded-xl text-left transition-all hover:shadow-xs group disabled:opacity-50"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                        <FileSpreadsheet className="w-4 h-4" />
                      </div>
                      <CloudUpload className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform" />
                    </div>
                    <p className="font-bold text-xs text-emerald-950 mt-2.5">
                      {isSaving === 'xlsx' ? 'Subiendo Excel...' : 'Subir Horarios Excel'}
                    </p>
                    <p className="text-[10px] text-emerald-700 mt-0.5">
                      Hojas de cálculo por grupo y plantilla docente (.xlsx)
                    </p>
                  </button>
                </div>
              </div>

              {/* Files in Google Drive */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    Archivos en Google Drive ({driveFiles.length})
                  </h4>
                  <button
                    type="button"
                    onClick={loadDriveFiles}
                    disabled={isLoadingFiles}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                  >
                    <RefreshCw className={`w-3 h-3 ${isLoadingFiles ? 'animate-spin' : ''}`} />
                    <span>Actualizar</span>
                  </button>
                </div>

                {isLoadingFiles ? (
                  <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <RefreshCw className="w-6 h-6 text-blue-600 animate-spin mx-auto" />
                    <p className="text-xs text-slate-500">Cargando archivos desde Google Drive...</p>
                  </div>
                ) : driveFiles.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <FolderPlus className="w-8 h-8 text-slate-400 mx-auto mb-1" />
                    <p className="text-xs font-semibold text-slate-700">No hay archivos en la carpeta de Drive</p>
                    <p className="text-[11px] text-slate-500">
                      Usa los botones superiores para guardar tu primer respaldo o exportar los horarios oficiales.
                    </p>
                  </div>
                ) : (
                  <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 max-h-64 overflow-y-auto">
                    {driveFiles.map(file => {
                      const isJson = file.name.endsWith('.json') || file.mimeType.includes('json');
                      const isPdf = file.name.endsWith('.pdf') || file.mimeType.includes('pdf');
                      const isXlsx = file.name.endsWith('.xlsx') || file.mimeType.includes('spreadsheet');

                      return (
                        <div
                          key={file.id}
                          className="p-3 bg-white hover:bg-slate-50 flex items-center justify-between gap-3 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center bg-slate-100 text-slate-700">
                              {isPdf && <FileText className="w-4 h-4 text-rose-600" />}
                              {isXlsx && <FileSpreadsheet className="w-4 h-4 text-emerald-600" />}
                              {isJson && <Database className="w-4 h-4 text-indigo-600" />}
                              {!isPdf && !isXlsx && !isJson && <FileText className="w-4 h-4 text-slate-600" />}
                            </div>

                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-800 truncate" title={file.name}>
                                {file.name}
                              </p>
                              <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                                <span>
                                  {new Date(file.modifiedTime).toLocaleDateString('es-MX', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </span>
                                {file.size && (
                                  <>
                                    <span>•</span>
                                    <span>{(Number(file.size) / 1024).toFixed(1)} KB</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Item Actions */}
                          <div className="flex items-center gap-1.5 shrink-0">
                            {/* If JSON, allow Restore */}
                            {isJson && (
                              <button
                                type="button"
                                onClick={() => setFileToRestore(file)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-md transition-colors shadow-2xs"
                                title="Restaurar este respaldo completo en la aplicación"
                              >
                                <CloudDownload className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Restaurar</span>
                              </button>
                            )}

                            {/* Open in Drive link */}
                            {file.webViewLink && (
                              <a
                                href={file.webViewLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                                title="Abrir en Google Drive"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}

                            {/* Delete File */}
                            <button
                              type="button"
                              onClick={() => setFileToDelete(file)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                              title="Eliminar de Google Drive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-3.5 flex items-center justify-between text-xs text-slate-500">
          <span>Google Drive API v3 • Almacenamiento Seguro</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>

      {/* Confirmation Modal for DELETING a file */}
      {fileToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">¿Eliminar archivo de Google Drive?</h3>
                <p className="text-xs text-slate-500">Esta acción no se puede deshacer.</p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700">
              <span className="font-semibold text-slate-900">Archivo:</span> {fileToDelete.name}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setFileToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteFile}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeleting ? 'Eliminando...' : 'Sí, Eliminar de Drive'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for RESTORING backup */}
      {fileToRestore && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-3 text-indigo-600">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                <CloudDownload className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">¿Restaurar Respaldo de Horarios?</h3>
                <p className="text-xs text-slate-500">Se sobreescribirán los datos actuales de la aplicación.</p>
              </div>
            </div>

            <div className="p-3 bg-indigo-50/60 border border-indigo-100 rounded-xl text-xs text-indigo-900">
              <p>
                Se cargarán las materias, plantilla de docentes, grupos y horarios guardados en{' '}
                <span className="font-bold">{fileToRestore.name}</span>.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setFileToRestore(null)}
                disabled={isRestoring}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmRestoreFile}
                disabled={isRestoring}
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
              >
                <CloudDownload className="w-3.5 h-3.5" />
                <span>{isRestoring ? 'Restaurando...' : 'Confirmar y Restaurar'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
