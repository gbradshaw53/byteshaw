import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import {
  Lightbulb,
  Binary,
  GitMerge,
  Network,
  Sparkles,
  HelpCircle,
  Layers,
} from 'lucide-react';

import { Board } from './types';
import { WEIGHTED_GRAPH, INITIAL_POSITIONS } from './constants';

import { BigIdeaTab } from './tabs/BigIdeaTab';
import { ReferenceTab } from './tabs/ReferenceTab';
import { TraceItTab } from './tabs/TraceItTab';
import { TreeTraversalTab } from './tabs/TreeTraversalTab';
import { GraphTraversalTab } from './tabs/GraphTraversalTab';
import { safeLocalStorageSet, safeLocalStorageGet } from '../shims';
import { DijkstraTab } from './tabs/DijkstraTab';
import { AStarTab } from './tabs/AStarTab';
import { portalScopedKey } from '../shims';

const TABS = [
  { id: 'big-idea', label: 'The Big Idea', icon: <Lightbulb size={16} /> },
  { id: 'trace-it', label: 'Trace It', icon: <Binary size={16} /> },
  { id: 'tree-traversal', label: 'Tree Traversal', icon: <GitMerge size={16} /> },
  { id: 'graph-traversal', label: 'Graph Traversal', icon: <Network size={16} /> },
  { id: 'dijkstra', label: 'Dijkstra', icon: <Sparkles size={16} /> },
  { id: 'astar', label: 'A*', icon: <Sparkles size={16} /> },
  { id: 'reference', label: 'Quick Reference', icon: <HelpCircle size={16} /> },
] as const;

type WidgetTabId = typeof TABS[number]['id'];

interface RecursionWidgetProps {
  blockId?: string;
  onStudentScoreChange?: (points: number) => void;
}

export default function RecursionWidget({ blockId, onStudentScoreChange }: RecursionWidgetProps = {}) {
  const [activeWidgetTab, setActiveWidgetTab] = useState<WidgetTabId>('big-idea');
  const [board, setBoard] = useState<Board>('AQA');

  // Shared graph structures so custom edits are preserved between Dijkstra and A* tabs
  const [weightedGraph, setWeightedGraph] = useState<Record<string, { node: string; weight: number }[]>>(WEIGHTED_GRAPH);
  const [nodePositions, setNodePositions] = useState<Record<string, { x: number; y: number }>>({});

  useEffect(() => {
    const nodeKeys = Object.keys(weightedGraph).sort();
    const newPositions = { ...nodePositions };
    let hasChanged = false;
    
    nodeKeys.forEach((nodeId) => {
      if (!newPositions[nodeId]) {
        hasChanged = true;
        if (INITIAL_POSITIONS[nodeId]) {
          newPositions[nodeId] = { ...INITIAL_POSITIONS[nodeId] };
        } else {
          const angle = ((2 * Math.PI * nodeKeys.indexOf(nodeId)) / nodeKeys.length) + Math.PI;
          newPositions[nodeId] = {
            x: 200 + 120 * Math.cos(angle),
            y: 200 + 120 * Math.sin(angle)
          };
        }
      }
    });

    if (hasChanged) {
      setNodePositions(newPositions);
    }
  }, [weightedGraph]);

  const handleTraceComplete = () => {
    if (onStudentScoreChange && blockId) {
      const loggedInUser = safeLocalStorageGet('cs_logged_in_user') || '';
      const userKey = loggedInUser && loggedInUser.trim() ? loggedInUser.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_') : 'guest_student';
      const storageKey = portalScopedKey(`cs_completed_blocks_${userKey}`);
      const savedBlocks = safeLocalStorageGet(storageKey);
      const parsedBlocks = savedBlocks ? JSON.parse(savedBlocks) : {};
      
      if (!parsedBlocks[blockId + '_recursion']) {
        parsedBlocks[blockId + '_recursion'] = true;
        safeLocalStorageSet(storageKey, JSON.stringify(parsedBlocks));
        onStudentScoreChange(15);
      }
    }
  };

  return (
    <div className="rw-root bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans p-0">
      <header className="relative bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm">
        {/* Branded title bar */}
        <div className="flex items-center justify-between gap-3 px-3 md:px-4 pt-3 pb-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center text-white shadow-md shadow-violet-950/20 shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-black text-slate-800 dark:text-white leading-tight">Data Structures, Algorithms &amp; Recursion</h2>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium leading-tight">Interactive traces, tree &amp; graph traversal, pathfinding</p>
            </div>
          </div>

          {/* Board Selection */}
          <div className="flex bg-slate-100 dark:bg-slate-900 rounded-xl p-0.5 shrink-0">
            {(['AQA', 'OCR', 'CIE'] as Board[]).map((b) => (
              <button
                key={b}
                onClick={() => setBoard(b)}
                aria-selected={board === b}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  board === b
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-950/20'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-1.5 overflow-x-auto scrollbar-none px-3 md:px-4 pb-2.5">
          {TABS.map((t) => {
            const isActive = activeWidgetTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveWidgetTab(t.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs md:text-sm font-bold transition-all whitespace-nowrap cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-md shadow-violet-950/20'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {activeWidgetTab === 'big-idea' && <BigIdeaTab key="big-idea" board={board} />}
          {activeWidgetTab === 'trace-it' && <TraceItTab key="trace-it" board={board} onComplete={handleTraceComplete} />}
          {activeWidgetTab === 'tree-traversal' && <TreeTraversalTab key="tree-traversal" board={board} />}
          {activeWidgetTab === 'graph-traversal' && <GraphTraversalTab key="graph-traversal" board={board} />}
          {activeWidgetTab === 'dijkstra' && (
            <DijkstraTab 
              key="dijkstra" 
              board={board} 
              weightedGraph={weightedGraph} 
              setWeightedGraph={setWeightedGraph} 
              nodePositions={nodePositions} 
              setNodePositions={setNodePositions} 
            />
          )}
          {activeWidgetTab === 'astar' && (
            <AStarTab 
              key="astar" 
              board={board} 
              weightedGraph={weightedGraph} 
              setWeightedGraph={setWeightedGraph} 
              nodePositions={nodePositions} 
              setNodePositions={setNodePositions} 
            />
          )}
          {activeWidgetTab === 'reference' && <ReferenceTab key="reference" />}
        </AnimatePresence>
      </main>
    </div>
  );
}
