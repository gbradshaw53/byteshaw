import { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import SortVisualiser from '../../components/home/SortVisualiser';
import { TextInput } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

const DEFAULT_VALUES = [34, 12, 56, 9, 23];

function View({ block }: WidgetViewProps) {
  const data = block.bubbleSortData;
  const values = data?.values && data.values.length >= 2 ? data.values : DEFAULT_VALUES;
  return (
    <div className="rounded-[20px] bg-surface p-5">
      <h3 className="mt-0 mb-1 text-xl">{data?.title || block.title || 'Bubble sort'}</h3>
      <p className="m-0 text-muted">Press “Next step” to watch each comparison and swap.</p>
      {/* key: start again from step 1 whenever the numbers change */}
      <SortVisualiser key={values.join(',')} values={values} />
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  const data = block.bubbleSortData ?? { title: 'Bubble sort', values: DEFAULT_VALUES };
  const [text, setText] = useState((data.values ?? DEFAULT_VALUES).join(', '));
  useEffect(() => setText((data.values ?? DEFAULT_VALUES).join(', ')), [block.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const parsed = text.split(/[\s,]+/).filter(Boolean).map(Number);
  const valid = parsed.length >= 2 && parsed.length <= 10 && parsed.every((n) => Number.isInteger(n) && Math.abs(n) <= 999);

  return (
    <>
      <TextInput label="Title" value={data.title} onChange={(title) => onChange({ ...block, bubbleSortData: { ...data, title } })} />
      <TextInput
        label="Numbers to sort"
        value={text}
        onChange={(v) => {
          setText(v);
          const nums = v.split(/[\s,]+/).filter(Boolean).map(Number);
          if (nums.length >= 2 && nums.length <= 10 && nums.every((n) => Number.isInteger(n) && Math.abs(n) <= 999)) {
            onChange({ ...block, bubbleSortData: { ...data, values: nums } });
          }
        }}
        hint={valid ? '2 to 10 whole numbers, separated by commas.' : 'Use 2 to 10 whole numbers (up to 999), separated by commas.'}
      />
    </>
  );
}

export const bubbleSortWidget: WidgetDefinition = {
  type: 'bubble_sort',
  label: 'Bubble-sort visualiser',
  description: 'Step through bubble sort on your own numbers.',
  category: 'Interactive',
  icon: BarChart3,
  create: () => ({ title: '', content: '', bubbleSortData: { title: 'Bubble sort', values: [...DEFAULT_VALUES] } }),
  View,
  Editor,
};
