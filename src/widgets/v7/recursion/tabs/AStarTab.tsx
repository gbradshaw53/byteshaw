import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion } from 'motion/react';
import { Board, TraversalApproach } from '../types';
import { ASTAR_CODE } from '../constants';
import { generateAStarTrace, calculateHeuristic } from '../traceGenerators';

interface AStarTabProps {
  board: Board;
  weightedGraph: Record<string, { node: string; weight: number }[]>;
  setWeightedGraph: React.Dispatch<React.SetStateAction<Record<string, { node: string; weight: number }[]>>>;
  nodePositions: Record<string, { x: number; y: number }>;
  setNodePositions: React.Dispatch<React.SetStateAction<Record<string, { x: number; y: number }>>>;
}

export const AStarTab: React.FC<AStarTabProps> = ({
  board,
  weightedGraph,
  setWeightedGraph,
  nodePositions,
  setNodePositions
}) => {
  const [astarStepIndex, setAstarStepIndex] = useState(0);
  const [isAstarPlaying, setIsAstarPlaying] = useState(false);
  const [astarApproach, setAstarApproach] = useState<TraversalApproach>('Iterative');
  const [startNode, setStartNode] = useState('A');
  const [goalNode, setGoalNode] = useState('F');

  const astarTrace = useMemo(() => {
    return generateAStarTrace(startNode, goalNode, weightedGraph, astarApproach, nodePositions);
  }, [startNode, goalNode, weightedGraph, astarApproach, nodePositions]);

  const visibleAstarRows = useMemo(() => {
    if (astarTrace.length === 0 || astarStepIndex >= astarTrace.length) return [];
    const currentEvent = astarTrace[astarStepIndex];
    const activeNodes: string[] = [startNode];
    for (let i = 0; i <= astarStepIndex; i++) {
      const node = astarTrace[i].currentNode;
      if (node && !activeNodes.includes(node)) {
        activeNodes.push(node);
      }
    }
    return activeNodes.map((node) => {
      let finishedEvent = null;
      let finishedIndex = -1;
      for (let i = 0; i <= astarStepIndex; i++) {
        const e = astarTrace[i];
        if (e.currentNode === node && e.isTableRow) {
          finishedEvent = e;
          finishedIndex = i;
          break;
        }
      }
      if (finishedEvent) {
        return {
          nodeId: node,
          event: finishedEvent,
          isFinished: true,
          index: finishedIndex
        };
      } else {
        return {
          nodeId: node,
          event: currentEvent,
          isFinished: false,
          index: astarStepIndex
        };
      }
    });
  }, [astarTrace, astarStepIndex, startNode]);

  const activeTableRowIndex = useMemo(() => {
    const currentEvent = astarTrace[astarStepIndex];
    if (!currentEvent) return -1;
    const activeNode = currentEvent.currentNode || currentEvent.nodeId || startNode;
    return visibleAstarRows.findIndex(row => row.nodeId === activeNode);
  }, [visibleAstarRows, astarTrace, astarStepIndex, startNode]);

  const traceTableContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (traceTableContainerRef.current) {
      const activeRow = traceTableContainerRef.current.querySelector('[data-active-row="true"]');
      if (activeRow) {
        activeRow.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, [activeTableRowIndex]);

  useEffect(() => {
    setAstarStepIndex(0);
  }, [astarTrace]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isAstarPlaying) {
      timer = setInterval(() => {
        setAstarStepIndex((prev) => {
          if (prev < astarTrace.length - 1) return prev + 1;
          setIsAstarPlaying(false);
          return prev;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isAstarPlaying, astarTrace.length]);

  const astarEvent = astarTrace[astarStepIndex] || {
    nodeId: '',
    distances: {},
    fScores: {},
    visited: [],
    queue: [],
    note: '',
    line: -1
  };

  const codeString = useMemo(() => {
    return ASTAR_CODE[board][astarApproach];
  }, [board, astarApproach]);

  return (
    <motion.div
      key="astar"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.2 }}
    >
      <section id="astar-traversal" className="py-16 px-8">
        <h3 className="text-3xl font-black tracking-tight mb-8 flex items-center gap-4 text-slate-900 dark:text-white">
          <span className="text-teal-600 dark:text-teal-400 font-mono text-xl">05.5</span> — A* (A-Star) Pathfinding
        </h3>
        
        <div className="bg-emerald-50 dark:bg-emerald-950/40 p-4 rounded-lg border border-emerald-200 dark:border-emerald-800 mb-6 text-sm text-emerald-900 dark:text-emerald-100 flex flex-col md:flex-row justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-bold mb-1">How A* differs from Dijkstra:</p>
            <p className="leading-relaxed">
              Dijkstra only minimizes the actual cost from start ($g(n)$). A* guides exploration using a heuristic prediction ($h(n)$) representing the estimated cost to the goal: <span className="font-mono bg-emerald-100 dark:bg-emerald-900 px-1.5 py-0.5 rounded font-bold text-teal-800 dark:text-teal-200">$f(n) = g(n) + h(n)$</span>. It expands nodes with the smallest predicted total cost, greatly reducing unnecessary recursion.
            </p>
          </div>
          <div className="flex flex-col gap-1 md:self-center font-mono text-xs text-slate-500 bg-white dark:bg-slate-900/60 p-2.5 rounded border border-slate-200 dark:border-slate-800">
            <div><span className="font-bold text-slate-900 dark:text-slate-100">g(n):</span> Distance from {startNode}</div>
            <div><span className="font-bold text-slate-900 dark:text-slate-100">h(n):</span> Straight-line to {goalNode}</div>
            <div><span className="font-bold text-slate-900 dark:text-slate-100">f(n):</span> Combined prediction</div>
          </div>
        </div>

        <div className="flex gap-4 mb-6 flex-wrap items-center">
            <select 
              value={astarApproach} 
              onChange={(e) => {
                setAstarApproach(e.target.value as TraversalApproach); 
                setAstarStepIndex(0);
              }} 
              className="bg-slate-100 dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-medium text-sm"
            >
                <option value="Iterative">Iterative A*</option>
                <option value="Recursive">Recursive RBFS (A* variant)</option>
            </select>
            
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">From:</span>
              <select value={startNode} onChange={(e) => setStartNode(e.target.value)} className="bg-slate-100 dark:bg-slate-900 p-1.5 rounded border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white font-bold">
                {Object.keys(weightedGraph).map(node => <option key={node} value={node}>{node}</option>)}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Goal:</span>
              <select value={goalNode} onChange={(e) => setGoalNode(e.target.value)} className="bg-slate-100 dark:bg-slate-900 p-1.5 rounded border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white font-bold">
                {Object.keys(weightedGraph).map(node => <option key={node} value={node}>{node}</option>)}
              </select>
            </div>

            <button 
                onClick={() => setIsAstarPlaying(!isAstarPlaying)} 
                disabled={astarStepIndex === astarTrace.length - 1}
                className="bg-amber-600 dark:bg-amber-500 text-white dark:text-zinc-950 px-4 py-2 rounded-md font-bold shadow-md hover:bg-amber-700 dark:hover:bg-amber-400 disabled:opacity-50 text-sm"
            >
                {isAstarPlaying ? 'Pause' : 'Play'}
            </button>
            <button onClick={() => setAstarStepIndex(prev => Math.max(0, prev - 1))} className="bg-sky-100 dark:bg-slate-700 text-sky-900 dark:text-white px-4 py-2 rounded-md font-bold border border-sky-300 dark:border-slate-500 hover:bg-sky-200 dark:hover:bg-slate-600 text-sm">Prev</button>
            <button onClick={() => setAstarStepIndex(prev => Math.min(astarTrace.length - 1, prev + 1))} className="bg-sky-100 dark:bg-slate-700 text-sky-900 dark:text-white px-4 py-2 rounded-md font-bold border border-sky-300 dark:border-slate-500 hover:bg-sky-200 dark:hover:bg-slate-600 text-sm">Next</button>
            <button onClick={() => setAstarStepIndex(0)} className="bg-slate-700 dark:bg-slate-500 text-white px-4 py-2 rounded-md font-bold border border-slate-800 dark:border-slate-400 hover:bg-slate-800 dark:hover:bg-slate-400 text-sm">Reset</button>
            
            <span className="ml-auto text-slate-700 dark:text-slate-300 text-xs font-mono font-medium">Step {astarStepIndex + 1} / {astarTrace.length}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 w-full flex flex-col h-[400px]">
                <svg viewBox="0 0 400 400" className="w-full h-full bg-white dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                    {(Object.entries(weightedGraph) as [string, { node: string; weight: number }[]][]).map(([nodeId, neighbors]) =>
                        neighbors.map((neighbor) => {
                            const start = nodePositions[nodeId] || { x: 0, y: 0 };
                            const end = nodePositions[neighbor.node] || { x: 0, y: 0 };
                            return (
                                <g key={`${nodeId}-${neighbor.node}`}>
                                    <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="#e2e8f0" strokeWidth="2" className="dark:stroke-slate-800" />
                                    <rect x={(start.x + end.x) / 2 - 12} y={(start.y + end.y) / 2 - 10} width="24" height="20" fill="white" fillOpacity="1" className="dark:fill-slate-900" rx="3"/>
                                    <text x={(start.x + end.x) / 2} y={(start.y + end.y) / 2 + 5} textAnchor="middle" className="text-xs font-bold font-mono fill-slate-400 dark:fill-slate-500">{neighbor.weight}</text>
                                </g>
                            );
                        })
                    )}
                    
                    {Object.keys(weightedGraph).map((nodeId) => {
                        const pos = nodePositions[nodeId] || { x: 0, y: 0 };
                        const isNodeCurrent = astarEvent.nodeId === nodeId;
                        const isNodeVisited = astarEvent.visited.includes(nodeId);
                        const isStart = nodeId === startNode;
                        const isGoal = nodeId === goalNode;
                        
                        let fillCol = 'white';
                        if (isNodeCurrent) fillCol = 'rgb(245, 158, 11)'; // Amber for active
                        else if (isNodeVisited) fillCol = 'rgb(20, 184, 166)'; // Teal for visited
                        else if (isStart) fillCol = 'rgb(56, 189, 248)'; // Light blue for start
                        else if (isGoal) fillCol = 'rgb(239, 68, 68)'; // Red for goal

                        const g = astarEvent.distances[nodeId] === Infinity ? '∞' : astarEvent.distances[nodeId];
                        const h = calculateHeuristic(nodeId, goalNode, nodePositions);
                        const f = astarEvent.fScores && astarEvent.fScores[nodeId] !== undefined && astarEvent.fScores[nodeId] !== Infinity ? astarEvent.fScores[nodeId] : (astarEvent.distances[nodeId] !== Infinity ? (astarEvent.distances[nodeId] + h) : Infinity);
                        const fStr = f === Infinity ? '∞' : f.toFixed(1);

                        return (
                            <g key={nodeId}>
                                <circle cx={pos.x} cy={pos.y} r="18" 
                                    fill={fillCol} 
                                    stroke={isGoal ? 'rgb(220, 38, 38)' : '#334155'} strokeWidth="2"/>
                                <text x={pos.x} y={pos.y + 6} textAnchor="middle" fill="black" className="font-bold">{nodeId}</text>
                                <text x={pos.x} y={pos.y + 35} textAnchor="middle" className="text-[10px] font-mono fill-slate-700 dark:fill-slate-300">
                                  g:{g} h:{h.toFixed(1)} f:{fStr}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            </div>

            <div className="lg:col-span-7 w-full flex flex-col gap-4">
                <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-lg font-mono text-xs border border-slate-200 dark:border-slate-800 flex-1 flex flex-col justify-center min-h-[220px]">
                    <h4 className="font-semibold mb-2 text-xs text-slate-800 dark:text-slate-200 border-b border-slate-200/50 dark:border-slate-800 pb-1 font-sans">A* Pseudocode Tracer</h4>
                    <div className="space-y-0.5 overflow-auto max-h-[180px]">
                        {codeString.split('\n').map((line, i) => {
                            const isLineActive = i === astarEvent.line;
                            return (
                              <div key={i} className={`p-0.5 rounded whitespace-pre font-mono text-[11px] leading-relaxed ${isLineActive ? 'bg-amber-400 dark:bg-amber-500 font-bold text-black' : 'text-slate-900 dark:text-slate-100'}`}>
                                {line}
                              </div>
                            );
                        })}
                    </div>
                </div>
                
                <div className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col gap-2">
                    <h4 className="font-semibold text-xs text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-1">Current Action Log</h4>
                    <div className="text-amber-600 dark:text-amber-400 text-xs font-semibold leading-relaxed font-mono">
                      {astarEvent.note}
                    </div>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mt-6">
             <div className="lg:col-span-1 bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3 min-h-[180px]">
                 <div className="flex flex-col gap-2">
                      <h4 className="font-semibold text-xs text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-1">A* Priority Queue</h4>
                      <div className="flex gap-1.5 flex-wrap items-center">
                          {astarEvent.queue && astarEvent.queue.map((q, i) => (
                              <span key={i} className="bg-indigo-500 text-white px-2 py-0.5 rounded text-xs font-mono font-medium">
                                  {q.node}(f:{q.dist.toFixed(1)})
                              </span>
                          ))}
                          {(!astarEvent.queue || astarEvent.queue.length === 0) && (
                              <span className="text-slate-400 italic text-xs">Empty queue</span>
                          )}
                      </div>
                 </div>
                 <div className="border-t border-slate-100 dark:border-slate-800 pt-2 flex flex-col justify-end">
                      <h5 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-0.5">Goal Distance</h5>
                      <div className="text-emerald-600 dark:text-emerald-400 text-sm font-bold font-mono">
                        {astarEvent.distances[goalNode] !== undefined && astarEvent.distances[goalNode] !== Infinity ? `g(${goalNode}) = ${astarEvent.distances[goalNode]}` : `g(${goalNode}) = ∞`}
                      </div>
                 </div>
             </div>

             <div className="lg:col-span-3 bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col">
                 <h4 className="font-semibold mb-2 text-xs text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-1.5">A* Dynamic Search Status</h4>
                 <div className="overflow-x-auto overflow-y-auto max-h-[142px]" ref={traceTableContainerRef}>
                     <table className="w-full text-left text-xs border-collapse border border-slate-200 dark:border-slate-800 min-w-[500px]">
                         <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 sticky top-0 z-10">
                             <tr>
                                 <th className="p-1.5 border border-slate-200 dark:border-slate-700 font-semibold bg-slate-50 dark:bg-slate-800">Current Node</th>
                                 <th className="p-1.5 border border-slate-200 dark:border-slate-700 font-semibold bg-slate-50 dark:bg-slate-800">Visited Nodes</th>
                                 {astarTrace[0] && Object.keys(astarTrace[0].distances).map(n => (
                                     <th key={n} className="p-1.5 border border-slate-200 dark:border-slate-700 text-center font-bold text-teal-600 dark:text-teal-400 bg-slate-50 dark:bg-slate-800 whitespace-nowrap text-xs">{n} (g+h=f)</th>
                                 ))}
                             </tr>
                         </thead>
                         <tbody>
                             {visibleAstarRows.map((row, i) => {
                                 const { event: e, nodeId } = row;
                                 return (
                                     <tr 
                                         key={i} 
                                         data-active-row={i === activeTableRowIndex} 
                                         className={`transition-colors ${i === activeTableRowIndex ? 'bg-amber-100/60 dark:bg-amber-900/40' : 'hover:bg-slate-50/50 dark:hover:bg-slate-800/20'}`}
                                     >
                                         <td className="p-1.5 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 font-bold">{nodeId}</td>
                                         <td className="p-1.5 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-mono text-[10px]">{e.visited.length > 0 ? `[${e.visited.join(', ')}]` : '[]'}</td>
                                         {astarTrace[0] && Object.keys(astarTrace[0].distances).map((n) => {
                                             const gVal = e.distances[n];
                                             const hVal = calculateHeuristic(n, goalNode, nodePositions);
                                             const fVal = e.fScores && e.fScores[n] !== undefined && e.fScores[n] !== Infinity ? e.fScores[n] : (gVal !== Infinity ? (gVal + hVal) : Infinity);
                                             
                                             const gStr = gVal === Infinity ? '∞' : gVal.toString();
                                             const fStr = fVal === Infinity ? '∞' : fVal.toFixed(1);
                                             
                                             return (
                                                 <td key={n} className="p-1.5 border border-slate-200 dark:border-slate-800 text-center font-mono whitespace-nowrap text-[10px]">
                                                     {gVal === Infinity ? '∞' : `${gStr}+${hVal.toFixed(1)}=${fStr}`}
                                                 </td>
                                             );
                                         })}
                                     </tr>
                                 );
                             })}
                         </tbody>
                     </table>
                 </div>
             </div>
        </div>
      </section>
    </motion.div>
  );
};
