/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Brain, Plus, Sparkles, CheckCircle2 } from 'lucide-react';

interface MachineLearningSectionProps {
  isCompleted: boolean;
  onComplete: (points: number) => void;
}

export function MachineLearningSection({ isCompleted, onComplete }: MachineLearningSectionProps) {
  const [spamWords, setSpamWords] = useState<string[]>(['free', 'win', 'money', 'prize', 'urgent', 'click', 'guaranteed', 'million', 'deal']);
  const [hamWords, setHamWords] = useState<string[]>(['homework', 'meeting', 'hello', 'project', 'class', 'schedule', 'teacher', 'lunch', 'exam']);
  const [testEmailText, setTestEmailText] = useState<string>('Hello teacher, urgent question: is the homework schedule on the class project due? Win points!');
  const [newWord, setNewWord] = useState<string>('');
  const [newWordType, setNewWordType] = useState<'spam' | 'ham'>('spam');

  const handleAddWord = () => {
    const word = newWord.trim().toLowerCase();
    if (!word) return;
    if (newWordType === 'spam') {
      if (!spamWords.includes(word)) setSpamWords(prev => [...prev, word]);
    } else {
      if (!hamWords.includes(word)) setHamWords(prev => [...prev, word]);
    }
    setNewWord('');
  };

  // Calculate spam probability based on custom trained lists
  const calculateSpamMetrics = () => {
    const tokens = testEmailText.toLowerCase().split(/[^a-zA-Z]+/).filter(w => w.length > 2);
    if (tokens.length === 0) return { prob: 0, matchesSpam: [], matchesHam: [] };

    let spamCount = 0;
    let hamCount = 0;
    const matchesSpam: string[] = [];
    const matchesHam: string[] = [];

    tokens.forEach(token => {
      if (spamWords.includes(token)) {
        spamCount += 1.5; // Weight spam indicators slightly higher
        if (!matchesSpam.includes(token)) matchesSpam.push(token);
      } else if (hamWords.includes(token)) {
        hamCount += 1;
        if (!matchesHam.includes(token)) matchesHam.push(token);
      }
    });

    const totalMatches = spamCount + hamCount;
    const prob = totalMatches === 0 ? 30 : Math.round((spamCount / totalMatches) * 100);
    return { prob, matchesSpam, matchesHam };
  };

  const { prob: spamProb, matchesSpam, matchesHam } = calculateSpamMetrics();

  const handleVerifyML = () => {
    // Student successfully experiments by testing a custom email or training
    if (!isCompleted) {
      onComplete(20);
    }
  };

  return (
    <motion.div
      key="machine_learning-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-6"
    >
      <div className="space-y-2">
        <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
          <Brain className="w-5 h-5 text-cyan-600" /> Challenge 2: Training a Machine Learning Text Classifier
        </h3>
        <p className="text-sm text-slate-600">
          Machine learning classifiers find patterns in text by linking keyword weights to labels (like "Spam" vs "Safe Ham").
          Customise your training set by classifying words, then type an email to observe prediction probability!
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Column 1: Training Set Customizer */}
        <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-gray-200">
          <span className="text-xs uppercase font-extrabold text-cyan-700 tracking-wider">🛠️ Model Training Center</span>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-700">Train New Vocabulary Word</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. bonus"
                value={newWord}
                onChange={(e) => setNewWord(e.target.value)}
                className="flex-1 border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs bg-white font-bold"
              />
              <select
                value={newWordType}
                onChange={(e) => setNewWordType(e.target.value as 'spam' | 'ham')}
                className="border border-gray-300 rounded-lg px-1.5 py-1.5 text-xs bg-white font-bold text-slate-700"
              >
                <option value="spam">🚩 Spam</option>
                <option value="ham">🟢 Safe</option>
              </select>
              <button
                onClick={handleAddWord}
                className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold px-3 rounded-lg text-xs flex items-center justify-center"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <span className="text-[10px] font-black text-red-600 uppercase">🚩 Spam Triggers ({spamWords.length})</span>
              <div className="flex flex-wrap gap-1 mt-1.5">
                {spamWords.map(w => (
                  <span key={w} className="bg-red-50 border border-red-200 text-red-700 text-[10px] px-2 py-0.5 rounded font-bold">{w}</span>
                ))}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-black text-emerald-600 uppercase">🟢 Safe (Ham) Words ({hamWords.length})</span>
              <div className="flex flex-wrap gap-1 mt-1.5">
                {hamWords.map(w => (
                  <span key={w} className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] px-2 py-0.5 rounded font-bold">{w}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: Test sandbox */}
        <div className="space-y-4 lg:col-span-2 flex flex-col justify-between">
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-700">Write Test Email Body</label>
            <textarea
              rows={4}
              value={testEmailText}
              onChange={(e) => setTestEmailText(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs bg-white font-mono"
              placeholder="Type an email to test spam detection..."
            />
          </div>

          {/* Prediction Meter Dashboard */}
          <div className="bg-slate-50 border border-gray-200 rounded-xl p-4 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs uppercase font-extrabold text-slate-600">Model Prediction Feedback</span>
              <span className={`text-xs font-black px-2.5 py-1 rounded-full ${
                spamProb > 50 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
              }`}>
                {spamProb > 50 ? '🚩 CLASSIFIED AS SPAM' : '🟢 CLASSIFIED AS SAFE (HAM)'}
              </span>
            </div>

            {/* Probability gauge bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Safe (Ham) Indicator</span>
                <span>Spam Probability: {spamProb}%</span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden flex">
                <div style={{ width: `${100 - spamProb}%` }} className="bg-emerald-500 h-full transition-all duration-300" />
                <div style={{ width: `${spamProb}%` }} className="bg-red-500 h-full transition-all duration-300" />
              </div>
            </div>

            {/* Breakdown of matching features */}
            <div className="grid grid-cols-2 gap-4 text-[11px]">
              <div>
                <span className="font-bold text-red-600 block">Matches Spam Triggers:</span>
                <div className="text-slate-500 font-mono italic">
                  {matchesSpam.length > 0 ? matchesSpam.join(', ') : 'None'}
                </div>
              </div>
              <div>
                <span className="font-bold text-emerald-600 block">Matches Safe Keywords:</span>
                <div className="text-slate-500 font-mono italic">
                  {matchesHam.length > 0 ? matchesHam.join(', ') : 'None'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-gray-100 flex justify-between items-center flex-wrap gap-4">
        <button
          onClick={handleVerifyML}
          className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-cyan-400" /> Confirm Experimentation (Award 20 pts)
        </button>

        {isCompleted && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center gap-2.5 text-xs font-bold shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-600/10" />
            <span>Completed! Training words updates prediction math in real-time.</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
