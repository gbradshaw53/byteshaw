import React from 'react';
import { motion } from 'motion/react';
import { Board } from '../types';
import { ALGORITHMS } from '../constants';

interface BigIdeaTabProps {
  board: Board;
}

export const BigIdeaTab: React.FC<BigIdeaTabProps> = ({ board }) => {
  return (
    <motion.div
      key="big-idea"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.2 }}
    >
      {/* Intro section */}
      <section className="py-12 px-8 flex flex-col md:flex-row items-center justify-between gap-8 border-b border-slate-200/60 dark:border-slate-800/60">
        <div className="max-w-xl">
          <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-6 text-slate-900 dark:text-white leading-tight">A function calling itself...</h2>
          <p className="text-base md:text-lg text-slate-600 dark:text-slate-400">
            Recursion might feel like a loop that never ends, but it's actually a structured approach to solving complex problems by breaking them down into smaller, simpler versions of the same problem.
          </p>
        </div>
        <div className="relative w-40 h-40 flex-shrink-0">
          <div className="absolute top-0 left-0 w-28 h-36 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm"></div>
          <div className="absolute top-3 left-3 w-28 h-36 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-md"></div>
          <div className="absolute top-6 left-6 w-28 h-36 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-lg"></div>
        </div>
      </section>

      <section id="big-idea" className="py-16 px-8">
        <h3 className="text-3xl font-black tracking-tight mb-8 flex items-center gap-4 text-slate-900 dark:text-white">
          <span className="text-teal-600 dark:text-teal-400 font-mono text-xl">01</span> — The big idea
        </h3>
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <p className="mb-4">Every recursive function needs two things:</p>
            <ul className="list-disc list-inside mb-6 text-slate-600 dark:text-slate-400 space-y-2">
              <li><strong className="text-slate-900 dark:text-slate-100">Base case:</strong> When to stop.</li>
              <li><strong className="text-slate-900 dark:text-slate-100">Recursive case:</strong> Calling itself with a smaller input.</li>
            </ul>
            <div className="bg-slate-100 dark:bg-slate-950 p-6 rounded-lg font-mono text-sm shadow-inner border border-slate-200 dark:border-slate-800 overflow-x-auto">
              <pre className="text-zinc-900 dark:text-zinc-100 min-w-max">
                {ALGORITHMS.find(a => a.name === 'Factorial')!.code[board]}
              </pre>
            </div>
          </div>
          <div className="bg-neutral-50 dark:bg-slate-950 p-8 rounded-lg border border-slate-200 dark:border-slate-800">
             <div className="border border-violet-500 p-4">Factorial(4)
               <div className="border border-violet-500 p-4 ml-4">Factorial(3)
                 <div className="border border-violet-500 p-4 ml-4">Factorial(2)
                   <div className="border border-teal-500 p-4 ml-4 font-bold text-teal-800 dark:text-teal-200">Base Case Factorial(1) = 1</div>
                   × 2
                 </div>
                 × 3
               </div>
               × 4 = 24
             </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
};
