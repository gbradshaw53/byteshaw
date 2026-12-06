/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export * from './graphTraceGenerators';

import { 
  Board, 
  Algorithm, 
  TraversalMode, 
  TraversalApproach, 
  TraversalOrder, 
  TraceEvent, 
  GraphTraversalEvent, 
  DijkstraEvent, 
  TraversalEvent,
  Node
} from './types';
import { GRAPH, TREE } from './constants';

export function generateDijkstraTrace(
  startNode: string, 
  weightedGraph: Record<string, { node: string; weight: number }[]>,
  approach: TraversalApproach
): DijkstraEvent[] {
  if (approach === 'Recursive') {
    return generateRecursiveDijkstraTrace(startNode, weightedGraph);
  }
  return generateIterativeDijkstraTrace(startNode, weightedGraph);
}

export function generateIterativeDijkstraTrace(
  startNode: string, 
  weightedGraph: Record<string, { node: string; weight: number }[]>
): DijkstraEvent[] {
  const trace: DijkstraEvent[] = [];
  const distances: Record<string, number> = {};
  const visited: string[] = [];
  const queue: { node: string; dist: number }[] = [];
  const nodes = Object.keys(weightedGraph);
  
  nodes.forEach(node => distances[node] = Infinity);
  trace.push({ nodeId: '', distances: { ...distances }, visited: [...visited], queue: [...queue], note: `Initialize all node distances to infinity`, line: 0, currentNode: '' });
  
  distances[startNode] = 0;
  queue.push({ node: startNode, dist: 0 });
  trace.push({ nodeId: startNode, distances: { ...distances }, visited: [...visited], queue: [...queue], note: `Set start node ${startNode} distance to 0`, line: 1, currentNode: '' });
  
  trace.push({ nodeId: '', distances: { ...distances }, visited: [...visited], queue: [...queue], note: `Initialize empty visited list`, line: 2, currentNode: '' });
  
  let current = startNode;
  
  while (true) {
    trace.push({ nodeId: '', distances: { ...distances }, visited: [...visited], queue: [...queue], note: `Check while condition: ${visited.length} < ${nodes.length} nodes visited`, line: 3, currentNode: '' });
    if (visited.length >= nodes.length) {
      break;
    }
    
    queue.sort((a, b) => a.dist - b.dist);
    let currentItem = queue.shift();
    while (currentItem && visited.includes(currentItem.node)) {
      currentItem = queue.shift();
    }
    
    const nextNode = currentItem ? currentItem.node : '';
    trace.push({ 
      nodeId: nextNode, 
      distances: { ...distances }, 
      visited: [...visited], 
      queue: currentItem ? [currentItem, ...queue] : [...queue], 
      note: currentItem 
        ? `Find the unvisited node with the smallest distance: ${currentItem.node} (${currentItem.dist})` 
        : `No more reachable nodes, exit loop`, 
      line: 4,
      currentNode: nextNode
    });
    
    if (!currentItem) break;
    
    current = currentItem.node;
    visited.push(current);
    
    trace.push({ nodeId: current, distances: { ...distances }, visited: [...visited], queue: [...queue], note: `Mark node ${current} as visited`, line: 5, currentNode: current });
    
    const neighbors = weightedGraph[current] || [];
    trace.push({ nodeId: current, distances: { ...distances }, visited: [...visited], queue: [...queue], note: `Examine neighbors of node ${current}`, line: 6, currentNode: current });
    
    for (const neighbor of neighbors) {
      trace.push({ nodeId: neighbor.node, distances: { ...distances }, visited: [...visited], queue: [...queue], note: `Referring to neighbor ${neighbor.node} with edge weight ${neighbor.weight}`, line: 6, currentNode: current });
      
      const newDist = distances[current] + neighbor.weight;
      
      trace.push({ 
        nodeId: neighbor.node, 
        distances: { ...distances }, 
        visited: [...visited], 
        queue: [...queue], 
        note: `Check if path through ${current} (${distances[current]} + ${neighbor.weight} = ${newDist}) is shorter than current distance to ${neighbor.node} (${distances[neighbor.node] === Infinity ? '∞' : distances[neighbor.node]})`, 
        line: 7,
        currentNode: current
      });
      
      if (newDist < distances[neighbor.node]) {
        distances[neighbor.node] = newDist;
        queue.push({ node: neighbor.node, dist: newDist });
        
        trace.push({ nodeId: neighbor.node, distances: { ...distances }, visited: [...visited], queue: [...queue], note: `New shorter path found! Update distance of ${neighbor.node} to ${newDist}`, line: 8, currentNode: current });
      }
    }
    
    trace.push({
      nodeId: current,
      distances: { ...distances },
      visited: [...visited],
      queue: [...queue],
      note: `Finished processing node ${current}`,
      line: 8,
      isTableRow: true,
      currentNode: current
    });
  }
  return trace;
}

export function generateRecursiveDijkstraTrace(
  startNode: string, 
  weightedGraph: Record<string, { node: string; weight: number }[]>
): DijkstraEvent[] {
  const trace: DijkstraEvent[] = [];
  const distances: Record<string, number> = {};
  const visited: string[] = [];
  const queue: { node: string; dist: number }[] = [];
  const nodes = Object.keys(weightedGraph);
  
  nodes.forEach(node => distances[node] = Infinity);
  distances[startNode] = 0;
  queue.push({ node: startNode, dist: 0 });
  
  trace.push({ nodeId: '', distances: { ...distances }, visited: [...visited], queue: [...queue], note: `Initialize distances: ${startNode} is 0, other nodes are infinity`, line: 0, currentNode: '' });

  let current = startNode;

  function recurse() {
    trace.push({ nodeId: '', distances: { ...distances }, visited: [...visited], queue: [...queue], note: `Enter subroutine dijkstra_recursive`, line: 0, currentNode: '' });
    trace.push({ nodeId: '', distances: { ...distances }, visited: [...visited], queue: [...queue], note: `Check base case: if len(visited) (${visited.length}) == len(nodes) (${nodes.length})`, line: 1, currentNode: '' });
    
    if (visited.length >= nodes.length) {
      trace.push({ nodeId: '', distances: { ...distances }, visited: [...visited], queue: [...queue], note: `Base case met: all nodes visited. Returning from recursion`, line: 2, currentNode: '' });
      return;
    }

    queue.sort((a, b) => a.dist - b.dist);
    let currentItem = queue.shift();
    while (currentItem && visited.includes(currentItem.node)) {
      currentItem = queue.shift();
    }
    
    const nextNode = currentItem ? currentItem.node : '';
    trace.push({ 
      nodeId: nextNode, 
      distances: { ...distances }, 
      visited: [...visited], 
      queue: currentItem ? [currentItem, ...queue] : [...queue], 
      note: currentItem 
        ? `Find the unvisited node with the smallest distance: ${currentItem.node} (${currentItem.dist})` 
        : `No reachable nodes remain, return`, 
      line: 4,
      currentNode: nextNode
    });
    
    if (!currentItem) {
      trace.push({ nodeId: '', distances: { ...distances }, visited: [...visited], queue: [...queue], note: `No more reachable nodes, return from recursion`, line: 2, currentNode: '' });
      return;
    }

    current = currentItem.node;
    visited.push(current);
    
    trace.push({ nodeId: current, distances: { ...distances }, visited: [...visited], queue: [...queue], note: `Mark node ${current} as visited`, line: 5, currentNode: current });

    const neighbors = weightedGraph[current] || [];
    trace.push({ nodeId: current, distances: { ...distances }, visited: [...visited], queue: [...queue], note: `Examine neighbors of node ${current}`, line: 6, currentNode: current });
    
    for (const neighbor of neighbors) {
      trace.push({ nodeId: neighbor.node, distances: { ...distances }, visited: [...visited], queue: [...queue], note: `Referring to neighbor ${neighbor.node} with edge weight ${neighbor.weight}`, line: 6, currentNode: current });
      
      const newDist = distances[current] + neighbor.weight;
      
      trace.push({ 
        nodeId: neighbor.node, 
        distances: { ...distances }, 
        visited: [...visited], 
        queue: [...queue], 
        note: `Check if path through ${current} (${distances[current]} + ${neighbor.weight} = ${newDist}) is shorter than current distance to ${neighbor.node} (${distances[neighbor.node] === Infinity ? '∞' : distances[neighbor.node]})`, 
        line: 7,
        currentNode: current
      });
      
      if (newDist < distances[neighbor.node]) {
        distances[neighbor.node] = newDist;
        queue.push({ node: neighbor.node, dist: newDist });
        
        trace.push({ nodeId: neighbor.node, distances: { ...distances }, visited: [...visited], queue: [...queue], note: `New shorter path found! Update distance of ${neighbor.node} to ${newDist}`, line: 8, currentNode: current });
      }
    }

    trace.push({
      nodeId: current,
      distances: { ...distances },
      visited: [...visited],
      queue: [...queue],
      note: `Finished processing node ${current}`,
      line: 8,
      isTableRow: true,
      currentNode: current
    });

    trace.push({ nodeId: '', distances: { ...distances }, visited: [...visited], queue: [...queue], note: `Call dijkstra_recursive recursively with updated state`, line: 9, currentNode: '' });
    recurse();
  }

  recurse();
  return trace;
}

export function generateTrace(algorithm: Algorithm, n: number): TraceEvent[] {
  switch (algorithm) {
    case 'Factorial': return generateFactorialTrace(n);
    case 'Fibonacci': return generateFibTrace(n);
    case 'SumDigits': return generateSumDigitsTrace(n);
    default: return [];
  }
}

export function generateFactorialTrace(n: number): TraceEvent[] {
  const trace: TraceEvent[] = [];
  let nextId = 0;

  function run(val: number, depth: number, returnLine: number, callLine: number): number {
    const id = nextId++;
    trace.push({ type: 'call', id, label: `factorial(${val})`, n: val, depth, line: callLine, returnLine });
    trace.push({ type: 'step', id, label: `factorial(${val})`, n: val, depth, line: 2 });
    
    if (val === 1) {
      trace.push({ type: 'step', id, label: `factorial(${val})`, n: val, depth, line: 3 });
      trace.push({ type: 'return', id, label: `factorial(${val})`, n: val, value: 1, depth, line: 3 });
      return 1;
    }
    else {
      trace.push({ type: 'step', id, label: `factorial(${val})`, n: val, depth, line: 4 });
      trace.push({ type: 'step', id, label: `factorial(${val})`, n: val, depth, line: 5 });
      const res = val * run(val - 1, depth + 1, 5, 5);
      trace.push({ type: 'return', id, label: `factorial(${val})`, n: val, value: res, depth, line: 5 });
      return res;
    }
  }
  const res = run(n, 0, 9, 8);
  trace.push({ type: 'step', id: nextId++, label: 'main', n: res, depth: 0, line: 8 });
  return trace;
}

export function generateFibTrace(n: number): TraceEvent[] {
  const trace: TraceEvent[] = [];
  let nextId = 0;
  function fib(val: number, depth: number, returnLine: number, callLine: number): number {
    const id = nextId++;
    trace.push({ type: 'call', id, label: `fib(${val})`, n: val, depth, line: callLine, returnLine });
    trace.push({ type: 'step', id, label: `fib(${val})`, n: val, depth, line: 2 });
    if (val <= 1) {
      trace.push({ type: 'step', id, label: `fib(${val})`, n: val, depth, line: 3 });
      trace.push({ type: 'return', id, label: `fib(${val})`, n: val, value: val, depth, line: 3 });
      return val;
    }
    trace.push({ type: 'step', id, label: `fib(${val})`, n: val, depth, line: 5 });
    const r1 = fib(val - 1, depth + 1, 5, 5);
    trace.push({ type: 'step', id, label: `fib(${val})`, n: val, depth, line: 5 });
    const r2 = fib(val - 2, depth + 1, 5, 5);
    const res = r1 + r2;
    trace.push({ type: 'return', id, label: `fib(${val})`, n: val, value: res, depth, line: 7 });
    return res;
  }
  const res = fib(n, 0, 9, 8);
  trace.push({ type: 'step', id: nextId++, label: 'main', n: res, depth: 0, line: 8 });
  return trace;
}

export function generateSumDigitsTrace(n: number): TraceEvent[] {
  const trace: TraceEvent[] = [];
  let nextId = 0;
  function sumDigits(val: number, depth: number, returnLine: number, callLine: number): number {
    const id = nextId++;
    trace.push({ type: 'call', id, label: `sumDigits(${val})`, n: val, depth, line: callLine, returnLine });
    trace.push({ type: 'step', id, label: `sumDigits(${val})`, n: val, depth, line: 2 });
    if (val < 10) {
      trace.push({ type: 'step', id, label: `sumDigits(${val})`, n: val, depth, line: 3 });
      trace.push({ type: 'return', id, label: `sumDigits(${val})`, n: val, value: val, depth, line: 3 });
      return val;
    }
    trace.push({ type: 'step', id, label: `sumDigits(${val})`, n: val, depth, line: 5 });
    const res = (val % 10) + sumDigits(Math.floor(val / 10), depth + 1, 5, 5);
    trace.push({ type: 'return', id, label: `sumDigits(${val})`, n: val, value: res, depth, line: 5 });
    return res;
  }
  const res = sumDigits(n, 0, 9, 8);
  trace.push({ type: 'step', id: nextId++, label: 'main', n: res, depth: 0, line: 8 });
  return trace;
}

export function generateTraversalTrace(order: TraversalOrder): TraversalEvent[] {
  const trace: TraversalEvent[] = [];
  let stack: string[] = [];
  let output: string[] = [];

  function traverse(node: Node | undefined) {
    if (!node) {
      trace.push({ type: 'enter', nodeId: 'null', stack: [...stack], output: [...output], note: `Enter traverse`, line: 1 });
      trace.push({ type: 'check', nodeId: 'null', stack: [...stack], output: [...output], note: `Check node`, line: 2 });
      trace.push({ type: 'endif', nodeId: 'null', stack: [...stack], output: [...output], note: `End if`, line: 6 });
      trace.push({ type: 'end', nodeId: 'null', stack: [...stack], output: [...output], note: `End sub`, line: 7 });
      return;
    }
    
    stack.push(node.id);
    trace.push({ type: 'enter', nodeId: node.id, stack: [...stack], output: [...output], note: `Enter ${node.id}`, line: 1 });
    trace.push({ type: 'check', nodeId: node.id, stack: [...stack], output: [...output], note: `Check node`, line: 2 });
    
    if (order === 'Pre-order') {
      output.push(node.id);
      trace.push({ type: 'visit', nodeId: node.id, stack: [...stack], output: [...output], note: `Visit ${node.id} (Pre-order)`, line: 3 });
    }
    
    const leftLine = (order === 'Pre-order') ? 4 : 3;
    trace.push({ type: 'traverse_left', nodeId: node.id, stack: [...stack], output: [...output], note: `Traverse left`, line: leftLine });
    traverse(node.left);
    
    if (order === 'In-order') {
      output.push(node.id);
      trace.push({ type: 'visit', nodeId: node.id, stack: [...stack], output: [...output], note: `Visit ${node.id} (In-order)`, line: 4 });
    }
    
    const rightLine = (order === 'Post-order') ? 4 : 5;
    trace.push({ type: 'traverse_right', nodeId: node.id, stack: [...stack], output: [...output], note: `Traverse right`, line: rightLine });
    traverse(node.right);
    
    if (order === 'Post-order') {
      output.push(node.id);
      trace.push({ type: 'visit', nodeId: node.id, stack: [...stack], output: [...output], note: `Visit ${node.id} (Post-order)`, line: 5 });
    }
    
    stack.pop();
    trace.push({ type: 'leave', nodeId: node.id, stack: [...stack], output: [...output], note: `Leave ${node.id}`, line: 7 });
  }
  traverse(TREE);
  return trace;
}
