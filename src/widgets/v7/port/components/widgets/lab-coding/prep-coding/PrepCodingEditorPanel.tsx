/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, FileJson, Download, Sparkles, Settings2, Code2 } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { PrepCodingQuestion, PrepCodingSettings, PrepAccent } from '../../../../typesPrepCoding';
import { PrepMarkdownField } from './PrepMarkdownField';
import { PrepCodingQuestionEditor } from './PrepCodingQuestionEditor';
import { PrepCodingImportModal } from './PrepCodingImportModal';
import { PrepCodingAiGenerateModal } from './PrepCodingAiGenerateModal';
import { exportPrepJson, downloadText } from './prepCodingJson';
import { ACCENTS, resolvedSettings } from './prepCodingTheme';

interface PrepCodingEditorPanelProps {
  block: CurriculumBlock;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
}

const newId = () => `prep-q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

function Toggle({ on, onChange, label, sub }: { on: boolean; onChange: (v: boolean) => void; label: string; sub: string }) {
  return (
    <button type="button" onClick={() => onChange(!on)} className="flex items-start gap-3 text-left p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:border-slate-300 cursor-pointer">
      <span className={`mt-0.5 shrink-0 w-9 h-5 rounded-full relative transition-colors ${on ? 'bg-cyan-600' : 'bg-slate-300 dark:bg-slate-700'}`}>
        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${on ? 'left-[18px]' : 'left-0.5'}`} />
      </span>
      <span><span className="block text-xs font-semibold text-slate-800 dark:text-white">{label}</span><span className="block text-[11px] text-slate-500">{sub}</span></span>
    </button>
  );
}

/** Teacher editor: title + Markdown instructions, a toolbar (add, import/
 * export JSON, AI-generate), widget settings, and one card per question. */
export function PrepCodingEditorPanel({ block, onUpdateBlock }: PrepCodingEditorPanelProps) {
  const [showImport, setShowImport] = useState(false);
  const [showAi, setShowAi] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  if (!block.prepCodingData) return null;
  const data = block.prepCodingData;
  const questions = data.questions || [];
  const settings = resolvedSettings(data.settings);
  const accent = ACCENTS[settings.accent];

  const update = (patch: Partial<typeof data>) => onUpdateBlock({ ...block, prepCodingData: { ...data, ...patch } });
  const updateQuestions = (next: PrepCodingQuestion[]) => update({ questions: next });
  const setSetting = (patch: Partial<PrepCodingSettings>) => update({ settings: { ...(data.settings || {}), ...patch } });
  const totalMarks = questions.reduce((s, q) => s + (q.maxMarks || 0), 0);
  const tool = 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer';

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className={`h-1.5 bg-gradient-to-r ${accent.gradient}`} />
        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-start gap-4">
            <div className={`shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br ${accent.gradient} text-white flex items-center justify-center shadow`}><Code2 className="w-5 h-5" /></div>
            <div className="flex-1 min-w-[14rem]">
              <input
                type="text"
                value={data.title}
                onChange={(e) => onUpdateBlock({ ...block, prepCodingData: { ...data, title: e.target.value }, title: e.target.value })}
                placeholder="Untitled prep"
                className="w-full bg-transparent outline-none text-2xl font-bold tracking-tight text-slate-900 dark:text-white placeholder-slate-300 border-b border-transparent hover:border-slate-200 focus:border-cyan-500"
              />
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-medium">{questions.length} question{questions.length === 1 ? '' : 's'}</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-medium">{totalMarks} marks</span>
                <span className={`px-2 py-0.5 rounded-full font-medium ${settings.aiMarking ? 'bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800'}`}>{settings.aiMarking ? 'AI marking on' : 'Teacher marking only'}</span>
              </div>
            </div>
          </div>
          <PrepMarkdownField label="Instructions for students" value={data.instructions || ''} onChange={(v) => update({ instructions: v })} minRows={2} placeholder="e.g. Answer every question, then press Submit to get feedback." />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => updateQuestions([...questions, { id: newId(), title: '', prompt: '', starterCode: '# Write your code here\n', markScheme: '', maxMarks: 3 }])} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 text-white text-sm font-semibold shadow-sm cursor-pointer"><Plus className="w-4 h-4" /> Add question</button>
        <button type="button" onClick={() => setShowAi(true)} className={`${tool} text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-900 hover:bg-violet-50 dark:hover:bg-violet-950/40`}><Sparkles className="w-4 h-4" /> Generate with AI</button>
        <button type="button" onClick={() => setShowImport(true)} className={tool}><FileJson className="w-4 h-4" /> Import JSON</button>
        <button type="button" onClick={() => downloadText(`${(data.title || 'prep-coding').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.json`, exportPrepJson(data))} disabled={questions.length === 0} className={`${tool} disabled:opacity-40`}><Download className="w-4 h-4" /> Export</button>
        <button type="button" onClick={() => setShowSettings((s) => !s)} className={`${tool} ml-auto ${showSettings ? 'bg-slate-100 dark:bg-slate-800' : ''}`}><Settings2 className="w-4 h-4" /> Settings</button>
      </div>

      {showSettings && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 space-y-4">
          <div className="grid sm:grid-cols-2 gap-2">
            <Toggle on={settings.aiMarking} onChange={(v) => setSetting({ aiMarking: v })} label="AI marking" sub={settings.aiMarking ? 'Instant suggested mark and feedback' : 'You mark everything in Review'} />
            <Toggle on={settings.showHints} onChange={(v) => setSetting({ showHints: v })} label="Show hints" sub="Students can reveal each hint" />
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">Model answers
              <select value={settings.revealModelAnswer} onChange={(e) => setSetting({ revealModelAnswer: e.target.value as PrepCodingSettings['revealModelAnswer'] })} className="ml-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs">
                <option value="never">Never shown</option>
                <option value="after_submit">After they submit</option>
                <option value="after_full_marks">After full marks</option>
              </select>
            </label>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">Student view colour
              {(Object.keys(ACCENTS) as PrepAccent[]).map((a) => (
                <button key={a} type="button" onClick={() => setSetting({ accent: a })} title={ACCENTS[a].label} className={`w-6 h-6 rounded-full bg-gradient-to-br ${ACCENTS[a].gradient} cursor-pointer ${settings.accent === a ? 'ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-900' : ''}`} />
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {questions.map((q, idx) => (
          <PrepCodingQuestionEditor
            key={q.id}
            q={q}
            index={idx}
            total={questions.length}
            onChange={(patch) => { const next = [...questions]; next[idx] = { ...q, ...patch }; updateQuestions(next); }}
            onDelete={() => updateQuestions(questions.filter((x) => x.id !== q.id))}
            onDuplicate={() => { const next = [...questions]; next.splice(idx + 1, 0, { ...q, id: newId(), title: q.title ? `${q.title} (copy)` : '' }); updateQuestions(next); }}
            onMove={(dir) => { const next = [...questions]; const j = idx + dir; [next[idx], next[j]] = [next[j], next[idx]]; updateQuestions(next); }}
          />
        ))}
        {questions.length === 0 && (
          <div className="text-center py-12 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-sm text-slate-500">
            No questions yet. Add one, import a JSON file, or let the AI write some for you.
          </div>
        )}
      </div>

      {showImport && (
        <PrepCodingImportModal
          onClose={() => setShowImport(false)}
          onImport={(r, mode) => {
            update({
              questions: mode === 'replace' ? r.questions : [...questions, ...r.questions],
              ...(mode === 'replace' && r.title ? { title: r.title } : {}),
              ...(r.instructions && (mode === 'replace' || !data.instructions) ? { instructions: r.instructions } : {}),
              ...(r.settings && mode === 'replace' ? { settings: { ...(data.settings || {}), ...r.settings } } : {}),
            });
            setShowImport(false);
          }}
        />
      )}
      {showAi && (
        <PrepCodingAiGenerateModal
          onClose={() => setShowAi(false)}
          onAdd={(drafts) => { updateQuestions([...questions, ...drafts.map((d) => ({ ...d, id: newId() }))]); setShowAi(false); }}
        />
      )}
    </div>
  );
}
