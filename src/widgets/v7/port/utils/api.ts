/**
 * ByteShaw's version of V7's apiFetch. Requests go to ByteShaw's own server
 * (with an admin's token when signed in). Where V7 had a built-in offline
 * answer (past-paper questions, marking hints, expected output), that is used
 * when ByteShaw's server doesn't offer the route; anything else gets a clear
 * "not available" error instead of a broken widget.
 */
import { getFreshIdToken } from './firebaseClient';
import { getLocalAssessment } from './assessmentGenerator';
import { getLocalCompanionHint, getLocalExpectedOutput, getLocalGrade, getLocalPastExams } from './apiFallbacks';

export { getLocalAssessment, getLocalCompanionHint, getLocalExpectedOutput, getLocalGrade, getLocalPastExams };

export const API_BASE = '';

export const NOT_ON_BYTESHAW = 'This feature isn’t available on ByteShaw.';

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function localAnswer(path: string, body: any): unknown {
  switch (path) {
    case '/api/get-companion-hint':
      return getLocalCompanionHint(body?.exerciseTitle, body?.instructions, body?.language, body?.currentCode, body?.hintLevel);
    case '/api/generate-validation-tests':
      return getLocalExpectedOutput(body?.exerciseTitle, body?.instructions, body?.language, body?.initialCode);
    case '/api/grade-written-response':
      return getLocalGrade(body?.question, body?.studentResponse, body?.sampleAnswer, body?.drawingImage);
    case '/api/generate-assessment-content':
      return getLocalAssessment(body?.prompt, body?.yearGroup);
    case '/api/generate-past-exams':
      return getLocalPastExams(body?.examBoard || 'Edexcel', body?.level || 'GCSE', body?.subjectTopic || 'Algorithms & Python Programming', Number(body?.numQuestions) || 4);
    default:
      return undefined;
  }
}

export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const url = path.startsWith('/') ? path : `/${path}`;
  const headers = new Headers(options.headers);
  const token = await getFreshIdToken().catch(() => null);
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`);
  let res: Response | null = null;
  try {
    res = await fetch(url, { ...options, headers });
  } catch {
    res = null;
  }
  const missing = !res || res.status === 404 || res.status === 501 || (res.headers.get('content-type') || '').includes('text/html');
  if (!missing) return res!;
  let body: unknown = null;
  try {
    body = typeof options.body === 'string' ? JSON.parse(options.body) : null;
  } catch {
    body = null;
  }
  const local = localAnswer(url.split('?')[0], body);
  if (local !== undefined) return json(local);
  if (res && res.status !== 404) return res;
  return json({ error: NOT_ON_BYTESHAW }, 501);
}
