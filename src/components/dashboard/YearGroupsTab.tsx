import { useState } from 'react';
import { Loader2, RotateCcw, Save } from 'lucide-react';
import type { School, YearGroupName } from '../../content/school';
import { apiFetch } from '../../lib/api';
import { Card } from '../admin/appearanceParts';

const YEARS = [7, 8, 9, 10, 11, 12, 13];

/**
 * A school's own names for Years 7–13 (V7's Year Group Preferred Names), e.g.
 * Downe House's Remove, Lower 4th… The topic, year and weekly planners,
 * Schemes of Work and the calendar use them on the school's sub-domain.
 */
export default function YearGroupsTab({ school, onChanged }: { school: School; onChanged: (id?: string) => Promise<void> }) {
  const start = () => YEARS.map((key) => school.yearGroups?.find((y) => y.key === key) ?? { key });
  const [rows, setRows] = useState<YearGroupName[]>(start);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const dirty = JSON.stringify(rows) !== JSON.stringify(start());
  const set = (key: number, patch: Partial<YearGroupName>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  const save = async () => {
    setSaving(true);
    setMessage('');
    try {
      await apiFetch(`/api/schools/${school.id}`, { method: 'PUT', body: { ...school, yearGroups: rows } });
      await onChanged(school.id);
      setMessage(`Saved: ${school.name}’s planners now use these names.`);
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title={`Year group names — ${school.name}`}>
      <p className="mt-0 mb-4 text-sm text-muted">Shown instead of “Year 7”, “Year 8”… in the topic, year and weekly planners, Schemes of Work and the calendar on {school.name}’s sub-domain. Leave a name blank to use the standard one.</p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="text-left text-xs tracking-wide text-muted uppercase">
              <th className="py-2 pr-3">Standard</th>
              <th className="py-2 pr-3">School’s name</th>
              <th className="py-2">Short name</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-t border-line">
                <td className="py-2 pr-3 font-bold">Year {r.key}</td>
                <td className="py-2 pr-3"><input value={r.customName ?? ''} onChange={(e) => set(r.key, { customName: e.target.value || undefined })} placeholder={`Year ${r.key}`} maxLength={40} className="w-full rounded-lg border border-line bg-surface px-2.5 py-1.5" /></td>
                <td className="py-2"><input value={r.shortName ?? ''} onChange={(e) => set(r.key, { shortName: e.target.value || undefined })} placeholder={`Y${r.key}`} maxLength={10} className="w-28 rounded-lg border border-line bg-surface px-2.5 py-1.5" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-teal min-h-10 px-4 text-sm" disabled={!dirty || saving} onClick={save}>
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save
        </button>
        <button type="button" className="flex items-center gap-1.5 text-sm font-bold text-muted hover:text-teal" disabled={!dirty} onClick={() => setRows(start())}>
          <RotateCcw size={14} /> Undo changes
        </button>
        {message && <span role="status" className="text-sm font-semibold">{message}</span>}
      </div>
    </Card>
  );
}
