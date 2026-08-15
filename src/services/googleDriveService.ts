export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
  size?: string;
  webViewLink?: string;
  iconLink?: string;
  description?: string;
}

const DRIVE_API_URL = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3';
export const APP_FOLDER_NAME = 'BMR - Horarios Escolares';

/**
 * Finds or creates the dedicated folder for BMR schedule backups and exports.
 */
export async function getOrCreateAppFolder(token: string): Promise<string> {
  const query = `name = '${APP_FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
  const searchUrl = `${DRIVE_API_URL}/files?q=${encodeURIComponent(query)}&fields=files(id,name)`;
  
  const searchRes = await fetch(searchUrl, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!searchRes.ok) {
    const errorText = await searchRes.text();
    throw new Error(`Error al buscar carpeta en Google Drive: ${errorText}`);
  }

  const searchData = await searchRes.json();
  if (searchData.files && searchData.files.length > 0) {
    return searchData.files[0].id;
  }

  // Create folder
  const createRes = await fetch(`${DRIVE_API_URL}/files`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: APP_FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder',
      description: 'Carpeta oficial de respaldos y horarios escolares del Bachillerato Militarizado Reynosa'
    })
  });

  if (!createRes.ok) {
    const err = await createRes.text();
    throw new Error(`Error al crear carpeta en Google Drive: ${err}`);
  }

  const createData = await createRes.json();
  return createData.id;
}

/**
 * List files in the app folder or root.
 */
export async function listDriveFiles(token: string, folderId?: string): Promise<DriveFile[]> {
  let query = 'trashed = false';
  if (folderId) {
    query += ` and '${folderId}' in parents`;
  }

  const url = `${DRIVE_API_URL}/files?q=${encodeURIComponent(query)}&fields=files(id,name,mimeType,modifiedTime,size,webViewLink,iconLink,description)&orderBy=modifiedTime desc&pageSize=50`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Error al consultar archivos de Google Drive: ${errorText}`);
  }

  const data = await res.json();
  return data.files || [];
}

/**
 * Upload a JSON snapshot/backup to Google Drive using multipart upload.
 */
export async function uploadJsonBackup(
  token: string,
  fileName: string,
  data: any,
  folderId?: string
): Promise<DriveFile> {
  const metadata: any = {
    name: fileName,
    mimeType: 'application/json',
    description: 'Respaldo completo de configuración de horarios y plantilla docente BMR'
  };

  if (folderId) {
    metadata.parents = [folderId];
  }

  const jsonContent = JSON.stringify(data, null, 2);
  const boundary = '-------314159265358979323846';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    'Content-Type: application/json\r\n\r\n' +
    jsonContent +
    closeDelimiter;

  const res = await fetch(`${DRIVE_UPLOAD_URL}/files?uploadType=multipart&fields=id,name,mimeType,modifiedTime,webViewLink,size`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/related; boundary=${boundary}`
    },
    body: multipartRequestBody
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Error al subir respaldo a Google Drive: ${error}`);
  }

  return await res.json();
}

/**
 * Upload Blob (PDF, Excel, etc.) to Google Drive using multipart upload.
 */
export async function uploadBlobFile(
  token: string,
  fileName: string,
  blob: Blob,
  mimeType: string,
  folderId?: string
): Promise<DriveFile> {
  const metadata: any = {
    name: fileName,
    mimeType: mimeType,
    description: 'Documento oficial exportado desde el Generador de Horarios BMR'
  };

  if (folderId) {
    metadata.parents = [folderId];
  }

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  form.append('file', blob);

  const res = await fetch(`${DRIVE_UPLOAD_URL}/files?uploadType=multipart&fields=id,name,mimeType,modifiedTime,webViewLink,size`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: form
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Error al subir archivo a Google Drive: ${error}`);
  }

  return await res.json();
}

/**
 * Fetch file text / JSON data (for restoring backup).
 */
export async function getFileContent(token: string, fileId: string): Promise<any> {
  const res = await fetch(`${DRIVE_API_URL}/files/${fileId}?alt=media`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Error al descargar archivo de Google Drive: ${err}`);
  }

  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * Delete a file from Google Drive.
 */
export async function deleteDriveFile(token: string, fileId: string): Promise<void> {
  const res = await fetch(`${DRIVE_API_URL}/files/${fileId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!res.ok && res.status !== 204) {
    const err = await res.text();
    throw new Error(`Error al eliminar archivo de Google Drive: ${err}`);
  }
}
