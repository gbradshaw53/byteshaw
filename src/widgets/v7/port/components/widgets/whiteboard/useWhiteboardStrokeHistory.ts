import { useCallback, useRef, useState } from 'react';
import { CurriculumBlock, WhiteboardBackground, WhiteboardData, WhiteboardStroke } from '../../../types';

interface UseWhiteboardStrokeHistoryParams {
  block: CurriculumBlock;
  data: WhiteboardData;
  background: WhiteboardBackground;
  penOnlyMode: boolean;
  promptText: string;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  initialStrokes: WhiteboardStroke[];
}

/** Owns the whiteboard's stroke list and its undo/redo stacks, and persists changes to the block. */
export function useWhiteboardStrokeHistory({
  block,
  data,
  background,
  penOnlyMode,
  promptText,
  onUpdateBlock,
  initialStrokes,
}: UseWhiteboardStrokeHistoryParams) {
  const [strokes, setStrokes] = useState<WhiteboardStroke[]>(initialStrokes);
  const [undoStack, setUndoStack] = useState<WhiteboardStroke[][]>([]);
  const [redoStack, setRedoStack] = useState<WhiteboardStroke[][]>([]);

  const strokesRef = useRef<WhiteboardStroke[]>(initialStrokes);
  strokesRef.current = strokes;

  const saveStrokes = useCallback((newStrokes: WhiteboardStroke[]) => {
    setUndoStack(prev => [...prev.slice(-25), strokes]);
    setRedoStack([]);
    setStrokes(newStrokes);
    onUpdateBlock({
      ...block,
      whiteboardData: {
        ...data,
        background,
        penOnlyMode,
        strokes: newStrokes,
        questionPrompt: promptText,
      },
    });
  }, [block, data, background, penOnlyMode, strokes, promptText, onUpdateBlock]);

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack(prev => [strokes, ...prev]);
    setUndoStack(prev => prev.slice(0, -1));
    setStrokes(previous);
    onUpdateBlock({
      ...block,
      whiteboardData: { ...data, strokes: previous },
    });
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[0];
    setUndoStack(prev => [...prev, strokes]);
    setRedoStack(prev => prev.slice(1));
    setStrokes(next);
    onUpdateBlock({
      ...block,
      whiteboardData: { ...data, strokes: next },
    });
  };

  const handleWipeClean = () => {
    if (strokes.length === 0) return;
    saveStrokes([]);
  };

  return { strokes, strokesRef, undoStack, redoStack, saveStrokes, handleUndo, handleRedo, handleWipeClean };
}
