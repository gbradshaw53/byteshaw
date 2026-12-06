import { useState } from 'react';
import { Play, Youtube } from 'lucide-react';
import { TextInput } from '../shared/fields';
import type { WidgetDefinition, WidgetEditorProps, WidgetViewProps } from '../types';

/** Accepts a YouTube link (watch, youtu.be, shorts, embed) or a bare 11-character id. */
export function parseYoutubeId(input: string): string {
  const s = input.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = /(?:youtu\.be\/|v=|\/embed\/|\/shorts\/)([\w-]{11})/.exec(s);
  return m ? m[1] : '';
}

function View({ block }: WidgetViewProps) {
  const id = block.youtubeId && /^[\w-]{11}$/.test(block.youtubeId) ? block.youtubeId : '';
  // UK data protection: nothing loads from YouTube until the visitor chooses to play.
  const [playing, setPlaying] = useState(false);
  return (
    <div>
      {block.title && <h3 className="mt-0 mb-3 text-xl">{block.title}</h3>}
      {id ? (
        <div className="aspect-video overflow-hidden rounded-2xl border border-line bg-black">
          {playing ? (
            <iframe
              className="h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
              title={block.title || 'YouTube video'}
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="grid h-full w-full place-items-center content-center gap-3 bg-navy p-4 text-center text-white"
            >
              <span className="grid size-16 place-items-center rounded-full bg-coral shadow-[0_5px_0_rgba(0,0,0,0.3)]" aria-hidden>
                <Play size={30} fill="currentColor" />
              </span>
              <span className="font-extrabold">Play video{block.title ? `: ${block.title}` : ''}</span>
              <span className="text-sm text-white/75">The video loads from YouTube when you press play.</span>
            </button>
          )}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-line p-6 text-center text-muted">No video yet — paste a YouTube link in Edit.</p>
      )}
    </div>
  );
}

function Editor({ block, onChange }: WidgetEditorProps) {
  return (
    <>
      <TextInput label="Title (optional)" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <TextInput
        label="YouTube link"
        value={block.youtubeId ?? ''}
        onChange={(v) => onChange({ ...block, youtubeId: parseYoutubeId(v) || v.trim() })}
        hint={block.youtubeId && !/^[\w-]{11}$/.test(block.youtubeId) ? 'That doesn’t look like a YouTube link yet.' : 'Paste the video’s link from YouTube.'}
      />
    </>
  );
}

export const youtubeWidget: WidgetDefinition = {
  type: 'youtube',
  label: 'YouTube video',
  description: 'Embed a video (privacy-enhanced mode).',
  category: 'Basics',
  icon: Youtube,
  create: () => ({ title: '', content: '', youtubeId: '' }),
  View,
  Editor,
};
