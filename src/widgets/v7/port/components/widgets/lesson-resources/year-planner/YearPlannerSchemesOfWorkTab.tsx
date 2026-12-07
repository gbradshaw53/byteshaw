/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CurriculumBlock } from '../../../../types';
import { Plus, Trash2 } from 'lucide-react';
import { appConfirm } from '../../../../utils/appDialog';

interface YearPlannerSchemesOfWorkTabProps {
  allBlocks: CurriculumBlock[];
  onCreateSow: (title: string) => void;
  onToggleVisibility: (sowBlock: CurriculumBlock, makeAvailable: boolean) => void;
  onDeleteSow: (blockId: string) => void;
}

export function YearPlannerSchemesOfWorkTab({
  allBlocks,
  onCreateSow,
  onToggleVisibility,
  onDeleteSow,
}: YearPlannerSchemesOfWorkTabProps) {
  const [creatingNew, setCreatingNew] = useState(false);
  const [newSowTitle, setNewSowTitle] = useState('');

  // Get all scheme of work blocks
  const sowBlocks = allBlocks.filter(b => b.type === 'scheme_of_work');

  const handleCreateNewSow = () => {
    if (!newSowTitle.trim()) return;
    onCreateSow(newSowTitle.trim());
    setNewSowTitle('');
    setCreatingNew(false);
  };

  const handleDeleteSow = async (blockId: string) => {
    if (!(await appConfirm('Are you sure you want to delete this Scheme of Work?'))) return;
    onDeleteSow(blockId);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header with Add Button */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Available Schemes of Work</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage which Schemes of Work are available as widgets in your curriculum
          </p>
        </div>
        {!creatingNew && (
          <button
            onClick={() => setCreatingNew(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs transition-all shadow-md hover:shadow-lg"
          >
            <Plus className="w-4 h-4" />
            Add New SOW
          </button>
        )}
      </div>

      {/* Create New SOW Form */}
      {creatingNew && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border-2 border-emerald-300 dark:border-emerald-900/50 space-y-3">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 block">
              Scheme of Work Title
            </label>
            <input
              type="text"
              value={newSowTitle}
              onChange={(e) => setNewSowTitle(e.target.value)}
              placeholder="Enter a title for the new Scheme of Work..."
              className="w-full px-3 py-2.5 border border-emerald-300 dark:border-emerald-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateNewSow();
                if (e.key === 'Escape') setCreatingNew(false);
              }}
              autoFocus
            />
          </div>
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => {
                setCreatingNew(false);
                setNewSowTitle('');
              }}
              className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateNewSow}
              disabled={!newSowTitle.trim()}
              className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Create
            </button>
          </div>
        </div>
      )}

      {/* List of Schemes of Work */}
      {sowBlocks.length === 0 ? (
        <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-900/30 border border-dashed border-slate-300 dark:border-slate-700 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No Schemes of Work found. Create one to get started!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sowBlocks.map((sowBlock) => {
            const isVisible = sowBlock.isVisibleToStudents !== false;

            return (
              <div
                key={sowBlock.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
              >
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-[200px]">
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                      {sowBlock.title}
                    </h4>
                    {sowBlock.content && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                        {sowBlock.content}
                      </p>
                    )}
                    {sowBlock.subSection && (
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                        Section: <span className="font-semibold">{sowBlock.subSection}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Make Available as Widget Toggle */}
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id={`sow-visible-${sowBlock.id}`}
                        checked={isVisible}
                        onChange={(e) => onToggleVisibility(sowBlock, e.target.checked)}
                        className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                      />
                      <label
                        htmlFor={`sow-visible-${sowBlock.id}`}
                        className="text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer select-none whitespace-nowrap"
                      >
                        {isVisible ? 'Widget Visible' : 'Widget Hidden'}
                      </label>
                    </div>

                    {/* Delete Button */}
                    <button
                      onClick={() => handleDeleteSow(sowBlock.id)}
                      className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all"
                      title="Delete this Scheme of Work"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Info Box */}
      <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/50">
        <p className="text-xs text-indigo-900 dark:text-indigo-200">
          <span className="font-bold">💡 Tip:</span> Check the "Widget Visible" box to make a Scheme of Work available as a widget in your curriculum. This allows teachers and students to view and interact with it. Uncheck to hide the widget while keeping the Scheme of Work data.
        </p>
      </div>
    </div>
  );
}
