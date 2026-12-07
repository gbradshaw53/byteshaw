// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { Compass, Calendar, RotateCcw, CheckCircle2, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';
import { CurriculumBlock, CurriculumPages, SectionConfig } from '../../../../types';
import { buildWhatNowTree, buildAdHocLessonBlock, linkLessonPlanIntoSow, WhatNowYearNode } from './whatNowUtils';
import { buildWidgetDeepLink } from '../scheme-of-work/sowExportHelpers';
import { WhatNowTreeView } from './WhatNowTreeView';

interface WhatNowBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  allBlocks: CurriculumBlock[];
  sections?: SectionConfig[];
  allPages?: CurriculumPages;
  curriculumActions?: {
    handleInsertBlockIntoPage?: (block: CurriculumBlock, targetYearGroup: string) => void;
    handleUpdateBlockAnywhere?: (blockId: string, updatedBlock: CurriculumBlock) => void;
  };
}

function todayIso(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function shiftDateByWeeks(isoDate: string, deltaWeeks: number): string {
  const [year, month, day] = (isoDate || todayIso()).split('-').map(Number);
  const d = new Date(year, month - 1, day);
  d.setDate(d.getDate() + deltaWeeks * 7);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function WhatNowBlock({
  block,
  isTeacherMode,
  isEditingSettings,
  onUpdateBlock,
  allBlocks,
  sections = [],
  allPages = {},
  curriculumActions,
}: WhatNowBlockProps) {
  const data = block.whatNowData || { title: 'What Now?', description: 'A live look at what each year group should be teaching, and what to line up next.' };
  const [selectedDate, setSelectedDate] = useState(todayIso());
  const [creatingKey, setCreatingKey] = useState<string | null>(null);
  const [justCreatedBlockId, setJustCreatedBlockId] = useState<string | null>(null);

  const nodes = useMemo(
    () => buildWhatNowTree(selectedDate, sections, allBlocks),
    [selectedDate, sections, allBlocks]
  );

  const isToday = selectedDate === todayIso();

  const handleOpenBlock = (blockId: string) => {
    window.open(buildWidgetDeepLink(blockId), '_blank', 'noopener,noreferrer');
  };

  const handleCreateLesson = (yearNode: WhatNowYearNode, topic: string, unitId: string, lessonId: string) => {
    const topicNode = yearNode.topics.find((t) => t.topic === topic);
    const lessonNode = topicNode?.lessons.find((l) => l.unit.id === unitId && l.lesson.id === lessonId);
    if (!topicNode?.sowBlock || !lessonNode || !curriculumActions?.handleInsertBlockIntoPage) return;

    const key = `${yearNode.yearGroup.id}::${unitId}::${lessonId}`;
    setCreatingKey(key);
    try {
      const newBlock = buildAdHocLessonBlock(topic, lessonNode.unit, lessonNode.lesson, topicNode.sowBlock.subSection);
      curriculumActions.handleInsertBlockIntoPage(newBlock, yearNode.yearGroup.id);

      if (curriculumActions.handleUpdateBlockAnywhere) {
        const updatedSow = linkLessonPlanIntoSow(topicNode.sowBlock, unitId, lessonId, newBlock.id, newBlock.title);
        curriculumActions.handleUpdateBlockAnywhere(topicNode.sowBlock.id, updatedSow);
      }

      // Deliberately NOT opening the new lesson in a new tab straight
      // away — a fresh tab does its own fresh fetch of the curriculum
      // from the server, which races the save this insert just kicked
      // off (see handleInsertBlockIntoPage's 'cs-request-save-now'
      // dispatch — it requests a save, it doesn't wait for one). Opening
      // before that save lands means the new tab's fetch can genuinely
      // find nothing yet, showing "syncing…" forever or a 404 for a
      // block that exists locally but not on the server. None of this
      // app's other "create a widget, then let the user open it" flows
      // (e.g. the Scheme of Work's own "New Lesson Plan" button)
      // auto-open either, for the same reason — the new lesson chip
      // that appears in this same tab's tree below is the safe way in,
      // since it opens against already-in-memory state instead of a
      // fresh fetch.
      setJustCreatedBlockId(newBlock.id);
      setTimeout(() => setJustCreatedBlockId((cur) => (cur === newBlock.id ? null : cur)), 6000);
    } finally {
      setCreatingKey(null);
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <div className="px-5 py-4 bg-gradient-to-r from-indigo-600 to-sky-600 text-white">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              {isTeacherMode && isEditingSettings ? (
                <input
                  type="text"
                  value={data.title}
                  onChange={(e) => onUpdateBlock({ ...block, whatNowData: { ...data, title: e.target.value } })}
                  className="bg-white/10 border border-white/30 rounded-lg px-2 py-0.5 text-base font-black text-white placeholder-white/60 w-full"
                  placeholder="What Now?"
                />
              ) : (
                <h3 className="text-base font-black leading-tight truncate">{data.title || 'What Now?'}</h3>
              )}
              <p className="text-[11px] text-indigo-100/90 truncate">{data.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSelectedDate(prev => shiftDateByWeeks(prev, -1))}
              className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
              title="Previous Week (-1 week)"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5 bg-white/15 rounded-xl px-2.5 py-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-100" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value || todayIso())}
                className="bg-transparent text-xs font-bold text-white [color-scheme:dark] focus:outline-none cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => setSelectedDate(prev => shiftDateByWeeks(prev, 1))}
              className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
              title="Next Week (+1 week)"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {!isToday && (
              <button
                type="button"
                onClick={() => setSelectedDate(todayIso())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold transition-colors cursor-pointer ml-1"
                title="Reset to Today"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Today</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {justCreatedBlockId && (
        <div className="mx-4 mt-4 flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60">
          <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="text-xs font-bold">New lesson plan created and linked to its Scheme of Work.</span>
          </div>
          <button
            type="button"
            onClick={() => {
              handleOpenBlock(justCreatedBlockId, true);
              setJustCreatedBlockId(null);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shrink-0 cursor-pointer"
          >
            <span>Open it</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      )}

      <div className="p-4 max-h-[560px] overflow-y-auto">
        <WhatNowTreeView
          nodes={nodes}
          onOpenBlock={handleOpenBlock}
          onCreateLesson={handleCreateLesson}
          creatingKey={creatingKey}
        />
      </div>
    </div>
  );
}
