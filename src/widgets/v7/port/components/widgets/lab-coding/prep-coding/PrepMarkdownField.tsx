/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AutoGrowTextarea } from '../../assessments/assessment-block/AutoGrowTextarea';
import { PrepMarkdown } from './PrepMarkdown';

/** A Markdown text box with a quiet Write / Preview switch. */
export function PrepMarkdownField({ value, onChange, placeholder, label, minRows = 3 }: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  label?: string;
  minRows?: number;
}) {
  const [preview, setPreview] = useState(false);
  const tab = (on: boolean) => `px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${on ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`;
  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        {label ? <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{label}</span> : <span />}
        <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
          <button type="button" onClick={() => setPreview(false)} className={tab(!preview)}>Write</button>
          <button type="button" onClick={() => setPreview(true)} className={tab(preview)}>Preview</button>
        </div>
      </div>
      {preview ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950 px-4 py-3 text-sm text-slate-700 dark:text-slate-200" style={{ minHeight: `${minRows * 1.6 + 1.5}rem` }}>
          {value.trim() ? <PrepMarkdown text={value} /> : <span className="text-xs italic text-slate-400">Nothing to preview yet.</span>}
        </div>
      ) : (
        <>
          <AutoGrowTextarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={minRows}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-3 text-sm leading-relaxed text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500"
          />
          <p className="mt-1 text-[11px] text-slate-400">Supports Markdown: <code>**bold**</code>, <code>`code`</code>, <code>- lists</code>, <code>```code blocks```</code></p>
        </>
      )}
    </div>
  );
}
