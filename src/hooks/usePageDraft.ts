import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BlockType, CurriculumBlock, Page } from '../content/types';
import { createBlock } from '../widgets/registry';
import { newId } from '../widgets/shared/fields';
import { apiFetch } from '../lib/api';
import { useAdmin } from '../admin/AdminContext';
import { getSchool } from '../theme/schoolStore';
import { TEACHER_PLANNING_TYPES } from '../content/school';

/**
 * Admin edits to a page are kept as a local draft until "Save" sends the
 * whole page to the server in one go (like Compshaw's per-page save).
 */
export function usePageDraft(page: Page | null, onSaved: (page: Page) => void, reload: () => void = () => {}) {
  const { setHasUnsavedChanges } = useAdmin();
  const [draft, setDraft] = useState<Page | null>(page);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDraft(page);
    setError('');
  }, [page]);

  const dirty = useMemo(() => Boolean(page && draft && JSON.stringify(page) !== JSON.stringify(draft)), [page, draft]);

  useEffect(() => {
    setHasUnsavedChanges(dirty);
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, setHasUnsavedChanges]);
  useEffect(() => () => setHasUnsavedChanges(false), [setHasUnsavedChanges]);

  const setBlocks = useCallback((fn: (blocks: CurriculumBlock[]) => CurriculumBlock[]) => {
    setDraft((d) => (d ? { ...d, blocks: fn(d.blocks) } : d));
  }, []);

  const actions = useMemo(
    () => ({
      setMeta: (patch: Partial<Pick<Page, 'title' | 'summary' | 'layout' | 'theme' | 'audience'>>) => setDraft((d) => (d ? { ...d, ...patch } : d)),
      updateBlock: (block: CurriculumBlock) => setBlocks((bs) => bs.map((b) => (b.id === block.id ? block : b))),
      insertBlock: (index: number, type: BlockType) => {
        // Teacher planning added on a school's address belongs to that school ("Shown to" can change it).
        const school = getSchool();
        const block = { ...createBlock(type), ...(school && TEACHER_PLANNING_TYPES.has(type) ? { audience: school.id } : {}) };
        setBlocks((bs) => [...bs.slice(0, index), block, ...bs.slice(index)]);
        return block.id;
      },
      moveBlock: (id: string, dir: -1 | 1) =>
        setBlocks((bs) => {
          const i = bs.findIndex((b) => b.id === id);
          const j = i + dir;
          if (i < 0 || j < 0 || j >= bs.length) return bs;
          const next = [...bs];
          [next[i], next[j]] = [next[j], next[i]];
          return next;
        }),
      duplicateBlock: (id: string) =>
        setBlocks((bs) => {
          const i = bs.findIndex((b) => b.id === id);
          if (i < 0) return bs;
          const copy = { ...structuredClone(bs[i]), id: newId(), locked: false };
          return [...bs.slice(0, i + 1), copy, ...bs.slice(i + 1)];
        }),
      removeBlock: (id: string) => setBlocks((bs) => bs.filter((b) => b.id !== id || b.locked)),
      toggleLock: (id: string) => setBlocks((bs) => bs.map((b) => (b.id === id ? { ...b, locked: !b.locked } : b))),
      discard: () => {
        setDraft(page);
        setError('');
      },
    }),
    [page, setBlocks],
  );

  const save = useCallback(async () => {
    if (!draft) return;
    setSaving(true);
    setError('');
    try {
      const saved = await apiFetch<Page>(`/api/pages/${draft.id}`, {
        method: 'PUT',
        body: { title: draft.title, summary: draft.summary, blocks: draft.blocks, layout: draft.layout ?? 'icons', theme: draft.theme ?? null, audience: draft.audience ?? null },
      });
      onSaved(saved);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }, [draft, onSaved]);

  return { draft, dirty, saving, error, save, reload, ...actions };
}

export type PageDraft = ReturnType<typeof usePageDraft>;
