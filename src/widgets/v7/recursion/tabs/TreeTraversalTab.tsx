import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { Board, TraversalOrder } from '../types';
import { TRAVERSAL_CODE } from '../constants';
import { generateTraversalTrace } from '../traceGenerators';

interface TreeTraversalTabProps {
  board: Board;
}

export const TreeTraversalTab: React.FC<TreeTraversalTabProps> = ({ board }) => {
  const [traversalOrder, setTraversalOrder] = useState<TraversalOrder>('Pre-order');
  const [treeStepIndex, setTreeStepIndex] = useState(0);
  const [isTreePlaying, setIsTreePlaying] = useState(false);

  const treeTrace = useMemo(() => generateTraversalTrace(traversalOrder), [traversalOrder]);
  const treeEvent = treeTrace[treeStepIndex];

  useEffect(() => {
    setTreeStepIndex(0);
  }, [treeTrace]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isTreePlaying) {
      timer = setInterval(() => {
        setTreeStepIndex((prev) => {
          if (prev < treeTrace.length - 1) return prev + 1;
          setIsTreePlaying(false);
          return prev;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isTreePlaying, treeTrace.length]);

  return (
    <motion.div
      key="tree-traversal"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.2 }}
    >
      <section id="tree-traversal" className="py-16 px-8">
        <h3 className="text-3xl font-black tracking-tight mb-8 flex items-center gap-4 text-slate-900 dark:text-white">
          <span className="text-teal-600 dark:text-teal-400 font-mono text-xl">03</span> — Tree traversal
        </h3>
        <div className="flex gap-4 mb-8 flex-wrap">
            <select 
              value={traversalOrder} 
              onChange={(e) => {
                setTraversalOrder(e.target.value as TraversalOrder); 
                setTreeStepIndex(0);
              }} 
              className="bg-slate-100 dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
            >
                <option value="Pre-order">Pre-order</option>
                <option value="In-order">In-order</option>
                <option value="Post-order">Post-order</option>
            </select>
            <button 
                onClick={() => setIsTreePlaying(!isTreePlaying)} 
                disabled={treeStepIndex === treeTrace.length - 1}
                className="bg-amber-600 dark:bg-amber-500 text-white dark:text-zinc-950 px-4 py-2 rounded-md font-bold shadow-md hover:bg-amber-700 dark:hover:bg-amber-400 disabled:opacity-50"
            >
                {isTreePlaying ? 'Pause' : 'Play'}
            </button>
            <button 
              onClick={() => setTreeStepIndex(prev => Math.max(0, prev - 1))} 
              className="bg-sky-100 dark:bg-slate-700 text-sky-900 dark:text-white px-4 py-2 rounded-md font-bold border border-sky-300 dark:border-slate-500 hover:bg-sky-200 dark:hover:bg-slate-600"
            >
              Prev
            </button>
            <button 
              onClick={() => setTreeStepIndex(prev => Math.min(treeTrace.length - 1, prev + 1))} 
              className="bg-sky-100 dark:bg-slate-700 text-sky-900 dark:text-white px-4 py-2 rounded-md font-bold border border-sky-300 dark:border-slate-500 hover:bg-sky-200 dark:hover:bg-slate-600"
            >
              Next
            </button>
            <button 
              onClick={() => setTreeStepIndex(0)} 
              className="bg-slate-700 dark:bg-slate-500 text-white px-4 py-2 rounded-md font-bold border border-slate-800 dark:border-slate-400 hover:bg-slate-800 dark:hover:bg-slate-400"
            >
              Reset
            </button>
            <span className="self-center text-slate-700 dark:text-slate-300 font-medium">Step {treeStepIndex + 1} / {treeTrace.length}</span>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-slate-950 p-4 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center min-h-[300px]">
                <svg viewBox="0 0 400 200" className="w-full max-w-md">
                    <line x1="200" y1="20" x2="100" y2="80" stroke="#94a3b8" />
                    <line x1="200" y1="20" x2="300" y2="80" stroke="#94a3b8" />
                    <line x1="100" y1="80" x2="50" y2="140" stroke="#94a3b8" />
                    <line x1="100" y1="80" x2="150" y2="140" stroke="#94a3b8" />
                    <line x1="300" y1="80" x2="250" y2="140" stroke="#94a3b8" />
                    <line x1="300" y1="80" x2="350" y2="140" stroke="#94a3b8" />
                    
                    {[
                        {id: 'A', x: 200, y: 20}, {id: 'B', x: 100, y: 80}, {id: 'C', x: 300, y: 80},
                        {id: 'D', x: 50, y: 140}, {id: 'E', x: 150, y: 140}, {id: 'F', x: 250, y: 140}, {id: 'G', x: 350, y: 140}
                    ].map(node => {
                        const isActive = treeEvent.nodeId === node.id;
                        const inStack = treeEvent.stack.includes(node.id);
                        return (
                            <g key={node.id}>
                                <circle cx={node.x} cy={node.y} r="15" 
                                    fill={isActive ? 'rgb(245, 158, 11)' : 'white'}
                                    stroke={inStack ? 'rgb(139, 92, 246)' : '#94a3b8'} 
                                    strokeWidth={inStack ? 3 : 1}
                                />
                                <text x={node.x} y={node.y + 5} textAnchor="middle" fill="black" className="font-bold text-xs">{node.id}</text>
                            </g>
                        );
                    })}
                </svg>
            </div>
            <div className="space-y-4">
                <div className="bg-slate-100 dark:bg-slate-950 p-6 rounded-lg font-mono text-sm border border-slate-200 dark:border-slate-800 overflow-x-auto whitespace-pre">
                    <div className="text-zinc-900 dark:text-zinc-100 min-w-max">
                      {TRAVERSAL_CODE[traversalOrder][board].split('\n').map((line, i) => (
                        <div key={i} className={i === treeEvent.line - 1 ? 'bg-amber-400 dark:bg-amber-500 font-bold text-black dark:text-zinc-950 p-0.5 rounded' : 'p-0.5'}>
                          {line}
                        </div>
                      ))}
                    </div>
                </div>
                <div className="flex gap-2 text-sm text-slate-900 dark:text-slate-100 items-center">
                    <span className="font-medium text-slate-500">Stack:</span>
                    <div className="flex gap-1">
                        {treeEvent.stack.map(s => <span key={s} className="bg-violet-500 px-2 py-0.5 rounded text-xs text-white font-bold">{s}</span>)}
                        {treeEvent.stack.length === 0 && <span className="text-slate-400 italic text-xs">Empty</span>}
                    </div>
                </div>
                <div className="flex gap-2 text-sm text-slate-900 dark:text-slate-100 items-center">
                    <span className="font-medium text-slate-500">Output:</span>
                    <div className="flex gap-1">
                        {treeEvent.output.map(s => <span key={s} className="bg-teal-500 px-2 py-0.5 rounded text-xs text-white font-bold">{s}</span>)}
                        {treeEvent.output.length === 0 && <span className="text-slate-400 italic text-xs">None</span>}
                    </div>
                </div>
                <div className="text-amber-600 dark:text-amber-400 text-sm font-medium">{treeEvent.note}</div>
            </div>
        </div>
      </section>
    </motion.div>
  );
};
