/**
 * Ported from CompshawV7 (components/widgets/teacher-tools/BinaryConverterBlock.tsx).
 * Same data (block.binaryConverterData). Change for ByteShaw: every reader
 * can flip bits and type values to explore; in admin mode those changes are
 * also saved as the widget's starting value.
 */
import { useEffect, useState } from 'react';
import { Binary, RotateCcw } from 'lucide-react';
import type { BinaryConverterData } from '../../content/types';
import { TextInput } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

function bitsToDenary(bits: boolean[]): number {
  return bits.reduce((sum, bit, i) => sum + (bit ? 2 ** (bits.length - 1 - i) : 0), 0);
}

function denaryToBits(value: number, bitWidth: number): boolean[] {
  const max = 2 ** bitWidth - 1;
  const clamped = Math.max(0, Math.min(max, Math.round(value) || 0));
  return clamped.toString(2).padStart(bitWidth, '0').split('').map((c) => c === '1');
}

function normalise(data: BinaryConverterData | undefined): BinaryConverterData {
  const d = data ?? { title: 'Binary Converter', bitWidth: 8, bits: [] };
  const bitWidth = d.bitWidth === 16 ? 16 : 8;
  return { ...d, bitWidth, bits: d.bits?.length === bitWidth ? d.bits : new Array(bitWidth).fill(false) };
}

function View({ block, adminMode, onChange }: WidgetViewProps) {
  const saved = normalise(block.binaryConverterData);
  const [bits, setBitsState] = useState(saved.bits);
  useEffect(() => setBitsState(saved.bits), [block.binaryConverterData]); // eslint-disable-line react-hooks/exhaustive-deps

  const width = saved.bitWidth;
  const denary = bitsToDenary(bits);
  const hex = denary.toString(16).toUpperCase().padStart(width / 4, '0');

  const setBits = (next: boolean[], bitWidth: 8 | 16 = width) => {
    setBitsState(next);
    if (adminMode) onChange({ ...block, binaryConverterData: { ...saved, bitWidth, bits: next } });
  };

  const card = 'rounded-xl border border-line bg-surface p-3.5 text-center';
  const label = 'mb-1 block text-[10px] font-black tracking-wider text-muted uppercase';

  return (
    <div className="overflow-hidden rounded-[20px] border border-line bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-navy p-4 text-white">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15"><Binary size={18} /></span>
          <div>
            <span className="block text-xs font-black tracking-wide text-amber uppercase">Binary converter</span>
            <span className="text-sm font-bold">{saved.title || block.title || 'Binary ↔ Denary ↔ Hex'}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 rounded-lg bg-white/15 p-0.5">
            {([8, 16] as const).map((w) => (
              <button key={w} type="button" onClick={() => setBits(denaryToBits(denary, w), w)} className={`min-h-8 rounded-md px-2.5 py-1 text-[11px] font-bold ${width === w ? 'bg-white/25' : ''}`} disabled={!adminMode && width !== w} title={adminMode ? `Use ${w} bits` : undefined}>
                {w}-bit
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setBits(new Array(width).fill(false))} className="grid min-h-8 w-8 place-items-center rounded-xl bg-white/15 hover:bg-white/25" title="Clear all bits" aria-label="Clear all bits">
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      <div className="space-y-6 p-6">
        <div className="flex flex-wrap justify-center gap-4">
          {Array.from({ length: width / 4 }, (_, g) => (
            <div key={g} className="flex gap-1.5">
              {bits.slice(g * 4, g * 4 + 4).map((bit, i) => {
                const idx = g * 4 + i;
                return (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Bit worth ${2 ** (width - 1 - idx)}: ${bit ? 'on' : 'off'}`}
                      aria-pressed={bit}
                      onClick={() => setBits(bits.map((b, j) => (j === idx ? !b : b)))}
                      className={`grid h-10 w-10 place-items-center rounded-xl border-2 text-lg font-black transition hover:scale-105 sm:h-12 sm:w-12 ${
                        bit ? 'border-teal bg-teal text-white shadow-md' : 'border-line bg-surface text-muted'
                      }`}
                    >
                      {bit ? 1 : 0}
                    </button>
                    <span className="text-[9px] font-bold text-muted">{2 ** (width - 1 - idx)}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className={card}>
            <span className={label}>Binary</span>
            <span className="font-mono text-lg font-black break-all">{bits.map((b) => (b ? 1 : 0)).join('')}</span>
          </div>
          <label className={card}>
            <span className={label}>Denary</span>
            <input inputMode="numeric" value={denary} onChange={(e) => setBits(denaryToBits(Number(e.target.value.replace(/\D/g, '')), width))} className="w-full bg-transparent text-center font-mono text-lg font-black text-teal focus:outline-none" />
          </label>
          <label className={card}>
            <span className={label}>Hexadecimal</span>
            <input value={hex} onChange={(e) => { const c = e.target.value.replace(/[^0-9a-f]/gi, ''); setBits(denaryToBits(c ? parseInt(c, 16) : 0, width)); }} className="w-full bg-transparent text-center font-mono text-lg font-black text-amber-ink uppercase focus:outline-none" />
          </label>
        </div>
      </div>
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  const data = normalise(block.binaryConverterData);
  return (
    <>
      <TextInput label="Title" value={data.title ?? ''} onChange={(title) => onChange({ ...block, binaryConverterData: { ...data, title } })} />
      <p className="m-0 text-sm text-muted">Set the starting value and 8/16-bit width by clicking the bits in the widget below.</p>
    </>
  );
}

export const binaryConverterWidget: WidgetDefinition = {
  type: 'binary_converter',
  label: 'Binary converter',
  description: 'Flip bits and see denary and hex update (from Compshaw).',
  category: 'Interactive',
  icon: Binary,
  create: () => ({ title: '', content: '', binaryConverterData: { title: 'Binary ↔ Denary ↔ Hex', bitWidth: 8, bits: denaryToBits(41, 8) } }),
  View,
  Editor,
};
