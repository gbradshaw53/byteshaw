/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  Board, 
  TraversalMode, 
  TraversalApproach, 
  GraphTraversalEvent, 
  DijkstraEvent 
} from './types';
import { GRAPH } from './constants';

export function generateGraphTrace(mode: TraversalMode, approach: TraversalApproach, board: Board): GraphTraversalEvent[] {
  if (approach === 'Recursive') {
    return generateRecursiveGraphTrace(mode, board);
  }
  return generateIterativeGraphTrace(mode, board);
}

export function generateRecursiveGraphTrace(mode: TraversalMode, board: Board): GraphTraversalEvent[] {
  const trace: GraphTraversalEvent[] = [];
  const visited: string[] = [];
  const callStack: string[] = ['A'];
  const shouldReverse = (board === 'AQA' || board === 'OCR') && mode === 'DFS';

  trace.push({ type: 'process', nodeId: 'start', structure: [...callStack], visited: [...visited], note: `Start traversal`, line: 1 });

  function dfs(node: string) {
    trace.push({ type: 'process', nodeId: node, structure: [...callStack], visited: [...visited], note: `Check visited`, line: 2 });
    if (visited.includes(node)) return;

    visited.push(node);
    trace.push({ type: 'visit', nodeId: node, structure: [...callStack], visited: [...visited], note: `Mark ${node} visited`, line: 3 });
    trace.push({ type: 'process', nodeId: node, structure: [...callStack], visited: [...visited], note: `Start for loop`, line: 4 });
    
    const neighbors = shouldReverse ? [...GRAPH[node]].reverse() : GRAPH[node];
    for (const neighbor of neighbors) {
      trace.push({ type: 'process', nodeId: neighbor, structure: [...callStack], visited: [...visited], note: `Referring to neighbor ${neighbor}`, line: 4 });
      if (!visited.includes(neighbor)) {
        callStack.push(neighbor);
        trace.push({ type: 'add', nodeId: neighbor, structure: [...callStack], visited: [...visited], note: `Add ${neighbor} to stack`, line: 5 });
        dfs(neighbor);
        callStack.pop();
      }
    }
  }

  if (mode === 'DFS') {
    dfs('A');
  } else {
    return generateIterativeGraphTrace(mode, board);
  }

  return trace;
}

export function generateIterativeGraphTrace(mode: TraversalMode, board: Board): GraphTraversalEvent[] {
  const trace: GraphTraversalEvent[] = [];
  const visited: string[] = [];
  const nodeQueue = ['A'];
  const shouldReverse = (board === 'AQA' || board === 'OCR') && mode === 'DFS';

  trace.push({ type: 'process', nodeId: 'start', structure: [...nodeQueue], visited: [...visited], note: `Start traversal`, line: 1 });
  trace.push({ type: 'process', nodeId: 'init', structure: [...nodeQueue], visited: [...visited], note: `Init visited`, line: 2 });

  while (nodeQueue.length > 0) {
    trace.push({ type: 'process', nodeId: 'loop', structure: [...nodeQueue], visited: [...visited], note: `While loop start`, line: 3 });
    const node = mode === 'DFS' ? nodeQueue.pop()! : nodeQueue.shift()!;
    trace.push({ type: 'process', nodeId: node, structure: [...nodeQueue], visited: [...visited], note: `Process ${node}`, line: 4 });
    
    if (!visited.includes(node)) {
      trace.push({ type: 'process', nodeId: node, structure: [...nodeQueue], visited: [...visited], note: `Check if ${node} not visited`, line: 5 });
      visited.push(node);
      trace.push({ type: 'visit', nodeId: node, structure: [...nodeQueue], visited: [...visited], note: `Mark ${node} visited`, line: 6 });
      trace.push({ type: 'process', nodeId: node, structure: [...nodeQueue], visited: [...visited], note: `Start for loop`, line: 7 });
      
      const neighbors = shouldReverse ? [...GRAPH[node]].reverse() : GRAPH[node];
      for (const neighbor of neighbors) {
        trace.push({ type: 'process', nodeId: neighbor, structure: [...nodeQueue], visited: [...visited], note: `Referring to neighbor ${neighbor}`, line: 7 });
        if (!visited.includes(neighbor)) {
          nodeQueue.push(neighbor);
          trace.push({ type: 'add', nodeId: neighbor, structure: [...nodeQueue], visited: [...visited], note: `Add ${neighbor} to ${mode === 'DFS' ? 'stack' : 'queue'}`, line: 8 });
        }
      }
    }
  }
  trace.push({ type: 'process', nodeId: 'end', structure: [...nodeQueue], visited: [...visited], note: `End traversal`, line: 8 });
  return trace;
}

export function calculateHeuristic(node: string, goal: string, positions: Record<string, { x: number; y: number }>): number {
  const pos1 = positions[node];
  const pos2 = positions[goal];
  if (!pos1 || !pos2) return 0;
  return Math.sqrt(Math.pow(pos1.x - pos2.x, 2) + Math.pow(pos1.y - pos2.y, 2)) / 50;
}

export function generateAStarTrace(
  startNode: string,
  goalNode: string,
  weightedGraph: Record<string, { node: string; weight: number }[]>,
  approach: TraversalApproach,
  positions: Record<string, { x: number; y: number }>
): DijkstraEvent[] {
  if (approach === 'Recursive') {
    return generateRecursiveAStarTrace(startNode, goalNode, weightedGraph, positions);
  }
  return generateIterativeAStarTrace(startNode, goalNode, weightedGraph, positions);
}

export function generateIterativeAStarTrace(
  startNode: string, 
  goalNode: string, 
  weightedGraph: Record<string, { node: string; weight: number }[]>, 
  positions: Record<string, { x: number; y: number }>
): DijkstraEvent[] {
  const trace: DijkstraEvent[] = [];
  const distances: Record<string, number> = {};
  const fScores: Record<string, number> = {};
  const visited: string[] = [];
  const queue: { node: string; dist: number; fScore: number }[] = [];
  const nodes = Object.keys(weightedGraph);

  nodes.forEach(node => {
    distances[node] = Infinity;
    fScores[node] = Infinity;
  });
  distances[startNode] = 0;
  const h = calculateHeuristic(startNode, goalNode, positions);
  fScores[startNode] = h;
  queue.push({ node: startNode, dist: 0, fScore: h });
  trace.push({ nodeId: startNode, distances: { ...distances }, fScores: { ...fScores }, visited: [...visited], queue: queue.map(q => ({node: q.node, dist: q.fScore})), note: `Initialize: Start ${startNode}, h=${h.toFixed(1)}`, line: 0, currentNode: '' });

  let current = startNode;

  while (true) {
    queue.sort((a, b) => a.fScore - b.fScore);
    let currentItem = queue.shift();
    while (currentItem && visited.includes(currentItem.node)) {
      currentItem = queue.shift();
    }

    if (!currentItem) break;
    current = currentItem.node;
    visited.push(current);

    trace.push({ nodeId: current, distances: { ...distances }, fScores: { ...fScores }, visited: [...visited], queue: queue.map(q => ({node: q.node, dist: q.fScore})), note: `Visit ${current}`, line: 5, currentNode: current, isTableRow: true });

    if (current === goalNode) break;

    for (const neighbor of weightedGraph[current] || []) {
      const newDist = distances[current] + neighbor.weight;
      if (newDist < distances[neighbor.node]) {
        distances[neighbor.node] = newDist;
        const fScore = newDist + calculateHeuristic(neighbor.node, goalNode, positions);
        fScores[neighbor.node] = fScore;
        queue.push({ node: neighbor.node, dist: newDist, fScore });
        trace.push({ nodeId: neighbor.node, distances: { ...distances }, fScores: { ...fScores }, visited: [...visited], queue: queue.map(q => ({node: q.node, dist: q.fScore})), note: `Update ${neighbor.node}, g=${newDist}, h=${calculateHeuristic(neighbor.node, goalNode, positions).toFixed(1)}, f=${fScore.toFixed(1)}`, line: 8, currentNode: current });
      }
    }
  }
  return trace;
}

export function generateRecursiveAStarTrace(
  startNode: string, 
  goalNode: string, 
  weightedGraph: Record<string, { node: string; weight: number }[]>, 
  positions: Record<string, { x: number; y: number }>
): DijkstraEvent[] {
  const trace: DijkstraEvent[] = [];
  const distances: Record<string, number> = {};
  const fScores: Record<string, number> = {};
  const visited: string[] = [];
  const nodes = Object.keys(weightedGraph);

  nodes.forEach(node => {
    distances[node] = Infinity;
    fScores[node] = Infinity;
  });

  distances[startNode] = 0;
  const hStart = calculateHeuristic(startNode, goalNode, positions);
  fScores[startNode] = hStart;

  function rbfs(current: string, fLimit: number): { result: string | null, fValue: number } {
    if (current === goalNode) return { result: 'success', fValue: fScores[current] };

    const successors = (weightedGraph[current] || []).map(neighbor => {
      const g = distances[current] + neighbor.weight;
      distances[neighbor.node] = Math.min(distances[neighbor.node] || Infinity, g);
      const h = calculateHeuristic(neighbor.node, goalNode, positions);
      const f = Math.max(g + h, fScores[current]);
      fScores[neighbor.node] = f;
      return { node: neighbor.node, f };
    });

    if (successors.length === 0) return { result: null, fValue: Infinity };

    while (true) {
      successors.sort((a, b) => a.f - b.f);
      const best = successors[0];
      if (best.f > fLimit) return { result: null, fValue: best.f };

      const alternative = successors.length > 1 ? successors[1].f : Infinity;
      
      trace.push({ 
        nodeId: best.node, 
        distances: { ...distances }, 
        fScores: { ...fScores }, 
        visited: [...visited, best.node], 
        queue: [], 
        note: `RBFS: Visit ${best.node}, f=${best.f.toFixed(1)}, limit=${fLimit.toFixed(1)}`, 
        line: 5, 
        currentNode: best.node, 
        isTableRow: true 
      });

      const { result, fValue } = rbfs(best.node, Math.min(fLimit, alternative));
      best.f = fValue;
      if (result === 'success') return { result: 'success', fValue: fValue };
    }
  }

  rbfs(startNode, Infinity);
  return trace;
}
