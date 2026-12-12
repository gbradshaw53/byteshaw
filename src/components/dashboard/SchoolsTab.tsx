import { useState } from 'react';
import { ExternalLink, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { SCHOOL_ID, type School } from '../../content/school';
import { apiFetch } from '../../lib/api';
import { Card } from '../admin/appearanceParts';
import { schoolAddress } from './useSchools';
import { appConfirm } from '../ui/siteDialog';

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

/** One school: name and sub-domains (comma-separated), with the DNS/Firebase steps its address needs. */
function SchoolRow({ school, onChanged, onOpen }: { school: School; onChanged: (id?: string) => Promise<void>; onOpen: () => void }) {
  const [name, setName] = useState(school.name);
  const [subs, setSubs] = useState(school.subdomains.join(', '));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const dirty = name !== school.name || subs !== school.subdomains.join(', ');

  const save = async () => {
    setBusy(true);
    setMessage('');
    try {
      await apiFetch(`/api/schools/${school.id}`, { method: 'PUT', body: { ...school, name, subdomains: subs.split(',').map((s) => s.trim()) } });
      await onChanged(school.id);
      setMessage('Saved.');
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    if (!(await appConfirm(`Delete ${school.name}? Its branding, calendar, theme and skills library go too. Pages and widgets marked for this school stay, hidden from everyone but admins.`, { title: 'Delete school', confirmLabel: 'Delete' }))) return;
    setBusy(true);
    try {
      await apiFetch(`/api/schools/${school.id}`, { method: 'DELETE' });
      await onChanged(school.id);
    } catch (e) {
      setMessage((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <li className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center gap-3">
        {school.branding.logoUrl ? <img src={school.branding.logoUrl} alt="" className="h-12 w-12 rounded-xl object-contain" /> : <span className="grid h-12 w-12 place-items-center rounded-xl bg-navy font-bold text-white">{school.name.slice(0, 2)}</span>}
        <div className="min-w-0 flex-1">
          <input value={name} onChange={(e) => setName(e.target.value)} aria-label="School name" className="w-full rounded-lg border border-line bg-card px-2.5 py-1.5 font-bold" />
          <span className="mt-1 block text-xs text-muted">id: {school.id} (pages and widgets marked for this school use it)</span>
        </div>
        <button type="button" className="btn btn-outline min-h-10 px-3 text-sm" onClick={onOpen}>Branding, calendar…</button>
        <button type="button" className="rounded-lg p-2 text-muted hover:text-coral" title="Delete school" aria-label={`Delete ${school.name}`} disabled={busy} onClick={remove}><Trash2 size={18} /></button>
      </div>
      <label className="mt-3 block text-sm font-bold">
        Sub-domains <span className="font-normal text-muted">(comma-separated; the first is the main one)</span>
        <input value={subs} onChange={(e) => setSubs(e.target.value)} className="mt-1 w-full rounded-lg border border-line bg-card px-2.5 py-1.5 font-mono text-sm" />
      </label>
      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
        {school.subdomains.map((s) => (
          <a key={s} href={`${window.location.protocol}//${schoolAddress(s)}/`} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-semibold text-teal underline">
            {schoolAddress(s)} <ExternalLink size={13} />
          </a>
        ))}
        <span className="flex-1" />
        {message && <span role="status" className="font-semibold">{message}</span>}
        <button type="button" className="btn btn-teal min-h-10 px-3 text-sm" disabled={!dirty || busy} onClick={save}>
          {busy ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save
        </button>
      </div>
      <details className="mt-3 text-sm text-muted">
        <summary className="cursor-pointer font-bold">Setting up a new sub-domain</summary>
        <ol className="mt-2 mb-0 pl-5">
          <li>At 123-reg (byteshaw.com → Manage DNS), add a <b>CNAME</b> record: name <code>{school.subdomains[0] ?? 'name'}</code>, value <code>byteshaw-site.web.app.</code></li>
          <li>In Firebase Hosting, <b>Add custom domain</b>: <code>{school.subdomains[0] ?? 'name'}.byteshaw.com</code>. Wait for “Connected”.</li>
          <li>In Firebase Authentication → Settings → Authorised domains, add the same address so you can log in there.</li>
        </ol>
      </details>
    </li>
  );
}

/** Admins: the list of schools, and a form to add one. */
export default function SchoolsTab({ schools, onChanged, onOpen }: { schools: School[]; onChanged: (id?: string) => Promise<void>; onOpen: (id: string) => void }) {
  const [name, setName] = useState('');
  const [id, setId] = useState('');
  const [sub, setSub] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const newId = id || slug(name);

  const create = async () => {
    setBusy(true);
    setMessage('');
    try {
      await apiFetch('/api/schools', { method: 'POST', body: { id: newId, name, subdomains: [sub.trim().toLowerCase()], branding: {} } });
      await onChanged();
      setName('');
      setId('');
      setSub('');
      setMessage(`Added. Next: set up ${schoolAddress(sub.trim().toLowerCase())} (steps under the school).`);
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-4">
      <Card title={`Schools (${schools.length})`}>
        {schools.length === 0 ? <p className="m-0 text-muted">No schools yet.</p> : (
          <ul className="m-0 grid list-none gap-3 p-0">
            {schools.map((s) => <SchoolRow key={`${s.id}-${s.updatedAt}`} school={s} onChanged={onChanged} onOpen={() => onOpen(s.id)} />)}
          </ul>
        )}
      </Card>
      <Card title="Add a school">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm font-bold">School name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Downe House School" className="mt-1 w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 font-normal" /></label>
          <label className="text-sm font-bold">Sub-domain<input value={sub} onChange={(e) => setSub(e.target.value)} placeholder="e.g. dhs-cs" className="mt-1 w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono font-normal" /></label>
          <label className="text-sm font-bold">Short id <span className="font-normal text-muted">(can’t change later)</span><input value={newId} onChange={(e) => setId(slug(e.target.value))} className="mt-1 w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono font-normal" /></label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-teal min-h-10 px-4 text-sm" disabled={busy || !name.trim() || !sub.trim() || !SCHOOL_ID.test(newId)} onClick={create}>
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />} Add school
          </button>
          {message && <span role="status" className="text-sm font-semibold">{message}</span>}
        </div>
      </Card>
    </div>
  );
}
