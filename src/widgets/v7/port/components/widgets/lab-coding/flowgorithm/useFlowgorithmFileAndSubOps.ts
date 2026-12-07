import { ChangeEvent, DragEvent as ReactDragEvent, RefObject } from 'react';
import { toPng } from 'html-to-image';
import { Subroutine } from './evaluator';
import { FLOW_EXAMPLES } from './examples';
import { SubModalMode } from './types';
import { generateId } from './blockTreeOps';

// html-to-image walks every node under the captured element — this drops
// anything marked with the `flowchart-export-hide` class (the connector
// "+" insert buttons and each block's hover delete button, both in
// FlowchartTree.tsx) so an exported/copied image is just the diagram
// itself, not the editing affordances that sit on top of it on screen.
function exportImageFilter(node: Node): boolean {
  const el = node as HTMLElement;
  return !(el.classList && el.classList.contains('flowchart-export-hide'));
}

export interface UseFlowgorithmFileAndSubOpsProps {
  subroutines: Subroutine[];
  setSubroutines: (subs: Subroutine[]) => void;
  activeSubIndex: number;
  setActiveSubIndex: (idx: number) => void;
  activeSubroutine: Subroutine;
  setSelectedBlockId: (id: string | null) => void;
  resetExecution: () => void;
  appendConsole: (type: 'output' | 'input-prompt' | 'error' | 'info', text: string) => void;
  showAlert: (title: string, message: string) => void;
  showConfirm: (title: string, message: string, onConfirm: () => void) => void;
  flowchartContentRef: RefObject<HTMLDivElement | null>;

  subModalMode: SubModalMode;
  setSubModalMode: (mode: SubModalMode) => void;
  subFormName: string;
  setSubFormName: (name: string) => void;
  subFormReturnType: 'None' | 'Integer' | 'Real' | 'String' | 'Boolean';
  setSubFormReturnType: (type: 'None' | 'Integer' | 'Real' | 'String' | 'Boolean') => void;
  subFormReturnVar: string;
  setSubFormReturnVar: (val: string) => void;
  subFormParameters: Array<{ name: string; type: 'Integer' | 'Real' | 'String' | 'Boolean' }>;
  setSubFormParameters: (params: Array<{ name: string; type: 'Integer' | 'Real' | 'String' | 'Boolean' }>) => void;
  setShowSubModal: (show: boolean) => void;
}

export function useFlowgorithmFileAndSubOps({
  subroutines, setSubroutines, activeSubIndex, setActiveSubIndex, activeSubroutine,
  setSelectedBlockId, resetExecution, appendConsole, showAlert, showConfirm, flowchartContentRef,
  subModalMode, setSubModalMode, subFormName, setSubFormName,
  subFormReturnType, setSubFormReturnType, subFormReturnVar, setSubFormReturnVar,
  subFormParameters, setSubFormParameters, setShowSubModal,
}: UseFlowgorithmFileAndSubOpsProps) {
  // --- SAVE / LOAD FLOWCHART FILES ---
  const handleDownloadFile = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(subroutines, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${activeSubroutine.name}_flowgorithm.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleUploadFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].blocks) {
          setSubroutines(parsed);
          setActiveSubIndex(0);
          resetExecution();
          appendConsole('info', 'Successfully uploaded and loaded flowchart JSON!');
        } else {
          showAlert('Upload Failed', 'Invalid file format. Ensure it contains a valid array of Subroutines.');
        }
      } catch (err) {
        showAlert('Upload Failed', 'Failed to parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetCanvas = () => {
    showConfirm(
      'Reset Canvas',
      'Are you sure you want to delete all blocks and reset the canvas? This action cannot be undone.',
      () => {
        const defaultSub: Subroutine[] = [
          {
            name: 'Main',
            returnType: 'None',
            parameters: [],
            blocks: [
              { id: generateId(), type: 'start' },
              { id: generateId(), type: 'end' }
            ]
          }
        ];
        setSubroutines(defaultSub);
        setActiveSubIndex(0);
        setSelectedBlockId(null);
        resetExecution();
        appendConsole('info', 'Flowchart reset to clean starter canvas.');
      }
    );
  };

  const handleLoadPreset = (presetIndex: number) => {
    showConfirm(
      'Load Demo Preset',
      `Are you sure you want to load "${FLOW_EXAMPLES[presetIndex].title}"? This will replace your current flowchart canvas.`,
      () => {
        const presetCopy = JSON.parse(JSON.stringify(FLOW_EXAMPLES[presetIndex].subroutines));
        setSubroutines(presetCopy);
        setActiveSubIndex(0);
        setSelectedBlockId(null);
        resetExecution();
        appendConsole('info', `Loaded Demo Preset: "${FLOW_EXAMPLES[presetIndex].title}"`);
      }
    );
  };

  // Blocks the browser's native drag gesture (e.g. dragging selected block
  // text) from starting anywhere in the canvas — there's no longer
  // anything in this widget that's meant to be draggable at all (the shape
  // palette this used to carve out an exception for is gone; every symbol
  // is added via the connector's own "+" inserter instead).
  const handleContainerDragStart = (e: ReactDragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleExportPNG = () => {
    if (flowchartContentRef.current === null) return;
    setSelectedBlockId(null);
    toPng(flowchartContentRef.current, { backgroundColor: '#f8fafc', cacheBust: true, filter: exportImageFilter })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `${activeSubroutine.name}_flowchart.png`;
        link.href = dataUrl;
        link.click();
        appendConsole('info', 'Flowchart diagram successfully exported as PNG!');
      })
      .catch((err) => {
        console.error('PNG export failed:', err);
        showAlert('Export Failed', 'PNG Export failed. Please open in a full tab to download images safely.');
      });
  };

  // Renders the same PNG snapshot handleExportPNG does, but writes it
  // straight to the OS clipboard as an image instead of downloading a file —
  // so a teacher/student can just Ctrl+V it directly into a OneNote page (or
  // any other app that accepts pasted images) without a download-then-insert
  // round trip. Returns whether it actually succeeded so the calling button
  // can show its own "Copied!" feedback.
  const handleCopyFlowchartToClipboard = async (): Promise<boolean> => {
    if (flowchartContentRef.current === null) return false;
    setSelectedBlockId(null);
    try {
      if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
        throw new Error('Clipboard image copy is not supported in this browser.');
      }
      const dataUrl = await toPng(flowchartContentRef.current, { backgroundColor: '#f8fafc', cacheBust: true, filter: exportImageFilter });
      const blob = await (await fetch(dataUrl)).blob();
      await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
      appendConsole('info', 'Flowchart diagram copied to clipboard — paste it directly into OneNote or any document!');
      return true;
    } catch (err) {
      console.error('Copy to clipboard failed:', err);
      showAlert('Copy Failed', 'Could not copy the flowchart to your clipboard — your browser may not support this. Try "Export" to save it as an image file instead, then insert that into OneNote.');
      return false;
    }
  };

  // --- SUBROUTINE HELPERS ---
  const handleOpenSubModal = (mode: SubModalMode) => {
    setSubModalMode(mode);
    if (mode === 'edit') {
      setSubFormName(activeSubroutine.name);
      setSubFormReturnType(activeSubroutine.returnType);
      setSubFormReturnVar(activeSubroutine.returnVariable || '');
      setSubFormParameters([...activeSubroutine.parameters]);
    } else {
      setSubFormName(`sub_${subroutines.length + 1}`);
      setSubFormReturnType('None');
      setSubFormReturnVar('');
      setSubFormParameters([]);
    }
    setShowSubModal(true);
  };

  const handleSaveSubroutine = () => {
    if (!subFormName.trim()) return;
    if (!/^[a-zA-Z_]\w*$/.test(subFormName)) {
      showAlert('Invalid Name', 'Subroutine name must be a valid identifier (alphanumeric, no spaces).');
      return;
    }

    const updated = [...subroutines];
    if (subModalMode === 'create') {
      const newSub: Subroutine = {
        name: subFormName,
        returnType: subFormReturnType,
        returnVariable: subFormReturnType !== 'None' ? subFormReturnVar || 'result' : undefined,
        parameters: subFormParameters,
        blocks: [
          { id: generateId(), type: 'start' },
          { id: generateId(), type: 'end' }
        ]
      };
      updated.push(newSub);
      setSubroutines(updated);
      setActiveSubIndex(updated.length - 1);
      appendConsole('info', `Created new subroutine function: "${subFormName}"`);
    } else {
      if (activeSubroutine.name === 'Main' && subFormName !== 'Main') {
        showAlert('Cannot Rename', 'Cannot rename the Main subroutine.');
        return;
      }
      updated[activeSubIndex] = {
        ...activeSubroutine,
        name: subFormName,
        returnType: subFormReturnType,
        returnVariable: subFormReturnType !== 'None' ? subFormReturnVar || 'result' : undefined,
        parameters: subFormParameters
      };
      setSubroutines(updated);
      appendConsole('info', `Updated subroutine properties for: "${subFormName}"`);
    }
    setShowSubModal(false);
  };

  const handleDeleteSubroutine = () => {
    if (activeSubroutine.name === 'Main') {
      showAlert('Cannot Delete', 'Cannot delete the Main subroutine.');
      return;
    }
    showConfirm(
      'Delete Subroutine',
      `Delete the custom subroutine "${activeSubroutine.name}"?`,
      () => {
        const updated = subroutines.filter((_, i) => i !== activeSubIndex);
        setSubroutines(updated);
        setActiveSubIndex(0);
        appendConsole('info', `Deleted subroutine: "${activeSubroutine.name}"`);
      }
    );
  };

  return {
    handleDownloadFile, handleUploadFile, handleResetCanvas, handleLoadPreset,
    handleContainerDragStart, handleExportPNG, handleCopyFlowchartToClipboard,
    handleOpenSubModal, handleSaveSubroutine, handleDeleteSubroutine,
  };
}
