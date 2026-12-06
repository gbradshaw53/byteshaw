import { useMemo, useState } from 'react';
import { Code2, Play } from 'lucide-react';
import type { CodeData, CodeLanguage } from '../../content/types';
import { highlight } from '../../lib/highlight';
import { Select, TextArea, TextInput } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

const LANGUAGES: { value: CodeLanguage; label: string }[] = [
  { value: 'python', label: 'Python' },
  { value: 'csharp', label: 'C#' },
  { value: 'pseudo', label: 'Pseudocode' },
];

const DEFAULT: CodeData = { language: 'python', code: 'name = input("What is your name? ")\nprint("Hello, " + name)', output: 'What is your name? Ada\nHello, Ada', fileName: 'hello.py' };

function View({ block }: WidgetViewProps) {
  const data = block.codeData ?? DEFAULT;
  const [output, setOutput] = useState('');
  const html = useMemo(() => highlight(data.code, data.language), [data.code, data.language]);

  return (
    <div>
      {block.title && <h3 className="mt-0 mb-3 text-xl">{block.title}</h3>}
      <div className="code-panel overflow-hidden rounded-[18px] border border-code-line bg-code text-[#e6eef8]">
        <div className="flex items-center justify-between gap-2 border-b border-white/[.12] px-4 py-2.5">
          <span className="font-mono text-xs text-[#9fb0c8]">
            {data.fileName || LANGUAGES.find((l) => l.value === data.language)?.label}
          </span>
          {data.output && (
            <button type="button" onClick={() => setOutput(data.output)} className="flex min-h-9 items-center gap-1.5 rounded-full bg-amber px-3.5 py-1.5 text-sm font-extrabold text-[#1a1400]">
              <Play size={13} fill="currentColor" /> Run code
            </button>
          )}
        </div>
        <pre className="m-0 overflow-auto p-4 font-mono text-[13px] leading-[1.65]" dangerouslySetInnerHTML={{ __html: html }} />
        {output && (
          <div className="border-t border-white/[.12] px-4 py-3 font-mono text-[13px] whitespace-pre-wrap text-[#a8e07a]" aria-live="polite">
            {output}
          </div>
        )}
      </div>
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  const data = block.codeData ?? DEFAULT;
  const set = (patch: Partial<CodeData>) => onChange({ ...block, codeData: { ...data, ...patch } });
  return (
    <>
      <TextInput label="Title (optional)" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <div className="grid gap-2 sm:grid-cols-2">
        <Select label="Language" value={data.language} options={LANGUAGES} onChange={(language) => set({ language })} />
        <TextInput label="File name (optional)" value={data.fileName ?? ''} onChange={(fileName) => set({ fileName })} />
      </div>
      <TextArea label="Code" mono rows={10} value={data.code} onChange={(code) => set({ code })} />
      <TextArea
        label="Output shown when “Run code” is pressed"
        mono
        rows={4}
        value={data.output}
        onChange={(output) => set({ output })}
        hint="ByteShaw doesn't run the code — type what it would print. Leave blank to hide the Run button."
      />
    </>
  );
}

export const codeWidget: WidgetDefinition = {
  type: 'code',
  label: 'Code sample',
  description: 'Colour-coded Python, C# or pseudocode with a Run button.',
  category: 'Learning',
  icon: Code2,
  create: () => ({ title: '', content: '', codeData: { ...DEFAULT } }),
  View,
  Editor,
};
