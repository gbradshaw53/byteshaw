/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Database, Sparkles, ShieldAlert, Loader2, Download, RotateCcw, BookOpen } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../../utils/safeStorage';
import { useAiDataExplorerWidget } from './useAiDataExplorerWidget';
import { type AiDataExplorerWidgetProps } from './aiDataExplorerWidgetParts';
import { AiDataExplorerWidgetPartA } from './AiDataExplorerWidgetPartA';

export function AiDataExplorerWidget({ block, isTeacherMode, isEditingSettings, onUpdateBlock }: AiDataExplorerWidgetProps) {
  const s = useAiDataExplorerWidget({ block, isTeacherMode, isEditingSettings, onUpdateBlock });
  const { data } = s;
  return (
    <div className="bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-2xl overflow-hidden" id={`ai-data-explorer-${block.id}`}>
      <AiDataExplorerWidgetPartA s={s} />
    </div>
  );
}
