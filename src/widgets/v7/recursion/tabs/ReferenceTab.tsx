import React from 'react';
import { motion } from 'motion/react';

export const ReferenceTab: React.FC = () => {
  return (
    <motion.div
      key="reference"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.2 }}
    >
      <section id="reference" className="py-16 px-8">
        <h3 className="text-3xl font-black tracking-tight mb-8 flex items-center gap-4 text-slate-900 dark:text-white">
          <span className="text-teal-600 dark:text-teal-400 font-mono text-xl">06</span> — Quick Reference
        </h3>
        <div className="bg-slate-50 dark:bg-slate-900 p-8 rounded-lg border border-slate-200 dark:border-slate-800">
            <h4 className="font-semibold text-lg mb-4 text-slate-900 dark:text-white">Recursive Thinking Concepts</h4>
            <ul className="list-disc list-outside ml-5 space-y-4 text-slate-600 dark:text-slate-400">
                <li><strong>Base Case:</strong> The condition that stops the recursion. Without it, the function will call itself indefinitely, causing a stack overflow.</li>
                <li><strong>Recursive Step:</strong> The part of the function where it calls itself with a modified argument, moving towards the base case.</li>
                <li><strong>Call Stack:</strong> A data structure that keeps track of the active function calls. Each recursive call adds a new frame to the stack.</li>
                <li><strong>Return:</strong> Once the base case is reached, the function returns its value back up the call stack to the previous caller.</li>
                <li><strong>Memoization:</strong> A technique to optimize recursive algorithms by storing the results of expensive function calls and returning the cached result when the same inputs occur again.</li>
                <li><strong>Divide and Conquer:</strong> A strategy that breaks a complex problem into smaller, simpler subproblems of the same type, solves them recursively, and combines their solutions.</li>
            </ul>
        </div>
      </section>
    </motion.div>
  );
};
