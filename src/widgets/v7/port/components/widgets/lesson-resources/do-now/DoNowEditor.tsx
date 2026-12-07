/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { ListChecks } from 'lucide-react';
import { CurriculumBlock, DoNowData } from '../../../../types';
import { parseDoNowLines, renderInlineMarkdown } from './doNowUtils';

interface DoNowEditorProps {
  block: CurriculumBlock;
  data: DoNowData;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
}

export function DoNowEditor({ block, data, onUpdateBlock }: DoNowEditorProps) {
  const update = (patch: Partial<DoNowData>) => {
    onUpdateBlock({ ...block, doNowData: { ...data, ...patch } });
  };

  const previewLines = useMemo(() => parseDoNowLines(data.markdownTasks), [data.markdownTasks]);
  const taskCount = previewLines.filter((l) => l.kind === 'task').length;

  return (
    <div className="space-y-4 border-2 border-dashed border-emerald-200 dark:border-emerald-900/40 rounded-xl p-4 bg-emerald-50/20 dark:bg-emerald-950/10">
      <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 uppercase tracking-wider">
        <ListChecks className="w-3.5 h-3.5" />
        Configure Do Now
      </span>

      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">Topic Title</label>
        <input
          type="text"
          value={data.topicTitle}
          onChange={(e) => update({ topicTitle: e.target.value })}
          placeholder="e.g. Do Now: Binary Conversion"
          className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 font-bold"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">
          Tasks (markdown — one task per line)
        </label>
        <textarea
          value={data.markdownTasks}
          onChange={(e) => update({ markdownTasks: e.target.value })}
          rows={8}
          placeholder={'## Starter\n- Convert 1011 to denary\n- Convert 26 to binary\n\n## Main task\n1. Open the worksheet\n2. Complete questions 1-5'}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 font-mono leading-relaxed"
        />
        <p className="mt-1 text-[11px] text-gray-400">
          Each line becomes a tickable task. Start a line with <code>#</code> for a section heading. Use{' '}
          <code>**bold**</code>, <code>*italic*</code>, or <code>`code`</code> for inline formatting.
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1">Celebration Message (optional)</label>
        <input
          type="text"
          value={data.celebrationMessage || ''}
          onChange={(e) => update({ celebrationMessage: e.target.value })}
          placeholder="Every task ticked off — brilliant work!"
          className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100"
        />
      </div>

      {previewLines.length > 0 && (
        <div className="pt-3 border-t border-emerald-100 dark:border-emerald-900/30 space-y-1.5">
          <span className="text-[11px] font-semibold text-gray-400">Preview — {taskCount} task{taskCount === 1 ? '' : 's'}</span>
          <div className="space-y-1">
            {previewLines.map((line) => line.kind === 'heading' ? (
              <div key={line.id} className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider pt-1">
                {renderInlineMarkdown(line.text)}
              </div>
            ) : (
              <div key={line.id} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <span className="w-3.5 h-3.5 rounded border border-slate-300 dark:border-slate-600 shrink-0" />
                <span>{renderInlineMarkdown(line.text)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
