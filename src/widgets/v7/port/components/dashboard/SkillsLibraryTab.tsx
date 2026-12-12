/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { ListChecks, CheckCircle, AlertCircle, Save, RotateCcw, Download, Upload } from 'lucide-react';
import { getSchoolYearGroupConfigs, YearGroupDefinition } from '../../utils/yearGroupUtils';
import { getSchoolSkillsLibrary, fetchSchoolSkillsLibrary, saveSchoolSkillsLibrary, SkillsLibrary } from '../../utils/skillsLibraryUtils';
import { SkillTagInput } from '../shared/SkillTagInput';
import { appConfirm } from '../../utils/appDialog';

interface SkillsLibraryTabProps {
  schoolId: string;
}

/** Reads an uploaded skills-library JSON file, accepting either the raw
 * `{ "7": [...], "10": [...] }` shape or the wrapped
 * `{ skillsByYearGroup: { "7": [...] } }` shape the export button and the
 * backend both use, so a file exported from here (or pulled straight out
 * of the schools/{id}/settings/skillsLibrary Firestore doc) re-imports
 * cleanly either way. */
function parseImportedLibrary(raw: unknown): SkillsLibrary | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = (raw as any).skillsByYearGroup && typeof (raw as any).skillsByYearGroup === 'object'
    ? (raw as any).skillsByYearGroup
    : raw;
  const result: SkillsLibrary = {};
  for (const [key, val] of Object.entries(candidate as Record<string, unknown>)) {
    if (Array.isArray(val) && val.every((s) => typeof s === 'string')) {
      result[key] = val;
    }
  }
  return Object.keys(result).length > 0 ? result : null;
}

/**
 * A generic skills list per year group ('7'..'13'), managed once here and
 * offered as autocomplete suggestions everywhere a Scheme of Work unit or
 * lesson gets tagged with skills (see SchemeOfWorkEditor.tsx's Skills
 * fields) — free text entry there is never restricted to this list, it's
 * a shared vocabulary starting point so tags stay consistent across
 * teachers rather than every teacher inventing their own wording.
 */
export function SkillsLibraryTab({ schoolId }: SkillsLibraryTabProps) {
  const [yearGroupNames] = useState<YearGroupDefinition[]>(() => getSchoolYearGroupConfigs(schoolId));
  const [library, setLibrary] = useState<SkillsLibrary>(() => getSchoolSkillsLibrary(schoolId));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchSchoolSkillsLibrary(schoolId).then(setLibrary).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schoolId]);

  const handleUpdateYearSkills = (key: number, skills: string[]) => {
    setLibrary((prev) => ({ ...prev, [key]: skills }));
  };

  const handleResetYear = (key: number) => {
    setLibrary((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await saveSchoolSkillsLibrary(library, schoolId);
      setMessage({ text: 'Skills library saved successfully!', type: 'success' });
    } catch (err) {
      setMessage({ text: 'Failed to save skills library.', type: 'error' });
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  const handleExportJson = () => {
    const payload = { skillsByYearGroup: library };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `skills-library-${schoolId}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file next time
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      let parsed: SkillsLibrary | null = null;
      try {
        parsed = parseImportedLibrary(JSON.parse(String(reader.result)));
      } catch (err) {
        parsed = null;
      }
      if (!parsed) {
        setMessage({ text: 'That file doesn\'t look like a valid skills library JSON export.', type: 'error' });
        setTimeout(() => setMessage(null), 4000);
        return;
      }
      const importedYears = Object.keys(parsed);
      const confirmed = (await appConfirm(`Import skills for ${importedYears.length} year group(s) (${importedYears.map((k) => `Year ${k}`).join(', ')})?\n\nThis replaces those year groups' lists — any others already saved here are left untouched. Click Save afterwards to keep it.`));
      if (!confirmed) return;
      setLibrary((prev) => ({ ...prev, ...parsed }));
      setMessage({ text: `Imported skills for ${importedYears.length} year group(s) — click Save to keep them.`, type: 'success' });
      setTimeout(() => setMessage(null), 5000);
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 flex-wrap gap-3">
        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-indigo-400" />
            <span>Skills Library</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5 max-w-xl">
            Define a shared list of skills per year group. These appear as autocomplete suggestions when tagging Scheme of Work units and lessons — teachers can still type any custom skill too.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input ref={fileInputRef} type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
          <button
            onClick={handleImportClick}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer border border-slate-700"
            title="Import a skills library from a JSON file"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
          </button>
          <button
            onClick={handleExportJson}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer border border-slate-700"
            title="Download the current skills library as a JSON file"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            onClick={handleSaveAll}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-black rounded-xl transition-all shadow-md cursor-pointer"
          >
            <Save className="w-4 h-4 text-emerald-300" />
            <span>{saving ? 'Saving...' : 'Save'}</span>
          </button>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-xl border flex items-center gap-2 text-xs font-bold ${
          message.type === 'success' ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300' : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
        }`}>
          {message.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {yearGroupNames.map((yg) => {
          const skills = library[yg.key] || [];
          return (
            <div key={yg.key} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-950 border border-indigo-800 text-indigo-300 font-black text-xs">
                  {yg.customName?.trim() || yg.defaultName}
                  <span className="text-indigo-500 font-bold">{skills.length}</span>
                </span>
                {skills.length > 0 && (
                  <button
                    onClick={() => handleResetYear(yg.key)}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 hover:text-rose-400 cursor-pointer"
                    title="Clear this year group's skills list"
                  >
                    <RotateCcw className="w-3 h-3" /> Clear
                  </button>
                )}
              </div>
              <SkillTagInput
                value={skills}
                onChange={(next) => handleUpdateYearSkills(yg.key, next)}
                placeholder="Add a skill and press Enter…"
                accentColor="indigo"
                variant="dark"
                hideEmptyHint
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
