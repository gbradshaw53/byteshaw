import React, { useState, useMemo } from 'react';
import { 
  Search, BookOpen, Code, Copy, Check, Plus, 
  Sparkles, X, ChevronRight, Hash, Terminal,
  Lightbulb, ArrowRight, CornerDownLeft
} from 'lucide-react';

import { GCSE_PYTHON_COMMANDS } from './pythonCommandGuideData';


interface PythonCommandGuideProps {
  theme?: 'dark' | 'light';
  isOpen: boolean;
  onClose: () => void;
  onInsertCode?: (snippet: string) => void;
  showToast?: (text: string, type?: 'success' | 'error' | 'info') => void;
}

export default function PythonCommandGuide({
  theme = 'dark',
  isOpen,
  onClose,
  onInsertCode,
  showToast
}: PythonCommandGuideProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = [
    { id: 'all', label: 'All (16)' },
    { id: 'io', label: '💬 Input & Output' },
    { id: 'vars_math', label: '🔢 Maths & Random' },
    { id: 'selection', label: '🔀 If / Else' },
    { id: 'loops', label: '🔁 For & While Loops' },
    { id: 'strings', label: '🔤 Strings' },
    { id: 'lists', label: '📋 Lists & 2D Arrays' },
    { id: 'functions', label: '⚡ Functions' },
    { id: 'files', label: '📁 File Handling' }
  ];

  const filteredCommands = useMemo(() => {
    return GCSE_PYTHON_COMMANDS.filter((cmd) => {
      const matchesCat = activeCategory === 'all' || cmd.category === activeCategory;
      if (!matchesCat) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        cmd.title.toLowerCase().includes(q) ||
        cmd.syntax.toLowerCase().includes(q) ||
        cmd.description.toLowerCase().includes(q) ||
        cmd.example.toLowerCase().includes(q) ||
        (cmd.examTip && cmd.examTip.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, searchQuery]);

  const handleCopy = (snippet: string, id: string) => {
    navigator.clipboard.writeText(snippet);
    setCopiedId(id);
    if (showToast) showToast('Code snippet copied to clipboard!', 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleInsert = (snippet: string) => {
    if (onInsertCode) {
      onInsertCode(snippet);
      if (showToast) showToast('Inserted snippet into Python editor!', 'success');
    }
  };

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[100020] bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className={`w-full max-w-2xl h-full flex flex-col shadow-2xl transition-all ${
        theme === 'light' ? 'bg-white text-slate-900 border-l border-slate-200' : 'bg-[#0B111E] text-white border-l border-[#243044]'
      }`}>
        {/* Top Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between gap-4 ${
          theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-[#0F172A] border-[#243044]'
        }`}>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/20 text-blue-400 rounded-xl border border-blue-500/30">
              <BookOpen className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-black">GCSE Python Command Guide</h3>
                <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[9px] font-black rounded uppercase">
                  OCR / AQA Reference
                </span>
              </div>
              <p className={`text-xs ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'} mt-0.5`}>
                Search, copy, or insert core GCSE commands and syntax straight into your code.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              theme === 'light'
                ? 'bg-slate-200 hover:bg-slate-300 text-slate-700 border-slate-300'
                : 'bg-[#182236] hover:bg-[#243044] text-slate-300 hover:text-white border-[#243044]'
            }`}
            title="Close Reference Guide (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Bar & Categories */}
        <div className={`p-4 border-b space-y-3 shrink-0 ${
          theme === 'light' ? 'bg-slate-100/60 border-slate-200' : 'bg-[#0E1626] border-[#243044]'
        }`}>
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Python commands (e.g. random, slice, if, for, float, 2D array)..."
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs font-medium border focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${
                theme === 'light'
                  ? 'bg-white text-slate-900 border-slate-300 placeholder-slate-400'
                  : 'bg-[#1E293B] text-white border-slate-700 placeholder-slate-400'
              }`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1 text-[11px] font-bold rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-blue-600 text-white shadow-xs font-black'
                    : theme === 'light'
                      ? 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
                      : 'bg-[#182236] text-slate-400 hover:text-white border border-[#243044]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Command Cards List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 no-scrollbar">
          {filteredCommands.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <Search className="w-10 h-10 mx-auto text-slate-500 opacity-50" />
              <h4 className="text-sm font-bold">No commands matched "{searchQuery}"</h4>
              <p className="text-xs text-slate-400">Try searching for keywords like "loop", "file", "int", "f-string", or "list".</p>
            </div>
          ) : (
            filteredCommands.map((cmd) => (
              <div
                key={cmd.id}
                className={`rounded-2xl border transition-all overflow-hidden shadow-xs ${
                  theme === 'light'
                    ? 'bg-white border-slate-200 hover:border-blue-300'
                    : 'bg-[#121A2B]/80 border-[#243044] hover:border-blue-500/50'
                }`}
              >
                {/* Card Header */}
                <div className={`px-4 py-3 border-b flex items-center justify-between gap-3 flex-wrap ${
                  theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-[#0F172A] border-[#243044]'
                }`}>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {cmd.categoryLabel}
                    </span>
                    <h4 className={`text-xs sm:text-sm font-black ${
                      theme === 'light' ? 'text-slate-900' : 'text-white'
                    }`}>
                      {cmd.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {onInsertCode && (
                      <button
                        type="button"
                        onClick={() => handleInsert(cmd.example)}
                        className="px-2.5 py-1 bg-blue-600/15 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/30 text-[11px] font-black rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                        title="Insert example snippet into your code editor"
                      >
                        <CornerDownLeft className="w-3 h-3" />
                        <span>Insert</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopy(cmd.example, cmd.id)}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border transition-all flex items-center gap-1 cursor-pointer ${
                        copiedId === cmd.id
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : theme === 'light'
                            ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                            : 'bg-[#182236] hover:bg-[#243044] text-slate-300 hover:text-white border-[#243044]'
                      }`}
                      title="Copy code snippet"
                    >
                      {copiedId === cmd.id ? (
                        <>
                          <Check className="w-3 h-3 text-white" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 space-y-3">
                  <p className={`text-xs leading-relaxed ${
                    theme === 'light' ? 'text-slate-600' : 'text-slate-300'
                  }`}>
                    {cmd.description}
                  </p>

                  {/* Syntax box */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">
                      Syntax
                    </span>
                    <div className="p-2 rounded-lg bg-[#050812] border border-slate-800 font-mono text-xs text-amber-300 overflow-x-auto">
                      <code>{cmd.syntax}</code>
                    </div>
                  </div>

                  {/* Example Code Box */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">
                      Working Example
                    </span>
                    <div className="p-3 rounded-xl bg-[#050812] border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto leading-relaxed whitespace-pre">
                      <code>{cmd.example}</code>
                    </div>
                  </div>

                  {/* Expected Output */}
                  {cmd.expectedOutput && (
                    <div className="p-2.5 rounded-lg bg-black/40 border border-slate-800/80 font-mono text-[11px] text-slate-300">
                      <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-0.5">
                        Expected Output:
                      </span>
                      <div className="text-slate-200 whitespace-pre">{cmd.expectedOutput}</div>
                    </div>
                  )}

                  {/* Exam Board Tip */}
                  {cmd.examTip && (
                    <div className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <div className="leading-snug">
                        <strong className="font-black text-amber-400 mr-1">GCSE Exam Tip:</strong>
                        <span>{cmd.examTip}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className={`px-6 py-3 border-t text-center text-xs font-bold ${
          theme === 'light' ? 'bg-slate-50 border-slate-200 text-slate-500' : 'bg-[#0F172A] border-[#243044] text-slate-400'
        }`}>
          💡 Pro-tip: You can click <strong className="text-blue-400">"Insert"</strong> on any card to place the snippet directly into your code!
        </div>
      </div>
    </div>
  );
}
