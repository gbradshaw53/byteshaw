/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import {
  Brain, Cpu, MessageSquare, HelpCircle as QuestionIcon,
  CheckCircle2, Info, Trophy, Sparkles
} from 'lucide-react';
import { CurriculumBlock } from '../shims';
import { IntroSection } from './IntroSection';
import { WhatIsAiSection } from './WhatIsAiSection';
import { MachineLearningSection } from './MachineLearningSection';
import { AlgoVsAiSection } from './AlgoVsAiSection';
import { NeuralNetSection } from './NeuralNetSection';
import { LlmGeneratorSection } from './LlmGeneratorSection';
import { awardXpOnce, hasAwardedXp } from '../shims';

interface AiWidgetBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange: (points: number) => void;
}

type AiWidgetTab = 'intro' | 'what_is_ai' | 'machine_learning' | 'algo_vs_ai' | 'neural_net' | 'llm_generator';

const TABS: { id: AiWidgetTab; label: string; icon: typeof Info }[] = [
  { id: 'intro', label: '🚀 Start Here', icon: Info },
  { id: 'what_is_ai', label: '🤔 What is AI?', icon: QuestionIcon },
  { id: 'machine_learning', label: '📧 Learning Machines', icon: Brain },
  { id: 'algo_vs_ai', label: '🎛️ Algo vs AI', icon: Cpu },
  { id: 'neural_net', label: '🕸️ Neural Networks', icon: Sparkles },
  { id: 'llm_generator', label: '💬 Large Language Models (LLM)', icon: MessageSquare },
];

export function AiWidgetBlock({
  block,
  isTeacherMode,
  isEditingSettings,
  onUpdateBlock,
  onStudentScoreChange
}: AiWidgetBlockProps) {
  const [activeTab, setActiveTab] = useState<AiWidgetTab>('intro');
  const [studentName] = useState<string>('Year 9 Tech Leader');

  // Scoring state — each section reports completion via its onComplete
  // callback. Seeded from the persisted cs_completed_blocks_ map (not just
  // false) so a section a student already earned XP for on a previous visit
  // renders as complete again after a reload, rather than looking resettable.
  const [scores, setScores] = useState<Record<Exclude<AiWidgetTab, 'intro'>, boolean>>({
    what_is_ai: hasAwardedXp(block.id, 'ai_what_is_ai'),
    machine_learning: hasAwardedXp(block.id, 'ai_machine_learning'),
    algo_vs_ai: hasAwardedXp(block.id, 'ai_algo_vs_ai'),
    neural_net: hasAwardedXp(block.id, 'ai_neural_net'),
    llm_generator: hasAwardedXp(block.id, 'ai_llm_generator'),
  });

  const markComplete = (tab: Exclude<AiWidgetTab, 'intro'>) => (points: number) => {
    setScores(prev => ({ ...prev, [tab]: true }));
    awardXpOnce(block.id, `ai_${tab}`, points, onStudentScoreChange);
  };

  const handleTextChange = (field: keyof CurriculumBlock, value: string) => {
    onUpdateBlock({
      ...block,
      [field]: value
    });
  };

  const totalCompleted = Object.values(scores).filter(Boolean).length;

  return (
    <div className="space-y-6" id={`block-ai-literacy-${block.id}`}>
      {isTeacherMode && isEditingSettings ? (
        <div className="space-y-4 border-2 border-dashed border-cyan-200 rounded-xl p-5 bg-cyan-50/20">
          <span className="text-sm font-extrabold text-cyan-600 uppercase tracking-wider">Configure AI Literacy Widget</span>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Widget Title</label>
            <input
              type="text"
              value={block.title}
              onChange={(e) => handleTextChange('title', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white font-bold text-slate-800"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Intro Content</label>
            <textarea
              value={block.content}
              onChange={(e) => handleTextChange('content', e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-slate-800"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header Dashboard Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-cyan-950 to-indigo-950 text-white rounded-2xl p-6 shadow-md relative overflow-hidden border border-cyan-500/20">
            <div className="absolute -right-16 -bottom-16 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -left-16 -top-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="text-xs uppercase tracking-widest font-extrabold text-cyan-300 bg-cyan-900/40 px-3 py-1.5 rounded-full border border-cyan-400/20 inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Interactive AI Academy
                </span>
                <h2 className="text-2xl md:text-3xl font-black tracking-tight mt-1">{block.title}</h2>
                <p className="text-sm md:text-base text-cyan-100/90 max-w-2xl leading-relaxed">{block.content}</p>
              </div>

              {/* Score Display */}
              <div className="flex items-center gap-4 bg-slate-900/80 backdrop-blur border border-cyan-500/20 rounded-xl p-4 self-start lg:self-auto shadow-inner">
                <div className="bg-cyan-500/10 p-2.5 rounded-lg border border-cyan-500/20">
                  <Trophy className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-400 uppercase">Academy Progress</div>
                  <div className="text-xl font-black text-white flex items-baseline gap-1">
                    <span>{totalCompleted * 20}</span>
                    <span className="text-xs text-gray-500 font-bold">/ 100 pts</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-xl border border-gray-200">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const isTaskCompleted = tab.id !== 'intro' && scores[tab.id];
              return (
                <button
                  key={tab.id}
                  id={`ai-tab-btn-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3 py-2 text-xs md:text-sm font-bold rounded-lg transition-all ${
                    isActive
                      ? 'bg-slate-900 text-white shadow'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                  {isTaskCompleted && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 fill-emerald-500/10" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Content Display */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm min-h-[400px]">
            <AnimatePresence mode="wait">
              {activeTab === 'intro' && (
                <IntroSection studentName={studentName} onStartQuest={() => setActiveTab('what_is_ai')} />
              )}
              {activeTab === 'what_is_ai' && (
                <WhatIsAiSection
                  isTeacherMode={isTeacherMode}
                  isCompleted={scores.what_is_ai}
                  onComplete={markComplete('what_is_ai')}
                />
              )}
              {activeTab === 'machine_learning' && (
                <MachineLearningSection
                  isCompleted={scores.machine_learning}
                  onComplete={markComplete('machine_learning')}
                />
              )}
              {activeTab === 'algo_vs_ai' && (
                <AlgoVsAiSection
                  isCompleted={scores.algo_vs_ai}
                  onComplete={markComplete('algo_vs_ai')}
                />
              )}
              {activeTab === 'neural_net' && (
                <NeuralNetSection
                  isCompleted={scores.neural_net}
                  onComplete={markComplete('neural_net')}
                />
              )}
              {activeTab === 'llm_generator' && (
                <LlmGeneratorSection
                  isCompleted={scores.llm_generator}
                  onComplete={markComplete('llm_generator')}
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
