import { useState, useEffect, useRef, MouseEvent as ReactMouseEvent, FormEvent } from 'react';
import {
  FlowBlock, Subroutine, InterpreterState,
  castValue, validateBlock, generatePseudocode, sanitizeVarName
} from './evaluator';
import { FLOW_EXAMPLES } from './examples';
import { FlowgorithmWidgetProps, DialogState, SubModalMode, ActiveTabType } from './types';
import { insertBlockInList, deleteBlockFromList, updateBlockInList, findBlockInSub } from './blockTreeOps';
import { startExecution, executeStep } from './interpreterEngine';
import { useFlowgorithmFileAndSubOps } from './useFlowgorithmFileAndSubOps';
import { getErrorMessage } from '../../../../utils/errors';
import { safeLocalStorageSet, safeLocalStorageGet } from '../../../../utils/safeStorage';
import { useFlowgorithmPersistence } from './useFlowgorithmPersistence';
import { portalScopedKey } from '../../../../utils/portalFamily';

export function useFlowgorithmData({ block, onUpdateBlock, blockId, onStudentScoreChange, isTeacherMode, userRole }: FlowgorithmWidgetProps) {
  // Resolved id used to scope this widget's own local fallback cache — the
  // effective identity of "this specific widget instance" as far as
  // localStorage is concerned.
  const resolvedBlockId = blockId || block?.id;

  // --- SUBROUTINES STATE ---
  // See useFlowgorithmPersistence.ts (pulled out to keep this file under
  // the project's 500-line convention) for the full load/save reasoning:
  // block.flowgorithmData is the teacher's authored template, a student's
  // own work is a separate per-student server backup, and onUpdateBlock no
  // longer fires unconditionally on every keystroke regardless of role
  // (which used to mean the last person to touch this widget anywhere in
  // the school was whichever flowchart everyone else saw).
  const { subroutines, setSubroutines } = useFlowgorithmPersistence({ block, onUpdateBlock, resolvedBlockId, isTeacherMode, userRole });

  const [activeSubIndex, setActiveSubIndex] = useState<number>(0);
  const activeSubroutine = subroutines[activeSubIndex] || subroutines[0];

  // --- CANVAS & EDITING STATE ---
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [hoveredBlockId, setHoveredBlockId] = useState<string | null>(null);
  const [hoveredConnectorId, setHoveredConnectorId] = useState<string | null>(null);
  const [activeInsertConnectorId, setActiveInsertConnectorId] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // --- SUBROUTINE EDIT MODAL ---
  const [showSubModal, setShowSubModal] = useState(false);
  const [subModalMode, setSubModalMode] = useState<SubModalMode>('create');
  const [subFormName, setSubFormName] = useState('');
  const [subFormReturnType, setSubFormReturnType] = useState<'None' | 'Integer' | 'Real' | 'String' | 'Boolean'>('None');
  const [subFormReturnVar, setSubFormReturnVar] = useState('');
  const [subFormParameters, setSubFormParameters] = useState<Array<{ name: string; type: 'Integer' | 'Real' | 'String' | 'Boolean' }>>([]);

  // --- INTERPRETER / EXECUTION STATE ---
  const [interpreter, setInterpreter] = useState<InterpreterState>({
    callStack: [],
    activeBlockId: null,
    consoleHistory: [
      { type: 'info', text: 'Flowgorithm classroom simulator ready.' },
      { type: 'info', text: 'Click "Run" or "Step" to begin executing your flowchart!' }
    ],
    status: 'idle',
    stepCount: 0
  });

  const [runSpeed, setRunSpeed] = useState<number>(600);
  const [inputVal, setInputVal] = useState<string>('');
  // 'output' (Console) rather than 'watch' (Variables) — the console is
  // where Input prompts and Output text actually appear, so it should be
  // what a student sees first, not a tab they have to know to click.
  const [activeTab, setActiveTab] = useState<ActiveTabType>('output');
  // Whether the console is showing as a floating, draggable/resizable
  // window instead of docked in the sidebar — see FlowgorithmFloatingConsole.
  const [isConsolePoppedOut, setIsConsolePoppedOut] = useState(false);
  const runIntervalRef = useRef<any>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  // The tight wrapper around just the flowchart tree itself (see
  // FlowgorithmCanvas.tsx) — separate from canvasContainerRef, which is
  // the whole scrollable canvas BOX (background, padding, the floating
  // Scope/zoom control overlays, and any empty space around the diagram).
  // Export/Copy used canvasContainerRef and so captured all of that too;
  // this is what they should actually snapshot: just the diagram.
  const flowchartContentRef = useRef<HTMLDivElement>(null);

  // --- DRAG-TO-PAN CANVAS STATE ---
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [scrollStart, setScrollStart] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: ReactMouseEvent) => {
    const target = e.target as HTMLElement;
    if (
      target.closest('.group') ||
      target.closest('button') ||
      target.closest('select') ||
      target.closest('input') ||
      target.closest('form')
    ) {
      return;
    }
    setIsPanning(true);
    setPanStart({ x: e.clientX, y: e.clientY });
    if (canvasContainerRef.current) {
      setScrollStart({
        x: canvasContainerRef.current.scrollLeft,
        y: canvasContainerRef.current.scrollTop
      });
    }
  };

  const handleMouseMove = (e: ReactMouseEvent) => {
    if (!isPanning || !canvasContainerRef.current) return;
    e.preventDefault();
    const dx = e.clientX - panStart.x;
    const dy = e.clientY - panStart.y;
    canvasContainerRef.current.scrollLeft = scrollStart.x - dx;
    canvasContainerRef.current.scrollTop = scrollStart.y - dy;
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  // --- UI TOGGLES ---
  const [showInstructions, setShowInstructions] = useState<boolean>(false);
  const [showClassroomTasks, setShowClassroomTasks] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // --- CUSTOM DIALOGS / MODALS ---
  const [dialog, setDialog] = useState<DialogState>({
    show: false,
    title: '',
    message: '',
    type: 'alert'
  });

  const showAlert = (title: string, message: string) => {
    setDialog({ show: true, title, message, type: 'alert' });
  };

  const showConfirm = (title: string, message: string, onConfirm: () => void) => {
    setDialog({ show: true, title, message, type: 'confirm', onConfirm });
  };

  const handleCopyPseudocode = () => {
    const code = generatePseudocode(activeSubroutine.blocks) || '';
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Actual persistence (teacher template vs. per-student backup) lives in
  // useFlowgorithmPersistence.ts — this just re-validates whenever the
  // flowchart itself changes, regardless of which path saved it.
  useEffect(() => {
    performStaticValidation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subroutines]);

  const performStaticValidation = () => {
    const errors: Record<string, string> = {};
    subroutines.forEach(sub => {
      const declared = new Set<string>();
      sub.parameters.forEach(p => declared.add(p.name));
      if (sub.returnVariable) declared.add(sub.returnVariable);

      sub.blocks.forEach(block => {
        Object.assign(errors, validateBlock(block, declared));
      });
    });
    setValidationErrors(errors);
  };

  // --- INTERPRETER (console helpers needed by file/sub ops below) ---
  const appendConsole = (type: 'output' | 'input-prompt' | 'error' | 'info', text: string) => {
    setInterpreter(prev => ({
      ...prev,
      consoleHistory: [...prev.consoleHistory, { type, text }]
    }));
  };

  const clearConsole = () => {
    setInterpreter(prev => ({ ...prev, consoleHistory: [] }));
  };

  const resetExecution = () => {
    if (runIntervalRef.current) clearInterval(runIntervalRef.current);
    setInterpreter({
      callStack: [],
      activeBlockId: null,
      consoleHistory: [{ type: 'info', text: 'Execution reset. Ready to start program.' }],
      status: 'idle',
      stepCount: 0
    });
  };

  const {
    handleDownloadFile, handleUploadFile, handleResetCanvas, handleLoadPreset,
    handleContainerDragStart, handleExportPNG, handleCopyFlowchartToClipboard,
    handleOpenSubModal, handleSaveSubroutine, handleDeleteSubroutine,
  } = useFlowgorithmFileAndSubOps({
    subroutines, setSubroutines, activeSubIndex, setActiveSubIndex, activeSubroutine,
    setSelectedBlockId, resetExecution, appendConsole, showAlert, showConfirm, flowchartContentRef,
    subModalMode, setSubModalMode, subFormName, setSubFormName,
    subFormReturnType, setSubFormReturnType, subFormReturnVar, setSubFormReturnVar,
    subFormParameters, setSubFormParameters, setShowSubModal,
  });

  // --- TREE OPERATIONS ---
  const handleAddBlockToActiveSub = (
    insertIndex: number,
    type: string,
    parentBlockId?: string,
    branch?: 'then' | 'else' | 'body'
  ) => {
    const result = insertBlockInList(activeSubroutine.blocks, parentBlockId, branch, insertIndex, type);
    if (result.success) {
      const updatedSubs = [...subroutines];
      updatedSubs[activeSubIndex] = { ...activeSubroutine, blocks: result.list };
      setSubroutines(updatedSubs);
      setSelectedBlockId(result.createdId);
    }
  };

  const handleDeleteBlock = (blockId: string) => {
    const result = deleteBlockFromList(activeSubroutine.blocks, blockId);
    if (result.success) {
      const updatedSubs = [...subroutines];
      updatedSubs[activeSubIndex] = { ...activeSubroutine, blocks: result.list };
      setSubroutines(updatedSubs);
      setSelectedBlockId(null);
    }
  };

  const handleUpdateBlockValue = (updates: Partial<FlowBlock>) => {
    if (!selectedBlockId) return;
    const result = updateBlockInList(activeSubroutine.blocks, selectedBlockId, updates);
    if (result.success) {
      const updatedSubs = [...subroutines];
      updatedSubs[activeSubIndex] = { ...activeSubroutine, blocks: result.list };
      setSubroutines(updatedSubs);
    }
  };

  const selectedBlock = selectedBlockId ? findBlockInSub(activeSubroutine.blocks, selectedBlockId) : null;

  // Jump to the Console tab and pop it out as a floating window whenever a
  // run actually starts (or pauses to wait for typed input) — a student
  // who was looking at Variables or Pseudocode, or had the console docked
  // out of sight in the sidebar, shouldn't have to notice and go looking
  // for a prompt waiting for them.
  useEffect(() => {
    if (interpreter.status === 'running' || interpreter.status === 'waiting_input') {
      setActiveTab('output');
      setIsConsolePoppedOut(true);
    }
  }, [interpreter.status]);

  // --- XP Reward ---
  useEffect(() => {
    if (interpreter.status === 'completed' && onStudentScoreChange && blockId) {
      const loggedInUser = safeLocalStorageGet('cs_logged_in_user') || '';
      const userKey = loggedInUser && loggedInUser.trim() ? loggedInUser.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_') : 'guest_student';
      const storageKey = portalScopedKey(`cs_completed_blocks_${userKey}`);
      const savedBlocks = safeLocalStorageGet(storageKey);
      const parsedBlocks = savedBlocks ? JSON.parse(savedBlocks) : {};

      if (!parsedBlocks[blockId + '_flowgorithm']) {
        parsedBlocks[blockId + '_flowgorithm'] = true;
        safeLocalStorageSet(storageKey, JSON.stringify(parsedBlocks));
        onStudentScoreChange(15);
      }
    }
  }, [interpreter.status, blockId, onStudentScoreChange]);

  const startRunningLoop = (speedVal: number) => {
    if (runIntervalRef.current) clearInterval(runIntervalRef.current);
    runIntervalRef.current = setInterval(() => {
      setInterpreter(prev => {
        if (prev.status !== 'running') {
          if (runIntervalRef.current) clearInterval(runIntervalRef.current);
          return prev;
        }
        const next = executeStep(prev, subroutines);
        if (next.status === 'completed' || next.status === 'error' || next.status === 'waiting_input') {
          if (runIntervalRef.current) clearInterval(runIntervalRef.current);
        }
        return next;
      });
    }, speedVal);
  };

  const handleToggleRun = () => {
    setInterpreter(prev => {
      if (prev.status === 'running') {
        if (runIntervalRef.current) clearInterval(runIntervalRef.current);
        return { ...prev, status: 'paused' };
      } else {
        let activeState;
        if (prev.status === 'idle' || prev.status === 'completed' || prev.status === 'error') {
          activeState = startExecution(subroutines);
        } else {
          activeState = { ...prev, status: 'running' as const };
        }
        setTimeout(() => {
          startRunningLoop(runSpeed);
        }, 50);
        return activeState;
      }
    });
  };

  useEffect(() => {
    if (interpreter.status === 'running') {
      startRunningLoop(runSpeed);
    }
    return () => { if (runIntervalRef.current) clearInterval(runIntervalRef.current); };
  }, [runSpeed, interpreter.status]);

  const handleStepOnce = () => {
    setInterpreter(prev => executeStep(prev, subroutines));
  };

  const handleInputSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    setInterpreter(prev => {
      const next = { ...prev };
      const stack = [...next.callStack];
      if (stack.length === 0) return prev;

      const frame = { ...stack[stack.length - 1] };
      frame.variables = { ...frame.variables };

      const layers = [...frame.blockPath];
      if (layers.length === 0) return prev;

      const layer = { ...layers[layers.length - 1] };
      const block = layer.blocks[layer.index];

      if (block && block.type === 'input' && block.varName) {
        try {
          const targetVarName = sanitizeVarName(block.varName);
          let targetVariable = frame.variables[targetVarName];
          let actualVarName = targetVarName;

          if (!targetVariable) {
            const foundKey = Object.keys(frame.variables).find(k => k.trim().toLowerCase() === targetVarName.toLowerCase());
            if (foundKey) {
              targetVariable = frame.variables[foundKey];
              actualVarName = foundKey;
            }
          }

          if (!targetVariable) throw new Error(`Variable '${targetVarName}' is not declared`);

          const castedValue = castValue(inputVal, targetVariable.type);
          frame.variables[actualVarName] = { ...targetVariable, value: castedValue };

          next.consoleHistory = [...next.consoleHistory, { type: 'info', text: `> Entered: "${inputVal}"` }];
          setInputVal('');

          layer.index++;
          layers[layers.length - 1] = layer;
          frame.blockPath = layers;
          stack[stack.length - 1] = frame;

          next.callStack = stack;
          next.status = 'running';

          setTimeout(() => {
            startRunningLoop(runSpeed);
          }, 50);

          return next;
        } catch (err) {
          next.status = 'error';
          next.consoleHistory = [...next.consoleHistory, { type: 'error', text: `Input Error: ${getErrorMessage(err)}` }];
          return next;
        }
      }
      return prev;
    });
  };

  const isStandalone = typeof window !== 'undefined' && window.location.search.includes('widget=');

  return {
    subroutines, activeSubIndex, setActiveSubIndex, activeSubroutine,
    selectedBlockId, setSelectedBlockId, hoveredBlockId, setHoveredBlockId,
    hoveredConnectorId, setHoveredConnectorId,
    activeInsertConnectorId, setActiveInsertConnectorId, validationErrors,

    showSubModal, setShowSubModal, subModalMode, subFormName, setSubFormName,
    subFormReturnType, setSubFormReturnType, subFormReturnVar, setSubFormReturnVar,
    subFormParameters, setSubFormParameters,

    interpreter, runSpeed, setRunSpeed, inputVal, setInputVal, activeTab, setActiveTab,
    isConsolePoppedOut, setIsConsolePoppedOut,
    canvasContainerRef,
    flowchartContentRef,

    isPanning, handleMouseDown, handleMouseMove, handleMouseUp,

    showInstructions, setShowInstructions, showClassroomTasks, setShowClassroomTasks, copied, handleCopyPseudocode,

    dialog, setDialog,

    handleDownloadFile, handleUploadFile, handleResetCanvas, handleLoadPreset,
    handleContainerDragStart, handleExportPNG, handleCopyFlowchartToClipboard,

    handleOpenSubModal, handleSaveSubroutine, handleDeleteSubroutine,

    handleAddBlockToActiveSub, handleDeleteBlock, handleUpdateBlockValue,
    selectedBlock,

    clearConsole, resetExecution, handleToggleRun, handleStepOnce, handleInputSubmit,

    isStandalone,
  };
}

export type FlowgorithmData = ReturnType<typeof useFlowgorithmData>;
