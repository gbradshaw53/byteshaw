/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ClipboardList, X, Folder } from 'lucide-react';
import { SectionConfig } from '../../../../types';
import { getYearGroupDisplayName } from '../../../../utils/yearGroupUtils';

interface CreateLessonPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  lessonTitle: string;
  sections: SectionConfig[];
  defaultYearGroupId?: string;
  defaultSubSection?: string;
  onConfirm: (targetYearGroup: string, subSection: string | undefined) => void;
}

export function CreateLessonPlanModal({
  isOpen,
  onClose,
  lessonTitle,
  sections,
  defaultYearGroupId,
  defaultSubSection,
  onConfirm,
}: CreateLessonPlanModalProps) {
  const [selectedYearGroup, setSelectedYearGroup] = useState<string>(
    defaultYearGroupId || sections[0]?.id || ''
  );
  const [selectedSubSection, setSelectedSubSection] = useState<string>(defaultSubSection || '');
  const [isCreatingNewCategory, setIsCreatingNewCategory] = useState<boolean>(false);
  const [newCategoryName, setNewCategoryName] = useState<string>('');

  // Re-default every time the modal opens (for a new lesson)
  useEffect(() => {
    if (!isOpen) return;
    setSelectedYearGroup(defaultYearGroupId || sections[0]?.id || '');
    setSelectedSubSection(defaultSubSection || '');
    setIsCreatingNewCategory(false);
    setNewCategoryName('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, defaultYearGroupId, defaultSubSection]);

  if (!isOpen) return null;

  const activeYearGroup = (sections || []).find((yg) => yg.id === selectedYearGroup);
  const subSections = activeYearGroup?.subSections || [];
  const activeYearGroupName = activeYearGroup?.title ?? null;
  const effectiveCategory = isCreatingNewCategory 
    ? (newCategoryName.trim() || 'New Category') 
    : (selectedSubSection || activeYearGroup?.generalOverviewName || 'General Overview');

  const handleConfirm = () => {
    if (!selectedYearGroup) return;
    const finalSubSection = isCreatingNewCategory ? (newCategoryName.trim() || undefined) : (selectedSubSection || undefined);
    onConfirm(selectedYearGroup, finalSubSection);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100010] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-fuchsia-50/80">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-fuchsia-100 text-fuchsia-700">
              <ClipboardList className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-black text-slate-900">New Lesson Plan Widget</h3>
              <p className="text-[11px] text-slate-500 font-medium">Import "{lessonTitle}" into a new Lesson Plan widget</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-500 leading-relaxed">
            Choose which curriculum page and category/section this Lesson Plan widget should live in. Its topic, objectives,
            prior knowledge and vocabulary will be imported from this Scheme of Work lesson automatically.
          </p>

          {/* Curriculum Page Selector */}
          <div>
            <label className="flex items-center gap-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              <ClipboardList className="w-3 h-3 text-fuchsia-600" /> Curriculum Page
            </label>
            <select
              value={selectedYearGroup}
              onChange={(e) => {
                const newYgId = e.target.value;
                setSelectedYearGroup(newYgId);
                const newYg = (sections || []).find((s) => s.id === newYgId);
                setSelectedSubSection(newYg?.subSections?.[0] || '');
                setIsCreatingNewCategory(false);
              }}
              className="w-full text-sm font-semibold border border-slate-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-fuchsia-500 focus:outline-none cursor-pointer"
            >
              {(sections || []).map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.title || sec.shortName || sec.id}
                </option>
              ))}
            </select>
          </div>

          {/* Category / Subsection Selector */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="flex items-center gap-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <Folder className="w-3 h-3 text-amber-500" /> Category / Section Folder
              </label>
              <button
                type="button"
                onClick={() => {
                  setIsCreatingNewCategory(!isCreatingNewCategory);
                  if (!isCreatingNewCategory) setNewCategoryName('');
                }}
                className="text-[11px] font-extrabold text-fuchsia-600 hover:text-fuchsia-800 cursor-pointer"
              >
                {isCreatingNewCategory ? '← Choose Existing' : '+ Add New Category'}
              </button>
            </div>

            {isCreatingNewCategory ? (
              <div className="space-y-1">
                <input
                  type="text"
                  autoFocus
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="e.g. Induction, Term 1, Lesson Plans..."
                  className="w-full text-sm font-semibold border border-fuchsia-400 rounded-lg px-3 py-2 bg-fuchsia-50/40 text-slate-900 focus:ring-2 focus:ring-fuchsia-500 focus:outline-none"
                />
                <p className="text-[10px] text-fuchsia-700 font-medium">This new category will be created and added to the page automatically.</p>
              </div>
            ) : (
              <select
                value={selectedSubSection}
                onChange={(e) => {
                  if (e.target.value === '__CREATE_NEW__') {
                    setIsCreatingNewCategory(true);
                  } else {
                    setSelectedSubSection(e.target.value);
                  }
                }}
                className="w-full text-sm font-semibold border border-slate-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-fuchsia-500 focus:outline-none cursor-pointer"
              >
                <option value="">{activeYearGroup?.generalOverviewName || 'General Overview'} (Main Page)</option>
                {subSections.map((sec) => (
                  <option key={sec} value={sec}>{sec}</option>
                ))}
                <option value="__CREATE_NEW__" className="font-bold text-fuchsia-600 bg-fuchsia-50">+ Add new category...</option>
              </select>
            )}
          </div>

          {/* Storage Summary Confirmation */}
          <div className="bg-fuchsia-50/70 border border-fuchsia-200/80 rounded-xl p-3 text-xs text-fuchsia-950 flex items-center gap-2">
            <Folder className="w-4 h-4 text-fuchsia-600 shrink-0" />
            <span>
              Will be saved in: <strong className="font-black text-fuchsia-900">{activeYearGroupName || 'Selected Page'}</strong>
              {' ➔ '}
              <strong className="font-bold text-fuchsia-800">{effectiveCategory}</strong>
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-slate-200 bg-slate-50">
          <button
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!selectedYearGroup}
            className="px-4 py-2 bg-fuchsia-600 hover:bg-fuchsia-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-xs font-black cursor-pointer transition-colors shadow-sm"
          >
            Create Lesson Plan
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
