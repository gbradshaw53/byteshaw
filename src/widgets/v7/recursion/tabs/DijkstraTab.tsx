import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus } from 'lucide-react';
import { Board, TraversalApproach, DijkstraEvent } from '../types';
import { 
  WEIGHTED_GRAPH, 
  INITIAL_POSITIONS, 
  DIJKSTRA_RECURSIVE_CODE, 
  DIJKSTRA_ITERATIVE_CODE 
} from '../constants';
import { generateDijkstraTrace } from '../traceGenerators';

interface DijkstraTabProps {
  board: Board;
  weightedGraph: Record<string, { node: string; weight: number }[]>;
  setWeightedGraph: React.Dispatch<React.SetStateAction<Record<string, { node: string; weight: number }[]>>>;
  nodePositions: Record<string, { x: number; y: number }>;
  setNodePositions: React.Dispatch<React.SetStateAction<Record<string, { x: number; y: number }>>>;
}

export const DijkstraTab: React.FC<DijkstraTabProps> = ({
  board,
  weightedGraph,
  setWeightedGraph,
  nodePositions,
  setNodePositions
}) => {
  const [isEditingGraph, setIsEditingGraph] = useState(false);
  const [dijkstraApproach, setDijkstraApproach] = useState<TraversalApproach>('Iterative');
  const [newNodeName, setNewNodeName] = useState('');
  const [addEdgeFrom, setAddEdgeFrom] = useState('');
  const [addEdgeTo, setAddEdgeTo] = useState('');
  const [addEdgeWeight, setAddEdgeWeight] = useState('');
  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const [dijkstraStepIndex, setDijkstraStepIndex] = useState(0);
  const [isDijkstraPlaying, setIsDijkstraPlaying] = useState(false);
  const [dijkstraGraphRep, setDijkstraGraphRep] = useState<'list' | 'matrix'>('list');

  const dijkstraTrace = useMemo(() => generateDijkstraTrace('A', weightedGraph, dijkstraApproach), [weightedGraph, dijkstraApproach]);

  const visibleDijkstraRows = useMemo(() => {
    if (dijkstraTrace.length === 0 || dijkstraStepIndex >= dijkstraTrace.length) return [];
    const currentEvent = dijkstraTrace[dijkstraStepIndex];
    const startNode = 'A';
    const activeNodes: string[] = [startNode];
    for (let i = 0; i <= dijkstraStepIndex; i++) {
        const node = dijkstraTrace[i].currentNode;
        if (node && !activeNodes.includes(node)) {
            activeNodes.push(node);
        }
    }
    return activeNodes.map((node) => {
        let finishedEvent: DijkstraEvent | null = null;
        let finishedIndex = -1;
        for (let i = 0; i <= dijkstraStepIndex; i++) {
            const e = dijkstraTrace[i];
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
                index: dijkstraStepIndex
            };
        }
    });
  }, [dijkstraTrace, dijkstraStepIndex]);

  const activeTableRowIndex = useMemo(() => {
    const currentEvent = dijkstraTrace[dijkstraStepIndex];
    if (!currentEvent) return -1;
    const activeNode = currentEvent.currentNode || currentEvent.nodeId || 'A';
    return visibleDijkstraRows.findIndex(row => row.nodeId === activeNode);
  }, [visibleDijkstraRows, dijkstraTrace, dijkstraStepIndex]);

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
    setDijkstraStepIndex(0);
  }, [dijkstraTrace]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isDijkstraPlaying) {
      timer = setInterval(() => {
        setDijkstraStepIndex((prev) => {
          if (prev < dijkstraTrace.length - 1) return prev + 1;
          setIsDijkstraPlaying(false);
          return prev;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isDijkstraPlaying, dijkstraTrace.length]);

  const dijkstraEvent = dijkstraTrace[dijkstraStepIndex] || {
    nodeId: '',
    distances: {},
    visited: [],
    queue: [],
    note: '',
    line: -1
  };

  return (
    <motion.div
      key="dijkstra"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.2 }}
    >
      <section id="dijkstra-traversal" className="py-16 px-8 bg-slate-50 dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
        <h3 className="text-3xl font-black tracking-tight mb-8 flex items-center gap-4 text-slate-900 dark:text-white">
          <span className="text-teal-600 dark:text-teal-400 font-mono text-xl">05</span> — Dijkstra
        </h3>
        <div className="flex gap-3 mb-4 items-center flex-wrap">
            <select 
              value={dijkstraApproach} 
              onChange={(e) => {
                setDijkstraApproach(e.target.value as TraversalApproach); 
                setDijkstraStepIndex(0);
              }} 
              className="bg-slate-100 dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-medium text-sm"
            >
                <option value="Iterative">Iterative Dijkstra</option>
                <option value="Recursive">Recursive Dijkstra</option>
            </select>
            <button 
                onClick={() => setIsDijkstraPlaying(!isDijkstraPlaying)} 
                disabled={dijkstraStepIndex === dijkstraTrace.length - 1}
                className="bg-amber-600 dark:bg-amber-500 text-white dark:text-zinc-950 px-4 py-2 rounded-md font-bold shadow-md hover:bg-amber-700 dark:hover:bg-amber-400 disabled:opacity-50 text-sm"
            >
                {isDijkstraPlaying ? 'Pause' : 'Play'}
            </button>
            <button onClick={() => setDijkstraStepIndex(prev => Math.max(0, prev - 1))} className="bg-sky-100 dark:bg-slate-700 text-sky-900 dark:text-white px-4 py-2 rounded-md font-bold border border-sky-300 dark:border-slate-500 hover:bg-sky-200 dark:hover:bg-slate-600">Prev</button>
            <button onClick={() => setDijkstraStepIndex(prev => Math.min(dijkstraTrace.length - 1, prev + 1))} className="bg-sky-100 dark:bg-slate-700 text-sky-900 dark:text-white px-4 py-2 rounded-md font-bold border border-sky-300 dark:border-slate-500 hover:bg-sky-200 dark:hover:bg-slate-600">Next</button>
            <button onClick={() => setDijkstraStepIndex(0)} className="bg-slate-700 dark:bg-slate-500 text-white px-4 py-2 rounded-md font-bold border border-slate-800 dark:border-slate-400 hover:bg-slate-800 dark:hover:bg-slate-400">Reset Step</button>
            
            <button 
                onClick={() => setIsEditingGraph(!isEditingGraph)} 
                className={`px-4 py-2 rounded-md font-bold text-sm border transition-all ${
                    isEditingGraph 
                        ? 'bg-purple-600 text-white border-purple-700 shadow-xs' 
                        : 'bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-900 hover:bg-violet-200/80 dark:hover:bg-violet-900/60'
                }`}
            >
                {isEditingGraph ? 'Done Editing' : 'Edit Graph'}
            </button>
            
            <span className="ml-auto text-slate-700 dark:text-slate-300 text-xs font-mono font-medium">Step {dijkstraStepIndex + 1} / {dijkstraTrace.length}</span>
        </div>

        <AnimatePresence>
            {isEditingGraph && (
                <motion.div 
                    initial={{ opacity: 0, height: 0 }} 
                    animate={{ opacity: 1, height: 'auto' }} 
                    exit={{ opacity: 0, height: 0 }} 
                    className="overflow-hidden mb-6"
                >
                    <div className="bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 p-4 rounded-xl flex flex-col gap-4 shadow-xs">
                        <div className="flex flex-col gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
                            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-violet-500"></span>
                                Graph Customizer Instructions
                            </span>
                            <div className="bg-amber-50/50 dark:bg-amber-950/20 border-l-4 border-amber-500 p-3.5 rounded-r-lg text-xs text-slate-700 dark:text-slate-300 shadow-xs">
                                <ul className="list-disc list-outside space-y-1.5 pl-4 leading-relaxed font-medium">
                                    <li><span className="font-bold text-slate-900 dark:text-white">Add a Node:</span> Enter a unique name/letter (e.g., "G") and click the green <span className="font-bold text-emerald-600 dark:text-emerald-400">+</span> button.</li>
                                    <li><span className="font-bold text-slate-900 dark:text-white">Add an Edge:</span> Enter start node, target node, weight value, and click the green <span className="font-bold text-emerald-600 dark:text-emerald-400">+</span> button.</li>
                                    <li><span className="font-bold text-slate-900 dark:text-white">Reposition Nodes:</span> Directly drag and drop any of the circular nodes in the visualization canvas above to position them dynamically.</li>
                                </ul>
                            </div>
                        </div>
                        <div className="flex gap-4 flex-wrap items-center">
                            <button 
                              onClick={() => {
                                setWeightedGraph(WEIGHTED_GRAPH);
                                setNodePositions({...INITIAL_POSITIONS});
                                setDijkstraStepIndex(0);
                              }} 
                              className="bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 px-3.5 py-2 rounded-md text-xs font-bold border border-rose-200 dark:border-rose-900 hover:bg-rose-200 dark:hover:bg-rose-900/60 transition-colors"
                            >
                                Reset Default Graph
                            </button>
                            
                            <button 
                              onClick={() => {
                                setWeightedGraph({});
                                setNodePositions({});
                                setDijkstraStepIndex(0);
                              }} 
                              className="bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 px-3.5 py-2 rounded-md text-xs font-bold border border-red-200 dark:border-red-900 hover:bg-red-200 dark:hover:bg-red-900/60 transition-colors"
                            >
                                Clear Entire Graph
                            </button>

                            <div className="h-6 w-px bg-slate-300 dark:bg-slate-700 hidden sm:block" />

                            <div className="flex gap-3 flex-wrap items-center bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg shadow-xs flex-1 min-w-[280px]">
                                <div className="flex items-center gap-1.5">
                                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Node:</span>
                                    <input type="text" value={newNodeName} onChange={(e) => setNewNodeName(e.target.value.toUpperCase())} placeholder="Name" className="p-1 border border-slate-300 dark:border-slate-600 rounded text-xs w-16 bg-transparent text-slate-900 dark:text-white" />
                                    <button onClick={() => {
                                        if(newNodeName && !weightedGraph[newNodeName] && Object.keys(weightedGraph).length < 10) {
                                            setWeightedGraph({...weightedGraph, [newNodeName]: []});
                                            setNewNodeName('');
                                        }
                                    }} className="p-1.5 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700 transition-colors flex items-center justify-center" title="Add Node"><Plus size={14} /></button>
                                </div>
                                
                                <div className="w-px h-6 bg-slate-200 dark:border-slate-800" />
                                
                                <div className="flex items-center gap-1.5 flex-1">
                                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Edge:</span>
                                    <input type="text" value={addEdgeFrom} onChange={(e) => setAddEdgeFrom(e.target.value.toUpperCase())} placeholder="From" className="p-1 border border-slate-300 dark:border-slate-600 rounded text-xs w-12 bg-transparent text-slate-900 dark:text-white" />
                                    <input type="text" value={addEdgeTo} onChange={(e) => setAddEdgeTo(e.target.value.toUpperCase())} placeholder="To" className="p-1 border border-slate-300 dark:border-slate-600 rounded text-xs w-12 bg-transparent text-slate-900 dark:text-white" />
                                    <input type="number" value={addEdgeWeight} onChange={(e) => setAddEdgeWeight(e.target.value)} placeholder="W" className="p-1 border border-slate-300 dark:border-slate-600 rounded text-xs w-10 bg-transparent text-slate-900 dark:text-white" />
                                    <button onClick={() => {
                                        if(addEdgeFrom && addEdgeTo && weightedGraph[addEdgeFrom]) {
                                            const updated = {...weightedGraph};
                                            updated[addEdgeFrom] = [...updated[addEdgeFrom], {node: addEdgeTo, weight: Number(addEdgeWeight)}];
                                            if (!updated[addEdgeTo]) {
                                                updated[addEdgeTo] = [];
                                            }
                                            setWeightedGraph(updated);
                                            setAddEdgeFrom('');
                                            setAddEdgeTo('');
                                            setAddEdgeWeight('');
                                        }
                                    }} className="p-1.5 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700 transition-colors flex items-center justify-center" title="Add Edge"><Plus size={14} /></button>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
        
        <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 w-full flex flex-col h-[400px]">
                    <svg viewBox="0 0 400 400" className="w-full h-full bg-white dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800"
                        onMouseMove={(e) => {
                            if (draggingNode) {
                                const svg = e.currentTarget;
                                const pt = svg.createSVGPoint();
                                pt.x = e.clientX;
                                pt.y = e.clientY;
                                const svgP = pt.matrixTransform(svg.getScreenCTM()?.inverse());
                                setNodePositions({ ...nodePositions, [draggingNode]: { x: svgP.x, y: svgP.y } });
                            }
                        }}
                        onMouseUp={() => setDraggingNode(null)}
                        onMouseLeave={() => setDraggingNode(null)}
                    >
                        {(Object.entries(weightedGraph) as [string, { node: string; weight: number }[]][]).map(([nodeId, neighbors]) =>
                            neighbors.map((neighbor) => {
                                const start = nodePositions[nodeId] || { x: 0, y: 0 };
                                const end = nodePositions[neighbor.node] || { x: 0, y: 0 };
                                return (
                                    <g key={`${nodeId}-${neighbor.node}`}>
                                        <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="#94a3b8" strokeWidth="2" />
                                        <rect x={(start.x + end.x) / 2 - 12} y={(start.y + end.y) / 2 - 10} width="24" height="20" fill="white" fillOpacity="1" className="dark:fill-slate-900" rx="3"/>
                                        <text x={(start.x + end.x) / 2} y={(start.y + end.y) / 2 + 5} textAnchor="middle" className="text-xs font-bold font-mono fill-slate-900 dark:fill-slate-100">{neighbor.weight}</text>
                                    </g>
                                );
                            })
                        )}
                        
                        {Object.keys(weightedGraph).map((nodeId) => {
                            const pos = nodePositions[nodeId] || { x: 0, y: 0 };
                            return (
                                <g key={nodeId} onMouseDown={() => setDraggingNode(nodeId)} className="cursor-grab">
                                    <circle cx={pos.x} cy={pos.y} r="18" 
                                        fill={dijkstraEvent.nodeId === nodeId ? 'rgb(245, 158, 11)' : dijkstraEvent.visited.includes(nodeId) ? 'rgb(20, 184, 166)' : 'white'} 
                                        stroke="#334155" strokeWidth="2"/>
                                    <text x={pos.x} y={pos.y + 6} textAnchor="middle" fill="black" className="font-bold">{nodeId}</text>
                                    <text x={pos.x} y={pos.y + 35} textAnchor="middle" className="text-xs fill-slate-700 dark:fill-slate-300">{dijkstraEvent.distances[nodeId] === Infinity ? '∞' : dijkstraEvent.distances[nodeId]}</text>
                                </g>
                            );
                        })}
                    </svg>
                </div>

                <div className="lg:col-span-7 w-full flex flex-col gap-4">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 h-full">
                        <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-lg font-mono text-xs border border-slate-200 dark:border-slate-800 md:col-span-3 flex flex-col justify-center min-h-[220px]">
                            <h4 className="font-semibold mb-2 text-xs text-slate-800 dark:text-slate-200 border-b border-slate-200/50 dark:border-slate-800 pb-1 font-sans">Pseudocode Tracer</h4>
                            <div className="space-y-0.5">
                                {(dijkstraApproach === 'Recursive' ? DIJKSTRA_RECURSIVE_CODE : DIJKSTRA_ITERATIVE_CODE).map((line, i) => (
                                    <div key={i} className={`p-0.5 rounded whitespace-pre font-mono text-[11px] leading-relaxed ${i === dijkstraEvent.line ? 'bg-amber-400 dark:bg-amber-500 font-bold text-black' : 'text-slate-900 dark:text-slate-100'}`}>
                                      {line}
                                    </div>
                                ))}
                            </div>
                        </div>
                        
                        <div className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col md:col-span-2 h-full">
                            <div className="flex justify-between items-center mb-2 border-b border-slate-100 dark:border-slate-800 pb-1.5">
                                <h4 className="font-semibold text-xs text-slate-800 dark:text-slate-200">Graph Representation</h4>
                                <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded text-[10px]">
                                    <button 
                                        onClick={() => setDijkstraGraphRep('list')}
                                        className={`px-2 py-0.5 rounded font-medium transition-colors ${dijkstraGraphRep === 'list' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
                                    >
                                        List
                                    </button>
                                    <button 
                                        onClick={() => setDijkstraGraphRep('matrix')}
                                        className={`px-2 py-0.5 rounded font-medium transition-colors ${dijkstraGraphRep === 'matrix' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
                                    >
                                        Matrix
                                    </button>
                                </div>
                            </div>
                            <div className="overflow-auto flex-1 min-h-[140px] max-h-[220px]">
                                {dijkstraGraphRep === 'list' ? (
                                    <div className="space-y-1">
                                        {(Object.entries(weightedGraph) as [string, { node: string; weight: number }[]][]).map(([node, neighbors]) => {
                                            const isCurrent = node === dijkstraEvent.nodeId;
                                            return (
                                                <div key={node} className={`text-xs font-mono p-1 rounded transition-all duration-200 ${isCurrent ? 'bg-amber-100 dark:bg-amber-950/60 border-l-2 border-amber-500 pl-1.5 font-semibold text-slate-900 dark:text-amber-200 shadow-xs' : 'text-slate-700 dark:text-slate-300'}`}>
                                                    <span className={`font-bold ${isCurrent ? 'text-amber-700 dark:text-amber-400' : 'text-teal-600 dark:text-teal-400'}`}>{node}</span> → {neighbors.length > 0 ? neighbors.map((n, idx) => {
                                                        const isNeighborCurrent = n.node === dijkstraEvent.nodeId;
                                                        return (
                                                            <span key={idx} className={isNeighborCurrent ? 'text-amber-700 dark:text-amber-400 font-bold bg-amber-200/50 dark:bg-amber-900/50 px-1 rounded' : ''}>
                                                                {n.node}(w:{n.weight})
                                                            </span>
                                                        );
                                                    }).reduce((acc: any[], curr: any, i: number) => i === 0 ? [curr] : [...acc, ', ', curr], []) : <span className="text-slate-400 italic">none</span>}
                                                </div>
                                            );
                                        })}
                                        {Object.keys(weightedGraph).length === 0 && (
                                            <div className="text-xs text-slate-400 italic">Empty graph</div>
                                        )}
                                    </div>
                                ) : (
                                    <table className="w-full border-collapse text-xs font-mono">
                                        <thead>
                                            <tr className="border-b border-slate-100 dark:border-slate-800">
                                                <th className="p-1 text-left text-slate-500"></th>
                                                {Object.keys(weightedGraph).map(n => {
                                                    const isColCurrent = n === dijkstraEvent.nodeId;
                                                    return (
                                                        <th key={n} className={`p-1.5 text-center font-bold transition-all duration-200 ${isColCurrent ? 'text-amber-700 dark:text-amber-400 bg-amber-100/40 dark:bg-amber-950/40 rounded-t' : 'text-teal-600 dark:text-teal-400'}`}>{n}</th>
                                                    );
                                                })}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {Object.keys(weightedGraph).map(r => {
                                                const isRowCurrent = r === dijkstraEvent.nodeId;
                                                return (
                                                    <tr key={r} className={`border-b border-slate-50/50 dark:border-slate-800/30 transition-all duration-200 ${isRowCurrent ? 'bg-amber-50 dark:bg-amber-950/20' : ''}`}>
                                                        <th className={`p-1 text-left font-bold transition-all duration-200 ${isRowCurrent ? 'text-amber-700 dark:text-amber-400' : 'text-teal-600 dark:text-teal-400'}`}>{r}</th>
                                                        {Object.keys(weightedGraph).map(c => {
                                                            const weight = weightedGraph[r].find(n => n.node === c)?.weight;
                                                            const isColCurrent = c === dijkstraEvent.nodeId;
                                                            return (
                                                                <td key={c} className={`p-1 text-center transition-all duration-200 ${isRowCurrent && isColCurrent ? 'bg-amber-200/50 dark:bg-amber-900/50 font-bold text-amber-700 dark:text-amber-300' : isRowCurrent ? 'bg-amber-100/20 dark:bg-amber-900/10' : isColCurrent ? 'bg-amber-100/10 dark:bg-amber-900/5' : ''} ${weight !== undefined ? 'text-slate-900 dark:text-slate-100 font-bold' : 'text-slate-400'}`}>
                                                                    {weight !== undefined ? weight : '-'}
                                                                </td>
                                                            );
                                                        })}
                                                    </tr>
                                                );
                                            })}
                                            {Object.keys(weightedGraph).length === 0 && (
                                                <tr>
                                                    <td colSpan={1} className="text-xs text-slate-400 italic p-2 text-center">Empty graph</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mt-2">
                 <div className="lg:col-span-1 lg:order-last bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3 min-h-[180px]">
                     <div className="flex flex-col gap-2">
                          <h4 className="font-semibold text-xs text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-1">Priority Queue</h4>
                          <div className="flex gap-1.5 flex-wrap items-center">
                              {dijkstraEvent.queue.map((q, i) => (
                                  <motion.span key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="bg-sky-500 text-white px-2 py-0.5 rounded text-xs font-mono font-medium">
                                      {q.node}({q.dist})
                                  </motion.span>
                              ))}
                              {dijkstraEvent.queue.length === 0 && (
                                  <span className="text-slate-400 italic text-xs">Empty queue</span>
                              )}
                          </div>
                     </div>
                     <div className="border-t border-slate-100 dark:border-slate-800 pt-2 flex-1 flex flex-col justify-end">
                          <h5 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-0.5">Current Action</h5>
                          <div className="text-amber-600 dark:text-amber-400 text-xs font-medium leading-relaxed">{dijkstraEvent.note}</div>
                     </div>
                 </div>

                 <div className="lg:col-span-3 bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col">
                     <h4 className="font-semibold mb-2 text-xs text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-1.5">Dijkstra Trace Table</h4>
                     <div className="overflow-x-auto overflow-y-auto max-h-[142px]" ref={traceTableContainerRef}>
                         <table className="w-full text-left text-xs border-collapse border border-slate-200 dark:border-slate-800 min-w-[500px]">
                             <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 sticky top-0 z-10">
                                 <tr>
                                     <th className="p-1.5 border border-slate-200 dark:border-slate-700 font-semibold bg-slate-50 dark:bg-slate-800">Current Node</th>
                                     <th className="p-1.5 border border-slate-200 dark:border-slate-700 font-semibold bg-slate-50 dark:bg-slate-800">Visited Nodes</th>
                                     {dijkstraTrace[0] && Object.keys(dijkstraTrace[0].distances).map(n => (
                                         <th key={n} className="p-1.5 border border-slate-200 dark:border-slate-700 text-center font-bold text-teal-600 dark:text-teal-400 bg-slate-50 dark:bg-slate-800 whitespace-nowrap text-sm">{n}</th>
                                     ))}
                                 </tr>
                             </thead>
                             <tbody>
                                 {visibleDijkstraRows.map((row, i) => {
                                     const { event: e, nodeId } = row;
                                     return (
                                         <tr 
                                             key={i} 
                                             data-active-row={i === activeTableRowIndex} 
                                             className={`transition-colors ${i === activeTableRowIndex ? 'bg-amber-100/60 dark:bg-amber-900/40' : 'hover:bg-slate-50/50 dark:hover:bg-slate-800/20'}`}
                                         >
                                             <td className="p-1.5 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 font-bold">{nodeId}</td>
                                             <td className="p-1.5 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-mono text-[10px]">{e.visited.length > 0 ? `[${e.visited.join(', ')}]` : '[]'}</td>
                                             {dijkstraTrace[0] && Object.keys(dijkstraTrace[0].distances).map((n) => {
                                                 const d = e.distances[n];
                                                 return (
                                                     <td key={n} className={`p-1.5 border border-slate-200 dark:border-slate-800 text-center font-mono ${d === Infinity ? 'text-slate-400' : 'text-slate-900 dark:text-slate-100 font-bold'}`}>
                                                         {d === Infinity ? '∞' : d}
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
        </div>
      </section>
    </motion.div>
  );
};
