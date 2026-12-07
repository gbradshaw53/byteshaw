import React from 'react';
import { useAiPrompterData } from './useAiPrompterData';

interface Props {
  data: ReturnType<typeof useAiPrompterData>;
}

const CARDS = [
  {
    id: 'card1',
    strongLabel: 'Strong ✓',
    vague: '"Make me a story."',
    strong: '"Write a 200-word adventure story for a Year 7 reader, about a robot exploring an abandoned space station, with a twist ending."',
    vagueNote: 'Too generic — Copilot has to guess length and topic',
    strongNote: 'Includes task + context + format + constraints',
  },
  {
    id: 'card2',
    strongLabel: 'Strong ✓',
    vague: '"Help with my homework."',
    strong: '"I\'m stuck on adding fractions. Explain how to add 2/5 and 1/3 step by step, using a simple worked example."',
    vagueNote: 'Does not state topic, year level, or question',
    strongNote: 'Names the exact topic and asks for a worked example',
  },
  {
    id: 'card3',
    strongLabel: 'Strong & Verified ✓',
    vague: '"Tell me about computers."',
    strong: '"Give me 5 key facts about CPU registers for a Year 7 computer science revision poster. Include technical terms I can verify on BBC Bitesize."',
    vagueNote: 'Risks generic, overcomplicated or unverified facts',
    strongNote: 'Adds source verification constraint + subject context',
  },
];

export function CompareTab({ data }: Props) {
  const { flippedCards, toggleFlip } = data;

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      <div className="text-center space-y-1">
        <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Step 3</span>
        <h3 className="text-lg font-black text-slate-900 dark:text-white">Spot the Difference</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">Click any card to flip between a vague prompt and a strong, source-aware prompt.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {CARDS.map((card) => {
          const isFlipped = !!flippedCards[card.id];
          return (
            <div
              key={card.id}
              onClick={() => toggleFlip(card.id)}
              className="bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl p-5 min-h-[220px] flex flex-col justify-between cursor-pointer transition-all hover:shadow-xl hover:border-violet-400 relative overflow-hidden"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider ${
                    isFlipped ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300' : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                  }`}>
                    {isFlipped ? card.strongLabel : 'Vague ✗'}
                  </span>
                  <span className="text-[11px] text-slate-400 font-bold">Click to flip 🔄</span>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                  {isFlipped ? card.strong : card.vague}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 italic">
                {isFlipped ? card.strongNote : card.vagueNote}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
