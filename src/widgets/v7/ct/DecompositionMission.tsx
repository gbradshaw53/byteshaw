import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Scissors, CheckCircle2, AlertCircle, RefreshCw, ArrowRight } from 'lucide-react';
import { CTTab } from './types';

interface DecompositionMissionProps {
  studentName: string;
  selectedDecompIds: string[];
  decompFeedback: 'none' | 'success' | 'fail';
  handleToggleDecomp: (id: string) => void;
  handleVerifyDecomp: () => void;
  handleResetChallenge: (challenge: 'decomp' | 'pattern' | 'abstract' | 'logic' | 'debug' | 'binary') => void;
  setActiveTab: (tab: CTTab) => void;
}

const decompositionItems = [
  { id: 'decomp-1', text: '🔐 Secure User Login & Profiles', type: 'essential', desc: 'Allows users to sign in safely, hashes passwords, and saves profile settings.' },
  { id: 'decomp-2', text: '💾 Real-Time Message Database', type: 'essential', desc: 'Saves and loads messages instantly as soon as someone types and hits send.' },
  { id: 'decomp-3', text: '💬 Interactive Chat Feed UI Screen', type: 'essential', desc: 'The screen that actually displays bubbles, icons, and keyboard input.' },
  { id: 'decomp-4', text: '🔔 Push Notification Dispatcher', type: 'essential', desc: 'Pops up on user devices when they receive a message while off the app.' },
  { id: 'decomp-5', text: '🪐 Configure Mars Rover Drills', type: 'noise', desc: 'Controls speed parameters for planetary geological drills.' },
  { id: 'decomp-6', text: '🚀 Simulate Rocket Fluid Physics', type: 'noise', desc: 'Models liquid oxygen propellant flow inside a spacecraft combustion chamber.' },
  { id: 'decomp-7', text: '🍕 Knead Dough & Proof Yeast', type: 'noise', desc: 'Classic culinary baking instructions for standard sourdough crusts.' },
  { id: 'decomp-8', text: '🌿 Water Houseplants & Fertilize', type: 'noise', desc: 'Soil moisture routine to nurture domestic ferns and lilies.' }
];

export function DecompositionMission({
  studentName,
  selectedDecompIds,
  decompFeedback,
  handleToggleDecomp,
  handleVerifyDecomp,
  handleResetChallenge,
  setActiveTab
}: DecompositionMissionProps) {
  return (
    <motion.div
      key="decomposition-tab"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-2.5 text-indigo-600 dark:text-indigo-400">
          <Scissors className="w-6 h-6" />
          <h3 className="text-xl font-black tracking-tight">Mission 1: The Smartphone App Architect</h3>
        </div>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <strong>The Scenario:</strong> You are the Lead Software Architect at ChatWave. Your team has been hired to build a massive chat app like WhatsApp or Discord. The job is way too huge to write in one day!
          <br />
          <strong>Your Mission:</strong> Apply <strong>decomposition</strong> to select the <strong>4 essential sub-problems</strong> needed to build a chat application. Filter out the completely useless distractions!
        </p>
      </div>

      {/* App Architecture Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {decompositionItems.map(item => {
          const isSelected = selectedDecompIds.includes(item.id);
          return (
            <div
              key={item.id}
              onClick={() => handleToggleDecomp(item.id)}
              className={`border-2 rounded-xl p-4 md:p-5 transition-all cursor-pointer flex items-start gap-4 select-none ${
                isSelected 
                  ? 'bg-indigo-50/60 dark:bg-indigo-950/30 border-indigo-500 shadow-sm ring-1 ring-indigo-500/20' 
                  : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className={`w-6 h-6 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                isSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-950'
              }`}>
                {isSelected && <CheckCircle2 className="w-5 h-5 fill-indigo-600 text-white" />}
              </div>
              <div className="space-y-1.5">
                <span className={`text-base font-black leading-snug block ${isSelected ? 'text-indigo-950 dark:text-indigo-300' : 'text-gray-900 dark:text-slate-100'}`}>
                  {item.text}
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed block">
                  {item.desc}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Feedback Hub */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-slate-200 dark:border-slate-800">
        <div className="text-sm md:text-base font-bold text-slate-700 dark:text-slate-300">
          <span>Sub-systems Selected:</span>{' '}
          <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">{selectedDecompIds.length} of 4</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleResetChallenge('decomp')}
            className="p-3 border-2 border-gray-200 hover:bg-gray-100 dark:border-slate-800 dark:hover:bg-slate-800 rounded-xl text-gray-500 transition-all cursor-pointer flex items-center gap-1.5 font-bold"
            title="Reset Challenge"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="text-xs">Reset</span>
          </button>

          <button
            onClick={handleVerifyDecomp}
            disabled={selectedDecompIds.length === 0}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-30 disabled:pointer-events-none text-white text-sm font-black rounded-xl shadow-md transition-all cursor-pointer"
          >
            Verify Architecture
          </button>
        </div>
      </div>

      {/* Challenge State Alerts */}
      <AnimatePresence>
        {decompFeedback === 'success' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="p-5 bg-emerald-50 dark:bg-emerald-950/20 border-2 border-emerald-200 dark:border-emerald-800/40 rounded-2xl flex items-start gap-4">
            <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
            <div className="space-y-2 text-sm md:text-base text-slate-800 dark:text-slate-200">
              <strong className="text-emerald-900 dark:text-emerald-400 font-black text-lg block">🌟 Amazing Work, {studentName}!</strong>
              <p className="leading-relaxed">
                You successfully broke down the giant chat app project into four neat, clean sub-tasks: Login/Profiles, Message Database, UI Screens, and Push Notifications. By doing this, different software designers can work on separate parts at the exact same time!
              </p>
              <button
                onClick={() => setActiveTab('pattern')}
                className="mt-2 text-indigo-600 dark:text-indigo-400 hover:underline font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Proceed to Pattern Recognition Lab</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {decompFeedback === 'fail' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="p-5 bg-rose-50 dark:bg-rose-950/20 border-2 border-rose-200 dark:border-rose-800/40 rounded-2xl flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
            <div className="space-y-1.5 text-sm md:text-base text-slate-800 dark:text-slate-200">
              <strong className="text-rose-900 dark:text-rose-400 font-black text-lg block">Hmm, That's Not Quite Right</strong>
              <p className="leading-relaxed">
                Some of your selected cards have absolutely nothing to do with a smartphone chat application (like making pizza dough, watering ferns, or simulated space drills!), or you haven't found all 4 of the essential features. Read the descriptions carefully and try again!
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
