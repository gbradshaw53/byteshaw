import { useCallback, useEffect, useState } from 'react';
import type { School } from '../../content/school';
import { apiFetch } from '../../lib/api';
import { getSchool, refreshSchool } from '../../theme/schoolStore';

/** Admins: every school, plus which one the dashboard is working on. */
export function useSchools() {
  const [schools, setSchools] = useState<School[] | null>(null);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState<string>(() => getSchool()?.id ?? '');

  const reload = useCallback(async () => {
    try {
      const list = await apiFetch<School[]>('/api/schools');
      setSchools(list);
      setSelectedId((id) => (list.some((s) => s.id === id) ? id : list[0]?.id ?? ''));
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  /** After a change: refresh the list, and this address's school if it was the one changed. */
  const changed = useCallback(async (id?: string) => {
    await reload();
    if (!id || id === getSchool()?.id) await refreshSchool();
  }, [reload]);

  const selected = schools?.find((s) => s.id === selectedId) ?? null;
  return { schools, error, selected, selectedId, setSelectedId, reload, changed };
}

/** A school's address for a sub-domain: dhs-cs.byteshaw.com (or dhs-cs.localhost:3001 when working locally). */
export function schoolAddress(sub: string): string {
  const { hostname, port } = window.location;
  const local = hostname === 'localhost' || hostname.endsWith('.localhost');
  return local ? `${sub}.localhost${port ? `:${port}` : ''}` : `${sub}.byteshaw.com`;
}
