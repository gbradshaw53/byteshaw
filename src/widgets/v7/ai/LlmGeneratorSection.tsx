/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MessageSquare, Play, RefreshCw, Info, CheckCircle2 } from 'lucide-react';

interface LlmGeneratorSectionProps {
  isCompleted: boolean;
  onComplete: (points: number) => void;
}

const sampleTokenVocabulary: Record<string, { word: string, prob: number }[]> = {
  "Large Language Models work by": [
    { word: "predicting", prob: 0.55 },
    { word: "calculating", prob: 0.20 },
    { word: "learning", prob: 0.15 },
    { word: "simulating", prob: 0.08 },
    { word: "reading", prob: 0.02 }
  ],
  "Large Language Models work by predicting": [
    { word: "the", prob: 0.65 },
    { word: "words", prob: 0.18 },
    { word: "future", prob: 0.10 },
    { word: "patterns", prob: 0.05 },
    { word: "human", prob: 0.02 }
  ],
  "Large Language Models work by predicting the": [
    { word: "next", prob: 0.70 },
    { word: "most", prob: 0.15 },
    { word: "correct", prob: 0.08 },
    { word: "meaning", prob: 0.05 },
    { word: "word", prob: 0.02 }
  ],
  "Large Language Models work by predicting the next": [
    { word: "token", prob: 0.50 },
    { word: "word", prob: 0.35 },
    { word: "phrase", prob: 0.10 },
    { word: "symbol", prob: 0.04 },
    { word: "letter", prob: 0.01 }
  ],
  "Large Language Models work by predicting the next token": [
    { word: "based", prob: 0.60 },
    { word: "using", prob: 0.20 },
    { word: "with", prob: 0.12 },
    { word: "in", prob: 0.06 },
    { word: "from", prob: 0.02 }
  ],
  "Large Language Models work by predicting the next token based": [
    { word: "on", prob: 0.95 },
    { word: "upon", prob: 0.03 },
    { word: "entirely", prob: 0.01 },
    { word: "directly", prob: 0.01 }
  ],
  "Large Language Models work by predicting the next token based on": [
    { word: "probability.", prob: 0.50 },
    { word: "patterns.", prob: 0.25 },
    { word: "statistics.", prob: 0.15 },
    { word: "context.", prob: 0.08 },
    { word: "datasets.", prob: 0.02 }
  ]
};

export function LlmGeneratorSection({ isCompleted, onComplete }: LlmGeneratorSectionProps) {
  const [temperature, setTemperature] = useState<number>(0.4);
  const [llmPrompt, setLlmPrompt] = useState<string>("Large Language Models work by...");
  const [predictedSentence, setPredictedSentence] = useState<string>("Large Language Models work by");
  const [predicting, setPredicting] = useState<boolean>(false);
  const [tokenCandidates, setTokenCandidates] = useState<{ word: string, prob: number }[]>([]);

  // Adjust probabilities based on Temperature
  const getAdjustedCandidates = (phrase: string) => {
    const cleanPhrase = phrase.trim();
    // Default fallback list if no preloaded match
    let baseList = [
      { word: "intelligence", prob: 0.30 },
      { word: "systems", prob: 0.25 },
      { word: "algorithms", prob: 0.20 },
      { word: "computers", prob: 0.15 },
      { word: "data", prob: 0.10 }
    ];

    // Find custom match
    for (const key of Object.keys(sampleTokenVocabulary)) {
      if (cleanPhrase.endsWith(key) || key.endsWith(cleanPhrase)) {
        baseList = sampleTokenVocabulary[key];
        break;
      }
    }

    // Apply temperature adjustments:
    // Low temperature concentrates probability on the highest score.
    // High temperature flattens / spreads probability to create diversity.
    const exponent = 1 / Math.max(0.05, temperature);
    const unnormalized = baseList.map(item => ({
      word: item.word,
      unnormProb: Math.pow(item.prob, exponent)
    }));
    const totalSum = unnormalized.reduce((acc, curr) => acc + curr.unnormProb, 0);
    return unnormalized.map(item => ({
      word: item.word,
      prob: Math.round((item.unnormProb / totalSum) * 100) / 100
    })).sort((a, b) => b.prob - a.prob);
  };

  useEffect(() => {
    setTokenCandidates(getAdjustedCandidates(predictedSentence));
  }, [predictedSentence, temperature]);

  const handlePredictNextToken = () => {
    if (predicting) return;
    setPredicting(true);

    setTimeout(() => {
      // Pick a candidate based on probability weight
      const candidates = getAdjustedCandidates(predictedSentence);
      const rand = Math.random();
      let cumulative = 0;
      let selected = candidates[0].word;

      for (const cand of candidates) {
        cumulative += cand.prob;
        if (rand <= cumulative) {
          selected = cand.word;
          break;
        }
      }

      setPredictedSentence(prev => `${prev} ${selected}`);
      setPredicting(false);

      if (predictedSentence.includes("probability.") || predictedSentence.split(' ').length > 15) {
        if (!isCompleted) {
          onComplete(25);
        }
      }
    }, 800);
  };

  const handleResetLLM = () => {
    setPredictedSentence("Large Language Models work by");
  };

  return (
    <motion.div
      key="llm_generator-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-6"
    >
      <div className="space-y-2">
        <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-cyan-600" /> Challenge 5: Large Language Model Word Predictor
        </h3>
        <p className="text-sm text-slate-600">
          Large Language Models (LLMs) do not "think" like humans. Instead, they analyze the context phrase and calculate mathematical probability distributions to choose the most likely next word (or "token"). Adjust temperature and predict next tokens!
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Predictor Area */}
        <div className="lg:col-span-2 border border-slate-200 rounded-xl p-5 bg-slate-50 flex flex-col justify-between h-[360px] shadow-inner">
          <div className="space-y-3">
            <span className="text-xs uppercase font-extrabold text-cyan-700 tracking-wider">🧠 Generative Sandbox</span>

            <div className="flex gap-2">
              <button
                onClick={() => { setPredictedSentence("Large Language Models work by"); }}
                className="bg-white hover:bg-slate-100 text-slate-700 border border-gray-200 rounded-lg px-2.5 py-1 text-[11px] font-bold"
              >
                Template Prompt
              </button>
            </div>

            {/* Interactive Screen output */}
            <div className="bg-white border border-gray-200 rounded-xl p-4 h-40 overflow-y-auto shadow-inner relative">
              <div className="text-xs font-mono text-slate-800 leading-relaxed font-bold">
                {predictedSentence}
                {predicting && <span className="bg-cyan-500 w-2.5 h-4 inline-block animate-pulse ml-1" />}
              </div>
              <div className="absolute bottom-2 right-2 text-[9px] text-slate-400 font-mono">
                Word count: {predictedSentence.split(' ').length}
              </div>
            </div>
          </div>

          {/* Operation controls */}
          <div className="flex gap-2 pt-4">
            <button
              onClick={handlePredictNextToken}
              disabled={predicting}
              className="flex-1 bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-300 text-white font-black py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow"
            >
              <Play className="w-4 h-4" /> Predict Next Word
            </button>
            <button
              onClick={handleResetLLM}
              className="px-3.5 bg-slate-200 hover:bg-slate-300 text-slate-600 rounded-xl"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Cumulative probabilities chart/sidebar */}
        <div className="bg-slate-900 text-cyan-400 p-4 rounded-xl border border-slate-800 flex flex-col justify-between h-[360px]">
          <div>
            <div className="text-cyan-300 font-mono text-xs font-bold border-b border-cyan-800 pb-2 uppercase tracking-wider flex items-center gap-1.5">
              <Info className="w-4 h-4 text-cyan-400" /> Token Probability Matrix
            </div>

            {/* Temperature explanation */}
            <div className="space-y-2 mt-4">
              <div className="flex justify-between text-[11px] font-bold text-slate-300">
                <span>Temperature Slider</span>
                <span>Temp: {temperature}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.5"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-cyan-400"
              />
              <p className="text-[9px] text-slate-400 italic">
                Low temperature produces highly predictable sentences. High temperature values randomize probabilities for more creative choices!
              </p>
            </div>

            {/* Top predictions list */}
            <div className="space-y-3 mt-5">
              <span className="text-[10px] uppercase font-black text-slate-500 block">Candidate Predictions:</span>
              <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
                {tokenCandidates.map(cand => (
                  <div key={cand.word} className="flex justify-between items-center text-xs font-mono">
                    <span className="text-white font-bold">"{cand.word}"</span>
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-slate-800 h-1.5 rounded overflow-hidden">
                        <div style={{ width: `${cand.prob * 100}%` }} className="bg-cyan-400 h-full" />
                      </div>
                      <span className="text-cyan-300 w-10 text-right">{(cand.prob * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="text-slate-500 text-[9px] border-t border-slate-800 pt-2 text-right">
            Vocabulary: Sample set
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-gray-100 flex justify-between items-center flex-wrap gap-4">
        <span className="text-xs text-slate-500">
          💡 Generate words until the phrase contains <strong>"probability"</strong> to complete this final module!
        </span>

        {isCompleted && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center gap-2.5 text-xs font-bold shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-600/10" />
            <span>Completed! 25 points awarded! You successfully illustrated the probability math model of LLMs.</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
