import type { Dispatch, SetStateAction } from 'react';
import { apiFetch } from '../../../../utils/api';
import { runPythonClientSide } from './sandboxUtils';
import { judgeSandboxAnswer } from './judgeSandboxAnswer';
import { CurriculumBlock } from '../../../../types';
import { getErrorMessage } from '../../../../utils/errors';

interface ExecuteParams {
  block: CurriculumBlock;
  sandboxCode: string;
  selectedSetId: string | null;
  selectedExerciseId: string | null;
  inputValues: string[];
  setSandboxOutput: (out: string) => void;
  setSandboxPassed: (passed: boolean | null) => void;
  setValidationResults: (res: { outputPassed: boolean; codePassed: boolean } | null) => void;
  setFailedAttempts: Dispatch<SetStateAction<number>>;
  onStudentScoreChange: (pts: number) => void;
  /** Fired exactly once per fresh, just-now pass (not when sandboxPassed is
   * merely restored by navigating back to an already-solved step) — the
   * cue for the confetti/"Well done" celebration in SandboxBlock. */
  onSolved?: () => void;
}

export async function executeSandboxCode({
  block,
  sandboxCode,
  selectedSetId,
  selectedExerciseId,
  inputValues,
  setSandboxOutput,
  setSandboxPassed,
  setValidationResults,
  setFailedAttempts,
  onStudentScoreChange,
  onSolved,
}: ExecuteParams) {
  if (!block.sandboxData) return;
  setSandboxOutput('Executing code...');
  setSandboxPassed(null);

  const lang = block.sandboxData.language;

  // Marks one run: a clear match on the teacher's patterns passes at once;
  // otherwise the AI judges whether the task was really done (see
  // judgeSandboxAnswer.ts), falling back to the pattern check.
  const grade = async (output: string) => {
    const data = block.sandboxData!;
    const selectedSet = data.exerciseSets?.find((s) => s.id === selectedSetId);
    const exercise = selectedSet?.exercises.find((e) => e.id === selectedExerciseId) || {
      title: data.title,
      instructions: data.instructions,
      initialCode: data.initialCode || '',
      expectedOutput: data.expectedOutput,
      expectedCode: data.expectedCode,
      solution: data.solution,
    };
    const { expectedOutput, expectedCode } = exercise;

    if (!expectedOutput && !expectedCode) {
      // No check configured for this exercise — but still require the code
      // to actually have been changed from the starter template, or running
      // it unmodified (or empty) would instantly "pass" with zero effort.
      const tried = !!sandboxCode.trim() && sandboxCode.trim() !== (exercise.initialCode || '').trim();
      if (!tried) {
        setSandboxPassed(false);
        setSandboxOutput(`${output}\n\nWrite some code of your own before running it — there's nothing to check yet!`);
        return;
      }
      setSandboxPassed(true);
      onStudentScoreChange(10);
      setValidationResults(null);
      onSolved?.();
      setSandboxOutput(output);
      return;
    }

    setSandboxOutput(`${output}\n\nChecking your answer...`);
    const j = await judgeSandboxAnswer({ language: lang, exercise, code: sandboxCode, output });
    setValidationResults({ outputPassed: j.outputPassed, codePassed: j.codePassed });

    let finalOutput = output;
    if (j.passed) {
      setSandboxPassed(true);
      onStudentScoreChange(20);
      onSolved?.();
      if (j.feedback) finalOutput += `\n\n--- FEEDBACK ---\n✅ ${j.feedback}`;
    } else {
      setSandboxPassed(false);
      setFailedAttempts(prev => prev + 1);
      finalOutput += '\n\n--- TEST RESULTS ---';
      if (expectedOutput) finalOutput += `\n${j.outputPassed ? '✅' : '❌'} Console Output Validation`;
      if (expectedCode) finalOutput += `\n${j.codePassed ? '✅' : '❌'} Program Code Structure Validation`;
      if (j.feedback) finalOutput += `\n\n${j.feedback}`;
    }
    setSandboxOutput(finalOutput);
  };

  try {
    if (lang === 'python') {
      let output = '';
      let runClientFallback = false;

      try {
        const response = await apiFetch('/api/run-python', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: sandboxCode, inputs: inputValues }),
        });
        
        if (!response.ok) {
          runClientFallback = true;
        } else {
          const data = await response.json();
          output = data.output || '(Your code executed but produced no print output)';
          
          if (output.includes('Failed to start Python process: spawn python3 ENOENT') ||
              output.includes('Failed to start Python process') ||
              output.includes('spawn python3 ENOENT') ||
              output.includes('ENOENT') ||
              // Windows' Microsoft Store shortcut standing in for a missing Python.
              output.includes('Python was not found')) {
            runClientFallback = true;
          }
        }
      } catch (err) {
        console.warn('[Python API] Backend execution failed, using local browser fallback.', err);
        runClientFallback = true;
      }

      if (runClientFallback) {
        try {
          output = await runPythonClientSide(sandboxCode, inputValues);
        } catch (clientErr) {
          output = `Failed to run Python code: ${getErrorMessage(clientErr) || clientErr}`;
        }
      }

      await grade(output);
    } else if (lang === 'javascript') {
      const logs: string[] = [];
      const customConsole = {
        log: (...args: any[]) => logs.push(args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' ')),
        warn: (...args: any[]) => logs.push(args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' ')),
        error: (...args: any[]) => logs.push(args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' ')),
      };

      let inputIndex = 0;
      const customPrompt = (msg: string) => {
        const val = inputValues[inputIndex++];
        logs.push(`[Input Prompt: ${msg || 'Value required'}] -> ${val || ''}`);
        return val || '';
      };

      try {
        const runner = new Function('console', 'print', 'prompt', sandboxCode);
        runner(customConsole, customConsole.log, customPrompt);
        
        const output = logs.join('\n') || '(Your code executed but produced no print output)';
        await grade(output);
      } catch (e) {
        setSandboxOutput('Error: ' + getErrorMessage(e));
        setSandboxPassed(false);
        setValidationResults(null);
        setFailedAttempts(prev => prev + 1);
      }
    }
  } catch (e) {
    setSandboxOutput('Error: ' + getErrorMessage(e));
    setSandboxPassed(false);
    setFailedAttempts(prev => prev + 1);
  }
}
