/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import { NeuralNodeTooltip } from './NeuralNodeTooltip';
import { NeuralConnectionsSvg } from './NeuralConnectionsSvg';

interface NeuralNetSectionProps {
  isCompleted: boolean;
  onComplete: (points: number) => void;
}

export function NeuralNetSection({ isCompleted, onComplete }: NeuralNetSectionProps) {
  const [tempInput, setTempInput] = useState<number>(1); // 1 = Hot, 0 = Cold
  const [humidInput, setHumidInput] = useState<number>(0); // 1 = Damp, 0 = Dry

  // Weights (Sliders)
  const [weightT1, setWeightT1] = useState<number>(0.8);
  const [weightT2, setWeightT2] = useState<number>(-0.5);
  const [weightH1, setWeightH1] = useState<number>(-0.4);
  const [weightH2, setWeightH2] = useState<number>(0.9);

  // Hidden to Output Weights
  const [weightOut1, setWeightOut1] = useState<number>(0.7);
  const [weightOut2, setWeightOut2] = useState<number>(-0.6);

  // Hover state for interactive node descriptions
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  // Hidden Neurons activations (ReLU/Sigmoid)
  const hidden1 = Math.max(0, (tempInput * weightT1) + (humidInput * weightH1)); // ReLU
  const hidden2 = Math.max(0, (tempInput * weightT2) + (humidInput * weightH2));

  // Output activation
  const outSum = (hidden1 * weightOut1) + (hidden2 * weightOut2);
  const outputVal = Math.round((1 / (1 + Math.exp(-outSum))) * 100) / 100; // Sigmoid activation between 0 and 1

  const handleNeuralTest = () => {
    if (!isCompleted) {
      onComplete(25);
    }
  };

  return (
    <motion.div
      key="neural_net-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-6"
    >
      <style>{`
        @keyframes flow-dash {
          to {
            stroke-dashoffset: -20;
          }
        }
        .animate-flow-line {
          animation: flow-dash 1.2s linear infinite;
        }
      `}</style>

      <div className="space-y-2">
        <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-cyan-600" /> Challenge 4: Deep Learning Neural Network Simulation
        </h3>
        <p className="text-sm text-slate-600">
          Neural Networks process inputs through multiple layers of nodes (neurons) connected by weights. Adjust weights to see how the mathematical output propagates forward. <strong className="text-cyan-600">Hover over any circular node</strong> to inspect its live mathematical calculations!
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Neurons Layout */}
        <div className="lg:col-span-2 border border-slate-200 rounded-2xl bg-slate-950 p-6 shadow-xl h-[360px] relative overflow-hidden">
          {/* Background grid lines */}
          <div className="absolute inset-0 bg-radial-gradient opacity-10 pointer-events-none" />

          {/* LAYER LABELS */}
          <span className="absolute top-[6%] left-[15%] -translate-x-1/2 text-[10px] font-extrabold text-slate-500 uppercase tracking-widest text-center">Input Layer</span>
          <span className="absolute top-[6%] left-[50%] -translate-x-1/2 text-[10px] font-extrabold text-slate-500 uppercase tracking-widest text-center">Hidden Layer</span>
          <span className="absolute top-[6%] left-[85%] -translate-x-1/2 text-[10px] font-extrabold text-slate-500 uppercase tracking-widest text-center">Output Layer</span>

          {/* INPUT LAYER NODES */}
          {/* Temp Node */}
          <div className="absolute left-[15%] top-[34%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10">
            <button
              onClick={() => setTempInput(p => p === 1 ? 0 : 1)}
              onMouseEnter={() => setHoveredNode('temp')}
              onMouseLeave={() => setHoveredNode(null)}
              className={`w-14 h-14 rounded-full flex flex-col items-center justify-center font-bold text-xs border-2 transition-all cursor-pointer ${
                tempInput === 1
                  ? 'bg-cyan-900 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.4)]'
                  : 'bg-slate-900 border-slate-700 text-slate-500'
              }`}
            >
              <span className="text-base">🌡️</span>
              <span className="text-[9px] mt-0.5">{tempInput === 1 ? 'HOT' : 'COLD'}</span>
            </button>
          </div>

          {/* Humid Node */}
          <div className="absolute left-[15%] top-[72%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10">
            <button
              onClick={() => setHumidInput(p => p === 1 ? 0 : 1)}
              onMouseEnter={() => setHoveredNode('humid')}
              onMouseLeave={() => setHoveredNode(null)}
              className={`w-14 h-14 rounded-full flex flex-col items-center justify-center font-bold text-xs border-2 transition-all cursor-pointer ${
                humidInput === 1
                  ? 'bg-indigo-900 border-indigo-400 text-indigo-300 shadow-[0_0_15px_rgba(129,140,248,0.4)]'
                  : 'bg-slate-900 border-slate-700 text-slate-500'
              }`}
            >
              <span className="text-base">💧</span>
              <span className="text-[9px] mt-0.5">{humidInput === 1 ? 'WET' : 'DRY'}</span>
            </button>
          </div>

          {/* SIGNAL PATH CONNECTIONS (Aesthetics) */}
          <NeuralConnectionsSvg
            tempInput={tempInput}
            humidInput={humidInput}
            weightT1={weightT1}
            weightT2={weightT2}
            weightH1={weightH1}
            weightH2={weightH2}
            weightOut1={weightOut1}
            weightOut2={weightOut2}
            hidden1={hidden1}
            hidden2={hidden2}
          />

          {/* HIDDEN LAYER NODES */}
          {/* Hidden Neuron 1 */}
          <div className="absolute left-[50%] top-[34%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10">
            <div
              onMouseEnter={() => setHoveredNode('h1')}
              onMouseLeave={() => setHoveredNode(null)}
              className={`w-14 h-14 rounded-full flex flex-col items-center justify-center font-mono text-xs border transition-all cursor-help ${
                hidden1 > 0
                  ? 'border-cyan-400 bg-cyan-950/60 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.35)]'
                  : 'border-slate-800 bg-slate-900 text-slate-500'
              }`}
            >
              <span className="text-[10px] font-bold">H1</span>
              <span className="text-[9px] font-black">{hidden1.toFixed(1)}</span>
            </div>
          </div>

          {/* Hidden Neuron 2 */}
          <div className="absolute left-[50%] top-[72%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10">
            <div
              onMouseEnter={() => setHoveredNode('h2')}
              onMouseLeave={() => setHoveredNode(null)}
              className={`w-14 h-14 rounded-full flex flex-col items-center justify-center font-mono text-xs border transition-all cursor-help ${
                hidden2 > 0
                  ? 'border-indigo-400 bg-indigo-950/60 text-indigo-200 shadow-[0_0_15px_rgba(99,102,241,0.35)]'
                  : 'border-slate-800 bg-slate-900 text-slate-500'
              }`}
            >
              <span className="text-[10px] font-bold">H2</span>
              <span className="text-[9px] font-black">{hidden2.toFixed(1)}</span>
            </div>
          </div>

          {/* OUTPUT LAYER NODES */}
          {/* Rain Predictor Node */}
          <div className="absolute left-[85%] top-[53%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10">
            <div
              onMouseEnter={() => setHoveredNode('output')}
              onMouseLeave={() => setHoveredNode(null)}
              className={`w-20 h-20 rounded-full flex flex-col items-center justify-center font-black text-xs border-2 transition-all duration-300 cursor-help ${
                outputVal > 0.5
                  ? 'bg-red-950 border-red-500 text-red-200 shadow-[0_0_20px_rgba(239,68,68,0.5)]'
                  : 'bg-emerald-950 border-emerald-500 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.5)]'
              }`}
            >
              <span className="text-sm">{outputVal > 0.5 ? '🌧️ RAIN' : '☀️ SUNNY'}</span>
              <span className="text-[10px] font-black mt-1 bg-black/45 px-1.5 py-0.5 rounded-full">{Math.round(outputVal * 100)}%</span>
            </div>
          </div>

          {/* HOVER TOOLTIPS */}
          <NeuralNodeTooltip
            hoveredNode={hoveredNode}
            tempInput={tempInput}
            humidInput={humidInput}
            weightT1={weightT1}
            weightT2={weightT2}
            weightH1={weightH1}
            weightH2={weightH2}
            weightOut1={weightOut1}
            weightOut2={weightOut2}
            hidden1={hidden1}
            hidden2={hidden2}
            outputVal={outputVal}
          />
        </div>

        {/* Weight Controls */}
        <div className="bg-slate-50 p-4 rounded-xl border border-gray-200 flex flex-col justify-between h-[360px]">
          <div>
            <span className="text-xs uppercase font-extrabold text-slate-600">🎛️ Adjust Connection Weights</span>
            <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">
              Positives (+w) reinforce signals (cyan), negatives (-w) inhibit signals (rose). Watch the weights scale live!
            </p>

            <div className="grid grid-cols-2 gap-x-3 gap-y-2 mt-2">
              {/* Column 1: Path to H1 / Output 1 */}
              <div className="space-y-2 border-r border-slate-200/65 pr-2.5">
                <span className="text-[8px] font-black tracking-wider text-slate-400 uppercase block mb-1">To H1 & Out</span>

                {/* Weight T1 */}
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[10px] font-bold text-slate-700">
                    <span>Temp ➔ H1</span>
                    <span className={weightT1 > 0 ? 'text-cyan-600' : 'text-rose-500'}>{weightT1 > 0 ? '+' : ''}{weightT1.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="-1"
                    max="1"
                    step="0.1"
                    value={weightT1}
                    onChange={(e) => setWeightT1(parseFloat(e.target.value))}
                    className="w-full accent-cyan-600 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Weight H1 */}
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[10px] font-bold text-slate-700">
                    <span>Humid ➔ H1</span>
                    <span className={weightH1 > 0 ? 'text-cyan-600' : 'text-rose-500'}>{weightH1 > 0 ? '+' : ''}{weightH1.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="-1"
                    max="1"
                    step="0.1"
                    value={weightH1}
                    onChange={(e) => setWeightH1(parseFloat(e.target.value))}
                    className="w-full accent-cyan-600 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Output Weight 1 */}
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[10px] font-bold text-slate-700">
                    <span>H1 ➔ Rain</span>
                    <span className={weightOut1 > 0 ? 'text-cyan-600' : 'text-rose-500'}>{weightOut1 > 0 ? '+' : ''}{weightOut1.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="-1"
                    max="1"
                    step="0.1"
                    value={weightOut1}
                    onChange={(e) => setWeightOut1(parseFloat(e.target.value))}
                    className="w-full accent-slate-800 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>

              {/* Column 2: Path to H2 / Output 2 */}
              <div className="space-y-2 pl-0.5">
                <span className="text-[8px] font-black tracking-wider text-slate-400 uppercase block mb-1">To H2 & Out</span>

                {/* Weight T2 */}
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[10px] font-bold text-slate-700">
                    <span>Temp ➔ H2</span>
                    <span className={weightT2 > 0 ? 'text-cyan-600' : 'text-rose-500'}>{weightT2 > 0 ? '+' : ''}{weightT2.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="-1"
                    max="1"
                    step="0.1"
                    value={weightT2}
                    onChange={(e) => setWeightT2(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Weight H2 */}
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[10px] font-bold text-slate-700">
                    <span>Humid ➔ H2</span>
                    <span className={weightH2 > 0 ? 'text-cyan-600' : 'text-rose-500'}>{weightH2 > 0 ? '+' : ''}{weightH2.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="-1"
                    max="1"
                    step="0.1"
                    value={weightH2}
                    onChange={(e) => setWeightH2(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Output Weight 2 */}
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[10px] font-bold text-slate-700">
                    <span>H2 ➔ Rain</span>
                    <span className={weightOut2 > 0 ? 'text-cyan-600' : 'text-rose-500'}>{weightOut2 > 0 ? '+' : ''}{weightOut2.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="-1"
                    max="1"
                    step="0.1"
                    value={weightOut2}
                    onChange={(e) => setWeightOut2(parseFloat(e.target.value))}
                    className="w-full accent-slate-800 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={handleNeuralTest}
            className="w-full bg-slate-950 hover:bg-slate-800 text-white font-bold py-2 rounded-xl text-xs mt-3 cursor-pointer"
          >
            Log Propagated Weights (Award 25 pts)
          </button>
        </div>
      </div>

      <div className="pt-4 border-t border-gray-100 flex justify-between items-center flex-wrap gap-4">
        <span className="text-xs text-slate-500">
          💡 Try toggling both <strong>HOT/COLD</strong> inputs and adjust the weights to see how the mathematics propagates.
        </span>

        {isCompleted && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center gap-2.5 text-xs font-bold shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-600/10" />
            <span>Propagated successfully! Weights scaled, output Sigmoid activation applied dynamically.</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
