/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface NeuralNodeTooltipProps {
  hoveredNode: string | null;
  tempInput: number;
  humidInput: number;
  weightT1: number;
  weightT2: number;
  weightH1: number;
  weightH2: number;
  weightOut1: number;
  weightOut2: number;
  hidden1: number;
  hidden2: number;
  outputVal: number;
}

/** Hover tooltip showing live math for whichever neural net node the mouse is over. */
export function NeuralNodeTooltip({
  hoveredNode, tempInput, humidInput, weightT1, weightT2, weightH1, weightH2, weightOut1, weightOut2, hidden1, hidden2, outputVal
}: NeuralNodeTooltipProps) {
  return (
    <AnimatePresence>
      {hoveredNode && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 5 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 5 }}
          transition={{ duration: 0.15 }}
          className={`absolute bg-slate-900/95 text-white border border-slate-700 rounded-xl p-3 shadow-[0_10px_30px_rgba(0,0,0,0.55)] w-[265px] text-xs z-50 backdrop-blur-md pointer-events-none ${
            hoveredNode === 'temp' ? 'left-[22%] top-[34%] -translate-y-1/2' :
            hoveredNode === 'humid' ? 'left-[22%] top-[72%] -translate-y-1/2' :
            hoveredNode === 'h1' ? 'left-[50%] top-[45%] -translate-x-1/2' :
            hoveredNode === 'h2' ? 'left-[50%] top-[60%] -translate-x-1/2 -translate-y-full' :
            'right-[22%] top-[53%] -translate-y-1/2'
          }`}
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-sm text-cyan-400">
                {hoveredNode === 'temp' && "🌡️ Temp Node"}
                {hoveredNode === 'humid' && "💧 Humid Node"}
                {hoveredNode === 'h1' && "🧠 Hidden H1"}
                {hoveredNode === 'h2' && "🧠 Hidden H2"}
                {hoveredNode === 'output' && "🌧️ Output Node"}
              </span>
              <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-400 font-mono font-bold uppercase tracking-wider">
                {hoveredNode === 'temp' && "Input (X₁)"}
                {hoveredNode === 'humid' && "Input (X₂)"}
                {hoveredNode === 'h1' && "Hidden Feature"}
                {hoveredNode === 'h2' && "Hidden Feature"}
                {hoveredNode === 'output' && "Sigmoid Forecast"}
              </span>
            </div>
            <p className="text-[10px] text-slate-300 leading-normal">
              {hoveredNode === 'temp' && "Captures outdoor temperature. User-toggleable: HOT (1.0) vs. COLD (0.0)."}
              {hoveredNode === 'humid' && "Measures ambient humidity levels. User-toggleable: WET (1.0) vs. DRY (0.0)."}
              {hoveredNode === 'h1' && `Calculates the weighted sum of inputs and applies a ReLU function: max(0, X₁·w_T1 + X₂·w_H1). Currently evaluates to ${hidden1.toFixed(2)}.`}
              {hoveredNode === 'h2' && `Calculates the weighted sum of inputs and applies a ReLU function: max(0, X₁·w_T2 + X₂·w_H2). Currently evaluates to ${hidden2.toFixed(2)}.`}
              {hoveredNode === 'output' && `Combines features from H1 and H2 using their output weights, then applies a Sigmoid function to force a probability range: 1 / (1 + e^-z).`}
            </p>
            <div className="border-t border-slate-800 pt-1.5 mt-1 space-y-1 text-[10px]">
              <div className="flex justify-between text-slate-400">
                <span className="font-semibold">Formula:</span>
                <span className="font-mono text-cyan-300/90 text-[9px] truncate max-w-[180px]">
                  {hoveredNode === 'temp' && `X₁ = ${tempInput.toFixed(1)}`}
                  {hoveredNode === 'humid' && `X₂ = ${humidInput.toFixed(1)}`}
                  {hoveredNode === 'h1' && `max(0, ${tempInput}·${weightT1.toFixed(1)} + ${humidInput}·${weightH1.toFixed(1)}) = ${hidden1.toFixed(1)}`}
                  {hoveredNode === 'h2' && `max(0, ${tempInput}·${weightT2.toFixed(1)} + ${humidInput}·${weightH2.toFixed(1)}) = ${hidden2.toFixed(1)}`}
                  {hoveredNode === 'output' && `Sigmoid(${hidden1.toFixed(1)}·${weightOut1.toFixed(1)} + ${hidden2.toFixed(1)}·${weightOut2.toFixed(1)}) = ${Math.round(outputVal * 100)}%`}
                </span>
              </div>
              <div className="text-[9px] text-slate-300 italic leading-snug pt-0.5 border-t border-slate-800/40">
                <span className="font-bold text-slate-400 not-italic">Impact: </span>
                {hoveredNode === 'temp' && "Powers connections with H1 and H2. When HOT, sends stronger signals through positive weights or suppresses through negative weights."}
                {hoveredNode === 'humid' && "Powers connections with H1 and H2. When WET, acts as fuel to fire features associated with heavy rainfall."}
                {hoveredNode === 'h1' && "Feeds directly to the output layer. Scale by Weight H1➔Rain to increase or decrease the final rain forecast."}
                {hoveredNode === 'h2' && "Feeds directly to the output layer. Scale by Weight H2➔Rain to increase or decrease the final rain forecast."}
                {hoveredNode === 'output' && "If the output probability is above 50%, the network forecasts RAIN. Otherwise, it predicts SUNNY weather."}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
