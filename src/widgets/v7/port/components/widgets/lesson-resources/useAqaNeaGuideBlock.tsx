// Split out of AqaNeaGuideBlock.tsx (copied from CompshawV7) to keep files under 500 lines.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ClipboardCheck, GraduationCap, CalendarClock, Sparkles, AlertTriangle, Check, Plus, Trash2, ChevronRight, Lightbulb } from 'lucide-react';
import { AqaNeaGuideData, CurriculumBlock, NeaChecklistItem, NeaStage } from '../../../types';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../utils/safeStorage';
import { type AqaNeaGuideBlockProps, EMPTY_DATA } from './AqaNeaGuideBlock';

export function useAqaNeaGuideBlock({ block, isTeacherMode, isEditingSettings, onUpdateBlock }: AqaNeaGuideBlockProps) {
  const data: AqaNeaGuideData = block.aqaNeaGuideData || EMPTY_DATA;
  const stages = data.stages || [];

  const [activeTab, setActiveTab] = useState<string>('overview');
  const [editingStageId, setEditingStageId] = useState<string | null>(stages[0]?.id || null);

  const [completed, setCompleted] = useState<string[]>(() => {
    try {
      const saved = safeLocalStorageGet(`completed-${block.id}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const saved = safeLocalStorageGet(`completed-${block.id}`);
      setCompleted(saved ? JSON.parse(saved) : []);
    } catch {
      setCompleted([]);
    }
  }, [block.id]);

  const toggleChecklistItem = (itemId: string) => {
    setCompleted((prev) => {
      const next = prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId];
      safeLocalStorageSet(`completed-${block.id}`, JSON.stringify(next));
      return next;
    });
  };

  const persist = (updates: Partial<AqaNeaGuideData>) => {
    onUpdateBlock({ ...block, aqaNeaGuideData: { ...data, ...updates } });
  };

  const updateStage = (stageId: string, updates: Partial<NeaStage>) => {
    persist({ stages: stages.map((s) => (s.id === stageId ? { ...s, ...updates } : s)) });
  };

  const addStage = () => {
    const newStage: NeaStage = {
      id: `nea-stage-${Date.now()}`,
      title: `${stages.length + 1}. New Stage`,
      summary: '',
      guidance: '',
      tips: [],
      checklist: [],
    };
    persist({ stages: [...stages, newStage] });
    setEditingStageId(newStage.id);
  };

  const removeStage = (stageId: string) => {
    persist({ stages: stages.filter((s) => s.id !== stageId) });
    if (editingStageId === stageId) setEditingStageId(stages.find((s) => s.id !== stageId)?.id || null);
    if (activeTab === stageId) setActiveTab('overview');
  };

  const totalChecklistItems = stages.reduce((sum, s) => sum + s.checklist.length, 0);
  const completedChecklistItems = stages.reduce(
    (sum, s) => sum + s.checklist.filter((item) => completed.includes(item.id)).length,
    0
  );
  const progressPct = totalChecklistItems > 0 ? Math.round((completedChecklistItems / totalChecklistItems) * 100) : 0;

  // ---------------------------------------------------------------------
  // EDIT MODE
  // ---------------------------------------------------------------------
  return { block, isTeacherMode, isEditingSettings, onUpdateBlock, data, stages, activeTab, setActiveTab, editingStageId, setEditingStageId, completed, setCompleted, toggleChecklistItem, persist, updateStage, addStage, removeStage, totalChecklistItems, completedChecklistItems, progressPct };
}

export type AqaNeaGuideBlockState = ReturnType<typeof useAqaNeaGuideBlock>;
