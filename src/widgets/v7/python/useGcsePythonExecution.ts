import React, { useEffect, useRef, useState } from 'react';
const getErrorMessage = (e: unknown) => (e instanceof Error ? e.message : String(e));

// Skulpt (the in-browser Python 3 interpreter this widget loads from a CDN
// script tag, not an npm dependency) has no official TS types and a huge
// dynamic API surface — `any` is the genuinely correct type for it, so
// this declares that once instead of casting `window` at every read below.
declare global {
  interface Window {
    Sk?: any;
  }
}

interface UseGcsePythonExecutionParams {
  instanceId: string;
  activeItemId: string;
  activeMilestoneId: string;
  codeContent: string;
  virtualFilesRef: React.MutableRefObject<Record<string, string>>;
  saveDraft: (val: string) => void;
}

/**
 * Owns the Skulpt in-browser Python interpreter: loading it from CDN,
 * running the student's code, streaming stdout/stdin through the terminal,
 * and reporting error line numbers. Split out of useGcsePythonRunner.ts
 * purely to keep that file under the 500-line limit.
 */
export function useGcsePythonExecution({
  instanceId,
  activeItemId,
  activeMilestoneId,
  codeContent,
  virtualFilesRef,
  saveDraft,
}: UseGcsePythonExecutionParams) {
  const [terminalOutput, setTerminalOutput] = useState<string>(() => {
    try {
      return sessionStorage.getItem(`gcse_py_terminal_${instanceId}_${activeItemId}`) || '';
    } catch {
      return '';
    }
  });
  const prevItemRef = useRef<string>(activeItemId);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [errorLine, setErrorLine] = useState<number | null>(null);

  const [inputsToUse, setInputsToUse] = useState<string[]>([]);
  const inputsToUseRef = useRef<string[]>([]);
  const [isWaitingForInput, setIsWaitingForInput] = useState<boolean>(false);
  const isWaitingForInputRef = useRef<boolean>(false);
  const [currentTypedInput, setCurrentTypedInput] = useState<string>('');
  const inputResolverRef = useRef<((val: string) => void) | null>(null);

  useEffect(() => {
    setErrorLine(null);
  }, [activeItemId]);

  useEffect(() => {
    try {
      if (terminalOutput) {
        sessionStorage.setItem(`gcse_py_terminal_${instanceId}_${activeItemId}`, terminalOutput);
      }
    } catch {}
  }, [terminalOutput, instanceId, activeItemId]);

  useEffect(() => {
    if (prevItemRef.current !== activeItemId) {
      prevItemRef.current = activeItemId;
      try {
        const saved = sessionStorage.getItem(`gcse_py_terminal_${instanceId}_${activeItemId}`) || '';
        setTerminalOutput(saved);
      } catch {
        setTerminalOutput('');
      }
      setErrorLine(null);
    }
  }, [activeItemId, activeMilestoneId, instanceId]);

  const initSkulpt = async () => {
    if (window.Sk) return window.Sk;
    setTerminalOutput('⚡ Preparing lightweight Python 3 execution sandbox...\n');

    try {
      await new Promise<void>((resolve, reject) => {
        const script1 = document.createElement('script');
        script1.src = '/vendor/skulpt/skulpt.min.js';
        script1.async = true;
        script1.onload = () => {
          const script2 = document.createElement('script');
          script2.src = '/vendor/skulpt/skulpt-stdlib.js';
          script2.async = true;
          script2.onload = () => resolve();
          script2.onerror = () => reject(new Error('Failed to load Skulpt standard library.'));
          document.head.appendChild(script2);
        };
        script1.onerror = () => reject(new Error('Failed to load Skulpt compiler.'));
        document.head.appendChild(script1);
      });

      setTerminalOutput('🐍 Python 3 execution sandbox active. Press Run to start!\n');
      return window.Sk;
    } catch (err) {
      console.error(err);
      setTerminalOutput(`❌ Python interpreter load failed: ${getErrorMessage(err)}\n`);
      return null;
    }
  };

  const appendOutput = (txt: string) => {
    setTerminalOutput((prev) => prev + txt);
  };

  const handleInputSubmit = (val: string) => {
    appendOutput(val + '\n');
    setIsWaitingForInput(false);
    isWaitingForInputRef.current = false;
    setCurrentTypedInput('');
    if (inputResolverRef.current) {
      const resolver = inputResolverRef.current;
      inputResolverRef.current = null;
      resolver(val);
    }
  };

  const runPythonScript = async () => {
    setIsRunning(true);
    setIsWaitingForInput(false);
    isWaitingForInputRef.current = false;
    setErrorLine(null);
    setTerminalOutput('');

    let hasPrintedOutput = false;
    const trackingAppendOutput = (txt: string) => {
      hasPrintedOutput = true;
      appendOutput(txt);
    };

    let skEngine = window.Sk;
    if (!skEngine) {
      skEngine = await initSkulpt();
    }

    if (!skEngine) {
      setTerminalOutput('❌ Python interpreter load failed. Please check internet connection and try again.\n');
      setIsRunning(false);
      return;
    }

    try {
      skEngine.configure({
        output: (text: string) => trackingAppendOutput(text),
        read: (x: string) => {
          const clean = x.replace(/^\.\//, '');
          if (virtualFilesRef.current && virtualFilesRef.current[x] !== undefined) {
            return virtualFilesRef.current[x];
          }
          if (virtualFilesRef.current && virtualFilesRef.current[clean] !== undefined) {
            return virtualFilesRef.current[clean];
          }
          if (skEngine.builtinFiles === undefined || skEngine.builtinFiles["files"][x] === undefined) {
            throw new Error(`[Errno 2] No such file or directory: '${x}'`);
          }
          return skEngine.builtinFiles["files"][x];
        },
        inputfunTakesPrompt: true,
        inputfun: (prompt?: string) => {
          if (prompt) trackingAppendOutput(prompt);
          isWaitingForInputRef.current = true;
          setIsWaitingForInput(true);
          return new Promise<string>((resolve) => {
            inputResolverRef.current = resolve;
          });
        },
        __future__: skEngine.python3,
      });

      await skEngine.misceval.asyncToPromise(() => {
        return skEngine.importMainWithBody("<stdin>", false, codeContent, true);
      });

      if (!hasPrintedOutput) {
        appendOutput('>>> Process finished with no printed output.\n');
      } else {
        appendOutput('\n>>> Process finished with exit code 0\n');
      }

      saveDraft(codeContent);
    } catch (err) {
      const skErr = err as { message?: string; traceback?: { line: number }[]; toString(): string };
      const errMessage = skErr.message || String(err);

      let lineNumber: number | null = null;
      if (skErr.traceback && skErr.traceback.length > 0) {
        lineNumber = skErr.traceback[0].line;
      }
      if (!lineNumber) {
        const match = errMessage.match(/on line (\d+)/i);
        if (match) lineNumber = parseInt(match[1], 10);
      }

      if (lineNumber) setErrorLine(lineNumber);

      const errStr = skErr.toString();
      let cleanErrType = "RuntimeError";
      let cleanErrDetails = errStr;

      const colonIdx = errStr.indexOf(':');
      if (colonIdx !== -1) {
        cleanErrType = errStr.substring(0, colonIdx).trim();
        cleanErrDetails = errStr.substring(colonIdx + 1).trim();
      }

      appendOutput(`\n\n❌ [Python Error] Line ${lineNumber || 'unknown'}: ${cleanErrType}\n`);
      appendOutput(`👉 Error Detail: ${cleanErrDetails}\n`);

      if (lineNumber) {
        const codeLines = codeContent.split('\n');
        const errorLineText = codeLines[lineNumber - 1];
        if (errorLineText !== undefined) {
          appendOutput(`\n🔍 Code Context around Line ${lineNumber}:\n`);
          appendOutput(`   ${lineNumber} | ${errorLineText}\n`);
          const indentSpace = ' '.repeat(String(lineNumber).length + 3);
          const paddingCount = errorLineText.search(/\S/);
          const caretIndent = paddingCount >= 0 ? paddingCount : 0;
          appendOutput(`${indentSpace}${' '.repeat(caretIndent)}^\n`);
        }
      }
    } finally {
      setIsRunning(false);
      setIsWaitingForInput(false);
      isWaitingForInputRef.current = false;
      inputResolverRef.current = null;
    }
  };

  const handleRunClick = async () => {
    if (isRunning || isWaitingForInput) {
      if (inputResolverRef.current) {
        const resolver = inputResolverRef.current;
        inputResolverRef.current = null;
        try { resolver(''); } catch {}
      }
      setIsRunning(false);
      setIsWaitingForInput(false);
      isWaitingForInputRef.current = false;
      setInputsToUse([]);
      inputsToUseRef.current = [];
      setTerminalOutput((prev) => prev + '\n>>> Process terminated by user.\n');
      return;
    }

    setInputsToUse([]);
    inputsToUseRef.current = [];
    setIsWaitingForInput(false);
    isWaitingForInputRef.current = false;
    setCurrentTypedInput('');

    await runPythonScript();
  };

  return {
    terminalOutput,
    setTerminalOutput,
    isRunning,
    errorLine,
    setErrorLine,
    inputsToUse,
    setInputsToUse,
    inputsToUseRef,
    isWaitingForInput,
    isWaitingForInputRef,
    currentTypedInput,
    setCurrentTypedInput,
    handleInputSubmit,
    runPythonScript,
    handleRunClick,
  };
}
