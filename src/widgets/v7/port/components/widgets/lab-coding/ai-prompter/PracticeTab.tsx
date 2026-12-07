import React from 'react';
import { Sparkles, CheckCircle } from 'lucide-react';
import { useAiPrompterData } from './useAiPrompterData';

interface Props {
  data: ReturnType<typeof useAiPrompterData>;
}

export function PracticeTab({ data }: Props) {
  const {
    practiceText, setPracticeText, handleCheckPractice, isAnalyzingPractice, practiceFeedback,
  } = data;

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div className="text-center space-y-1">
        <span className="text-[11px] font-bold text-fuchsia-600 dark:text-fuchsia-400 uppercase tracking-wider">Step 4</span>
        <h3 className="text-lg font-black text-slate-900 dark:text-white">Practice & Test Your Prompt</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">Type any prompt below and evaluate its strength and source readiness.</p>
      </div>

      <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 space-y-4 shadow-sm">
        <textarea
          value={practiceText}
          onChange={(e) => setPracticeText(e.target.value)}
          placeholder="e.g. Explain photosynthesis for a Year 7 science class as 4 bullet points in a simple tone. Include key terms to verify in a textbook."
          rows={4}
          className="w-full p-3 text-xs sm:text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white resize-y"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Instant self-check & AI prompt critique engine
          </span>
          <button
            onClick={handleCheckPractice}
            disabled={!practiceText.trim() || isAnalyzingPractice}
            className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-extrabold rounded-xl shadow-md transition-all hover:scale-102 disabled:opacity-50 cursor-pointer flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Check My Prompt</span>
          </button>
        </div>

        {/* Practice Feedback Results */}
        {practiceFeedback && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-2 animate-fadeIn">
            <h4 className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-violet-500" />
              <span>Prompt Quality Analysis</span>
            </h4>

            <div className="space-y-2">
              {practiceFeedback.map((fb, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                    fb.good
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  <span className="text-sm font-bold">{fb.good ? '✓' : '💡'}</span>
                  <span className="leading-relaxed">{fb.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
