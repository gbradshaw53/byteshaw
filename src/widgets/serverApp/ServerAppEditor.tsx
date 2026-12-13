import { useRef, useState } from 'react';
import { ClipboardCopy, Download, Trash2, Upload } from 'lucide-react';
import { CLAUDE_PROMPT } from './claudePrompt';
import type { ServerAppData } from '../../content/types';
import type { WidgetEditorProps } from '../types';
import { Field, TextInput, inputClass } from '../shared/fields';
import { appConfirm } from '../../components/ui/siteDialog';
import { EXAMPLES, removeServerApp, startFromExample, uploadServerApp, useAppsConfig, type UploadedApp } from './serverAppApi';

const size = (n?: number) => (n === undefined ? '' : n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

/** Admin settings: upload the app (or start from an example), the page it opens at, and the frame. */
export default function ServerAppEditor({ block, onChange }: WidgetEditorProps) {
  const data = block.serverAppData ?? {};
  const config = useAppsConfig();
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [warnings, setWarnings] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const set = (patch: Partial<ServerAppData>) => onChange({ ...block, serverAppData: { ...data, ...patch } });
  const uploaded = (app: UploadedApp) => (setWarnings(app.warnings ?? []), set({ version: app.version, entry: app.entry, fileCount: app.fileCount, size: app.size, uploadedAt: app.uploadedAt }));

  async function run(label: string, job: () => Promise<void>) {
    setBusy(label);
    setError('');
    setWarnings([]);
    try {
      await job();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy('');
    }
  }

  const replaceOk = async () => !data.version || appConfirm('This replaces the app that’s running now, for everyone using it. Carry on?', { tone: 'warning' });

  const onFile = (file: File | undefined) =>
    file && run('Uploading…', async () => {
      if (await replaceOk()) uploaded(await uploadServerApp(block.id, file));
    });

  const onExample = (name: string) =>
    run('Setting up the example…', async () => {
      if (!(await replaceOk())) return;
      const app = await startFromExample(block.id, name);
      onChange({ ...block, serverAppData: { ...data, version: app.version, entry: app.entry, fileCount: app.fileCount, size: app.size, uploadedAt: app.uploadedAt, startPath: '' } });
    });

  const onRemove = () =>
    run('Removing…', async () => {
      if (!(await appConfirm('Take this app offline and delete its code?', { tone: 'danger' }))) return;
      await removeServerApp(block.id);
      onChange({ ...block, serverAppData: { height: data.height, startPath: data.startPath } });
    });

  const btn = 'inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-sm font-bold hover:bg-surface2 disabled:opacity-50';

  return (
    <div className="grid gap-4">
      <TextInput label="Title" value={block.title} onChange={(title) => onChange({ ...block, title })} />

      {config?.problem && <p className="rounded-lg bg-coral/10 p-3 text-sm text-coral">Server apps aren’t set up yet: {config.problem}</p>}

      <div className="grid gap-2 rounded-xl border border-line bg-surface p-4">
        <strong>The app</strong>
        {data.version ? (
          <p className="m-0 text-sm">
            Starts with <code>{data.entry}</code> · {data.fileCount} file{data.fileCount === 1 ? '' : 's'} · {size(data.size)}
            {data.uploadedAt && <> · uploaded {new Date(data.uploadedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</>}
          </p>
        ) : (
          <p className="m-0 text-sm text-muted">Nothing uploaded yet.</p>
        )}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn} disabled={!!busy} onClick={() => fileInput.current?.click()}>
            <Upload size={15} /> Upload .zip or .js/.ts file
          </button>
          {data.version && (
            <button type="button" className={`${btn} text-coral`} disabled={!!busy} onClick={onRemove}>
              <Trash2 size={15} /> Remove app
            </button>
          )}
          <input
            ref={fileInput}
            type="file"
            accept=".zip,.js,.mjs,.cjs,.ts"
            className="hidden"
            onChange={(e) => {
              onFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
        {busy && <p className="m-0 text-sm text-muted">{busy}</p>}
        {error && <p className="m-0 text-sm font-semibold text-coral" role="alert">{error}</p>}
        {warnings.map((w) => (
          <p key={w} className="m-0 rounded-lg bg-amber/15 p-2 text-sm">⚠ {w}</p>
        ))}
        <p className="m-0 text-xs text-muted">
          A .zip of the app’s folder: <code>server.js</code> (or <code>.ts</code>, or package.json’s start script) and its files, e.g. a <code>public/</code> folder of
          pages. <code>express</code>, <code>socket.io</code> and <code>ws</code> are already installed. Uploading puts it live straight away; save the page to keep these settings.
        </p>
        <p className="m-0 text-xs text-muted">
          Apps keep everything in memory: it’s cleared when the app restarts (after 20 quiet minutes, or a new upload). Don’t collect pupils’ personal details.
        </p>
      </div>

      <div className="grid gap-2 rounded-xl border border-line bg-surface p-4">
        <strong>Making one with Claude</strong>
        <p className="m-0 text-sm text-muted">Copy these instructions into Claude with your idea, so what it makes runs here first time.</p>
        <div>
          <button
            type="button"
            className={btn}
            onClick={() => navigator.clipboard.writeText(CLAUDE_PROMPT).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 2500);
            })}
          >
            <ClipboardCopy size={15} /> {copied ? 'Copied' : 'Copy instructions for Claude'}
          </button>
        </div>
      </div>

      <div className="grid gap-2 rounded-xl border border-line bg-surface p-4">
        <strong>Start from an example</strong>
        {EXAMPLES.map((ex) => (
          <div key={ex.name} className="flex flex-wrap items-center gap-2">
            <button type="button" className={btn} disabled={!!busy} onClick={() => onExample(ex.name)}>
              {ex.label}
            </button>
            <a className="inline-flex items-center gap-1 text-sm font-semibold text-teal" href={`/api/server-apps/examples/${ex.name}.zip`} download>
              <Download size={14} /> Download to change it
            </a>
            <span className="w-full text-xs text-muted">{ex.hint}</span>
          </div>
        ))}
      </div>

      <TextInput
        label="Page it opens at"
        value={data.startPath ?? ''}
        placeholder="(the app’s home page)"
        hint="For example host.html. Leave empty for the app’s own home page."
        onChange={(startPath) => set({ startPath })}
      />
      <Field label="Height in pixels">
        <input className={inputClass} type="number" min={200} max={2000} step={20} value={data.height ?? 600} onChange={(e) => set({ height: Number(e.target.value) || undefined })} />
      </Field>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={!!data.defaultFullWindow} onChange={(e) => set({ defaultFullWindow: e.target.checked || undefined })} />
        Open in the full window straight away
      </label>
    </div>
  );
}
