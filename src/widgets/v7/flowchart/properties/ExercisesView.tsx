import React from 'react';
import { CheckCircle } from 'lucide-react';
import { TASKS } from './flowchartTemplates';

interface ExercisesViewProps {
  validationResult: Record<number, string>;
  handleValidateTask: (taskId: number) => void;
}

export const ExercisesView: React.FC<ExercisesViewProps> = ({
  validationResult,
  handleValidateTask,
}) => {
  return (
    <div className="text-xs text-slate-300 space-y-4">
      {TASKS.map((task) => {
        const res = validationResult[task.id];
        const isPass = res && res.startsWith('Pass!');

        return (
          <div
            key={task.id}
            className={`bg-slate-950 p-4 rounded-xl border transition-all ${
              isPass
                ? 'border-emerald-500/40 bg-emerald-950/10'
                : 'border-slate-800 hover:border-slate-700'
            }`}
          >
            <h4 className="font-bold text-slate-200 mb-1 flex items-center justify-between">
              <span>{task.title}</span>
              {isPass && <CheckCircle size={14} className="text-emerald-400 shrink-0" />}
            </h4>
            <p className="text-slate-500 text-[10px] leading-relaxed mb-3">{task.desc}</p>
            <button
              onClick={() => handleValidateTask(task.id)}
              className="w-full bg-slate-800 hover:bg-slate-700 active:bg-slate-800 text-[11px] py-1.5 rounded-lg font-bold text-white transition-colors border border-slate-800 cursor-pointer"
            >
              Validate Code Setup
            </button>
            {res && (
              <div
                className={`mt-2 p-2 rounded text-[10px] font-semibold leading-relaxed ${
                  isPass ? 'bg-emerald-950/50 text-emerald-300' : 'bg-rose-950/30 text-rose-300'
                }`}
              >
                {res}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
