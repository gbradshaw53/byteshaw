import React, { useState, useRef } from 'react';
import { 
  Code, Terminal, Bold, Italic, List, 
  Lightbulb, Eye, Edit3, HelpCircle
} from 'lucide-react';
import RichTextRenderer from '../formatRenderer';

interface TaskMarkdownEditorProps {
  value: string;
  onChange: (newValue: string) => void;
  label?: string;
  placeholder?: string;
  rows?: number;
  theme?: 'light' | 'dark';
}

export default function TaskMarkdownEditor({
  value,
  onChange,
  label = 'Instructions & Description',
  placeholder = 'Write task instructions using markdown or insert Python code blocks below...',
  rows = 5,
  theme = 'dark'
}: TaskMarkdownEditorProps) {
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [showHelper, setShowHelper] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertSnippet = (prefix: string, suffix: string = '', defaultText: string = '') => {
    const currentVal = value ?? '';
    const textarea = textareaRef.current;
    
    if (!textarea) {
      const insertion = `${prefix}${defaultText}${suffix}`;
      const newValue = currentVal ? `${currentVal}\n\n${insertion}` : insertion;
      onChange(newValue);
      return;
    }

    const start = textarea.selectionStart ?? currentVal.length;
    const end = textarea.selectionEnd ?? currentVal.length;
    const selected = currentVal.substring(start, end);
    const textToInsert = selected || defaultText;
    const insertion = `${prefix}${textToInsert}${suffix}`;
    
    const before = currentVal.substring(0, start);
    const after = currentVal.substring(end);
    const newValue = `${before}${insertion}${after}`;
    
    onChange(newValue);
    
    // Maintain focus and set cursor inside or right after inserted content
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        const cursorPosition = start + prefix.length + (selected ? selected.length : defaultText.length);
        textareaRef.current.setSelectionRange(cursorPosition, cursorPosition);
      }
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <label className={`text-[10px] font-black uppercase tracking-widest block ${
          theme === 'light' ? 'text-slate-700' : 'text-slate-300'
        }`}>
          {label}
        </label>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowHelper(v => !v)}
            className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 transition-all cursor-pointer ${
              showHelper
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title="View Markdown cheat sheet"
          >
            <HelpCircle className="w-3 h-3" />
            <span>Format Guide</span>
          </button>

          <div className="flex items-center bg-black/25 p-0.5 rounded-lg border border-slate-700/60 text-[10px] font-bold">
            <button
              type="button"
              onClick={() => setActiveTab('edit')}
              className={`flex items-center gap-1 px-2.5 py-0.5 rounded transition-all cursor-pointer ${
                activeTab === 'edit'
                  ? 'bg-blue-600 text-white font-black shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Edit3 className="w-3 h-3" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-1 px-2.5 py-0.5 rounded transition-all cursor-pointer ${
                activeTab === 'preview'
                  ? 'bg-blue-600 text-white font-black shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Eye className="w-3 h-3" />
              <span>Preview</span>
            </button>
          </div>
        </div>
      </div>

      {/* Formatting Quick-Action Toolbar */}
      {activeTab === 'edit' && (
        <div className={`flex items-center gap-1 p-1 rounded-xl border flex-wrap ${
          theme === 'light' ? 'bg-slate-100 border-slate-300' : 'bg-[#0B101E] border-slate-800'
        }`}>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insertSnippet('```python\n', '\n```', '# Example Python Code\nname = input("Enter name: ")\nprint(f"Hello {name}")')}
            className="px-2 py-1 bg-sky-500/10 hover:bg-sky-500/25 text-sky-400 border border-sky-500/20 rounded-lg text-[10px] font-black flex items-center gap-1 cursor-pointer transition-all active:scale-95"
            title="Insert Python Code Block (```python ... ```)"
          >
            <Code className="w-3 h-3 text-sky-400" />
            <span>Python Code</span>
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insertSnippet('```output\n', '\n```', 'Output:\nHello Alex')}
            className="px-2 py-1 bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/20 rounded-lg text-[10px] font-black flex items-center gap-1 cursor-pointer transition-all active:scale-95"
            title="Insert Expected Program Output Block (```output ... ```)"
          >
            <Terminal className="w-3 h-3 text-emerald-400" />
            <span>Expected Output</span>
          </button>

          <div className="w-px h-3.5 bg-slate-700 mx-0.5" />

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insertSnippet('**', '**', 'bold text')}
            className="px-1.5 py-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 text-[10px] font-bold cursor-pointer transition-all active:scale-95"
            title="Bold"
          >
            <Bold className="w-3 h-3" />
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insertSnippet('*', '*', 'italic text')}
            className="px-1.5 py-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 text-[10px] font-bold cursor-pointer transition-all active:scale-95"
            title="Italic"
          >
            <Italic className="w-3 h-3" />
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insertSnippet('`', '`', 'variable_name')}
            className="px-1.5 py-1 text-pink-400 hover:text-pink-300 rounded hover:bg-slate-800 text-[10px] font-mono font-bold cursor-pointer transition-all active:scale-95"
            title="Inline Code (`var`)"
          >
            `code`
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insertSnippet('- ', '\n', 'Step 1: Collect user input')}
            className="px-1.5 py-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 text-[10px] font-bold cursor-pointer transition-all active:scale-95"
            title="Bullet List"
          >
            <List className="w-3 h-3" />
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insertSnippet('> [!TIP]\n> ', '\n', 'Remember to cast numeric input using `int()` or `float()`.')}
            className="px-2 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-95"
            title="Tip / Callout Box"
          >
            <Lightbulb className="w-3 h-3 text-amber-400" />
            <span>Hint / Tip</span>
          </button>
        </div>
      )}

      {/* Format cheat sheet guide dropdown */}
      {showHelper && (
        <div className={`p-3 rounded-xl border text-[11px] space-y-1.5 ${
          theme === 'light' ? 'bg-amber-50/70 border-amber-200 text-slate-800' : 'bg-[#0B101E] border-amber-500/30 text-slate-300'
        }`}>
          <div className="font-bold text-amber-400 flex items-center gap-1">
            <Lightbulb className="w-3.5 h-3.5" /> Markdown & Python Formatting Guide:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] font-mono leading-relaxed">
            <div className="bg-black/20 p-2 rounded">
              <strong className="text-sky-300 block mb-0.5">Python Code Block:</strong>
              <code>```python<br/>age = int(input("Age: "))<br/>print(age * 2)<br/>```</code>
            </div>
            <div className="bg-black/20 p-2 rounded">
              <strong className="text-emerald-300 block mb-0.5">Expected Output:</strong>
              <code>```output<br/>Age: 15<br/>30<br/>```</code>
            </div>
            <div className="bg-black/20 p-2 rounded">
              <strong className="text-purple-300 block mb-0.5">Inline Code & Bold:</strong>
              <code>Use **`int(input())`** to read numbers</code>
            </div>
            <div className="bg-black/20 p-2 rounded">
              <strong className="text-amber-300 block mb-0.5">Callout / Note:</strong>
              <code>&gt; [!NOTE]<br/>&gt; Don't forget colon : after if</code>
            </div>
          </div>
        </div>
      )}

      {/* Main Editor Textarea or Live Preview */}
      {activeTab === 'edit' ? (
        <textarea
          ref={textareaRef}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          placeholder={placeholder}
          className={`w-full rounded-xl p-3 text-xs font-mono leading-relaxed transition-all border focus:outline-none focus:ring-2 focus:ring-blue-500/40 caret-blue-400 ${
            theme === 'light'
              ? 'bg-slate-50 text-slate-900 border-slate-300 placeholder-slate-400 focus:bg-white'
              : 'bg-[#1E293B] text-slate-100 border-slate-700 placeholder-slate-400 focus:border-blue-400'
          }`}
          style={{ color: theme === 'light' ? '#0f172a' : '#f8fafc', backgroundColor: theme === 'light' ? '#f8fafc' : '#1e293b', caretColor: theme === 'light' ? '#0f172a' : '#38bdf8' }}
        />
      ) : (
        <div
          className={`w-full rounded-xl p-4 min-h-[120px] text-xs leading-relaxed border ${
            theme === 'light'
              ? 'bg-white border-slate-300 text-slate-800 shadow-xs'
              : 'bg-[#0B101E] border-slate-700 text-slate-200'
          }`}
        >
          {value && value.trim() ? (
            <RichTextRenderer content={value} />
          ) : (
            <span className="text-slate-500 italic">No instructions written yet. Type some markdown in the Edit tab to preview.</span>
          )}
        </div>
      )}
    </div>
  );
}
