import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { Board, TraversalMode, TraversalApproach } from '../types';
import { GRAPH, GRAPH_CODE } from '../constants';
import { generateGraphTrace } from '../traceGenerators';

interface GraphTraversalTabProps {
  board: Board;
}

export const GraphTraversalTab: React.FC<GraphTraversalTabProps> = ({ board }) => {
  const [traversalMode, setTraversalMode] = useState<TraversalMode>('DFS');
  const [traversalApproach, setTraversalApproach] = useState<TraversalApproach>('Iterative');
  const [graphStepIndex, setGraphStepIndex] = useState(0);
  const [isGraphPlaying, setIsGraphPlaying] = useState(false);

  const graphTrace = useMemo(() => generateGraphTrace(traversalMode, traversalApproach, board), [traversalMode, traversalApproach, board]);
  const graphEvent = graphTrace[graphStepIndex];

  useEffect(() => {
    setGraphStepIndex(0);
  }, [graphTrace]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isGraphPlaying) {
      timer = setInterval(() => {
        setGraphStepIndex((prev) => {
          if (prev < graphTrace.length - 1) return prev + 1;
          setIsGraphPlaying(false);
          return prev;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isGraphPlaying, graphTrace.length]);

  return (
    <motion.div
      key="graph-traversal"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.2 }}
    >
      <section id="graph-traversal" className="py-16 px-8">
        <h3 className="text-3xl font-black tracking-tight mb-8 flex items-center gap-4 text-slate-900 dark:text-white">
          <span className="text-teal-600 dark:text-teal-400 font-mono text-xl">04</span> — Graph traversal
        </h3>
        <div className="flex gap-4 mb-8 flex-wrap">
            <select 
              value={traversalMode} 
              onChange={(e) => {
                setTraversalMode(e.target.value as TraversalMode); 
                setGraphStepIndex(0);
              }} 
              className="bg-slate-100 dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
            >
                <option value="DFS">DFS</option>
                <option value="BFS">BFS</option>
            </select>
            <select 
              value={traversalApproach} 
              onChange={(e) => {
                setTraversalApproach(e.target.value as TraversalApproach); 
                setGraphStepIndex(0);
              }} 
              className="bg-slate-100 dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
            >
                <option value="Iterative">Iterative</option>
                <option value="Recursive">Recursive</option>
            </select>
            <button 
                onClick={() => setIsGraphPlaying(!isGraphPlaying)} 
                disabled={graphStepIndex === graphTrace.length - 1}
                className="bg-amber-600 dark:bg-amber-500 text-white dark:text-zinc-950 px-4 py-2 rounded-md font-bold shadow-md hover:bg-amber-700 dark:hover:bg-amber-400 disabled:opacity-50"
            >
                {isGraphPlaying ? 'Pause' : 'Play'}
            </button>
            <button 
              onClick={() => setGraphStepIndex(prev => Math.max(0, prev - 1))} 
              className="bg-sky-100 dark:bg-slate-700 text-sky-900 dark:text-white px-4 py-2 rounded-md font-bold border border-sky-300 dark:border-slate-500 hover:bg-sky-200 dark:hover:bg-slate-600"
            >
              Prev
            </button>
            <button 
              onClick={() => setGraphStepIndex(prev => Math.min(graphTrace.length - 1, prev + 1))} 
              className="bg-sky-100 dark:bg-slate-700 text-sky-900 dark:text-white px-4 py-2 rounded-md font-bold border border-sky-300 dark:border-slate-500 hover:bg-sky-200 dark:hover:bg-slate-600"
            >
              Next
            </button>
            <button 
              onClick={() => setGraphStepIndex(0)} 
              className="bg-slate-700 dark:bg-slate-500 text-white px-4 py-2 rounded-md font-bold border border-slate-800 dark:border-slate-400 hover:bg-slate-800 dark:hover:bg-slate-400"
            >
              Reset
            </button>
            <span className="self-center text-slate-700 dark:text-slate-300 font-medium">Step {graphStepIndex + 1} / {graphTrace.length}</span>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8">
            <svg viewBox="0 0 400 200" className="w-full bg-white dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                <line x1="200" y1="20" x2="100" y2="80" stroke="#94a3b8" />
                <line x1="200" y1="20" x2="300" y2="80" stroke="#94a3b8" />
                <line x1="100" y1="80" x2="50" y2="140" stroke="#94a3b8" />
                <line x1="100" y1="80" x2="150" y2="140" stroke="#94a3b8" />
                <line x1="300" y1="80" x2="150" y2="140" stroke="#94a3b8" />
                <line x1="300" y1="80" x2="250" y2="140" stroke="#94a3b8" />
                
                {[
                    {id: 'A', x: 200, y: 20}, {id: 'B', x: 100, y: 80}, {id: 'C', x: 300, y: 80},
                    {id: 'D', x: 50, y: 140}, {id: 'E', x: 150, y: 140}, {id: 'F', x: 250, y: 140}
                ].map(node => {
                    const isCurrent = graphEvent.nodeId === node.id;
                    const isVisited = graphEvent.visited.includes(node.id);
                    const isQueued = graphEvent.structure.includes(node.id);
                    let fillCol = 'white';
                    if (isCurrent) fillCol = 'rgb(245, 158, 11)';
                    else if (isVisited) fillCol = 'rgb(20, 184, 166)';
                    else if (isQueued) fillCol = 'rgb(139, 92, 246)';
                    
                    return (
                        <g key={node.id}>
                            <circle cx={node.x} cy={node.y} r="15" fill={fillCol} stroke="#94a3b8" strokeWidth={1} />
                            <text x={node.x} y={node.y + 5} textAnchor="middle" fill="black" className="font-bold">{node.id}</text>
                        </g>
                    );
                })}
            </svg>
            <div className="space-y-4">
                <div className="bg-slate-100 dark:bg-slate-950 p-6 rounded-lg font-mono text-sm border border-slate-200 dark:border-slate-800 overflow-x-auto whitespace-pre">
                    <div className="text-zinc-900 dark:text-zinc-100 min-w-max">
                      {GRAPH_CODE[traversalMode][traversalApproach][board].split('\n').map((line, i) => (
                        <div key={i} className={i === graphEvent.line - 1 ? 'bg-amber-400 dark:bg-amber-500 font-bold text-black dark:text-zinc-950' : ''}>
                          {line}
                        </div>
                      ))}
                    </div>
                </div>
                <div className="flex gap-2 text-sm text-slate-900 dark:text-slate-100">
                  {traversalMode === 'DFS' ? 'Stack:' : 'Queue:'} {graphEvent.structure.map(s => <span key={s} className="bg-violet-500 px-2 rounded text-white">{s}</span>)}
                </div>
                <div className="flex gap-2 text-sm text-slate-900 dark:text-slate-100">
                  Visited: {graphEvent.visited.map(s => <span key={s} className="bg-teal-500 px-2 rounded text-white">{s}</span>)}
                </div>
                <div className="text-sm text-slate-900 dark:text-slate-100">Current Node: <span className="font-mono bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 rounded text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700">{graphEvent.nodeId === 'start' || graphEvent.nodeId === 'init' || graphEvent.nodeId === 'end' ? '-' : graphEvent.nodeId}</span></div>
                <div className="text-sm text-slate-900 dark:text-slate-100">
                  Adjacency List:
                  <div className="flex gap-2 flex-wrap mt-1">
                    {Object.entries(GRAPH).map(([node, neighbors]) => {
                      const shouldReverse = (board === 'AQA' || board === 'OCR') && traversalMode === 'DFS';
                      const displayNeighbors = shouldReverse ? [...neighbors].reverse() : neighbors;
                      const isRowActive = node === graphEvent.nodeId && (graphEvent.line === 4 || graphEvent.line === 7) && graphEvent.note === 'Start for loop';
                      return (
                        <div key={node} className={`bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 rounded text-xs font-mono text-zinc-950 dark:text-zinc-50 border ${isRowActive ? 'border-yellow-500 ring-2 ring-yellow-500' : 'border-zinc-300 dark:border-zinc-700'}`}>
                          {node}: {displayNeighbors.map((neighbor, index) => {
                            const isNeighborActive = neighbor === graphEvent.nodeId && (graphEvent.line === 4 || graphEvent.line === 7) && graphEvent.note.startsWith('Referring to neighbor');
                            return (
                              <span key={neighbor} className={`${isNeighborActive ? 'bg-yellow-500 rounded px-0.5 text-zinc-950 font-bold' : ''}`}>
                                {neighbor}{index < displayNeighbors.length - 1 ? ', ' : ''}
                              </span>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="text-amber-600 dark:text-amber-400 text-sm">{graphEvent.note}</div>
            </div>
        </div>
      </section>
    </motion.div>
  );
};
