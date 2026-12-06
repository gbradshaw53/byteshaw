import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { BlockType } from '../../content/types';
import WidgetPicker from './WidgetPicker';

export default function AddWidgetButton({ onAdd, prominent }: { onAdd: (type: BlockType) => void; prominent?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`flex justify-center ${prominent ? 'py-4' : 'py-1'}`}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          prominent
            ? 'btn btn-teal'
            : 'flex min-h-8 items-center gap-1 rounded-full border border-dashed border-teal/60 bg-page px-3 py-1 text-xs font-bold text-teal opacity-60 hover:opacity-100 focus:opacity-100'
        }
      >
        <Plus size={prominent ? 18 : 14} /> Add widget
      </button>
      {open && (
        <WidgetPicker
          onClose={() => setOpen(false)}
          onPick={(type) => {
            setOpen(false);
            onAdd(type);
          }}
        />
      )}
    </div>
  );
}
