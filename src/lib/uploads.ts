import { getFirebaseAuth } from './firebase';
import { ApiError, apiFetch } from './api';
import { MAX_UPLOAD_BYTES, isValidUploadPath } from '../content/uploads';

export interface UploadedFile {
  path: string;
  url: string;
  size: number;
  contentType: string;
}

/** Uploads one file to ByteShaw's storage at `path` (admins only). */
export async function uploadFile(path: string, file: Blob): Promise<UploadedFile> {
  if (!isValidUploadPath(path)) throw new ApiError(`“${path.split('/').pop()}” isn’t a file type ByteShaw accepts.`, 400);
  if (file.size > MAX_UPLOAD_BYTES) throw new ApiError(`“${path.split('/').pop()}” is over ${MAX_UPLOAD_BYTES / 1024 / 1024} MB.`, 413);
  const user = getFirebaseAuth()?.currentUser;
  const headers: Record<string, string> = { 'Content-Type': 'application/octet-stream' };
  if (user) headers.Authorization = `Bearer ${await user.getIdToken()}`;
  let res: Response;
  try {
    res = await fetch(`/api/uploads?path=${encodeURIComponent(path)}`, { method: 'POST', headers, body: file });
  } catch {
    throw new ApiError('Can’t reach the ByteShaw server. Check your connection and try again.', 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError((data as { error?: string }).error || `Upload failed (${res.status}).`, res.status);
  return data as UploadedFile;
}

export function listUploads(prefix: string): Promise<UploadedFile[]> {
  return apiFetch<UploadedFile[]>(`/api/uploads?prefix=${encodeURIComponent(prefix)}`);
}

export function deleteUpload(path: string): Promise<unknown> {
  return apiFetch(`/api/uploads?path=${encodeURIComponent(path)}`, { method: 'DELETE' });
}

/** A short random id for new file names and widget folders. */
export function shortId(): string {
  return Math.random().toString(36).slice(2, 10);
}
