import React from 'react';
import {
  Sparkles, BookOpen, Target, ShieldCheck, Layers
} from 'lucide-react';
import { CurriculumBlock } from '../../../types';
import { useAiPrompterData } from './ai-prompter/useAiPrompterData';
import { BuilderTab } from './ai-prompter/BuilderTab';
import { SourcesTab } from './ai-prompter/SourcesTab';
import { CompareTab } from './ai-prompter/CompareTab';
import { PracticeTab } from './ai-prompter/PracticeTab';

interface AiPrompterBlockProps {
  block: CurriculumBlock;
  isTeacherMode?: boolean;
  onUpdateBlock?: (updatedBlock: CurriculumBlock) => void;
  themeMode?: 'light' | 'dark' | 'sepia' | 'system';
}

const TABS = [
  { id: 'builder', label: '1. Prompt Builder & AI Refiner', icon: <Target className="w-4 h-4 text-amber-400" /> },
  { id: 'sources', label: '2. Source & Fact Evaluation', icon: <ShieldCheck className="w-4 h-4 text-teal-400" /> },
  { id: 'compare', label: '3. Spot the Difference', icon: <Layers className="w-4 h-4 text-cyan-400" /> },
  { id: 'practice', label: '4. Practice & AI Critiquer', icon: <Sparkles className="w-4 h-4 text-fuchsia-400" /> },
] as const;

export default function AiPrompterBlock({
  block,
  isTeacherMode,
  onUpdateBlock,
  themeMode = 'light'
}: AiPrompterBlockProps) {
  const data = useAiPrompterData(block);
  const { activeTab, setActiveTab } = data;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden font-sans" id={`ai-prompter-block-${block.id}`}>
      {/* Widget Header Banner */}
      <div className="bg-gradient-to-r from-violet-900 via-indigo-900 to-slate-900 text-white p-6 relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
          <Sparkles className="w-64 h-64 text-indigo-300" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-violet-500/20 border border-violet-400/30 rounded-full text-violet-200 text-xs font-bold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span>AI Copilot Skills & Source Evaluator</span>
            </div>
            <span className="text-xs bg-slate-800/80 border border-slate-700 text-slate-300 px-3 py-1 rounded-lg font-semibold">
              Key Stage 3 & 4 Computing / AI Literacy
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-display">
            Prompt Like a <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-teal-300 to-indigo-200">Pro</span>
          </h2>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            AI models are only as accurate and helpful as the prompt you write. Learn the 4 core ingredients, refine prompts with real Gemini AI, and master source evaluation & fact checking!
          </p>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-950/60 ring-2 ring-violet-400/40'
                    : 'bg-slate-800/60 hover:bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeTab === 'builder' && <BuilderTab data={data} />}
      {activeTab === 'sources' && <SourcesTab />}
      {activeTab === 'compare' && <CompareTab data={data} />}
      {activeTab === 'practice' && <PracticeTab data={data} />}

      {/* Persistent Bottom Summary Banner */}
      <div className="bg-slate-950 text-slate-300 p-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-amber-400" />
          <span className="font-bold text-white">Remember:</span>
          <span>Task + Context + Format + Tone = High quality prompt!</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-teal-400 font-semibold">
          <ShieldCheck className="w-4 h-4" />
          <span>Always evaluate AI responses against official textbooks or trusted sources.</span>
        </div>
      </div>
    </div>
  );
}
