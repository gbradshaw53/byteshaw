import { useEffect, useMemo, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import type { CodeLang } from '../../../data/types';
import { CODE_SAMPLES } from '../../../data/lessons';
import { highlight } from '../../../lib/highlight';

const LANGS = Object.keys(CODE_SAMPLES) as CodeLang[];
const READY = 'Ready — press ▶ Run code to see the output…';

export default function CodeLab() {
  const [lang, setLang] = useState<CodeLang>('python');
  const [output, setOutput] = useState('Output will appear here when you run the code…');
  const timer = useRef<number | undefined>(undefined);
  const sample = CODE_SAMPLES[lang];
  const html = useMemo(() => highlight(sample.code, lang), [sample, lang]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const pick = (l: CodeLang) => {
    window.clearTimeout(timer.current);
    setLang(l);
    setOutput(READY);
  };

  const run = () => {
    window.clearTimeout(timer.current);
    setOutput('Running…');
    timer.current = window.setTimeout(() => setOutput(sample.output), 450);
  };

  return (
    <div className="code-panel overflow-hidden rounded-[18px] border border-code-line bg-code text-[#e6eef8]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[.12] px-3.5 py-3">
        <div className="flex gap-1.5" role="tablist" aria-label="Language">
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              role="tab"
              aria-selected={l === lang}
              onClick={() => pick(l)}
              className={`min-h-[38px] rounded-full border px-3 py-2 text-[13px] font-bold ${
                l === lang ? 'border-white bg-white text-code' : 'border-white/[.18] bg-transparent text-[#b9c8dd]'
              }`}
            >
              {CODE_SAMPLES[l].label}
            </button>
          ))}
        </div>
        <button type="button" onClick={run} className="flex items-center gap-1.5 rounded-full bg-amber px-4 py-2.5 font-extrabold text-[#1a1400]">
          <Play size={14} fill="currentColor" /> Run code
        </button>
      </div>
      <div className="border-b border-white/[.08] px-4.5 pt-3 font-mono text-xs text-[#7a8da6]">{sample.fileName}</div>
      <pre
        className="m-0 min-h-[220px] overflow-auto p-3.5 font-mono text-[12.5px] leading-[1.65] break-words whitespace-pre-wrap sm:p-4.5 sm:text-[13.5px] sm:break-normal sm:whitespace-pre"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <div className="min-h-[52px] border-t border-white/[.12] px-4.5 py-3.5 font-mono text-[13px] whitespace-pre-wrap text-[#a8e07a]" aria-live="polite">
        {output}
      </div>
    </div>
  );
}
