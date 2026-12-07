/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const stripPythonComments = (code: string): string => {
  return code
    .split('\n')
    .map(line => {
      const hashIndex = line.indexOf('#');
      if (hashIndex !== -1) {
        return line.substring(0, hashIndex);
      }
      return line;
    })
    .join('\n');
};

export const stripJsComments = (code: string): string => {
  const clean = code.replace(/\/\*[\s\S]*?\*\//g, '');
  return clean
    .split('\n')
    .map(line => {
      const slashIndex = line.indexOf('//');
      if (slashIndex !== -1) {
        return line.substring(0, slashIndex);
      }
      return line;
    })
    .join('\n');
};

export const findPythonInputs = (code: string): string[] => {
  const matches: string[] = [];
  const regex = /input\s*\(([^)]*)\)/g;
  let match;
  while ((match = regex.exec(code)) !== null) {
    const arg = match[1].trim();
    if (!arg) {
      matches.push("Enter value:");
    } else {
      const clean = arg.replace(/^['"]|['"]$/g, '');
      matches.push(clean || "Enter value:");
    }
  }
  return matches;
};

export const findJsInputs = (code: string): string[] => {
  const matches: string[] = [];
  const regex = /prompt\s*\(([^)]*)\)/g;
  let match;
  while ((match = regex.exec(code)) !== null) {
    const arg = match[1].trim();
    if (!arg) {
      matches.push("Enter value:");
    } else {
      const clean = arg.replace(/^['"]|['"]$/g, '');
      matches.push(clean || "Enter value:");
    }
  }
  return matches;
};

export const runPythonClientSide = (code: string, inputValues: string[]): Promise<string> => {
  return new Promise((resolve) => {
    const loadSkulpt = (): Promise<any> => {
      return new Promise((resolveLoad, rejectLoad) => {
        if (window.Sk) {
          resolveLoad(window.Sk);
          return;
        }
        
        const script1 = document.createElement('script');
        script1.src = '/vendor/skulpt/skulpt.min.js';
        script1.async = true;
        script1.onload = () => {
          const script2 = document.createElement('script');
          script2.src = '/vendor/skulpt/skulpt-stdlib.js';
          script2.async = true;
          script2.onload = () => {
            resolveLoad(window.Sk);
          };
          script2.onerror = () => rejectLoad(new Error('Failed to load Skulpt standard library.'));
          document.head.appendChild(script2);
        };
        script1.onerror = () => rejectLoad(new Error('Failed to load Skulpt compiler.'));
        document.head.appendChild(script1);
      });
    };

    loadSkulpt()
      .then((Sk) => {
        const logs: string[] = [];
        let inputIndex = 0;

        Sk.configure({
          output: (text: string) => {
            logs.push(text);
          },
          read: (x: string) => {
            if (Sk.builtinFiles === undefined || Sk.builtinFiles["files"][x] === undefined) {
              throw new Error(`File not found: '${x}'`);
            }
            return Sk.builtinFiles["files"][x];
          },
          // Same as the server's runner (aiPythonRoutes.ts): show the prompt
          // and then what was typed, like a real terminal ("Enter mark: 65").
          inputfunTakesPrompt: true,
          inputfun: (prompt?: string) => {
            const val = inputValues[inputIndex++] ?? '';
            logs.push((prompt || '') + val + '\n');
            return val;
          },
          __future__: Sk.python3,
        });

        Sk.misceval.asyncToPromise(() => {
          return Sk.importMainWithBody("<stdin>", false, code, true);
        })
        .then(() => {
          resolve(logs.join(''));
        })
        .catch((err: any) => {
          resolve(err.toString());
        });
      })
      .catch((err) => {
        resolve(`Client-Side Python Engine Error: ${err.message || err}`);
      });
  });
};

export const checkOutputMatches = (actual: string, expected: string): boolean => {
  if (!expected) return true;
  
  const cleanActual = actual.trim();
  const cleanExpected = expected.trim();
  
  // 1. Try case-insensitive RegExp matching (this supports actual regex patterns)
  try {
    const regex = new RegExp(cleanExpected, 'i');
    if (regex.test(cleanActual)) {
      return true;
    }
  } catch (e) {
    // If expected has invalid regex chars, we swallow and proceed to string matching
  }
  
  // 2. Normalize and check as substring / plain text (highly tolerant comparison)
  // Lowercase, remove extra whitespace/newlines, ignore trailing periods/punctuation
  const normalize = (str: string) => {
    return str
      .toLowerCase()
      .replace(/[\r\n]+/g, ' ')      // replace newlines with space
      .replace(/\s+/g, ' ')          // collapse multiple spaces
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, '') // remove punctuation
      .trim();
  };
  
  const normActual = normalize(cleanActual);
  const normExpected = normalize(cleanExpected);
  
  if (normActual.includes(normExpected) || normExpected.includes(normActual)) {
    return true;
  }
  
  return false;
};

export const checkCodeMatches = (code: string, expectedPattern: string): boolean => {
  if (!expectedPattern) return true;
  
  const cleanCode = code.trim();
  const cleanPattern = expectedPattern.trim();
  
  // 1. Try RegExp matching (supports regex patterns like 'def\s+factorial' or 'import\s+math')
  try {
    const regex = new RegExp(cleanPattern, 'i');
    if (regex.test(cleanCode)) {
      return true;
    }
  } catch (e) {
    // Ignore invalid regex and fallback to simple check
  }
  
  // 2. Fallback: normalize whitespace and do case-insensitive substring match
  const normCode = cleanCode.replace(/\s+/g, ' ').toLowerCase();
  const normPattern = cleanPattern.replace(/\s+/g, ' ').toLowerCase();
  
  return normCode.includes(normPattern);
};
