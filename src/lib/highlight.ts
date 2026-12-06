import Prism from 'prismjs';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-csharp';
import type { CodeLang } from '../data/types';

// Exam-style pseudocode (OCR / Edexcel / AQA flavoured).
Prism.languages.pseudo = {
  comment: /\/\/.*/,
  string: /"[^"]*"/,
  keyword:
    /\b(?:procedure|endprocedure|function|endfunction|return|for|to|step|next|while|endwhile|do|until|if|then|else|elseif|endif|switch|case|endswitch|and|or|not)\b/i,
  function: /\b[A-Za-z_]\w*(?=\()/,
  number: /\b\d+(?:\.\d+)?\b/,
  operator: /←|<-|[<>]=?|[=+\-*/]/,
  punctuation: /[()[\],]/,
};

const GRAMMAR: Record<CodeLang, string> = {
  python: 'python',
  csharp: 'csharp',
  pseudo: 'pseudo',
};

/** Returns HTML (Prism token spans) for trusted, built-in code samples. */
export function highlight(code: string, lang: CodeLang): string {
  const name = GRAMMAR[lang];
  return Prism.highlight(code, Prism.languages[name], name);
}
