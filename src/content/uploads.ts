/**
 * Upload rules shared by the browser and the server. Files live in
 * ByteShaw's own bucket and are served at /uploads/<path>:
 *   widgets/<folder>/<file path>  files of an HTML widget (pictures, sound, fonts…)
 *   images/<id>-<name>            pictures for the Image widget
 */
import { CODE_FILE_NAME } from './types';

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
export const UPLOAD_FOLDERS = ['widgets', 'images'] as const;

/** Allowed file types by extension. */
export const UPLOAD_TYPES: Record<string, string> = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif',
  svg: 'image/svg+xml', ico: 'image/x-icon', bmp: 'image/bmp',
  mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', m4a: 'audio/mp4',
  mp4: 'video/mp4', webm: 'video/webm',
  woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf',
  css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8',
  json: 'application/json; charset=utf-8', html: 'text/html; charset=utf-8', htm: 'text/html; charset=utf-8',
  txt: 'text/plain; charset=utf-8', csv: 'text/csv; charset=utf-8', xml: 'application/xml',
  pdf: 'application/pdf', wasm: 'application/wasm',
  // Documents for the Downloads widget (no macro-enabled formats such as .xlsm/.docm).
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  odt: 'application/vnd.oasis.opendocument.text', ods: 'application/vnd.oasis.opendocument.spreadsheet',
  odp: 'application/vnd.oasis.opendocument.presentation', rtf: 'application/rtf',
  zip: 'application/zip', py: 'text/plain; charset=utf-8', sb3: 'application/octet-stream',
};

export function extensionOf(path: string): string {
  const name = path.split('/').pop() ?? '';
  return name.includes('.') ? name.split('.').pop()!.toLowerCase() : '';
}

export function uploadTypeOf(path: string): string | null {
  return UPLOAD_TYPES[extensionOf(path)] ?? null;
}

/** True for a safe path inside one of the upload folders, with an allowed file type. */
export function isValidUploadPath(path: string): boolean {
  if (path.length > 300) return false;
  const [top, ...rest] = path.split('/');
  if (!(UPLOAD_FOLDERS as readonly string[]).includes(top) || rest.length < 1) return false;
  return CODE_FILE_NAME.test(rest.join('/')) && uploadTypeOf(path) !== null;
}

export function uploadUrl(path: string): string {
  return `/uploads/${path.split('/').map(encodeURIComponent).join('/')}`;
}
