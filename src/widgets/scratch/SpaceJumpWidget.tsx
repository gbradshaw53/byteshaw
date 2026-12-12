import { useState } from 'react';
import { Rocket, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { TextInput } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';
import { SPACE_JUMP_LEVELS } from './spaceJump/content';
import { getSpaceJumpSoundMuted, setSpaceJumpSoundMuted } from './spaceJump/sounds';
import SpaceJumpActivity from './spaceJump/SpaceJumpActivity';
import { boolList, useSavedState } from './useSavedState';
import { FullWindowButton, frameClass, useFullWindow } from './FullWindow';
import { appConfirm } from '../../components/ui/siteDialog';

const fresh = () => SPACE_JUMP_LEVELS.map(() => false);

function View({ block }: WidgetViewProps) {
  const [cleared, setCleared] = useSavedState(`byteshaw:space-jump:${block.id}`, fresh, (v) => boolList(v, SPACE_JUMP_LEVELS.length));
  const [muted, setMuted] = useState(getSpaceJumpSoundMuted);
  const [full, setFull] = useFullWindow();
  const title = block.title || 'Robot Space Jump';
  const done = cleared.filter(Boolean).length;

  const toggleSound = () => {
    setSpaceJumpSoundMuted(!muted);
    setMuted(!muted);
  };

  return (
    <div className={frameClass(full)} role={full ? 'dialog' : undefined} aria-modal={full || undefined} aria-label={full ? title : undefined}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-card px-5 py-4">
        <div>
          <div className="kicker flex items-center gap-1.5"><Rocket size={14} /> Year 7 · Block coding game</div>
          <h3 className="m-0 text-xl">{title}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted" title="Kept on this device only">
            Stages cleared: <strong className="text-ink">{done} / {SPACE_JUMP_LEVELS.length}</strong>
          </span>
          <button type="button" onClick={toggleSound} className="btn btn-outline min-h-10 px-3 py-1.5 text-sm" aria-pressed={!muted}>
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />} Sound {muted ? 'off' : 'on'}
          </button>
          <FullWindowButton full={full} onChange={setFull} />
        </div>
      </div>

      <div className={`p-5 ${full ? 'mx-auto max-w-[1400px]' : ''}`}>
        <details className="mb-3 text-sm text-muted">
          <summary className="cursor-pointer font-bold text-ink">How to play ({SPACE_JUMP_LEVELS.length} stages)</summary>
          <p className="mt-1.5 mb-0 max-w-[70ch]">
            Jump blocks move the robot forward; Move left and Move right shift it sideways between three lanes. Land anywhere except the next platform and it
            falls into the void. Later stages have long runs of identical jumps: that’s your cue to use a Repeat block instead of tapping the same jump over and over.
          </p>
        </details>
        <SpaceJumpActivity cleared={cleared} onCleared={(i) => setCleared((prev) => prev.map((c, j) => c || j === i))} />
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            className="inline-flex min-h-9 items-center gap-1.5 text-xs font-bold text-muted hover:text-coral"
            onClick={async () => (await appConfirm('Clear your cleared stages and start again from stage 1?', { confirmLabel: 'Start again' })) && setCleared(fresh())}
          >
            <RotateCcw size={14} /> Start again
          </button>
        </div>
      </div>
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  return (
    <>
      <TextInput label="Title" value={block.title} placeholder="Robot Space Jump" onChange={(title) => onChange({ ...block, title })} />
      <p className="m-0 text-sm text-muted">The 30 stages are fixed. Pupils’ progress is kept only in their own browser.</p>
    </>
  );
}

export const spaceJumpWidget: WidgetDefinition = {
  type: 'space_platform_jump',
  label: 'Robot Space Jump',
  description: 'Year 7 block-coding game: sequence Jump, Move and Repeat blocks across 30 stages.',
  category: 'Block coding',
  icon: Rocket,
  create: () => ({ title: 'Robot Space Jump', content: '' }),
  View,
  Editor,
};
