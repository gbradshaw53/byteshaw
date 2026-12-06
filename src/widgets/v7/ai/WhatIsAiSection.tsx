/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { HelpCircle as QuestionIcon, CheckCircle2, AlertCircle, RefreshCw, Info } from 'lucide-react';

interface WhatIsAiSectionProps {
  isTeacherMode: boolean;
  isCompleted: boolean;
  onComplete: (points: number) => void;
}

const aiSortingItems = [
  { id: 'ai-1', text: '🚗 Navigating a self-driving Tesla around obstacles', category: 'ai', desc: 'Uses Deep Learning and computer vision to perceive roads.' },
  { id: 'ai-2', text: '📊 Excel formula calculating class average (=AVERAGE(A1:A30))', category: 'rule', desc: 'A fixed, hand-written mathematical instruction with no training.' },
  { id: 'ai-3', text: '📧 Smart replies suggesting "Thanks, got it!" in your email', category: 'ai', desc: 'Uses natural language models to predict human response context.' },
  { id: 'ai-4', text: '🤖 Sentient Terminators feeling deep anger and grief', category: 'myth', desc: 'Science fiction! Real AI has no emotional feelings or consciousness.' },
  { id: 'ai-5', text: '🌦️ Predicting rain by analyzing millions of past radar images', category: 'ai', desc: 'Pattern-matching from historical climate datasets.' },
  { id: 'ai-6', text: '🏧 ATM machine dispensing £20 cash after PIN verification', category: 'rule', desc: 'A rigid procedural flowchart: If pin correct and balance >= 20: dispense.' },
  { id: 'ai-7', text: '🏥 Scanning MRI photos to detect lung infections automatically', category: 'ai', desc: 'Convolutional neural network trained on thousands of scans.' },
  { id: 'ai-8', text: '🧠 An AI that knows absolutely everything and has a human soul', category: 'myth', desc: 'AI is simply computational software, not a supernatural conscious being.' }
] as const;

export function WhatIsAiSection({ isTeacherMode, isCompleted, onComplete }: WhatIsAiSectionProps) {
  const [aiSortAnswers, setAiSortAnswers] = useState<Record<string, 'ai' | 'rule' | 'myth' | null>>({});
  const [aiSortFeedback, setAiSortFeedback] = useState<'none' | 'success' | 'fail'>('none');
  const [hasVerifiedSorting, setHasVerifiedSorting] = useState<boolean>(false);

  const handleSortClassify = (itemId: string, choice: 'ai' | 'rule' | 'myth') => {
    if (aiSortFeedback === 'success') return;

    setAiSortAnswers(prev => {
      const updated = { ...prev, [itemId]: choice };

      // If user has already verified once, re-evaluate their progress dynamically
      if (hasVerifiedSorting) {
        const isCorrectNow = aiSortingItems.every(item => updated[item.id] === item.category);
        if (isCorrectNow) {
          setAiSortFeedback('success');
          if (!isCompleted) {
            onComplete(15);
          }
        } else {
          setAiSortFeedback('fail');
        }
      }
      return updated;
    });
  };

  const handleVerifySorting = () => {
    setHasVerifiedSorting(true);
    const isCorrect = aiSortingItems.every(item => aiSortAnswers[item.id] === item.category);
    if (isCorrect) {
      setAiSortFeedback('success');
      if (!isCompleted) {
        onComplete(15);
      }
    } else {
      setAiSortFeedback('fail');
    }
  };

  const correctCount = aiSortingItems.filter(item => aiSortAnswers[item.id] === item.category).length;
  const incorrectItemsList = aiSortingItems.filter(item => aiSortAnswers[item.id] !== item.category);

  return (
    <motion.div
      key="what_is_ai-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-6"
    >
      <div className="space-y-2">
        <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
          <QuestionIcon className="w-5 h-5 text-cyan-600" /> Challenge 1: Separating AI Myths from Reality
        </h3>
        <p className="text-sm text-slate-600">
          Secondary school students often mistake regular software code for "AI", or confuse present-day machine learning with Sci-Fi robots that have feelings. Sort these 8 descriptions to prove your AI literacy!
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
        {aiSortingItems.map(item => {
          const currentSelect = aiSortAnswers[item.id];
          const isUserCorrect = currentSelect === item.category;
          return (
            <div key={item.id} className={`bg-slate-50 p-4 rounded-xl border flex flex-col justify-between space-y-3 shadow-sm hover:border-slate-300 transition-all ${
              hasVerifiedSorting
                ? currentSelect
                  ? isUserCorrect
                    ? 'border-emerald-300 bg-emerald-50/10 shadow-sm shadow-emerald-100'
                    : 'border-rose-300 bg-rose-50/10 shadow-sm shadow-rose-100'
                  : 'border-amber-300 bg-amber-50/10 shadow-sm shadow-amber-100'
                : 'border-gray-200'
            }`}>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-slate-700 bg-slate-200/80 px-2 py-0.5 rounded">System Capability</span>
                  {hasVerifiedSorting && (
                    currentSelect ? (
                      isUserCorrect ? (
                        <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 fill-emerald-600/10" /> Correct
                        </span>
                      ) : (
                        <span className="text-[10px] font-black text-rose-700 bg-rose-100 px-2 py-0.5 rounded flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 text-rose-600" /> Incorrect
                        </span>
                      )
                    ) : (
                      <span className="text-[10px] font-black text-amber-700 bg-amber-100 px-2 py-0.5 rounded flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 text-amber-600" /> Unsorted
                      </span>
                    )
                  )}
                </div>
                <p className="text-xs font-bold text-slate-800 leading-relaxed">{item.text}</p>
              </div>

              <div className="space-y-1.5">
                {([
                  { key: 'ai', label: '✨ AI / Machine Learning', color: 'hover:bg-cyan-100 border-cyan-300 hover:text-cyan-800' },
                  { key: 'rule', label: '🎛️ Rule-Based (Not AI)', color: 'hover:bg-slate-100 border-slate-300 hover:text-slate-800' },
                  { key: 'myth', label: '🚀 Sci-Fi Myth / Fiction', color: 'hover:bg-amber-100 border-amber-300 hover:text-amber-800' }
                ] as const).map(choice => {
                  const isSelected = currentSelect === choice.key;
                  let buttonStyle = 'bg-white text-slate-600 ' + choice.color;

                  if (isSelected) {
                    if (hasVerifiedSorting) {
                      if (isUserCorrect) {
                        buttonStyle = 'bg-emerald-600 border-emerald-600 text-white shadow';
                      } else {
                        buttonStyle = 'bg-rose-600 border-rose-600 text-white shadow';
                      }
                    } else {
                      if (choice.key === 'ai') {
                        buttonStyle = 'bg-cyan-600 border-cyan-600 text-white shadow';
                      } else if (choice.key === 'rule') {
                        buttonStyle = 'bg-slate-800 border-slate-800 text-white shadow';
                      } else {
                        buttonStyle = 'bg-amber-600 border-amber-600 text-white shadow';
                      }
                    }
                  }

                  return (
                    <button
                      key={choice.key}
                      onClick={() => handleSortClassify(item.id, choice.key)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-all ${buttonStyle}`}
                    >
                      {choice.label}
                    </button>
                  );
                })}
              </div>

              {/* Educational explanation description */}
              {hasVerifiedSorting && (
                <div className={`text-[10px] leading-snug p-2 rounded-lg border transition-all ${
                  isUserCorrect
                    ? 'bg-emerald-50/50 text-emerald-800 border-emerald-100/50'
                    : 'bg-slate-100/50 text-slate-600 border-slate-200'
                }`}>
                  <span className="font-extrabold uppercase text-[8px] tracking-wider block mb-0.5">
                    {isUserCorrect ? '✅ Why this is correct' : '💡 Explanation'}
                  </span>
                  {item.desc}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="space-y-4">
        <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <button
              onClick={handleVerifySorting}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow transition-colors"
            >
              Verify Sorting Answers
            </button>

            {isTeacherMode && (
              <button
                onClick={() => {
                  const solution: Record<string, 'ai' | 'rule' | 'myth'> = {};
                  aiSortingItems.forEach(item => {
                    solution[item.id] = item.category;
                  });
                  setAiSortAnswers(solution);
                  setAiSortFeedback('success');
                  setHasVerifiedSorting(true);
                }}
                className="px-4 py-2.5 bg-cyan-50 border border-cyan-200 hover:bg-cyan-100 text-cyan-700 font-extrabold text-xs rounded-xl shadow-sm flex items-center gap-1.5 transition-all"
                title="Pre-populate the correct categories for demonstration"
              >
                <Info className="w-4 h-4 text-cyan-600" />
                <span>Show Teacher Solution</span>
              </button>
            )}

            <button
              onClick={() => {
                setAiSortAnswers({});
                setAiSortFeedback('none');
                setHasVerifiedSorting(false);
              }}
              className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-colors"
              title="Reset Challenge"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {aiSortFeedback === 'success' && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center gap-2.5 text-xs font-bold shadow-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-600/10" />
              <span>Fantastic! 15 points awarded! You successfully separated rules, true ML, and science-fiction myths.</span>
            </div>
          )}
        </div>

        {aiSortFeedback === 'fail' && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-5 py-4 rounded-xl flex flex-col gap-3 text-xs font-bold shadow-sm w-full">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <span>Not quite fully correct yet! You have {correctCount} / {aiSortingItems.length} correct answers.</span>
            </div>
            {incorrectItemsList.length > 0 && (
              <div className="pl-7 space-y-1.5">
                <p className="text-[10px] uppercase tracking-wider text-red-700 font-extrabold">Please review these {incorrectItemsList.length} incorrect or unsorted items:</p>
                <div className="grid sm:grid-cols-2 gap-2 mt-1">
                  {incorrectItemsList.map(item => {
                    const userAns = aiSortAnswers[item.id];
                    const labelMap = {
                      ai: '✨ AI / Machine Learning',
                      rule: '🎛️ Rule-Based (Not AI)',
                      myth: '🚀 Sci-Fi Myth / Fiction'
                    };
                    return (
                      <div key={item.id} className="bg-white/90 border border-red-100 p-2.5 rounded-lg flex items-start gap-2 text-[11px] leading-tight text-slate-700 font-medium shadow-2xs">
                        <span className="text-red-500 font-bold mt-0.5">❌</span>
                        <div>
                          <p className="font-bold text-slate-800">{item.text}</p>
                          <p className="text-[10px] text-slate-500 mt-1">
                            Your classification: <span className="text-rose-600 font-bold">{userAns ? labelMap[userAns] : 'None (Unsorted)'}</span>
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            <p className="pl-7 text-[10px] text-slate-500 font-normal">
              💡 Hint: Double check which systems are rigid hand-written rules (like ATM, spreadsheet) vs trained neural prediction.
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
