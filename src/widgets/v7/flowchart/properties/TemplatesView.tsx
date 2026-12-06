import React from 'react';
import { TEMPLATES } from './flowchartTemplates';
import { FlowchartData } from '../flowchartTypes';

interface TemplatesViewProps {
  loadTemplate: (templateData: FlowchartData) => void;
}

export const TemplatesView: React.FC<TemplatesViewProps> = ({ loadTemplate }) => {
  return (
    <div className="text-xs text-slate-300 space-y-4">
      {TEMPLATES.map((template) => (
        <div
          key={template.id}
          className="bg-slate-950 p-4 rounded-xl border border-slate-800 hover:border-slate-700 transition-all space-y-3"
        >
          <div>
            <h4 className="font-bold text-white text-xs">{template.title}</h4>
            <p className="text-slate-400 text-[10px] mt-0.5 leading-relaxed">{template.description}</p>
          </div>
          <button
            onClick={() => loadTemplate(template.data)}
            className="w-full bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-800 text-cyan-300 text-xs font-bold py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            Load Template
          </button>
        </div>
      ))}
    </div>
  );
};
