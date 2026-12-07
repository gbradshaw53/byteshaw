/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DsExamQuestion } from './types';

// One question per major AQA A-Level data structure topic — breadth over
// depth, since the point of this widget is teaching the general TECHNIQUE
// for answering a "describe/explain" data structures question, not
// exhausting every possible question on any one structure (Queues already
// has its own dedicated, much deeper interactive lab — see QueuesWidget.tsx
// — this widget is deliberately the "how do I even structure this answer"
// companion to that, not a replacement for it).
export const DS_EXAM_QUESTIONS: DsExamQuestion[] = [
  {
    id: 'stacks-brackets',
    topic: 'Stacks',
    marks: 6,
    question: 'A program needs to check whether the brackets in an expression, e.g. "(a+(b*c))", are correctly matched. Describe, with reference to the push and pop operations, how a stack could be used to perform this check.',
    steps: [
      'State what the stack will store — here, opening brackets encountered so far.',
      'Describe the rule for an OPENING bracket: push it onto the stack.',
      'Describe the rule for a CLOSING bracket: pop the top item off the stack and check it matches the type of closing bracket found.',
      'State the error condition: if a closing bracket is found but the stack is empty, the brackets are NOT matched (there was no opening bracket to pair it with).',
      'State the final check: once the whole expression has been read, the brackets are correctly matched only if the stack is now empty (every opening bracket was paired).',
    ],
    modelAnswer: 'Read the expression character by character. Whenever an opening bracket is found, push it onto the stack. Whenever a closing bracket is found, pop the top item off the stack — if the stack is empty at this point, the brackets are not matched, so stop and report an error. Once the entire expression has been processed, check the stack: if it is empty, all brackets were correctly matched; if it still contains items, at least one opening bracket was never closed.',
    pseudocode: `FUNCTION BracketsMatch(expression)
  FOR i ← 0 TO LENGTH(expression) - 1
    char ← expression[i]
    IF char = "(" THEN
      PUSH(stack, char)
    ELSE IF char = ")" THEN
      IF ISEMPTY(stack) THEN
        RETURN FALSE
      ELSE
        POP(stack)
      ENDIF
    ENDIF
  ENDFOR
  RETURN ISEMPTY(stack)
ENDFUNCTION`,
    diagram: 'stack',
  },
  {
    id: 'queues-circular',
    topic: 'Queues',
    marks: 4,
    question: 'Explain why a circular queue is more efficient than a simple linear queue (implemented in a fixed-size array, with no shifting of elements) for implementing a print spooler.',
    steps: [
      'Identify the problem with the linear queue: once rear reaches the end of the array it cannot be reset, so the queue reports "full" even when items have been dequeued from the front — this is called pointer creep / false overflow.',
      'Describe the circular queue\'s fix: rear (and front) wrap back around to index 0 using modulo arithmetic, e.g. rear = (rear + 1) MOD capacity.',
      'State the resulting efficiency: every slot in the array can always be reused, so enqueue and dequeue both stay O(1) — no need to ever shift existing elements to reclaim space.',
    ],
    modelAnswer: 'In a linear queue, once the rear pointer reaches the last index of the array it cannot move any further, even if items have already been dequeued from the front — this leaves usable space at the start of the array that can never be reached, known as pointer creep or false overflow. A circular queue solves this by wrapping the rear (and front) pointer back to index 0 once it passes the end of the array, using modulo arithmetic such as rear = (rear + 1) MOD capacity. This means every slot in the array is always reusable, so a print spooler can keep enqueuing and dequeuing print jobs indefinitely without ever needing to shift elements — both operations remain O(1).',
    pseudocode: `PROCEDURE Enqueue(item)
  nextRear ← (rear + 1) MOD capacity
  IF nextRear = front THEN
    OUTPUT "Queue is full"
  ELSE
    rear ← nextRear
    queue[rear] ← item
  ENDIF
ENDPROCEDURE

PROCEDURE Dequeue()
  IF front = rear THEN
    OUTPUT "Queue is empty"
  ELSE
    front ← (front + 1) MOD capacity
    RETURN queue[front]
  ENDIF
ENDPROCEDURE`,
    diagram: 'queue',
  },
  {
    id: 'linked-list-insert',
    topic: 'Linked Lists',
    marks: 5,
    question: 'Pointer P references a node in a singly linked list. Describe how a new node, containing the value "X", would be inserted immediately after the node referenced by P.',
    steps: [
      'Create the new node and store the value "X" in its data field.',
      'Set the new node\'s pointer/next field to point to whatever node P currently points to (P\'s next node) — do this BEFORE changing P\'s own pointer.',
      'Set P\'s pointer/next field to point to the new node.',
      'Note WHY the order matters: if P\'s pointer were changed first, the reference to the rest of the list (everything after P) would be lost before the new node could be linked to it.',
      'Optionally state the efficiency benefit: this is an O(1) operation, unlike inserting into a sorted array which is O(n) because later elements must be shifted.',
    ],
    modelAnswer: 'First create the new node and store "X" in its data field. Then set the new node\'s pointer field to point to the node that P currently points to — this must be done before P itself is changed, otherwise the link to the rest of the list would be lost. Finally, update P\'s own pointer field so that it points to the new node. The new node now sits between P and the node that previously followed it. This insertion is O(1), since no other nodes in the list need to be moved, unlike inserting into the middle of a sorted array which would require shifting every subsequent element.',
    pseudocode: `PROCEDURE InsertAfter(P, newValue)
  newNode ← CreateNode(newValue)
  newNode.pointer ← P.pointer
  P.pointer ← newNode
ENDPROCEDURE`,
    diagram: 'linkedList',
  },
  {
    id: 'bst-insert',
    topic: 'Trees',
    marks: 6,
    question: 'A binary search tree (BST) is used to store a set of unique exam scores. Describe how a new score would be inserted into the tree, and state one advantage of using a BST over a sorted array for this purpose.',
    steps: [
      'State the starting point: begin comparing the new value at the root of the tree.',
      'Describe the comparison rule: if the new value is smaller than the current node, move to its left child; if larger, move to its right child.',
      'Describe how this repeats: keep comparing and moving down the tree (left or right) until an empty position (a null child) is reached.',
      'State the insertion: the new value is added as a new node at that empty position.',
      'State one advantage over a sorted array: inserting into a BST is typically O(log n) (if the tree is balanced), whereas inserting into a sorted array is O(n) because existing elements must be shifted along to make room.',
    ],
    modelAnswer: 'Starting at the root, compare the new score to the value stored in the current node. If the new score is smaller, move to the current node\'s left child; if it is larger, move to its right child. This comparison repeats at each node visited, moving further down the tree, until an empty (null) child position is found — the new score is then inserted there as a new node. One advantage of a BST over a sorted array is insertion speed: inserting into a balanced BST takes O(log n) time, since only one path from root to leaf needs to be traversed, whereas inserting into a sorted array takes O(n) time because every element after the insertion point must be shifted along by one place.',
    pseudocode: `FUNCTION Insert(node, value)
  IF node = NULL THEN
    node ← CreateNode(value)
  ELSE IF value < node.value THEN
    node.left ← Insert(node.left, value)
  ELSE
    node.right ← Insert(node.right, value)
  ENDIF
  RETURN node
ENDFUNCTION`,
    diagram: 'tree',
  },
  {
    id: 'tree-traversal',
    topic: 'Tree Traversal',
    marks: 4,
    question: 'Explain the difference between a pre-order and a post-order traversal of a binary tree, and give one practical use for each.',
    steps: [
      'Define pre-order: visit the current node FIRST, then traverse the left subtree, then the right subtree (Node, Left, Right).',
      'Give a use for pre-order: creating a copy of the tree, since a parent node needs to be created/visited before its children can be attached to it.',
      'Define post-order: traverse the left subtree, then the right subtree, then visit the current node LAST (Left, Right, Node).',
      'Give a use for post-order: safely deleting a tree, since every child node can be deleted before its parent node is deleted.',
    ],
    modelAnswer: 'A pre-order traversal visits the current node first, then recursively traverses the left subtree, then the right subtree (Node, Left, Right) — this is useful for copying a tree, since a node must exist before its children can be attached to it in the copy. A post-order traversal instead traverses the left subtree, then the right subtree, and visits the current node last (Left, Right, Node) — this is useful for safely deleting a tree, since every child node is fully processed (and can be deallocated) before its parent node is reached and deleted.',
    pseudocode: `PROCEDURE PreOrder(node)
  IF node ≠ NULL THEN
    OUTPUT node.value
    PreOrder(node.left)
    PreOrder(node.right)
  ENDIF
ENDPROCEDURE

PROCEDURE PostOrder(node)
  IF node ≠ NULL THEN
    PostOrder(node.left)
    PostOrder(node.right)
    OUTPUT node.value
  ENDIF
ENDPROCEDURE`,
    diagram: 'traversal',
  },
  {
    id: 'hash-collision',
    topic: 'Hash Tables',
    marks: 5,
    question: 'Describe what is meant by a "collision" in a hash table, and explain one method that could be used to resolve it.',
    steps: [
      'Define a collision: it occurs when a hash function generates the SAME index for two different keys, so they both attempt to occupy the same slot in the table.',
      'Name and describe one resolution method — e.g. linear probing: if the calculated slot is already occupied, check the next slot along (wrapping around if needed) until an empty one is found.',
      'Alternatively describe chaining: each slot in the table holds a linked list, so colliding items are simply appended to the list at that slot instead of overwriting it.',
      'State a trade-off of your chosen method — e.g. linear probing can lead to clustering, slowing down future lookups; chaining requires extra memory for the linked list structures.',
    ],
    modelAnswer: 'A collision occurs when the hash function produces the same index for two different keys, meaning both items would otherwise need to occupy the same slot in the hash table. One method used to resolve this is linear probing: if the calculated slot is already occupied, the algorithm checks the next slot in the table (wrapping around to the start if it reaches the end) until it finds an empty one, and stores the item there instead. A trade-off of this method is that it can lead to clustering, where consecutive slots fill up together, increasing the average time taken for future lookups and insertions.',
    pseudocode: `PROCEDURE Insert(key, value)
  index ← Hash(key) MOD tableSize
  WHILE table[index] ≠ EMPTY
    index ← (index + 1) MOD tableSize
  ENDWHILE
  table[index] ← value
ENDPROCEDURE`,
    diagram: 'hashTable',
  },
];
