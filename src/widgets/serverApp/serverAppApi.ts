import { useEffect, useState } from 'react';
import { getFirebaseAuth } from '../../lib/firebase';
import { ApiError, apiFetch } from '../../lib/api';

/** Talks to /api/server-apps (server/routes/serverAppRoutes.ts). */

export interface AppsConfig {
  /** Where the app runner is, e.g. https://byteshaw-apps-….run.app ('' when it isn't set up). */
  url: string;
  problem: string;
}

export interface UploadedApp {
  version: string;
  entry: string;
  fileCount: number;
  size: number;
  uploadedAt: string;
  /** Things to fix that didn't stop the upload. */
  warnings?: string[];
}

export const EXAMPLES = [
  { name: 'live-lesson', label: 'Live lesson deck', hint: 'Slides the teacher drives; pupils follow with a 4-letter code and vote on polls.' },
  { name: 'live-whiteboard', label: 'Live mini whiteboards', hint: 'Pupils join with a code and draw; you see every board live and can show one on the big screen.' },
  { name: 'live-quiz', label: 'Live quiz', hint: 'Pupils join with a code (random names, or typed names with rude words blocked) and race to answer.' },
] as const;

let config: Promise<AppsConfig> | null = null;

export function loadAppsConfig(): Promise<AppsConfig> {
  config ??= apiFetch<AppsConfig>('/api/server-apps/config').catch(() => {
    config = null;
    return { url: '', problem: 'Can’t reach the ByteShaw server.' };
  });
  return config;
}

export function useAppsConfig(): AppsConfig | null {
  const [value, setValue] = useState<AppsConfig | null>(null);
  useEffect(() => {
    let live = true;
    loadAppsConfig().then((c) => live && setValue(c));
    return () => {
      live = false;
    };
  }, []);
  return value;
}

/** The app's address in the runner, e.g. https://…/apps/<id>/host.html */
export function appAddress(runner: string, widgetId: string, startPath = ''): string {
  return `${runner}/apps/${encodeURIComponent(widgetId)}/${startPath.replace(/^\/+/, '')}`;
}

export async function uploadServerApp(widgetId: string, file: File): Promise<UploadedApp> {
  const user = getFirebaseAuth()?.currentUser;
  const headers: Record<string, string> = { 'Content-Type': 'application/octet-stream' };
  if (user) headers.Authorization = `Bearer ${await user.getIdToken()}`;
  let res: Response;
  try {
    res = await fetch(`/api/server-apps/${encodeURIComponent(widgetId)}?name=${encodeURIComponent(file.name)}`, { method: 'POST', headers, body: file });
  } catch {
    throw new ApiError('Can’t reach the ByteShaw server. Check your connection and try again.', 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError((data as { error?: string }).error || `Upload failed (${res.status}).`, res.status);
  return data as UploadedApp;
}

export function startFromExample(widgetId: string, name: string): Promise<UploadedApp> {
  return apiFetch<UploadedApp>(`/api/server-apps/${encodeURIComponent(widgetId)}/example/${encodeURIComponent(name)}`, { method: 'POST' });
}

export function removeServerApp(widgetId: string): Promise<unknown> {
  return apiFetch(`/api/server-apps/${encodeURIComponent(widgetId)}`, { method: 'DELETE' });
}
