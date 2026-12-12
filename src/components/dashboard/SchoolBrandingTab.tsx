import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Save, X } from 'lucide-react';
import type { School, SchoolBranding } from '../../content/school';
import { SITE_FONTS } from '../../content/siteAppearance';
import { extensionOf } from '../../content/uploads';
import { apiFetch } from '../../lib/api';
import { shortId, uploadFile } from '../../lib/uploads';
import { getSchool } from '../../theme/schoolStore';
import { loadSiteFont, setSchoolLook } from '../../theme/siteAppearanceStore';
import { Card, ColourFields, FontFields } from '../admin/appearanceParts';

/**
 * A school's branding (like V7's Branding + School theme colours): its name,
 * tagline, logo (top-left on its sub-domain), colours and font, which replace
 * the site's on its sub-domain. Previews here as you change it.
 */
export default function SchoolBrandingTab({ school, onChanged }: { school: School; onChanged: (id?: string) => Promise<void> }) {
  const [name, setName] = useState(school.name);
  const [draft, setDraft] = useState<SchoolBranding>(school.branding);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const dirty = name !== school.name || JSON.stringify(draft) !== JSON.stringify(school.branding);
  const set = (patch: Partial<SchoolBranding>) => setDraft((d) => ({ ...d, ...patch }));

  // Preview this school's look; leaving puts back the look for the address you're on.
  useEffect(() => setSchoolLook(draft), [draft]);
  useEffect(() => () => setSchoolLook(getSchool()?.branding ?? {}), []);
  useEffect(() => SITE_FONTS.forEach(loadSiteFont), []);

  const save = async () => {
    setSaving(true);
    setMessage('');
    try {
      await apiFetch(`/api/schools/${school.id}`, { method: 'PUT', body: { ...school, name, branding: draft } });
      await onChanged(school.id);
      setMessage(`Saved: ${name} now shows this look on its sub-domain.`);
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setSaving(false);
    }
  };
  const uploadLogo = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setMessage('');
    try {
      const saved = await uploadFile(`images/schools/${school.id}/logo-${shortId()}.${extensionOf(file.name) || 'png'}`, file);
      set({ logoUrl: saved.url });
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="grid gap-4">
      <div className="sticky top-[76px] z-30 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-amber bg-card p-3 shadow-lg">
        <span className={`flex-1 text-sm font-bold ${dirty ? 'text-amber-ink' : 'text-muted'}`}>{saving ? 'Saving…' : dirty ? '● Not saved yet (previewing here)' : `This is ${school.name}’s saved look`}</span>
        <button type="button" className="btn btn-outline min-h-11 px-4" disabled={!dirty || saving} onClick={() => { setName(school.name); setDraft(school.branding); }}>
          <X size={16} /> Cancel changes
        </button>
        <button type="button" className="btn btn-teal min-h-11 px-4" disabled={!dirty || saving} onClick={save}>
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save
        </button>
      </div>
      {message && <p className="m-0 font-semibold" role="status">{message}</p>}

      <Card title="Name and logo">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-bold">School name<input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 font-normal" /></label>
          <label className="text-sm font-bold">Tagline<input value={draft.tagline ?? ''} onChange={(e) => set({ tagline: e.target.value || undefined })} placeholder="e.g. Computer Science Department" className="mt-1 w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 font-normal" /></label>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {draft.logoUrl ? <img src={draft.logoUrl} alt="" className="h-16 w-16 rounded-xl border border-line object-contain" /> : <span className="grid h-16 w-16 place-items-center rounded-xl border border-dashed border-line text-[12px] text-muted">No logo</span>}
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" onChange={(e) => uploadLogo(e.target.files?.[0]).finally(() => { e.target.value = ''; })} />
          <button type="button" className="btn btn-outline min-h-10 px-3 text-sm" disabled={uploading} onClick={() => fileRef.current?.click()}>
            {uploading ? <Loader2 size={15} className="animate-spin" /> : <ImageIcon size={15} />} {draft.logoUrl ? 'Change logo' : 'Upload a logo'}
          </button>
          {draft.logoUrl && <button type="button" onClick={() => set({ logoUrl: undefined })} className="text-sm font-bold text-muted hover:text-coral">Remove</button>}
        </div>
        <p className="mt-2 mb-0 text-[13px] text-muted">The logo shows top-left, before the ByteShaw logo, on this school’s sub-domain only.</p>
      </Card>

      <Card title="Colours">
        <ColourFields draft={draft} set={set} resetLabel="Use the site’s colours" onReset={() => set({ main: undefined, accent: undefined, highlight: undefined, dark: undefined })} />
      </Card>

      <Card title="Font">
        <FontFields draft={draft} set={set} />
      </Card>
    </div>
  );
}
