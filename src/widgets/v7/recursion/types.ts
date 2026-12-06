export type Board = 'AQA' | 'OCR' | 'CIE';
export type Algorithm = 'Factorial' | 'Fibonacci' | 'SumDigits' | 'Dijkstra' | 'AStar';
export type TraversalMode = 'DFS' | 'BFS';
export type TraversalApproach = 'Iterative' | 'Recursive';
export type TraversalOrder = 'Pre-order' | 'In-order' | 'Post-order';

export interface TraceEvent {
  type: 'call' | 'return' | 'step';
  id: number;
  label: string;
  n: number;
  value?: number;
  depth: number;
  line: number;
  returnLine?: number;
}

export interface GraphTraversalEvent {
  type: 'process' | 'visit' | 'add';
  nodeId: string;
  structure: string[];
  visited: string[];
  note: string;
  distances?: Record<string, number>;
  line: number;
}

export interface DijkstraEvent {
  nodeId: string;
  distances: Record<string, number>;
  fScores?: Record<string, number>;
  visited: string[];
  queue: { node: string; dist: number }[];
  note: string;
  line: number;
  isTableRow?: boolean;
  currentNode?: string;
}

export interface TraversalEvent {
  type: 'visit' | 'enter' | 'leave' | 'check' | 'endif' | 'end' | 'traverse_left' | 'traverse_right';
  nodeId: string;
  stack: string[];
  output: string[];
  note: string;
  line: number;
}

export interface Node { id: string; left?: Node; right?: Node; }
