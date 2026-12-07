/**
 * V7's widget uploads, sent to ByteShaw's uploads bucket instead (admins
 * only, as for every ByteShaw upload). Files go under widgets/<random>/.
 */
import { shortId, uploadFile } from '../../../../lib/uploads';

export interface WidgetPathContext {
  sectionId?: string;
  subSection?: string;
  widgetName?: string;
}

export interface WidgetUploadResult {
  success: boolean;
  url: string;
  fileSize: string;
  fileName: string;
  storageMirrorFailed?: boolean;
  error?: string;
}

export interface BatchUploadItem {
  fileName: string;
  fileData: string;
}

export interface BatchUploadResultItem {
  success: boolean;
  url: string;
  fileSize: string;
  fileName: string;
  error?: string;
  storageMirrorFailed?: boolean;
}

const safeName = (name: string) => name.replace(/[^A-Za-z0-9 _.-]/g, '_').replace(/^[^A-Za-z0-9_]+/, '') || 'file';

function sizeText(bytes: number): string {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

async function send(fileName: string, blob: Blob): Promise<WidgetUploadResult> {
  const name = safeName(fileName);
  try {
    const saved = await uploadFile(`widgets/v7-${shortId()}/${name}`, blob);
    return { success: true, url: saved.url, fileSize: sizeText(saved.size), fileName: name };
  } catch (err) {
    return { success: false, url: '', fileSize: '', fileName: name, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function uploadFileToServer(file: File, _context: WidgetPathContext = {}, onProgress?: (fraction: number) => void): Promise<WidgetUploadResult> {
  const result = await send(file.name, file);
  onProgress?.(1);
  return result;
}

export async function uploadDataUrlToServerDetailed(fileName: string, dataUrl: string, _context: WidgetPathContext = {}): Promise<{ url: string; success: boolean; storageMirrorFailed?: boolean }> {
  const blob = await (await fetch(dataUrl)).blob();
  const result = await send(fileName, blob);
  return { url: result.success ? result.url : dataUrl, success: result.success };
}

export async function uploadDataUrlToServer(fileName: string, dataUrl: string, context: WidgetPathContext = {}): Promise<string> {
  return (await uploadDataUrlToServerDetailed(fileName, dataUrl, context)).url;
}

export async function uploadFilesBatchToServer(items: BatchUploadItem[], _context: WidgetPathContext = {}): Promise<BatchUploadResultItem[]> {
  const out: BatchUploadResultItem[] = [];
  for (const item of items) {
    const data = item.fileData.startsWith('data:') ? item.fileData : `data:application/octet-stream;base64,${item.fileData}`;
    out.push(await send(item.fileName, await (await fetch(data)).blob()));
  }
  return out;
}
