import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Image as ImageIcon, Loader2, Palette, RotateCcw, Save, X } from 'lucide-react';
import { useAdmin } from '../admin/AdminContext';
import { APPEARANCE_PRESETS, DEFAULT_APPEARANCE, SITE_FONTS, type SiteAppearance } from '../content/siteAppearance';
import { extensionOf } from '../content/uploads';
import { apiFetch } from '../lib/api';
import { shortId, uploadFile } from '../lib/uploads';
import { applyAppearance, getSavedAppearance, loadSiteFont, setSavedAppearance } from '../theme/siteAppearanceStore';

const COLOURS: { key: 'main' | 'accent' | 'highlight' | 'dark'; label: string; hint: string }[] = [
  { key: 'main', label: 'Main colour', hint: 'Buttons, links and highlights' },
  { key: 'accent', label: 'Second colour', hint: 'Badges, admin bar, some buttons' },
  { key: 'highlight', label: 'Third colour', hint: 'Warnings and extra highlights' },
  { key: 'dark', label: 'Dark colour', hint: 'Top bar, dark panels, logo square' },
];

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-card p-5">
      <h2 className="mt-0 mb-3 text-lg">{title}</h2>
      {children}
    </section>
  );
}

/** Admins: the whole site's colours, font and logo (like CompshawV7's school branding). Changes show as you make them. */
export default function AppearancePage() {
  const { isAdmin } = useAdmin();
  const [draft, setDraft] = useState<SiteAppearance>(() => getSavedAppearance());
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const schoolFileRef = useRef<HTMLInputElement>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(getSavedAppearance());

  // The whole site previews the draft; leaving without saving puts the saved look back.
  useEffect(() => applyAppearance(draft), [draft]);
  useEffect(() => () => applyAppearance(getSavedAppearance()), []);
  // Every font choice, so each button shows in its own font.
  useEffect(() => SITE_FONTS.forEach(loadSiteFont), []);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (!isAdmin) {
    return (
      <section className="section wrap">
        <h1>Site appearance</h1>
        <p className="text-muted">Only ByteShaw admins can change the site’s appearance. <Link to="/login" className="text-teal underline">Log in</Link></p>
      </section>
    );
  }

  const set = (patch: Partial<SiteAppearance>) => setDraft((d) => ({ ...d, ...patch }));
  const save = async () => {
    setSaving(true);
    setMessage('');
    try {
      setSavedAppearance(await apiFetch<SiteAppearance>('/api/site-appearance', { method: 'PUT', body: draft }));
      setDraft(getSavedAppearance());
      setMessage('Saved: everyone now sees the new look.');
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setSaving(false);
    }
  };
  const uploadLogo = async (file?: File, key: 'logoUrl' | 'schoolLogoUrl' = 'logoUrl') => {
    if (!file) return;
    setUploading(true);
    setMessage('');
    try {
      const saved = await uploadFile(`images/site/${key === 'logoUrl' ? 'logo' : 'downe-house-logo'}-${shortId()}.${extensionOf(file.name) || 'png'}`, file);
      set({ [key]: saved.url });
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="section pt-8">
      <div className="wrap max-w-[900px]">
        <h1 className="mt-0 mb-1 flex items-center gap-2 text-[clamp(28px,4vw,40px)]"><Palette className="text-teal" /> Site appearance</h1>
        <p className="mt-0 mb-5 text-muted">Changes show here as you make them. Only you see them until you press Save; leaving this page without saving puts the saved look back.</p>

        <div className="sticky top-[76px] z-30 mb-5 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-amber bg-card p-3 shadow-lg">
          <span className={`flex-1 text-sm font-bold ${dirty ? 'text-amber-ink' : 'text-muted'}`}>{saving ? 'Saving…' : dirty ? '● Not saved yet' : 'This is the saved look'}</span>
          <button type="button" className="btn btn-outline min-h-11 px-4" disabled={!dirty || saving} onClick={() => setDraft(getSavedAppearance())}>
            <X size={16} /> Cancel changes
          </button>
          <button type="button" className="btn btn-teal min-h-11 px-4" disabled={!dirty || saving} onClick={save}>
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save for everyone
          </button>
        </div>
        {message && <p className="mt-0 mb-4 font-semibold" role="status">{message}</p>}

        <div className="grid gap-4">
          <Card title="Colours">
            <div className="mb-4 flex flex-wrap gap-2">
              {APPEARANCE_PRESETS.map((p) => (
                <button key={p.label} type="button" onClick={() => set(p.colours)} className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-1.5 text-sm font-bold hover:border-teal">
                  <span className="flex">
                    {Object.values(p.colours).map((c) => <span key={c} className="-ml-1 h-4 w-4 rounded-full border-2 border-card first:ml-0" style={{ background: c }} />)}
                  </span>
                  {p.label}
                </button>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {COLOURS.map((c) => (
                <label key={c.key} className="flex items-center gap-3 rounded-xl bg-surface p-3">
                  <input type="color" value={draft[c.key] ?? DEFAULT_APPEARANCE[c.key]} onChange={(e) => set({ [c.key]: e.target.value })} className="h-10 w-12 cursor-pointer rounded bg-transparent" />
                  <span>
                    <b className="block">{c.label}</b>
                    <span className="text-[13px] text-muted">{c.hint}</span>
                  </span>
                </label>
              ))}
            </div>
            <button type="button" onClick={() => set({ ...DEFAULT_APPEARANCE })} className="mt-3 flex items-center gap-1.5 text-sm font-bold text-muted hover:text-teal">
              <RotateCcw size={14} /> Back to ByteShaw’s colours
            </button>
          </Card>

          <Card title="Font">
            <div className="grid gap-2 sm:grid-cols-3">
              {SITE_FONTS.map((f) => {
                const on = (draft.font ?? 'nunito') === f.key;
                return (
                  <button key={f.key} type="button" onClick={() => set({ font: f.key === 'nunito' ? undefined : f.key })} className={`rounded-xl border px-3 py-2.5 text-left ${on ? 'border-teal bg-teal text-white' : 'border-line bg-surface hover:border-teal'}`}>
                    <b className="block" style={{ fontFamily: f.family }}>{f.label}</b>
                    <span className="text-[13px] opacity-80" style={{ fontFamily: f.family }}>Binary, loops and logic</span>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card title="Logo">
            <div className="flex flex-wrap items-center gap-3">
              {draft.logoUrl ? <img src={draft.logoUrl} alt="" className="h-14 w-14 rounded-xl border border-line object-contain" /> : <span className="grid h-14 w-14 place-items-center rounded-xl bg-navy font-mono text-white">&lt;/&gt;</span>}
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" onChange={(e) => uploadLogo(e.target.files?.[0]).finally(() => { e.target.value = ''; })} />
              <button type="button" className="btn btn-outline min-h-10 px-3 text-sm" disabled={uploading} onClick={() => fileRef.current?.click()}>
                {uploading ? <Loader2 size={15} className="animate-spin" /> : <ImageIcon size={15} />} {draft.logoUrl ? 'Change logo' : 'Upload a logo'}
              </button>
              {draft.logoUrl && <button type="button" onClick={() => set({ logoUrl: undefined })} className="text-sm font-bold text-muted hover:text-coral">Use the &lt;/&gt; logo</button>}
            </div>
            <p className="mt-2 mb-0 text-[13px] text-muted">A square picture works best. It replaces the &lt;/&gt; square next to the name.</p>
          </Card>

          <Card title="Downe House logo">
            <div className="flex flex-wrap items-center gap-3">
              {draft.schoolLogoUrl ? <img src={draft.schoolLogoUrl} alt="" className="h-14 w-14 rounded-xl border border-line object-contain" /> : <span className="grid h-14 w-14 place-items-center rounded-xl border border-dashed border-line text-[12px] text-muted">None</span>}
              <input ref={schoolFileRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" onChange={(e) => uploadLogo(e.target.files?.[0], 'schoolLogoUrl').finally(() => { e.target.value = ''; })} />
              <button type="button" className="btn btn-outline min-h-10 px-3 text-sm" disabled={uploading} onClick={() => schoolFileRef.current?.click()}>
                {uploading ? <Loader2 size={15} className="animate-spin" /> : <ImageIcon size={15} />} {draft.schoolLogoUrl ? 'Change logo' : 'Upload a logo'}
              </button>
              {draft.schoolLogoUrl && <button type="button" onClick={() => set({ schoolLogoUrl: undefined })} className="text-sm font-bold text-muted hover:text-coral">Remove</button>}
            </div>
            <p className="mt-2 mb-0 text-[13px] text-muted">Shown top-left, before the ByteShaw logo, only on dhs-cs.byteshaw.com.</p>
          </Card>
        </div>
      </div>
    </section>
  );
}
