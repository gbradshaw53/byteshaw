/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useRef, useState } from 'react';

// Runs a student's prep code in the browser with Skulpt (the same Python 3
// engine the GCSE Python widget uses, loaded once from the CDN and shared
// via window.Sk). Running is only for checking: nothing is saved or marked.

declare global { interface Window { Sk?: any } }

const SKULPT = '/vendor/skulpt/skulpt.min.js';
const SKULPT_LIB = '/vendor/skulpt/skulpt-stdlib.js';
const TIME_LIMIT_MS = 10000;

let loading: Promise<any> | null = null;
function loadSkulpt(): Promise<any> {
  if (window.Sk?.importMainWithBody) return Promise.resolve(window.Sk);
  if (loading) return loading;
  const add = (src: string) => new Promise<void>((ok, fail) => {
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = () => ok();
    s.onerror = () => fail(new Error('Could not load Python. Check your internet connection.'));
    document.head.appendChild(s);
  });
  loading = add(SKULPT).then(() => add(SKULPT_LIB)).then(() => window.Sk).catch((e) => { loading = null; throw e; });
  return loading;
}

export type RunLine = { kind: 'out' | 'in' | 'err' | 'info'; text: string };

/** Friendlier wording for the errors beginners hit most. */
function explain(message: string, code: string, line: number | null): string {
  const lines = code.split('\n');
  const here = line ? lines[line - 1] ?? '' : '';
  const prev = line && line > 1 ? (lines[line - 2] ?? '').replace(/#.*$/, '').trimEnd() : '';
  const indentOf = (s: string) => s.match(/^\s*/)![0].length;
  if (/IndentationError|expected an indented block/i.test(message)
    || (/bad input/i.test(message) && prev.endsWith(':') && indentOf(here) <= indentOf(prev))) {
    return 'The line after a line ending in a colon (:) must be indented: put 4 spaces before it.';
  }
  if (/bad input|SyntaxError/i.test(message)) {
    const ctrl = /^\s*(if|elif|else|for|while|def)\b/.test(here) && !here.replace(/#.*$/, '').trimEnd().endsWith(':');
    return ctrl ? 'This line needs a colon (:) at the end.' : 'Check that line for a missing colon (:), bracket or quote mark, or a typo like =< instead of <=.';
  }
  if (/NameError/i.test(message)) return 'A name is misspelt, or a variable is used before it is given a value.';
  if (/TypeError.*(str|concatenate)/i.test(message)) return 'You may be joining text and a number: use str() or an f-string.';
  if (/ValueError.*int/i.test(message)) return 'int() was given something that isn’t a whole number.';
  if (/TimeLimitError|time limit/i.test(message)) return 'It ran for too long: check for a loop that never ends.';
  return '';
}

export function usePrepPythonRun() {
  const [lines, setLines] = useState<RunLine[]>([]);
  const [running, setRunning] = useState(false);
  const [waitingPrompt, setWaitingPrompt] = useState<string | null>(null);
  const [errorLine, setErrorLine] = useState<number | null>(null);
  const resolver = useRef<((v: string) => void) | null>(null);
  const stopRef = useRef(false);

  const add = (kind: RunLine['kind'], text: string) => setLines((prev) => {
    // print() output arrives in chunks: keep it on the same line until a newline.
    const last = prev[prev.length - 1];
    if (kind === 'out' && last?.kind === 'out' && !last.text.endsWith('\n')) return [...prev.slice(0, -1), { kind, text: last.text + text }];
    return [...prev, { kind, text }];
  });

  const sendInput = useCallback((value: string) => {
    const r = resolver.current;
    if (!r) return;
    resolver.current = null;
    setWaitingPrompt(null);
    setLines((prev) => {
      const last = prev[prev.length - 1];
      // Show what was typed straight after the input() prompt.
      if (last?.kind === 'out' && !last.text.endsWith('\n')) return [...prev.slice(0, -1), { kind: 'out', text: last.text }, { kind: 'in', text: value + '\n' }];
      return [...prev, { kind: 'in', text: value + '\n' }];
    });
    r(value);
  }, []);

  const stop = useCallback(() => {
    stopRef.current = true;
    if (resolver.current) { const r = resolver.current; resolver.current = null; setWaitingPrompt(null); r(''); }
  }, []);

  const run = useCallback(async (code: string) => {
    if (running) return;
    setLines([]); setErrorLine(null); setRunning(true); stopRef.current = false;
    let Sk: any;
    try {
      add('info', 'Starting Python…\n');
      Sk = await loadSkulpt();
      setLines([]);
    } catch (e) {
      setLines([{ kind: 'err', text: e instanceof Error ? e.message : String(e) }]);
      setRunning(false);
      return;
    }
    let printed = false;
    let waited = 0;
    const started = Date.now();
    try {
      Sk.configure({
        output: (t: string) => { printed = true; add('out', t); },
        read: (f: string) => {
          if (Sk.builtinFiles?.files?.[f] !== undefined) return Sk.builtinFiles.files[f];
          throw new Error(`File not found: '${f}'`);
        },
        inputfunTakesPrompt: true,
        inputfun: (prompt?: string) => {
          if (prompt) { printed = true; add('out', prompt); }
          setWaitingPrompt(prompt || '');
          const askedAt = Date.now();
          return new Promise<string>((ok) => { resolver.current = (v) => { waited += Date.now() - askedAt; ok(v); }; });
        },
        __future__: Sk.python3,
        killableWhile: true,
        killableFor: true,
        yieldLimit: 100,
      });
      await Sk.misceval.asyncToPromise(
        () => Sk.importMainWithBody('<stdin>', false, code, true),
        {
          '*': () => {
            if (stopRef.current) throw new Error('Stopped.');
            // Time spent waiting for input() doesn't count.
            if (Date.now() - started - waited > TIME_LIMIT_MS) throw new Error('TimeLimitError: your program ran for over 10 seconds.');
          },
        },
      );
      add('info', printed ? '\n✓ Finished' : '✓ Finished (nothing was printed)');
    } catch (err: any) {
      const msg = err?.toString?.() || String(err);
      if (msg.includes('Stopped.')) { add('info', '\n■ Stopped'); }
      else {
        const line = (err?.traceback?.[0]?.lineno ?? err?.traceback?.[0]?.line ?? Number(msg.match(/on line (\d+)/i)?.[1])) || null;
        setErrorLine(line || null);
        const hint = explain(msg, code, line || null);
        add('err', `\n${msg.replace(/^(\w+Error): /, '$1: ')}${line ? ` (line ${line})` : ''}${hint ? `\n💡 ${hint}` : ''}`);
      }
    } finally {
      resolver.current = null;
      setWaitingPrompt(null);
      setRunning(false);
    }
  }, [running]);

  const clear = useCallback(() => { setLines([]); setErrorLine(null); }, []);

  return { lines, running, waitingPrompt, errorLine, run, stop, sendInput, clear };
}
