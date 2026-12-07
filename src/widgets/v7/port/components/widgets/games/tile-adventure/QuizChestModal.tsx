/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { CsQuizQuestion, AdventureItem } from "./types";
import { HelpCircle, CheckCircle2, XCircle, Award, Sparkles, X, Lightbulb } from "lucide-react";

interface QuizChestModalProps {
  isOpen: boolean;
  onClose: () => void;
  chestId: string;
  question: CsQuizQuestion;
  reward: AdventureItem;
  onSolved: (chestId: string, reward: AdventureItem, xp: number, coins: number) => void;
}

export const QuizChestModal: React.FC<QuizChestModalProps> = ({
  isOpen,
  onClose,
  chestId,
  question,
  reward,
  onSolved
}) => {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);

  if (!isOpen) return null;

  const isCorrect = selectedOption === question.correctOptionIndex;

  const handleConfirm = () => {
    if (selectedOption === null) return;
    setIsSubmitted(true);
  };

  const handleClaimReward = () => {
    if (isCorrect) {
      onSolved(chestId, reward, question.xpReward, question.coinReward);
    } else {
      onClose();
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100005] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-amber-500/60 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-slate-900 p-4 border-b border-amber-500/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-xl">
              🎁
            </div>
            <div>
              <h3 className="text-base font-bold text-amber-300 flex items-center gap-2">
                Pioneer Cipher Chest
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-400/30">
                  {question.topic}
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Solve this GCSE CS challenge to crack the lock and claim the reward.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {/* Question Text */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <span className="text-xs font-semibold text-amber-400">QUESTION:</span>
            <p className="text-sm text-white font-medium leading-relaxed">
              {question.question}
            </p>
            {question.codeSnippet && (
              <pre className="mt-2 p-3 bg-slate-900 rounded-lg text-xs font-mono text-emerald-300 border border-slate-800 overflow-x-auto">
                {question.codeSnippet}
              </pre>
            )}
          </div>

          {/* Pioneer Hint Toggle */}
          <div className="bg-slate-950/60 border border-indigo-900/50 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-indigo-300 font-semibold">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                <span>Pioneer Mentor Hint ({question.pioneerHint.mentorName})</span>
              </div>
              <button
                onClick={() => setShowHint(!showHint)}
                className="text-[11px] text-indigo-400 hover:text-indigo-200 font-bold underline"
              >
                {showHint ? "Hide Hint" : "Consult Mentor"}
              </button>
            </div>

            {showHint && (
              <div className="mt-2.5 pt-2 border-t border-indigo-900/40 flex items-start gap-2.5 text-xs text-indigo-200 animate-fadeIn">
                <span className="text-xl">{question.pioneerHint.mentorAvatar}</span>
                <p className="italic">"{question.pioneerHint.hintText}"</p>
              </div>
            )}
          </div>

          {/* Options */}
          <div className="space-y-2">
            {question.options.map((option, idx) => {
              const isChosen = selectedOption === idx;
              let btnStyle = "bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-200";

              if (isSubmitted) {
                if (idx === question.correctOptionIndex) {
                  btnStyle = "bg-emerald-950/80 border-emerald-500 text-emerald-200 ring-2 ring-emerald-500/40";
                } else if (isChosen && !isCorrect) {
                  btnStyle = "bg-rose-950/80 border-rose-500 text-rose-200 ring-2 ring-rose-500/40";
                } else {
                  btnStyle = "bg-slate-950/40 border-slate-900 text-slate-500 opacity-60";
                }
              } else if (isChosen) {
                btnStyle = "bg-amber-950/60 border-amber-400 text-amber-200 ring-2 ring-amber-400/40";
              }

              return (
                <button
                  key={idx}
                  disabled={isSubmitted}
                  onClick={() => setSelectedOption(idx)}
                  className={`w-full text-left p-3 rounded-xl border text-xs font-medium transition-all flex items-center justify-between ${btnStyle}`}
                >
                  <span>{option}</span>
                  {isSubmitted && idx === question.correctOptionIndex && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 ml-2" />
                  )}
                  {isSubmitted && isChosen && !isCorrect && (
                    <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0 ml-2" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback Card */}
          {isSubmitted && (
            <div
              className={`p-4 rounded-xl border animate-fadeIn ${
                isCorrect
                  ? "bg-emerald-950/80 border-emerald-500 text-emerald-200"
                  : "bg-rose-950/80 border-rose-500 text-rose-200"
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm mb-1">
                {isCorrect ? (
                  <>
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    Correct! Cipher Cracked!
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-400" />
                    Incorrect Cipher Key
                  </>
                )}
              </div>
              <p className="text-xs leading-relaxed opacity-90">{question.explanation}</p>

              {/* Reward Preview if correct */}
              {isCorrect && (
                <div className="mt-3 pt-3 border-t border-emerald-700/50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{reward.icon}</span>
                    <div>
                      <span className="text-xs font-bold text-white block">{reward.name}</span>
                      <span className="text-[10px] text-emerald-300 capitalize">{reward.rarity} {reward.type}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-amber-300">+{question.xpReward} XP</span>
                    <span className="text-[10px] text-yellow-400 block">+{question.coinReward} Coins</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Reward: <strong className="text-amber-300">{reward.name}</strong>
          </span>
          <div>
            {!isSubmitted ? (
              <button
                disabled={selectedOption === null}
                onClick={handleConfirm}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-amber-600/30"
              >
                Submit Answer
              </button>
            ) : (
              <button
                onClick={handleClaimReward}
                className={`px-4 py-2 text-white rounded-xl text-xs font-bold transition-all shadow-lg ${
                  isCorrect
                    ? "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30"
                    : "bg-slate-800 hover:bg-slate-700"
                }`}
              >
                {isCorrect ? "Claim Loot & Continue" : "Close Chest"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
