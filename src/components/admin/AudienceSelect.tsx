import { useEffect, useState } from 'react';
import type { School } from '../../content/school';
import { apiFetch } from '../../lib/api';
import { TEACHERS_ONLY, parseAudience } from '../../content/audience';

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
 * Who sees a page or widget: everyone (public), only one school's sub-domain (it "belongs" to that
 * school), or only that school's signed-in teachers there (see src/content/audience.ts). Admins see
 * everything anywhere.
 */
export default function AudienceSelect({ value, onChange, className = '', compact = false }: { value?: string; onChange: (audience: string | undefined) => void; className?: string; compact?: boolean }) {
  const schools = useSchoolList();
  const known = !value || schools.some((s) => s.id === value || `${s.id}${TEACHERS_ONLY}` === value);
  return (
    <select
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value || undefined)}
      title="Who sees this: everyone, only one school’s sub-domain, or only that school’s signed-in teachers"
      aria-label="Shown to"
      className={`${className} ${value ? 'border-amber bg-amber/15 font-bold' : ''}`}
    >
      <option value="">{compact ? 'Public' : 'Everyone (public)'}</option>
      {schools.map((s) => {
        const where = s.subdomains[0] ? ` (${s.subdomains[0]})` : '';
        return [
          <option key={s.id} value={s.id}>Only {s.name}{where}</option>,
          <option key={`${s.id}-t`} value={`${s.id}${TEACHERS_ONLY}`}>Only {s.name} teachers, signed in{where}</option>,
        ];
      })}
      {!known && <option value={value}>Only {value}</option>}
    </select>
  );
}

/** Short label for lists and chips: '' (public), 'school only' or 'teachers only'. */
export function audienceLabel(value: string | undefined): string {
  const a = parseAudience(value);
  return !a ? '' : a.teachersOnly ? 'teachers only' : 'school only';
}
