import React from 'react';
import { ShieldCheck } from 'lucide-react';

const VERIFICATION_STEPS = [
  { title: 'Cross-Reference 2 Sources', desc: 'Check key facts against BBC Bitesize or your textbook.' },
  { title: 'Verify Statistics & Dates', desc: 'Ensure specific numbers match official government or academic records.' },
  { title: 'Identify Bias or Opinion', desc: 'Distinguish between established scientific consensus and subjective opinion.' },
  { title: 'Check Technical Terms', desc: 'Ensure key terms (e.g. CPU registers, magma vs lava) are accurately defined.' }
];

export function SourcesTab() {
  return (
    <div className="p-6 space-y-8 max-w-5xl mx-auto">
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <span className="px-3 py-1 bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300 rounded-full text-xs font-bold uppercase tracking-widest">
          Critical AI Literacy
        </span>
        <h3 className="text-xl font-black text-slate-900 dark:text-white">
          Why Evaluating Sources & AI Outputs Matters
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          AI models like Copilot do not "know" truths; they predict likely words based on training data. Always evaluate AI responses before trusting them for schoolwork or exams!
        </p>
      </div>

      {/* 3 Core Rules of AI Source Evaluation */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center font-bold text-xl shadow-md">
            ⚠️
          </div>
          <h4 className="font-bold text-sm text-slate-900 dark:text-white">1. Beware AI Hallucinations</h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            An AI can sound 100% confident while completely inventing dates, scientific statistics, or historical quotes. Never assume a fluent response is automatically factual.
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500 text-white flex items-center justify-center font-bold text-xl shadow-md">
            🏛️
          </div>
          <h4 className="font-bold text-sm text-slate-900 dark:text-white">2. Primary vs Secondary Sources</h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Primary sources are direct evidence (e.g. census data, scientific measurements). Secondary sources summarize them. AI is a <em>synthesized summary</em> that must be cross-checked with official textbooks or peer-reviewed sites.
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold text-xl shadow-md">
            🔍
          </div>
          <h4 className="font-bold text-sm text-slate-900 dark:text-white">3. Use the C.A.R.P. Test</h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Evaluate information using <strong>Currency</strong> (is it current?), <strong>Authority</strong> (who wrote it?), <strong>Reliability</strong> (is there proof?), and <strong>Purpose</strong> (is it biased?).
          </p>
        </div>
      </div>

      {/* Interactive Source Evaluator Checklist */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 space-y-4 shadow-xl border border-slate-800">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-teal-400" />
          <h4 className="font-extrabold text-sm text-white">Student Source Verification Guide</h4>
        </div>

        <p className="text-xs text-slate-300">
          Before submitting any assignment that used AI assistance, complete this 4-step verification check:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {VERIFICATION_STEPS.map((step, idx) => (
            <label key={idx} className="flex items-start gap-3 bg-slate-800/70 hover:bg-slate-800 p-3 rounded-xl border border-slate-700 cursor-pointer transition-colors">
              <input type="checkbox" className="mt-1 rounded text-teal-500 focus:ring-teal-400" />
              <div className="space-y-0.5">
                <span className="font-bold text-xs text-teal-300">{step.title}</span>
                <p className="text-[11px] text-slate-300 leading-normal">{step.desc}</p>
              </div>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
