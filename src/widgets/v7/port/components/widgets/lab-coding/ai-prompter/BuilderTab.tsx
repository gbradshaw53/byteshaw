import React from 'react';
import {
  Sparkles, CheckCircle, Copy, AlertTriangle, BookOpen,
  Target, RefreshCw, Send, ShieldCheck,
  Lightbulb, Check
} from 'lucide-react';
import { useAiPrompterData } from './useAiPrompterData';

interface Props {
  data: ReturnType<typeof useAiPrompterData>;
}

const SUBJECT_PRESETS = [
  {
    label: '🌋 Geography: Volcanoes',
    task: 'explain how volcanoes form',
    context: 'for a Year 7 geography project',
    format: 'a few bullet points',
    tone: 'friendly and simple'
  },
  {
    label: '💻 Computing: The CPU',
    task: 'explain how the CPU fetches and executes instructions',
    context: 'for a Year 7 computing revision poster',
    format: 'a step-by-step list',
    tone: 'written for an 11-year-old'
  },
  {
    label: '🧪 Science: Photosynthesis',
    task: 'explain how plants turn sunlight into energy',
    context: 'for a Year 7 science quiz',
    format: 'a short paragraph',
    tone: 'fun and creative'
  },
  {
    label: '🏰 History: Norman Conquest',
    task: 'explain why William the Conqueror won the Battle of Hastings in 1066',
    context: 'for a Year 7 history essay',
    format: 'a simple table',
    tone: 'friendly and simple'
  }
];

export function BuilderTab({ data }: Props) {
  const {
    task, setTask, context, setContext, format, setFormat, tone, setTone,
    copied, handleCopy, isRefining, handleAiRefine, aiRefinedResult, setAiRefinedResult,
    isTesting, handleTestPrompt, testResponse, setTestResponse,
    filledIngredients, strengthPercentage, currentConstructedPrompt,
  } = data;

  return (
    <div className="p-6 space-y-8 max-w-5xl mx-auto">
      {/* Step 1: 4 Ingredients Overview */}
      <div className="space-y-4">
        <div className="text-center space-y-1">
          <span className="text-[11px] font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider">Step 1 — The Prompt Recipe</span>
          <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center justify-center gap-2">
            <span>The 4 Secret Ingredients of a Master Prompt</span>
            <Sparkles className="w-5 h-5 text-amber-400" />
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
            Combine all 4 ingredients so Copilot gives you the exact answer you need for your Year 7 schoolwork!
          </p>
        </div>

        {/* Quick Year 7 Subject Presets */}
        <div className="bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-900/60 rounded-2xl p-4 space-y-2">
          <div className="flex items-center gap-2 font-bold text-xs text-violet-900 dark:text-violet-200">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            <span>Try a Year 7 Subject Preset Recipe:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SUBJECT_PRESETS.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setTask(preset.task);
                  setContext(preset.context);
                  setFormat(preset.format);
                  setTone(preset.tone);
                  setAiRefinedResult(null);
                  setTestResponse(null);
                }}
                className="px-3 py-1.5 bg-white dark:bg-slate-900 hover:bg-violet-600 hover:text-white border border-violet-200 dark:border-violet-800 text-violet-800 dark:text-violet-200 text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer hover:scale-105"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-900/60 rounded-2xl p-4 space-y-2">
            <div className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center font-bold text-lg shadow-md">
              🎯
            </div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">1. Task</h4>
            <p className="text-xs text-slate-600 dark:text-slate-300">What do you want Copilot to explain or create?</p>
            <div className="text-[11px] bg-white dark:bg-slate-900 border border-violet-200 dark:border-violet-900/80 p-2 rounded-lg font-mono text-violet-700 dark:text-violet-300">
              "Explain how volcanoes form"
            </div>
          </div>

          <div className="bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900/60 rounded-2xl p-4 space-y-2">
            <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold text-lg shadow-md">
              🧑‍🎓
            </div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">2. Context</h4>
            <p className="text-xs text-slate-600 dark:text-slate-300">Who is it for? (e.g. Year 7 Geography project)</p>
            <div className="text-[11px] bg-white dark:bg-slate-900 border border-teal-200 dark:border-teal-900/80 p-2 rounded-lg font-mono text-teal-700 dark:text-teal-300">
              "...for a Year 7 geography project"
            </div>
          </div>

          <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-2xl p-4 space-y-2">
            <div className="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center font-bold text-lg shadow-md">
              📋
            </div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">3. Format</h4>
            <p className="text-xs text-slate-600 dark:text-slate-300">How should it be laid out? (bullet points, table, poem)</p>
            <div className="text-[11px] bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/80 p-2 rounded-lg font-mono text-amber-700 dark:text-amber-300">
              "...as 4 bullet points"
            </div>
          </div>

          <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-4 space-y-2">
            <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center font-bold text-lg shadow-md">
              🎨
            </div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">4. Tone</h4>
            <p className="text-xs text-slate-600 dark:text-slate-300">What style or tone? (friendly, simple, creative)</p>
            <div className="text-[11px] bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/80 p-2 rounded-lg font-mono text-rose-700 dark:text-rose-300">
              "...in a friendly, simple tone"
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Builder Form & Live Copilot Box */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Left Column: Interactive Controls */}
        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h4 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="w-4 h-4 text-violet-600" />
              <span>Prompt Configurator</span>
            </h4>
            <span className="text-[10px] bg-violet-100 dark:bg-violet-950 text-violet-800 dark:text-violet-300 font-bold px-2 py-0.5 rounded-full">
              Step 2
            </span>
          </div>

          {/* Task Field */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span>🎯 Task (What to do):</span>
              {task.trim() && <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />}
            </label>
            <input
              type="text"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder="e.g. explain how volcanoes form"
              className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white"
            />
          </div>

          {/* Context Field */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span>🧑‍🎓 Context (Who it's for):</span>
              {context.trim() && <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />}
            </label>
            <input
              type="text"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="e.g. for a Year 7 geography project"
              className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white"
            />
          </div>

          {/* Format Select */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span>📋 Format (Layout):</span>
              {format && <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />}
            </label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white"
            >
              <option value="">Choose a format...</option>
              <option value="a few bullet points">A few bullet points</option>
              <option value="a short paragraph">A short paragraph</option>
              <option value="a step-by-step list">A step-by-step list</option>
              <option value="a simple table">A simple table</option>
              <option value="a fun poem">A fun poem</option>
            </select>
          </div>

          {/* Tone Select */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span>🎨 Tone (Voice & Style):</span>
              {tone && <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />}
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white"
            >
              <option value="">Choose a tone...</option>
              <option value="friendly and simple">Friendly and simple</option>
              <option value="formal and detailed">Formal and detailed</option>
              <option value="fun and creative">Fun and creative</option>
              <option value="written for an 11-year-old">Written for an 11-year-old</option>
            </select>
          </div>

          {/* Strength Meter Bar */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-slate-700 dark:text-slate-300">
              <span className="flex items-center gap-1">
                <span>Prompt Power:</span>
                <span className="text-violet-600 dark:text-violet-400">
                  {filledIngredients === 0 && '🌱 Novice'}
                  {filledIngredients === 1 && '⭐ Getting Warmer'}
                  {filledIngredients === 2 && '⭐ Halfway There'}
                  {filledIngredients === 3 && '🔥 Almost Pro'}
                  {filledIngredients === 4 && '🏆 Superhero Master!'}
                </span>
              </span>
              <span className="text-violet-600 dark:text-violet-400 font-extrabold">{filledIngredients} / 4 ingredients</span>
            </div>
            <div className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden p-0.5 border border-slate-300 dark:border-slate-600">
              <div
                className="h-full bg-gradient-to-r from-rose-500 via-amber-400 via-teal-400 to-emerald-500 transition-all duration-300 rounded-full shadow-inner"
                style={{ width: `${strengthPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right Column: Live Copilot Chat Preview & Real AI Refiner */}
        <div className="space-y-4">
          <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950 text-white rounded-2xl p-5 space-y-4 shadow-xl border border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span className="font-extrabold text-xs text-white">Copilot Prompt Preview</span>
              </div>
              <button
                onClick={() => handleCopy(aiRefinedResult?.refinedPrompt || currentConstructedPrompt)}
                className="flex items-center gap-1.5 text-[11px] font-bold text-violet-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700 transition-all cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Prompt'}</span>
              </button>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl min-h-[100px] text-xs font-mono text-slate-200 leading-relaxed break-words">
              {aiRefinedResult?.refinedPrompt ? (
                <div className="space-y-2">
                  <div className="inline-block px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-400/30 rounded text-[10px] font-bold uppercase">
                    ✨ Real Gemini AI Refined Master Prompt
                  </div>
                  <p>{aiRefinedResult.refinedPrompt}</p>
                </div>
              ) : currentConstructedPrompt ? (
                <p>{currentConstructedPrompt}</p>
              ) : (
                <p className="text-slate-500 italic">Configure your parameters on the left to build a prompt...</p>
              )}
            </div>

            {/* Real AI Refine & Test Buttons */}
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                onClick={handleAiRefine}
                disabled={isRefining || !currentConstructedPrompt}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white text-xs font-extrabold rounded-xl shadow-md transition-all hover:scale-[1.02] disabled:opacity-50 cursor-pointer"
              >
                {isRefining ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-amber-300" />}
                <span>{isRefining ? 'AI Refining...' : '✨ Refine with Gemini AI'}</span>
              </button>

              <button
                onClick={handleTestPrompt}
                disabled={isTesting || (!currentConstructedPrompt && !aiRefinedResult)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white text-xs font-extrabold rounded-xl shadow-md transition-all hover:scale-[1.02] disabled:opacity-50 cursor-pointer"
              >
                {isTesting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>{isTesting ? 'AI Testing...' : '🚀 Test Prompt & Audit Sources'}</span>
              </button>
            </div>
          </div>

          {/* AI Refinement Feedback Card */}
          {aiRefinedResult && (
            <div className="bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 rounded-2xl p-4 space-y-3 text-xs">
              <div className="flex items-center gap-2 font-bold text-violet-900 dark:text-violet-200">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>Gemini AI Refinement Analysis</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{aiRefinedResult.explanation}</p>

              {aiRefinedResult.sourceEvaluationTips?.length > 0 && (
                <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-violet-200 dark:border-violet-900/60 space-y-1">
                  <span className="font-bold text-teal-700 dark:text-teal-300 flex items-center gap-1.5 text-[11px]">
                    <ShieldCheck className="w-3.5 h-3.5" /> Source Verification Constraint Injected:
                  </span>
                  <ul className="list-disc list-inside space-y-1 text-slate-600 dark:text-slate-300 text-[11px]">
                    {aiRefinedResult.sourceEvaluationTips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* AI Tested Response & Source Evaluation Panel */}
      {testResponse && (
        <div className="bg-slate-900 border border-teal-500/30 rounded-2xl p-6 space-y-5 text-white shadow-2xl animate-fadeIn">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="p-2 bg-teal-500/20 text-teal-300 rounded-lg">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <div>
                <h4 className="font-black text-sm text-white">Copilot Output & Source Evaluation Audit</h4>
                <p className="text-[11px] text-slate-400">Live AI answer generated for your prompt, analyzed for source reliability.</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-semibold">Hallucination Risk:</span>
              <span className={`px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                testResponse.sourceAudit.hallucinationRiskLevel === 'Low'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : testResponse.sourceAudit.hallucinationRiskLevel === 'Medium'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              }`}>
                {testResponse.sourceAudit.hallucinationRiskLevel}
              </span>
            </div>
          </div>

          {/* AI Generated Answer */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Simulated Copilot Answer:
            </span>
            <div className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap font-sans">
              {testResponse.copilotAnswer}
            </div>
          </div>

          {/* Source Verification Box */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-teal-950/40 border border-teal-800/60 p-4 rounded-xl space-y-2">
              <h5 className="font-bold text-xs text-teal-300 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-teal-400" />
                <span>Recommended Sources to Verify Claims</span>
              </h5>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {testResponse.sourceAudit.suggestedSourcesToVerify.map((src, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-teal-400 font-bold">•</span>
                    <span>{src}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
              <h5 className="font-bold text-xs text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Fact-Checking Verification Checklist</span>
              </h5>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {testResponse.sourceAudit.verificationChecklist.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <input type="checkbox" className="mt-0.5 rounded text-teal-500 focus:ring-teal-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
