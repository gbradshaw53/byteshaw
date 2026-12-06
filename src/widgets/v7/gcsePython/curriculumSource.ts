/** Where the GCSE Python curriculum comes from in ByteShaw, and tidying of what's loaded. */
import { DEFAULT_MILESTONES, Milestone } from './curriculumData';

export const logTimelineEvent = (..._args: unknown[]) => {};

/**
 * ByteShaw has no pupil accounts and no Labs server: the curriculum comes
 * from the widget itself (setGcsePythonConfig, from the page data) and
 * progress stays in this browser. This stands in for V7's API calls:
 * the config request is answered locally, everything else "isn't there".
 */
const configs = new Map<string, { milestones?: unknown[]; timePlan?: unknown[] }>();
export function setGcsePythonConfig(instanceId: string, config: { milestones?: unknown[]; timePlan?: unknown[] } | undefined) {
  if (config) configs.set(instanceId, config);
  else configs.delete(instanceId);
}
export async function gcsePythonFetch(path: string, _options?: RequestInit): Promise<Response> {
  const m = /^\/api\/gcse-python\/config\/([^/?]+)$/.exec(path);
  const config = m && configs.get(decodeURIComponent(m[1]));
  return config ? new Response(JSON.stringify(config), { status: 200 }) : new Response(null, { status: 404 });
}

function normalizeFiles(filesObj: any): Record<string, string> | undefined {
  if (!filesObj || typeof filesObj !== 'object' || Array.isArray(filesObj)) return undefined;
  const res: Record<string, string> = {};
  for (const [k, v] of Object.entries(filesObj)) {
    if (typeof k === 'string' && typeof v === 'string' && k.trim()) {
      res[k.trim()] = v;
    }
  }
  return Object.keys(res).length > 0 ? res : undefined;
}

export function normalizeMilestones(list: any): Milestone[] {
  if (!Array.isArray(list) || list.length === 0) return DEFAULT_MILESTONES;
  return list.map((m: any) => ({
    ...m,
    targets: Array.isArray(m?.targets) ? m.targets : [],
    exercises: Array.isArray(m?.exercises) ? m.exercises.map((ex: any) => ({
      ...ex,
      videoUrl: ex?.videoUrl || ex?.mediaUrl || undefined,
      mediaUrl: ex?.mediaUrl || ex?.videoUrl || undefined,
      files: normalizeFiles(ex?.files)
    })) : [],
    examQuestions: Array.isArray(m?.examQuestions) ? m.examQuestions.map((eq: any) => ({
      ...eq,
      videoUrl: eq?.videoUrl || eq?.mediaUrl || undefined,
      mediaUrl: eq?.mediaUrl || eq?.videoUrl || undefined,
      files: normalizeFiles(eq?.files)
    })) : [],
    files: normalizeFiles(m?.files)
  }));
}
