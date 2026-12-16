import { GoogleAuth } from 'google-auth-library';

/**
 * Gemini on Vertex AI in London (europe-west2), with the server's own Google account
 * (byteshaw-run on Cloud Run; locally the key in GOOGLE_APPLICATION_CREDENTIALS).
 * Nothing sent is stored by ByteShaw. VERTEX_LOCATION / VERTEX_MODEL change the region / model.
 */
const LOCATION = process.env.VERTEX_LOCATION || 'europe-west2';
const MODEL = process.env.VERTEX_MODEL || 'gemini-3.5-flash';

let auth: GoogleAuth | null = null;

function project(): string {
  return process.env.VERTEX_PROJECT || process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || 'byteshaw-site';
}

/** Whether AI can be tried (on Cloud Run, or with a local key). */
export function aiConfigured(): boolean {
  return process.env.AI_DISABLED !== 'true' && Boolean(process.env.K_SERVICE || process.env.GOOGLE_APPLICATION_CREDENTIALS || process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
}

async function token(): Promise<string> {
  if (!auth) {
    const key = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    auth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/cloud-platform'], ...(key ? { credentials: JSON.parse(key) } : {}) });
  }
  const t = await auth.getAccessToken();
  if (!t) throw new Error('No Google access token for Vertex AI.');
  return t;
}

/** Added to every request: ByteShaw is a UK site, so answers use UK spelling. */
const UK_ENGLISH = '\n\nWrite in British English with UK spelling throughout (e.g. organising, colour, analyse, behaviour, programme for a scheme or plan, centre, modelling, visualisation), never American spelling.';

/** Asks Gemini for a JSON answer; throws on failure or after `timeoutMs`, so callers can fall back. */
export async function generateJson<T = unknown>(systemInstruction: string, userMessage: string, timeoutMs = 15000): Promise<T> {
  const url = `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${project()}/locations/${LOCATION}/publishers/google/models/${MODEL}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction + UK_ENGLISH }] },
      contents: [{ role: 'user', parts: [{ text: userMessage }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.4 },
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const data = (await res.json().catch(() => ({}))) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
    error?: { message?: string };
  };
  if (!res.ok) throw new Error(`Vertex AI ${res.status}: ${data.error?.message ?? 'no answer'}`);
  const text = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('');
  return parseJson<T>(text);
}

/** Parses a model's JSON answer, tolerating ```json fences. */
export function parseJson<T>(text: string): T {
  const clean = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  return JSON.parse(clean) as T;
}
