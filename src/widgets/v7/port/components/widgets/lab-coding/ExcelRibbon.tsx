import React from 'react';
import { Bold, Italic, AlignLeft, AlignCenter, AlignRight, Sigma } from 'lucide-react';

interface ExcelRibbonProps {
  onStyleChange: (style: { bold?: boolean; italic?: boolean; textAlign?: 'left' | 'center' | 'right' }) => void;
}

export const ExcelRibbon: React.FC<ExcelRibbonProps> = ({ onStyleChange }) => {
  return (
    <div className="bg-[#107c41] text-white p-2 flex gap-4">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => onStyleChange({ bold: true })} className="p-1 hover:bg-[#0e6b39] rounded"><Bold size={16}/></button>
        <button type="button" onClick={() => onStyleChange({ italic: true })} className="p-1 hover:bg-[#0e6b39] rounded"><Italic size={16}/></button>
      </div>
      <div className="flex items-center gap-2 border-l border-[#0e6b39] pl-4">
        <button type="button" onClick={() => onStyleChange({ textAlign: 'left' })} className="p-1 hover:bg-[#0e6b39] rounded"><AlignLeft size={16}/></button>
        <button type="button" onClick={() => onStyleChange({ textAlign: 'center' })} className="p-1 hover:bg-[#0e6b39] rounded"><AlignCenter size={16}/></button>
        <button type="button" onClick={() => onStyleChange({ textAlign: 'right' })} className="p-1 hover:bg-[#0e6b39] rounded"><AlignRight size={16}/></button>
      </div>
      <div className="flex items-center gap-2 border-l border-[#0e6b39] pl-4">
        <button type="button" onClick={() => console.log('SUM clicked')} className="p-1 hover:bg-[#0e6b39] rounded flex items-center gap-1 text-sm"><Sigma size={16}/> SUM</button>
      </div>
    </div>
  );
};
