import { useEffect, useState } from 'react';
import type { School } from '../../content/school';
import { apiFetch } from '../../lib/api';

let schoolList: Promise<School[]> | null = null;

/** The schools (admins only), loaded once per visit. */
export function useSchoolList(): School[] {
  const [list, setList] = useState<School[]>([]);
  useEffect(() => {
    schoolList ??= apiFetch<School[]>('/api/schools').catch(() => {
      schoolList = null;
      return [];
    });
    let live = true;
    schoolList.then((l) => live && setList(l));
    return () => {
      live = false;
    };
  }, []);
  return list;
}

/**
 * Who sees a page or widget: everyone (public), or only one school's
 * sub-domain (it "belongs" to that school). Admins see everything anywhere.
 */
export default function AudienceSelect({ value, onChange, className = '', compact = false }: { value?: string; onChange: (audience: string | undefined) => void; className?: string; compact?: boolean }) {
  const schools = useSchoolList();
  const known = !value || schools.some((s) => s.id === value);
  return (
    <select
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value || undefined)}
      title="Who sees this: everyone, or only one school’s sub-domain"
      aria-label="Shown to"
      className={`${className} ${value ? 'border-amber bg-amber/15 font-bold' : ''}`}
    >
      <option value="">{compact ? 'Public' : 'Everyone (public)'}</option>
      {schools.map((s) => (
        <option key={s.id} value={s.id}>Only {s.name}{s.subdomains[0] ? ` (${s.subdomains[0]})` : ''}</option>
      ))}
      {!known && <option value={value}>Only {value}</option>}
    </select>
  );
}
