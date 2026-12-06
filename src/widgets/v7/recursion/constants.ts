import { Board, Algorithm, TraversalMode, TraversalApproach, TraversalOrder, Node } from './types';

export const GRAPH: Record<string, string[]> = {
  'A': ['B', 'C'], 'B': ['A', 'D', 'E'], 'C': ['A', 'E', 'F'],
  'D': ['B'], 'E': ['B', 'C'], 'F': ['C']
};

export const WEIGHTED_GRAPH: Record<string, { node: string; weight: number }[]> = {
  'A': [{node: 'B', weight: 4}, {node: 'C', weight: 2}],
  'B': [{node: 'C', weight: 5}, {node: 'D', weight: 10}],
  'C': [{node: 'D', weight: 3}, {node: 'E', weight: 6}],
  'D': [{node: 'F', weight: 7}],
  'E': [{node: 'F', weight: 1}],
  'F': []
};

export const INITIAL_POSITIONS: Record<string, { x: number; y: number }> = {
  'A': { x: 50, y: 200 },
  'B': { x: 150, y: 100 },
  'C': { x: 150, y: 300 },
  'D': { x: 250, y: 100 },
  'E': { x: 250, y: 300 },
  'F': { x: 350, y: 200 }
};

export const GRAPH_CODE: Record<TraversalMode, Record<TraversalApproach, Record<Board, string>>> = {
  'DFS': {
    'Iterative': {
      AQA: `1: stack = [startNode]\n2: visited = []\n3: while stack not empty:\n4:   node = stack.pop()\n5:   if node not in visited:\n6:     visited.append(node)\n7:     for neighbour in reversed(graph[node]):\n8:       stack.push(neighbour)`,
      OCR: `1: stack = [startNode]\n2: visited = []\n3: while stack.length > 0:\n4:   node = stack.pop()\n5:   if node not in visited:\n6:     visited.append(node)\n7:     for neighbour in reversed(graph[node]):\n8:       stack.push(neighbour)`,
      CIE: `1: DECLARE stack : STACK\n2: PUSH(stack, startNode)\n3: visited ← []\n4: WHILE stack.length > 0\n5:   node ← POP(stack)\n6:   IF node NOT IN visited THEN\n7:     visited.append(node)\n8:     FOR EACH neighbour IN graph[node]\n9:       PUSH(stack, neighbour)`
    },
    'Recursive': {
      AQA: `1: procedure dfs(node):\n2:   if node in visited: return\n3:   visited.append(node)\n4:   for neighbour in reversed(graph[node]):\n5:     dfs(neighbour)`,
      OCR: `1: procedure dfs(node):\n2:   if node in visited: return\n3:   visited.append(node)\n4:   for neighbour in reversed(graph[node]):\n5:     dfs(neighbour)`,
      CIE: `1: PROCEDURE dfs(node)\n2:   IF node IN visited THEN RETURN\n3:   visited.append(node)\n4:   FOR EACH neighbour IN graph[node]\n5:     dfs(neighbour)`
    }
  },
  'BFS': {
    'Iterative': {
      AQA: `1: queue = [startNode]\n2: visited = []\n3: while queue not empty:\n4:   node = queue.pop(0)\n5:   if node not in visited:\n6:     visited.append(node)\n7:     for neighbour in graph[node]:\n8:       queue.push(neighbour)`,
      OCR: `1: queue = [startNode]\n2: visited = []\n3: while queue.length > 0:\n4:   node = queue.shift()\n5:   if node not in visited:\n6:     visited.append(node)\n7:     for neighbour in graph[node]:\n8:       queue.push(neighbour)`,
      CIE: `1: DECLARE queue : QUEUE\n2: ENQUEUE(queue, startNode)\n3: visited ← []\n4: WHILE queue.length > 0\n5:   node ← DEQUEUE(queue)\n6:   IF node NOT IN visited THEN\n7:     visited.append(node)\n8:     FOR EACH neighbour IN graph[node]\n9:       ENQUEUE(queue, neighbour)`
    },
    'Recursive': {
      AQA: `1: procedure bfs(queue, visited):\n2:   if queue is empty: return\n3:   node = queue.pop(0)\n4:   if node not in visited:\n5:     visited.append(node)\n6:     for neighbour in graph[node]:\n7:       queue.push(neighbour)\n8:   bfs(queue, visited)`,
      OCR: `1: procedure bfs(queue, visited):\n2:   if queue is empty: return\n3:   node = queue.pop(0)\n4:   if node not in visited:\n5:     visited.append(node)\n6:     for neighbour in graph[node]:\n7:       queue.push(neighbour)\n8:   bfs(queue, visited)`,
      CIE: `1: PROCEDURE bfs(queue, visited)\n2:   IF queue is empty THEN RETURN\n3:   node ← DEQUEUE(queue)\n4:   IF node NOT IN visited THEN\n5:     visited.append(node)\n6:     FOR EACH neighbour IN graph[node]\n7:       ENQUEUE(queue, neighbour)\n8:   bfs(queue, visited)`
    }
  }
};

export const DIJKSTRA_CODE: Record<Board, string> = {
  AQA: `distances = {node: infinity for node in nodes}\ndistances[start] = 0\nvisited = []\nwhile len(visited) < len(nodes):\n  current = min_dist_node_not_in_visited(distances, visited)\n  visited.append(current)\n  for neighbour, weight in graph[current]:\n    if distances[current] + weight < distances[neighbour]:\n      distances[neighbour] = distances[current] + weight`,
  OCR: `distances = {node: infinity for node in nodes}\ndistances[start] = 0\nvisited = []\nwhile len(visited) < len(nodes):\n  current = min_dist_node_not_in_visited(distances, visited)\n  visited.append(current)\n  for neighbour, weight in graph[current]:\n    if distances[current] + weight < distances[neighbour]:\n      distances[neighbour] = distances[current] + weight`,
  CIE: `distances ← {node: INFINITY for node in nodes}\ndistances[start] ← 0\nvisited ← []\nWHILE length(visited) < length(nodes)\n  current ← MIN_DIST_NODE_NOT_IN_VISITED(distances, visited)\n  visited.append(current)\n  FOR EACH neighbour, weight IN graph[current]\n    IF distances[current] + weight < distances[neighbour] THEN\n      distances[neighbour] ← distances[current] + weight`
};

export const ASTAR_CODE: Record<Board, { Iterative: string, Recursive: string }> = {
  AQA: {
    Iterative: `distances = {node: infinity for node in nodes}\ndistances[start] = 0\nfScores = {node: infinity for node in nodes}\nfScores[start] = heuristic(start, goal)\nqueue = [(fScores[start], start)]\nvisited = []\nwhile queue:\n  f, current = pop_min(queue)\n  if current == goal: return\n  visited.append(current)\n  for neighbour, weight in graph[current]:\n    new_g = distances[current] + weight\n    if new_g < distances[neighbour]:\n      distances[neighbour] = new_g\n      fScores[neighbour] = new_g + heuristic(neighbour, goal)\n      queue.push((fScores[neighbour], neighbour))`,
    Recursive: `function RBFS(current, f_limit):\n  if current == goal: return success, fScores[current]\n  successors = [(n, max(g + h, fScores[current])) for n, weight in graph[current]]\n  if not successors: return null, infinity\n  while True:\n    sort(successors by f)\n    best = successors[0]\n    if best.f > f_limit: return null, best.f\n    alternative = successors[1].f if len > 1 else infinity\n    result, f = RBFS(best.node, min(f_limit, alternative))\n    best.f = f\n    if result == success: return success, f`
  },
  OCR: {
    Iterative: `distances = {node: infinity for node in nodes}\ndistances[start] = 0\nfScores = {node: infinity for node in nodes}\nfScores[start] = heuristic(start, goal)\nqueue = [(fScores[start], start)]\nvisited = []\nwhile queue:\n  f, current = pop_min(queue)\n  if current == goal: return\n  visited.append(current)\n  for neighbour, weight in graph[current]:\n    new_g = distances[current] + weight\n    if new_g < distances[neighbour]:\n      distances[neighbour] = new_g\n      fScores[neighbour] = new_g + heuristic(neighbour, goal)\n      queue.push((fScores[neighbour], neighbour))`,
    Recursive: `function RBFS(current, f_limit):\n  if current == goal: return success, fScores[current]\n  successors = [(n, max(g + h, fScores[current])) for n, weight in graph[current]]\n  if not successors: return null, infinity\n  while True:\n    sort(successors by f)\n    best = successors[0]\n    if best.f > f_limit: return null, best.f\n    alternative = successors[1].f if len > 1 else infinity\n    result, f = RBFS(best.node, min(f_limit, alternative))\n    best.f = f\n    if result == success: return success, f`
  },
  CIE: {
    Iterative: `distances ← {node: INFINITY for node in nodes}\ndistances[start] ← 0\nfScores ← {node: INFINITY for node in nodes}\nfScores[start] ← HEURISTIC(start, goal)\nqueue ← [(fScores[start], start)]\nvisited ← []\nWHILE queue IS NOT EMPTY\n  f, current ← POP_MIN(queue)\n  IF current = goal THEN RETURN\n  visited.append(current)\n  FOR EACH neighbour, weight IN graph[current]\n    new_g ← distances[current] + weight\n    IF new_g < distances[neighbour] THEN\n      distances[neighbour] ← new_g\n      fScores[neighbour] ← new_g + HEURISTIC(neighbour, goal)\n      queue.push((fScores[neighbour], neighbour))`,
    Recursive: `FUNCTION RBFS(current, f_limit)\n  IF current = goal THEN RETURN success, fScores[current]\n  successors ← [(n, MAX(g + h, fScores[current])) FOR n, weight IN graph[current]]\n  IF successors IS EMPTY THEN RETURN null, INFINITY\n  WHILE True\n    SORT(successors BY f)\n    best ← successors[0]\n    IF best.f > f_limit THEN RETURN null, best.f\n    alternative ← successors[1].f IF length > 1 ELSE INFINITY\n    result, f ← RBFS(best.node, MIN(f_limit, alternative))\n    best.f ← f\n    IF result = success THEN RETURN success, f`
  }
};

export const DIJKSTRA_ITERATIVE_CODE = [
  "distances = {node: infinity for node in nodes}",
  "distances[start] = 0",
  "visited = []",
  "while len(visited) < len(nodes):",
  "  current = min_dist_node_not_in_visited(distances, visited)",
  "  visited.append(current)",
  "  for neighbour, weight in graph[current]:",
  "    if distances[current] + weight < distances[neighbour]:",
  "      distances[neighbour] = distances[current] + weight"
];

export const DIJKSTRA_RECURSIVE_CODE = [
  "subroutine dijkstra_recursive(distances, visited):",
  "  if len(visited) == len(nodes) then",
  "    return",
  "  endif",
  "  current = min_dist_node_not_in_visited(distances, visited)",
  "  visited.append(current)",
  "  for neighbour, weight in graph[current]:",
  "    if distances[current] + weight < distances[neighbour]:",
  "      distances[neighbour] = distances[current] + weight",
  "  dijkstra_recursive(distances, visited)"
];

export const ALGORITHMS: { name: Algorithm; code: Record<Board, string> }[] = [
  {
    name: 'Factorial',
    code: {
      AQA: `1: subroutine factorial(n)\n2:   if n == 1 then\n3:     return 1\n4:   else\n5:     return n * factorial(n - 1)\n6:   endif\n7: endsubroutine\n8: factorial(4)\n9: print "program finished"`,
      OCR: `1: function factorial(n)\n2:   if n == 1 then\n3:     return 1\n4:   else\n5:     return n * factorial(n - 1)\n6:   endif\n7: endfunction\n8: factorial(4)\n9: print "program finished"`,
      CIE: `1: FUNCTION factorial(n : INTEGER) RETURNS INTEGER\n2:   IF n = 1 THEN\n3:     RETURN 1\n4:   ELSE\n5:     RETURN n * factorial(n - 1)\n6:   ENDIF\n7: ENDFUNCTION\n8: factorial(4)\n9: OUTPUT "program finished"`
    }
  },
  {
    name: 'Fibonacci',
    code: {
      AQA: `1: subroutine fib(n)\n2:   if n <= 1 then\n3:     return n\n4:   else\n5:     return fib(n - 1) + fib(n - 2)\n6:   endif\n7: endsubroutine\n8: fib(4)\n9: print "program finished"`,
      OCR: `1: function fib(n)\n2:   if n <= 1 then\n3:     return n\n4:   else\n5:     return fib(n - 1) + fib(n - 2)\n6:   endif\n7: endfunction\n8: fib(4)\n9: print "program finished"`,
      CIE: `1: FUNCTION fib(n : INTEGER) RETURNS INTEGER\n2:   IF n <= 1 THEN\n3:     RETURN n\n4:   ELSE\n5:     RETURN fib(n - 1) + fib(n - 2)\n6:   ENDIF\n7: ENDFUNCTION\n8: fib(4)\n9: OUTPUT "program finished"`
    }
  },
  {
    name: 'SumDigits',
    code: {
      AQA: `1: subroutine sumDigits(n)\n2:   if n < 10 then\n3:     return n\n4:   else\n5:     return (n % 10) + sumDigits(n / 10)\n6:   endif\n7: endsubroutine\n8: sumDigits(4)\n9: print "program finished"`,
      OCR: `1: function sumDigits(n)\n2:   if n < 10 then\n3:     return n\n4:   else\n5:     return (n % 10) + sumDigits(n / 10)\n6:   endif\n7: endfunction\n8: sumDigits(4)\n9: print "program finished"`,
      CIE: `1: FUNCTION sumDigits(n : INTEGER) RETURNS INTEGER\n2:   IF n < 10 THEN\n3:     RETURN n\n4:   ELSE\n5:     RETURN (n MOD 10) + sumDigits(n DIV 10)\n6:   ENDIF\n7: ENDFUNCTION\n8: sumDigits(4)\n9: OUTPUT "program finished"`
    }
  }
];

export const TRAVERSAL_CODE: Record<TraversalOrder, Record<Board, string>> = {
  'Pre-order': {
    AQA: `1: subroutine traverse(node)\n2:   if node != null then\n3:         output(node.id)\n4:         traverse(node.left)\n5:         traverse(node.right)\n6:   endif\n7: endsubroutine`,
    OCR: `1: function traverse(node)\n2:   if node != null then\n3:         output(node.id)\n4:         traverse(node.left)\n5:         traverse(node.right)\n6:   endif\n7: endfunction`,
    CIE: `1: PROCEDURE traverse(node : NODE)\n2:   IF node <> NULL THEN\n3:         OUTPUT(node.id)\n4:         traverse(node.left)\n5:         traverse(node.right)\n6:   ENDIF\n7: ENDPROCEDURE`
  },
  'In-order': {
    AQA: `1: subroutine traverse(node)\n2:   if node != null then\n3:         traverse(node.left)\n4:         output(node.id)\n5:         traverse(node.right)\n6:   endif\n7: endsubroutine`,
    OCR: `1: function traverse(node)\n2:   if node != null then\n3:         traverse(node.left)\n4:         output(node.id)\n5:         traverse(node.right)\n6:   endif\n7: endfunction`,
    CIE: `1: PROCEDURE traverse(node : NODE)\n2:   IF node <> NULL THEN\n3:         traverse(node.left)\n4:         OUTPUT(node.id)\n5:         traverse(node.right)\n6:   ENDIF\n7: ENDPROCEDURE`
  },
  'Post-order': {
    AQA: `1: subroutine traverse(node)\n2:   if node != null then\n3:         traverse(node.left)\n4:         traverse(node.right)\n5:         output(node.id)\n6:   endif\n7: endsubroutine`,
    OCR: `1: function traverse(node)\n2:   if node != null then\n3:         traverse(node.left)\n4:         traverse(node.right)\n5:         output(node.id)\n6:   endif\n7: endfunction`,
    CIE: `1: PROCEDURE traverse(node : NODE)\n2:   IF node <> NULL THEN\n3:         traverse(node.left)\n4:         traverse(node.right)\n5:         OUTPUT(node.id)\n6:   ENDIF\n7: ENDPROCEDURE`
  }
};

export const TREE: Node = {
  id: 'A',
  left: { id: 'B', left: { id: 'D' }, right: { id: 'E' } },
  right: { id: 'C', left: { id: 'F' }, right: { id: 'G' } }
};
