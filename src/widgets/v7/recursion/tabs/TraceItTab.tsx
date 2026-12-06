import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { Board, Algorithm } from '../types';
import { ALGORITHMS } from '../constants';
import { generateTrace } from '../traceGenerators';

interface TraceItTabProps {
  board: Board;
  onComplete?: () => void;
}

export const TraceItTab: React.FC<TraceItTabProps> = ({ board, onComplete }) => {
  const [algorithm, setAlgorithm] = useState<Algorithm>('Factorial');
  const [input, setInput] = useState<number>(4);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const trace = useMemo(() => generateTrace(algorithm, input), [algorithm, input]);

  useEffect(() => {
    setStepIndex(0);
  }, [trace]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      timer = setInterval(() => {
        setStepIndex((prev) => {
          if (prev < trace.length - 1) return prev + 1;
          setIsPlaying(false);
          if (onComplete) onComplete();
          return prev;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPlaying, trace.length, onComplete]);

  const activeEvents = useMemo(() => {
    return trace
      .slice(0, stepIndex + 1)
      .filter((e) => e.type === 'call')
      .filter((callEvent) => {
        const hasReturned = trace.slice(0, stepIndex + 1).some((e) => e.type === 'return' && e.id === callEvent.id);
        return !hasReturned;
      })
      .map((callEvent) => {
        const lastEvent = trace.slice(0, stepIndex + 1).filter((e) => e.id === callEvent.id).pop() || callEvent;
        return { ...lastEvent, returnLine: callEvent.returnLine };
      });
  }, [trace, stepIndex]);

  return (
    <motion.div
      key="trace-it"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.2 }}
    >
      <section id="trace-it" className="py-16 px-8">
        <h3 className="text-3xl font-black tracking-tight mb-8 flex items-center gap-4 text-slate-900 dark:text-white">
          <span className="text-teal-600 dark:text-teal-400 font-mono text-xl">02</span> — Trace it
        </h3>
        
        <div className="bg-amber-50 dark:bg-amber-950/40 p-4 rounded-lg border border-amber-200 dark:border-amber-800 mb-6 text-sm text-amber-900 dark:text-amber-100">
           <p>
             <strong>{algorithm}</strong>: {
               algorithm === 'Factorial' 
                 ? `Calculates the factorial of ${input} (${input}!).` 
                 : algorithm === 'Fibonacci' 
                   ? `Calculates the Fibonacci number at position ${input}.` 
                   : `Calculates the sum of the digits of ${input}${algorithm === 'SumDigits' && input < 10 ? ' (a single digit, so it returns immediately)' : ''}.`
             }
           </p>
        </div>
        
        <div className="flex gap-4 mb-8 flex-wrap">
            <select 
              value={algorithm} 
              onChange={(e) => {
                const newAlg = e.target.value as Algorithm;
                setAlgorithm(newAlg);
                if (newAlg === 'Factorial' && input > 6) setInput(6);
              }} 
              className="bg-slate-100 dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
            >
                {ALGORITHMS.map(a => <option key={a.name} value={a.name}>{a.name}</option>)}
            </select>
            <input 
                type="number" 
                value={input} 
                className="w-24 p-2 rounded border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-white"
                onChange={(e) => {
                    const strVal = e.target.value;
                    if (strVal === "") {
                        setInput(0);
                        return;
                    }
                    let val = parseInt(strVal);
                    if (isNaN(val)) val = 1;
                    if (algorithm === 'Factorial' && val > 6) val = 6;
                    if (val < 1) val = 1;
                    setInput(val);
                }} 
                min="1"
            />
            <button 
                onClick={() => setIsPlaying(!isPlaying)} 
                disabled={stepIndex === trace.length - 1}
                className="bg-amber-600 dark:bg-amber-500 text-white dark:text-zinc-950 px-4 py-2 rounded-md font-bold shadow-md hover:bg-amber-700 dark:hover:bg-amber-400 disabled:opacity-50"
            >
                {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button 
              onClick={() => setStepIndex(prev => Math.max(0, prev - 1))} 
              className="bg-sky-100 dark:bg-slate-700 text-sky-900 dark:text-white px-4 py-2 rounded-md font-bold border border-sky-300 dark:border-slate-500 hover:bg-sky-200 dark:hover:bg-slate-600"
            >
              Prev
            </button>
            <button 
              onClick={() => setStepIndex(prev => Math.min(trace.length - 1, prev + 1))} 
              className="bg-sky-100 dark:bg-slate-700 text-sky-900 dark:text-white px-4 py-2 rounded-md font-bold border border-sky-300 dark:border-slate-500 hover:bg-sky-200 dark:hover:bg-slate-600"
            >
              Next
            </button>
            <button 
              onClick={() => setStepIndex(0)} 
              className="bg-slate-700 dark:bg-slate-500 text-white px-4 py-2 rounded-md font-bold border border-slate-800 dark:border-slate-400 hover:bg-slate-800 dark:hover:bg-slate-400"
            >
              Reset
            </button>
            <span className="self-center text-slate-700 dark:text-slate-300 font-medium">Step {stepIndex + 1} / {trace.length}</span>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-slate-100 dark:bg-slate-950 p-6 rounded-lg font-mono text-sm border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <div className="text-zinc-900 dark:text-zinc-100 min-w-max whitespace-pre">
              {ALGORITHMS.find(a => a.name === algorithm)?.code[board].split('\n').map((line, i) => {
                let modifiedLine = line;
                if (line.startsWith('8:')) {
                    const functionName = algorithm === 'Factorial' ? 'factorial' : algorithm === 'Fibonacci' ? 'fib' : 'sumDigits';
                    modifiedLine = `8: print(${functionName}(${input}))`;
                }
                const isLineActive = i === (trace[stepIndex]?.line ?? -1) - 1;
                return (
                    <div key={i} className={isLineActive ? 'bg-amber-400 dark:bg-amber-500 font-bold text-black dark:text-zinc-950 p-0.5 rounded' : 'p-0.5'}>
                      {modifiedLine}
                    </div>
                );
              })}
            </div>
          </div>
          
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-4 border-b border-slate-200 dark:border-slate-800 pb-2">Current Step</h4>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                     {trace[stepIndex] ? (
                       trace[stepIndex].type === 'call' 
                         ? `Calling function ${trace[stepIndex].label}.` 
                         : trace[stepIndex].type === 'return' 
                           ? `Function ${trace[stepIndex].label} returning value: ${trace[stepIndex].value}.` 
                           : `Executing line ${trace[stepIndex].line} in ${trace[stepIndex].label}.`
                     ) : 'No steps available.'}
                </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-4 border-b border-slate-200 dark:border-slate-800 pb-2">Stack Frame</h4>
                <div className="space-y-2">
                    {activeEvents.slice().reverse().map((event, index, array) => (
                        <div key={event.id} className="bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 p-3 rounded-lg text-sm font-medium text-violet-900 dark:text-violet-100 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                {event.label}
                            </div>
                            <div className="flex flex-col items-end gap-1">
                                <span className="text-xs text-violet-600 dark:text-violet-300 font-mono">Value={event.n}, ReturnLine={event.returnLine ?? 'N/A'}</span>
                                {index === 0 && <span className="text-[10px] font-bold text-violet-500 uppercase">Top</span>}
                                {index === array.length - 1 && <span className="text-[10px] font-bold text-violet-500 uppercase">Bottom</span>}
                            </div>
                        </div>
                    ))}
                    {activeEvents.length === 0 && <p className="text-sm text-slate-400 italic">Stack empty</p>}
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-4 border-b border-slate-200 dark:border-slate-800 pb-2">Final Output</h4>
                <p className="text-lg font-mono text-emerald-600 dark:text-emerald-400">
                     {stepIndex === trace.length - 1 ? (trace.find(e => e.type === 'return' && e.depth === 0)?.value ?? '...') : '...'}
                </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-4 border-b border-slate-200 dark:border-slate-800 pb-2">Current Call Data</h4>
                {activeEvents.length > 0 ? (
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-500">n:</span>
                            <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{activeEvents[activeEvents.length - 1].n}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-500">Returns:</span>
                            <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{trace[stepIndex].value ?? '-'}</span>
                        </div>
                    </div>
                ) : (
                    <p className="text-sm text-slate-400 italic">No active call</p>
                )}
            </div>
          </div>

          <div className="bg-slate-100 dark:bg-slate-950 p-6 rounded-lg font-mono text-sm border border-slate-200 dark:border-slate-800 text-zinc-900 dark:text-zinc-100 overflow-x-auto">
            <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-4 border-b border-slate-200 dark:border-slate-800 pb-2">Trace Table</h4>
            <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-300 dark:border-slate-700">
                    <th className="px-2 py-2 text-center">#</th>
                    <th className="px-2 py-2 text-left">Call</th>
                    <th className="px-2 py-2 text-center">n</th>
                    <th className="px-2 py-2 text-center">Returns</th>
                  </tr>
                </thead>
                <tbody>
                    {trace.slice(0, stepIndex + 1).filter(e => e.type === 'call' || e.type === 'return').map((e, i) => (
                        <tr key={i} className="border-b border-slate-200 dark:border-slate-800">
                            <td className="px-2 py-1 text-center">{i+1}</td>
                            <td className="px-2 py-1">{e.label}</td>
                            <td className="px-2 py-1 text-center">{e.n}</td>
                            <td className="px-2 py-1 text-center">{e.value ?? '-'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
        </div>
      </section>
    </motion.div>
  );
};
