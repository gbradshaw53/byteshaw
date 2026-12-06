/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Cpu, ChevronRight } from 'lucide-react';

interface IntroSectionProps {
  studentName: string;
  onStartQuest: () => void;
}

export function IntroSection({ studentName, onStartQuest }: IntroSectionProps) {
  return (
    <motion.div
      key="intro-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-6"
    >
      <div className="grid md:grid-cols-2 gap-8 items-center">
        <div className="space-y-4">
          <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
            Welcome, Future AI Specialist! 🌟
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Artificial Intelligence (AI) isn't magic—it's Computer Science, data, and advanced mathematics working together.
            In this module, you will take on five challenges to master how machine learning works from the ground up:
          </p>

          <div className="space-y-3">
            <div className="flex gap-3 text-sm">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-100 text-cyan-700 font-bold flex items-center justify-center text-xs">1</span>
              <div>
                <strong className="text-slate-800">Identify AI:</strong> Separate computational systems into AI Facts, algorithmic rules, or sci-fi myths.
              </div>
            </div>
            <div className="flex gap-3 text-sm">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-100 text-cyan-700 font-bold flex items-center justify-center text-xs">2</span>
              <div>
                <strong className="text-slate-800">Train ML:</strong> Set up spam and safety tokens to train a real machine learning text classifier.
              </div>
            </div>
            <div className="flex gap-3 text-sm">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-100 text-cyan-700 font-bold flex items-center justify-center text-xs">3</span>
              <div>
                <strong className="text-slate-800">Rules vs AI:</strong> Compare static algorithmic rules with dynamic data-driven predictions.
              </div>
            </div>
            <div className="flex gap-3 text-sm">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-100 text-cyan-700 font-bold flex items-center justify-center text-xs">4</span>
              <div>
                <strong className="text-slate-800">Trace Neurons:</strong> Learn how a multi-layer Neural Network propagates weights and biases.
              </div>
            </div>
            <div className="flex gap-3 text-sm">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-100 text-cyan-700 font-bold flex items-center justify-center text-xs">5</span>
              <div>
                <strong className="text-slate-800">Predict Tokens:</strong> See how LLMs (like ChatGPT) predict words word-by-word with probability scales.
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              onClick={onStartQuest}
              className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm rounded-xl flex items-center gap-2 shadow"
            >
              Start AI Quest <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="bg-slate-950 text-cyan-400 p-6 rounded-xl font-mono text-xs shadow-inner space-y-4 border border-cyan-500/20">
          <div className="flex items-center gap-2 text-cyan-300 border-b border-cyan-500/20 pb-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span>AI_CORE_SYSTEM_LOG.TXT</span>
          </div>
          <p className="text-slate-400">Initializing virtual environment for AI study...</p>
          <p className="text-slate-400">System user registered: <span className="text-white">"{studentName}"</span></p>
          <p className="text-emerald-400">⚡ Core loaded: Deep Neural Network Emulation Module v3.1</p>
          <p className="text-emerald-400">⚡ Core loaded: Large Language Model Word Predictor API v1.0</p>
          <div className="p-3 bg-cyan-500/5 rounded border border-cyan-500/10 text-slate-300">
            "Your mission is to accumulate 100 points. Click the navigation tabs above to work through the interactive lessons!"
          </div>
          <div className="flex gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-ping" />
            <span className="text-slate-500 text-[10px]">Awaiting explorer input...</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
