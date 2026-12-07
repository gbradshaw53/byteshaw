// Split out of AiDataExplorerWidget.tsx (copied from CompshawV7) to keep files under 500 lines.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Database, Sparkles, ShieldAlert, Loader2, Download, RotateCcw, BookOpen } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../../utils/safeStorage';
import { type AiDataExplorerWidgetProps, type Dataset, getUserKey, toCsv, pickChartColumn } from './aiDataExplorerWidgetParts';

export function useAiDataExplorerWidget({ block, isTeacherMode, isEditingSettings, onUpdateBlock }: AiDataExplorerWidgetProps) {
  const data = block.aiDataExplorerData || {};
  const persist = (updates: Partial<typeof data>) => {
    onUpdateBlock({ ...block, aiDataExplorerData: { ...data, ...updates } });
  };

  const title = data.title || block.title || 'AI Data Explorer';
  const storageKey = `cs_ai_data_explorer_${block.id}_${getUserKey()}`;

  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [redirectMessage, setRedirectMessage] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  // A second, independently-generated dataset on the SAME topic — each
  // generation calls the AI fresh, so the exact messy artifacts (which
  // cells are blank, which row is duplicated, how a number's formatted)
  // differ between the two, but the underlying real facts should roughly
  // agree once both are cleaned. Lets a student (or pair) cross-check
  // their cleaned numbers against an independent second pull of the same
  // real-world data, rather than just trusting the one dataset they
  // happened to get — a genuine extension toward the "non-obvious
  // patterns"/rigour end of the marking rubric, not just more rows to chart.
  const [dataset2, setDataset2] = useState<Dataset | null>(null);
  const [isGenerating2, setIsGenerating2] = useState(false);

  // Restores whatever dataset a student last generated — losing it on a
  // simple page reload (before they'd finished copying it into a
  // spreadsheet) would mean burning another AI generation just to get the
  // same kind of data back.
  useEffect(() => {
    try {
      const raw = safeLocalStorageGet(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.topic === 'string') setTopic(parsed.topic);
        if (parsed && parsed.dataset) setDataset({ sources: [], ...parsed.dataset });
        if (parsed && parsed.dataset2) setDataset2({ sources: [], ...parsed.dataset2 });
      }
    } catch { /* first visit / corrupt save — start fresh */ }
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  useEffect(() => {
    if (!loaded) return;
    safeLocalStorageSet(storageKey, JSON.stringify({ topic, dataset, dataset2 }));
  }, [loaded, storageKey, topic, dataset, dataset2]);

  const handleGenerate = async (topicOverride?: string) => {
    const trimmed = (topicOverride ?? topic).trim();
    if (!trimmed || isGenerating) return;
    setTopic(trimmed);
    setIsGenerating(true);
    setRedirectMessage(null);

    try {
      const res = await fetch('/api/generate-ai-dataset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: trimmed }),
      });
      const result = await res.json().catch(() => ({}));
      if (!result.onTopic) {
        setDataset(null);
        setRedirectMessage(result.message || "I can only provide real factual data for spreadsheet practice — try a different topic.");
        return;
      }
      setDataset({
        message: result.message || '',
        datasetTitle: result.datasetTitle || 'Generated Dataset',
        columns: Array.isArray(result.columns) ? result.columns : [],
        rows: Array.isArray(result.rows) ? result.rows : [],
        sources: Array.isArray(result.sources) ? result.sources : [],
      });
      // A regeneration of the FIRST dataset makes any existing comparison
      // dataset stale (it was pulled to compare against the previous
      // generation) — clear it rather than leave a mismatched pair showing.
      setDataset2(null);
    } catch {
      setDataset(null);
      setRedirectMessage('Could not reach the AI helper — please check your connection and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // A second, independent pull of the same topic — same endpoint/shape as
  // handleGenerate, just landing in dataset2 instead of replacing dataset,
  // so a student can compare the two rather than losing the first.
  const handleGenerateSecond = async () => {
    const trimmed = topic.trim();
    if (!trimmed || isGenerating2 || !dataset) return;
    setIsGenerating2(true);
    try {
      const res = await fetch('/api/generate-ai-dataset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: trimmed }),
      });
      const result = await res.json().catch(() => ({}));
      if (!result.onTopic) return;
      setDataset2({
        message: result.message || '',
        datasetTitle: result.datasetTitle || 'Generated Dataset',
        columns: Array.isArray(result.columns) ? result.columns : [],
        rows: Array.isArray(result.rows) ? result.rows : [],
        sources: Array.isArray(result.sources) ? result.sources : [],
      });
    } catch {
      // Best-effort — leaves whatever dataset2 (if any) already showing.
    } finally {
      setIsGenerating2(false);
    }
  };

  const handleDownload = (toDownload: Dataset, suffix?: string) => {
    const csv = toCsv(toDownload.columns, toDownload.rows);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const safeName = toDownload.datasetTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'dataset';
    a.download = `${safeName}${suffix || ''}.csv`;
    document.body.append(a);
    a.click();
    a.remove();
  };

  const chartColumn = useMemo(
    () => (dataset ? pickChartColumn(dataset.columns, dataset.rows) : null),
    [dataset]
  );
  const chartColumn2 = useMemo(
    () => (dataset2 ? pickChartColumn(dataset2.columns, dataset2.rows) : null),
    [dataset2]
  );

  return { block, isTeacherMode, isEditingSettings, onUpdateBlock, data, persist, title, storageKey, topic, setTopic, isGenerating, setIsGenerating, dataset, setDataset, redirectMessage, setRedirectMessage, loaded, setLoaded, dataset2, setDataset2, isGenerating2, setIsGenerating2, handleGenerate, handleGenerateSecond, handleDownload, chartColumn, chartColumn2 };
}

export type AiDataExplorerWidgetState = ReturnType<typeof useAiDataExplorerWidget>;
