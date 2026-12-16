import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, BookOpen, ClipboardCheck, Flag, Gamepad2, HelpCircle, Play, Presentation, RotateCcw, X, type LucideIcon } from 'lucide-react';
import type { BlockType, CurriculumBlock } from '../../content/types';
import { INLINE_TYPES } from '../../content/pageCard';
import { getWidget } from '../../widgets/registry';
import { widgetPicture } from '../../widgets/shared/widgetPicture';
import { TILE_ICONS } from '../../content/tileIcons';
import { widgetLinkHref } from '../../widgets/v7/WidgetLinkWidget';
import type { WidgetCategory } from '../../widgets/types';

const CATEGORY_COLOUR: Record<WidgetCategory, string> = {
  Basics: 'bg-teal',
  Learning: 'bg-amber text-[#1a1400]',
  Interactive: 'bg-coral',
  'Block coding': 'bg-navy',
  Classroom: 'bg-sky text-[#06141f]',
  Games: 'bg-coral',
  'Teacher planning': 'bg-teal-dark',
};

/** HTML pages say what kind of activity they are from their title (V7 had a card type for this). */
const PRESENTATION = /presentation|slides|slide ?deck|powerpoint|\bdeck\b/i;
const HTML_KINDS: [RegExp, string, LucideIcon][] = [
  [PRESENTATION, 'Presentation', Presentation],
  [/starter|do now/i, 'Starter', Flag],
  [/plenary|review|recap/i, 'Plenary', RotateCcw],
  [/quiz|test|assessment|exam|questions/i, 'Quiz', ClipboardCheck],
  [/game|challenge|escape|adventure/i, 'Game', Gamepad2],
  [/revision|revise/i, 'Revision', RotateCcw],
  [/lesson|introduction|intro/i, 'Lesson', BookOpen],
];

/** The widget's icon: its picture with a small kind badge, or the coloured kind icon. */
export function TileIcon({ block, Icon, colour }: { block: CurriculumBlock; Icon: LucideIcon; colour: string }) {
  const picture = widgetPicture(block);
  const [failed, setFailed] = useState(false);
  if (!picture || failed) {
    return (
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white ${colour}`} aria-hidden="true">
        <Icon size={22} />
      </span>
    );
  }
  return (
    <span className="relative h-12 w-12 shrink-0" aria-hidden="true">
      <img src={picture} alt="" loading="lazy" onError={() => setFailed(true)} className="h-12 w-12 rounded-xl border border-line object-cover" />
      <span className={`absolute -right-1.5 -bottom-1.5 flex h-6 w-6 items-center justify-center rounded-lg border-2 border-card text-white ${colour}`}>
        <Icon size={12} />
      </span>
    </span>
  );
}

export function tileInfo(block: CurriculumBlock) {
  // A link to an activity on another page looks like that activity.
  const type = block.type === 'widget_link' ? ((block.linkTarget?.widgetType ?? 'html') as BlockType) : block.type;
  const def = getWidget(type);
  let kind = def?.label ?? 'Activity';
  let Icon: LucideIcon = def?.icon ?? HelpCircle;
  if (type === 'html') {
    const match = HTML_KINDS.find(([rule]) => rule.test(block.title));
    [kind, Icon] = match ? [match[1], match[2]] : ['Activity', Play];
  } else if ((type === 'tabbed_html' || type === 'server_app') && PRESENTATION.test(block.title)) {
    // Slide decks in tabs, or live decks pupils follow, show as presentations too.
    Icon = Presentation;
    kind = type === 'server_app' ? 'Live presentation' : 'Presentation';
  }
  const chosen = block.tileIcon ? TILE_ICONS[block.tileIcon] : undefined;
  if (chosen) Icon = chosen.icon;
  const text = (block.content || '').replace(/[#*_`>[\]()!-]+/g, ' ').replace(/\s+/g, ' ').trim();
  const description = block.cardDescription || (text.length > 8 ? text : type === 'html' || type === 'widget_link' ? '' : def?.description ?? '');
  return { def, kind, Icon, description, colour: CATEGORY_COLOUR[def?.category ?? 'Interactive'] };
}

/** One widget as an icon tile: opens the widget when clicked. */
function WidgetTile({ block, onOpen }: { block: CurriculumBlock; onOpen: () => void }) {
  const { kind, Icon, description, colour } = tileInfo(block);
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex min-h-[132px] flex-col rounded-2xl border border-line bg-card p-4 text-left transition hover:-translate-y-[2px] hover:border-teal hover:shadow-[0_10px_24px_rgba(15,35,66,.10)]"
    >
      <span className="flex items-center gap-2.5">
        <TileIcon block={block} Icon={Icon} colour={colour} />
        <span className="truncate text-[11px] font-extrabold tracking-wide text-muted uppercase">{kind}</span>
      </span>
      <strong className="mt-2.5 line-clamp-2 leading-snug">{block.title || kind}</strong>
      {description && <span className="mt-1 line-clamp-2 text-[13px] text-muted">{description}</span>}
      <span className="mt-auto flex items-center gap-1 pt-2 text-[13px] font-bold text-teal group-hover:underline">
        Open <ArrowUpRight size={14} aria-hidden="true" />
      </span>
    </button>
  );
}

/** The opened widget, filling the window. Its address (?open=<id>) can be shared, and Back closes it. */
function WidgetOverlay({ block, onClose }: { block: CurriculumBlock; onClose: () => void }) {
  const { def, kind, Icon, colour } = tileInfo(block);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !document.querySelector('[aria-modal="true"] [aria-modal="true"]') && onClose();
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);
  if (!def) return null;
  const View = def.View;
  return (
    <div role="dialog" aria-modal="true" aria-label={block.title || kind} className="fixed inset-0 z-[60] flex flex-col bg-page">
      <div className="flex items-center gap-3 border-b border-line bg-card px-4 py-2.5">
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white ${colour}`} aria-hidden="true">
          <Icon size={17} />
        </span>
        <strong className="min-w-0 flex-1 truncate">{block.title || kind}</strong>
        <button ref={closeRef} type="button" onClick={onClose} className="btn min-h-10 bg-coral px-3 py-1.5 text-sm text-white" title="Close (Esc)">
          <X size={16} /> Close
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-3 sm:p-6">
        <div className="mx-auto max-w-[1400px]">
          <View block={block} adminMode={false} onChange={() => {}} opened />
        </div>
      </div>
    </div>
  );
}

/** A page's widgets as CompshawV7 shows them: text in place, everything else as icon tiles. */
export function WidgetTiles({ blocks }: { blocks: CurriculumBlock[] }) {
  const [params, setParams] = useSearchParams();
  const openId = params.get('open');
  const opened = openId ? blocks.find((b) => b.id === openId) : undefined;

  const navigate = useNavigate();
  const open = (b: CurriculumBlock) => {
    if (b.type === 'widget_link') {
      const href = widgetLinkHref(b);
      if (href) navigate(href);
      return;
    }
    setParams((p) => { p.set('open', b.id); return p; });
  };
  const close = () => {
    if (window.history.state?.idx > 0) window.history.back();
    else setParams((p) => { p.delete('open'); return p; }, { replace: true });
  };

  // Consecutive tile widgets share one grid; inline widgets sit between grids.
  const runs: { inline?: CurriculumBlock; tiles?: CurriculumBlock[] }[] = [];
  for (const b of blocks) {
    if (!getWidget(b.type)) continue;
    if (INLINE_TYPES.has(b.type)) runs.push({ inline: b });
    else if (runs.at(-1)?.tiles) runs.at(-1)!.tiles!.push(b);
    else runs.push({ tiles: [b] });
  }

  return (
    <div className="grid gap-7">
      {runs.map((run) => {
        if (run.inline) {
          const View = getWidget(run.inline.type)!.View;
          return (
            <div key={run.inline.id} className="min-w-0">
              <View block={run.inline} adminMode={false} onChange={() => {}} />
            </div>
          );
        }
        return (
          <div key={run.tiles![0].id} className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-3.5">
            {run.tiles!.map((b) => <WidgetTile key={b.id} block={b} onOpen={() => open(b)} />)}
          </div>
        );
      })}
      {opened && <WidgetOverlay block={opened} onClose={close} />}
    </div>
  );
}
