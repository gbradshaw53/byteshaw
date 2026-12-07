/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ChevronRight } from 'lucide-react';

/**
 * Small animated chart pieces for the GCSE Python summary pages (class and
 * student). Plain HTML + motion, no chart library. Each bar/ring/column takes
 * its own colour from a bright palette; status bars use green (done) and
 * amber (started). Text always in text colours, hover
 * tooltips on every mark, every mark clickable for drill-down.
 */

export interface ChartTokens {
  light: boolean;
  card: string; border: string; text: string; text2: string; muted: string;
  track: string; data: string; dataSoft: string; marker: string;
  /** Bright colours handed out in turn to bars, rings, columns and tiles. */
  palette: string[];
  /** Done / marked. */
  good: string;
  /** Started / answered but not marked. */
  warn: string;
}

const LIGHT_PALETTE = ['#2a78d6', '#8b5cf6', '#0d9488', '#f97316', '#db2777', '#16a34a', '#ca8a04', '#4f46e5'];
const DARK_PALETTE = ['#4b95ec', '#a78bfa', '#2dd4bf', '#fb923c', '#f472b6', '#4ade80', '#facc15', '#818cf8'];

/** The i-th palette colour (wraps round). */
export function paletteColor(t: ChartTokens, i: number): string {
  return t.palette[((i % t.palette.length) + t.palette.length) % t.palette.length];
}

export function chartTokens(theme: 'light' | 'dark' = 'dark'): ChartTokens {
  const light = theme === 'light';
  return light
    ? { light, card: '#ffffff', border: '#e2e8f0', text: '#0f172a', text2: '#475569', muted: '#94a3b8', track: '#eef2f6', data: '#2a78d6', dataSoft: '#a9cbf2', marker: '#0f172a', palette: LIGHT_PALETTE, good: '#16a34a', warn: '#f59e0b' }
    : { light, card: '#0A0F1C', border: '#243044', text: '#E4E9F2', text2: '#A9B3C6', muted: '#6B778C', track: '#141d2f', data: '#3987e5', dataSoft: '#28507f', marker: '#E4E9F2', palette: DARK_PALETTE, good: '#4ade80', warn: '#fbbf24' };
}

const ease = [0.22, 1, 0.36, 1] as const;

/** Number that counts up from 0 when it first appears. */
export function CountUp({ value, decimals = 0, suffix = '' }: { value: number; decimals?: number; suffix?: string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  useEffect(() => {
    if (reduce) { setShown(value); return; }
    let raf = 0; const start = performance.now(); const from = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 800);
      setShown(from + (value - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduce]);
  return <>{shown.toFixed(decimals)}{suffix}</>;
}

export function StatTile({ t, label, value, decimals, suffix, sub, delay = 0, accent }: { t: ChartTokens; label: string; value: number; decimals?: number; suffix?: string; sub?: string; delay?: number; accent?: string }) {
  // Tiles are staggered 0.05s apart, so that also picks each one's colour.
  const c = accent || paletteColor(t, Math.round(delay / 0.05));
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay, ease }}
      className="p-3 rounded-xl border border-t-[3px]" style={{ background: t.card, borderColor: t.border, borderTopColor: c }}>
      <span className="block text-[9px] font-black uppercase tracking-wider" style={{ color: t.muted }}>{label}</span>
      <span className="block text-xl font-black tabular-nums" style={{ color: c }}><CountUp value={value} decimals={decimals} suffix={suffix} /></span>
      {sub && <span className="block text-[10px]" style={{ color: t.text2 }}>{sub}</span>}
    </motion.div>
  );
}

export function Section({ t, title, hint, action, children, delay = 0, maxBodyHeight }: {
  t: ChartTokens; title: string; hint?: string; children: React.ReactNode; delay?: number;
  /** e.g. a FilterSelect, shown at the right of the header. */
  action?: React.ReactNode;
  /** Long lists scroll inside this height instead of stretching the page. */
  maxBodyHeight?: number;
}) {
  return (
    <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay, ease }}
      className="p-3.5 rounded-xl border min-w-0 self-start w-full" style={{ background: t.card, borderColor: t.border }}>
      <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
        <h4 className="text-xs font-black" style={{ color: t.text }}>{title}</h4>
        <span className="flex items-center gap-2">
          {hint && <span className="text-[10px]" style={{ color: t.muted }}>{hint}</span>}
          {action}
        </span>
      </div>
      {maxBodyHeight ? <div className="overflow-y-auto pr-1" style={{ maxHeight: maxBodyHeight }}>{children}</div> : children}
    </motion.section>
  );
}

/** Hover tooltip that follows the pointer within its row/column. */
function useTip() {
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);
  const bind = (text: string) => ({
    onMouseMove: (e: React.MouseEvent) => {
      const host = (e.currentTarget as HTMLElement).closest('[data-tip-host]') as HTMLElement | null;
      const r = host?.getBoundingClientRect();
      if (r) setTip({ x: e.clientX - r.left, y: e.clientY - r.top, text });
    },
    onMouseLeave: () => setTip(null),
  });
  return { tip, bind };
}

function Tip({ t, tip }: { t: ChartTokens; tip: { x: number; y: number; text: string } | null }) {
  if (!tip) return null;
  return (
    <div className="absolute z-20 pointer-events-none px-2 py-1 rounded-md text-[11px] font-semibold shadow-lg whitespace-pre-line max-w-[240px]"
      style={{ left: Math.max(4, tip.x + 12), top: tip.y + 12, background: t.light ? '#0f172a' : '#E4E9F2', color: t.light ? '#ffffff' : '#0f172a' }}>
      {tip.text}
    </div>
  );
}

/** Horizontal bars, one per row: label | bar (+ optional class marker) | value. */
export function BarList({ t, rows, onSelect, emptyText = 'Nothing to show yet.' }: {
  t: ChartTokens;
  /** soft: draw the bar in the lighter shade instead (e.g. "answered, not
      marked yet") - pct is still its length. */
  rows: { key: string; label: string; sub?: string; pct: number; value: string; tip: string; marker?: number; soft?: boolean; color?: string }[];
  onSelect?: (key: string) => void;
  emptyText?: string;
}) {
  const reduce = useReducedMotion();
  const { tip, bind } = useTip();
  if (!rows.length) return <p className="text-xs italic" style={{ color: t.muted }}>{emptyText}</p>;
  return (
    <div className="relative space-y-1" data-tip-host>
      {rows.map((r, i) => (
        <button key={r.key} type="button" disabled={!onSelect} onClick={() => onSelect?.(r.key)} {...bind(r.tip)}
          className={`w-full grid grid-cols-[minmax(0,38%)_1fr_auto] items-center gap-2 px-1.5 py-1 rounded-md text-left ${onSelect ? 'cursor-pointer hover:bg-black/5 dark:hover:bg-white/5' : 'cursor-default'}`}>
          <span className="min-w-0">
            <span className="block text-[11px] font-bold truncate" style={{ color: t.text }}>{r.label}</span>
            {r.sub && <span className="block text-[10px] truncate" style={{ color: t.muted }}>{r.sub}</span>}
          </span>
          <span className="relative h-2.5 rounded-full overflow-hidden" style={{ background: t.track }}>
            <motion.span className="absolute inset-y-0 left-0 rounded-full" style={{ background: r.color || (r.soft ? t.warn : paletteColor(t, i)), opacity: r.soft && !r.color ? 0.75 : 1 }}
              initial={{ width: reduce ? `${r.pct}%` : 0 }} animate={{ width: `${Math.max(0, Math.min(100, r.pct))}%` }}
              transition={{ duration: 0.7, delay: reduce ? 0 : 0.05 * i, ease }} />
            {typeof r.marker === 'number' && (
              <span className="absolute inset-y-[-2px] w-[2px] rounded" style={{ left: `calc(${Math.max(0, Math.min(100, r.marker))}% - 1px)`, background: t.marker }} />
            )}
          </span>
          <span className="flex items-center gap-0.5 text-[11px] font-black tabular-nums" style={{ color: t.text2 }}>
            {r.value}{onSelect && <ChevronRight className="w-3 h-3" style={{ color: t.muted }} />}
          </span>
        </button>
      ))}
      <Tip t={t} tip={tip} />
    </div>
  );
}

/** Done / started / not-started stacked bars, one per row. */
export function StatusBars({ t, rows, onSelect }: {
  t: ChartTokens;
  rows: { key: string; label: string; sub?: string; done: number; started: number; total: number; tip?: string }[];
  onSelect?: (key: string) => void;
}) {
  const reduce = useReducedMotion();
  const { tip, bind } = useTip();
  return (
    <div className="relative" data-tip-host>
      <StatusLegend t={t} />
      <div className="space-y-1 mt-1.5">
        {rows.map((r, i) => {
          const d = r.total ? (r.done / r.total) * 100 : 0;
          const s = r.total ? (r.started / r.total) * 100 : 0;
          const text = r.tip || `${r.label}\nDone ${r.done} · Started ${r.started} · Not started ${Math.max(0, r.total - r.done - r.started)}`;
          return (
            <button key={r.key} type="button" disabled={!onSelect} onClick={() => onSelect?.(r.key)} {...bind(text)}
              className={`w-full grid grid-cols-[minmax(0,38%)_1fr_auto] items-center gap-2 px-1.5 py-1 rounded-md text-left ${onSelect ? 'cursor-pointer hover:bg-black/5 dark:hover:bg-white/5' : 'cursor-default'}`}>
              <span className="min-w-0">
                <span className="block text-[11px] font-bold truncate" style={{ color: t.text }}>{r.label}</span>
                {r.sub && <span className="block text-[10px] truncate" style={{ color: t.muted }}>{r.sub}</span>}
              </span>
              <span className="relative h-2.5 rounded-full overflow-hidden flex gap-[2px]" style={{ background: t.track }}>
                <motion.span className="h-full rounded-full" style={{ background: t.good }} initial={{ width: reduce ? `${d}%` : 0 }} animate={{ width: `${d}%` }} transition={{ duration: 0.7, delay: reduce ? 0 : 0.05 * i, ease }} />
                <motion.span className="h-full rounded-full" style={{ background: t.warn }} initial={{ width: reduce ? `${s}%` : 0 }} animate={{ width: `${s}%` }} transition={{ duration: 0.7, delay: reduce ? 0 : 0.05 * i + 0.15, ease }} />
              </span>
              <span className="flex items-center gap-0.5 text-[11px] font-black tabular-nums" style={{ color: t.text2 }}>
                {Math.round(d)}%{onSelect && <ChevronRight className="w-3 h-3" style={{ color: t.muted }} />}
              </span>
            </button>
          );
        })}
      </div>
      <Tip t={t} tip={tip} />
    </div>
  );
}

/** How much of the exam work is done: one bar split into marked / answered
    but not marked / not attempted, with the counts written out. */
export function ExamSummaryStrip({ t, marked, unmarked, total, avgPct, unit = 'question' }: {
  t: ChartTokens; marked: number; unmarked: number; total: number; avgPct?: number | null; unit?: string;
}) {
  const reduce = useReducedMotion();
  if (!total) return null;
  const attempted = marked + unmarked;
  const w = (n: number) => `${(n / total) * 100}%`;
  return (
    <div className="mb-2.5 p-2 rounded-lg" style={{ background: t.light ? '#f8fafc' : '#0e1626' }}>
      <div className="flex items-baseline justify-between gap-2 flex-wrap">
        <span className="text-xs font-black" style={{ color: t.text }}>
          {attempted} of {total} {unit}{total === 1 ? '' : 's'} attempted <span style={{ color: t.muted }}>({Math.round((attempted / total) * 100)}%)</span>
        </span>
        {typeof avgPct === 'number' && <span className="text-[11px] font-bold" style={{ color: t.text2 }}>Average score {Math.round(avgPct)}%</span>}
      </div>
      <div className="mt-1.5 h-2.5 rounded-full overflow-hidden flex gap-[2px]" style={{ background: t.track }}>
        <motion.span className="h-full rounded-full" style={{ background: t.good }} initial={{ width: reduce ? w(marked) : 0 }} animate={{ width: w(marked) }} transition={{ duration: 0.7, ease }} />
        <motion.span className="h-full rounded-full" style={{ background: t.warn }} initial={{ width: reduce ? w(unmarked) : 0 }} animate={{ width: w(unmarked) }} transition={{ duration: 0.7, delay: reduce ? 0 : 0.15, ease }} />
      </div>
      <div className="mt-1 text-[10px] flex gap-x-3 flex-wrap" style={{ color: t.text2 }}>
        <span>{marked} marked</span><span>{unmarked} answered, not marked</span><span>{total - attempted} not attempted</span>
      </div>
    </div>
  );
}

/** Legend for exam lists: marked score vs answered-but-not-marked. */
export function ExamLegend({ t }: { t: ChartTokens }) {
  const item = (c: string, l: string) => (
    <span className="inline-flex items-center gap-1 text-[10px] font-semibold" style={{ color: t.text2 }}>
      <span className="w-2.5 h-2.5 rounded-sm" style={{ background: c }} />{l}
    </span>
  );
  return <div className="flex gap-3 flex-wrap mb-1.5">{item(`linear-gradient(90deg, ${t.palette.slice(0, 4).join(', ')})`, 'Marked (score)')}{item(t.warn, 'Answered, not marked')}{item(t.track, 'Not attempted')}</div>;
}

export function StatusLegend({ t }: { t: ChartTokens }) {
  const item = (c: string, l: string) => (
    <span className="inline-flex items-center gap-1 text-[10px] font-semibold" style={{ color: t.text2 }}>
      <span className="w-2.5 h-2.5 rounded-sm" style={{ background: c }} />{l}
    </span>
  );
  return <div className="flex gap-3 flex-wrap">{item(t.good, 'Done')}{item(t.warn, 'Started')}{item(t.track, 'Not started')}</div>;
}

/** Vertical columns (e.g. tasks completed per week). */
export function Columns({ t, cols, selectedKey, onSelect, height = 120 }: {
  t: ChartTokens;
  cols: { key: string; label: string; value: number; tip: string; color?: string }[];
  selectedKey?: string | null;
  onSelect?: (key: string) => void;
  height?: number;
}) {
  const reduce = useReducedMotion();
  const { tip, bind } = useTip();
  const max = Math.max(1, ...cols.map((c) => c.value));
  return (
    <div className="relative" data-tip-host>
      <div className="flex items-end gap-[2px]" style={{ height }}>
        {cols.map((c, i) => {
          const h = (c.value / max) * (height - 16);
          const sel = selectedKey === c.key;
          return (
            <button key={c.key} type="button" disabled={!onSelect} onClick={() => onSelect?.(c.key)} {...bind(c.tip)}
              className={`flex-1 h-full flex flex-col justify-end items-center min-w-0 ${onSelect ? 'cursor-pointer' : 'cursor-default'}`}>
              {c.value > 0 && <span className="text-[9px] font-black tabular-nums mb-0.5" style={{ color: t.text2 }}>{c.value}</span>}
              <motion.span className="w-full max-w-[28px] rounded-t-[4px]"
                style={{ background: c.color || paletteColor(t, i), opacity: selectedKey && !sel ? 0.35 : 1, outline: sel ? `2px solid ${t.marker}` : undefined, outlineOffset: 1 }}
                initial={{ height: reduce ? Math.max(c.value ? 3 : 0, h) : 0 }} animate={{ height: Math.max(c.value ? 3 : 0, h) }}
                transition={{ duration: 0.6, delay: reduce ? 0 : 0.03 * i, ease }} />
            </button>
          );
        })}
      </div>
      <div className="flex gap-[2px] mt-1 border-t pt-1" style={{ borderColor: t.border }}>
        {cols.map((c, i) => (
          <span key={c.key} className="flex-1 text-center text-[9px] truncate" style={{ color: t.muted }}>
            {cols.length > 8 && i % 2 === 1 ? '' : c.label}
          </span>
        ))}
      </div>
      <Tip t={t} tip={tip} />
    </div>
  );
}

/** Ring that fills to pct (0-100) with the % in the middle. */
export function ProgressRing({ t, pct, size = 64, stroke = 7, delay = 0, color }: { t: ChartTokens; pct: number; size?: number; stroke?: number; delay?: number; color?: string }) {
  const reduce = useReducedMotion();
  const r = (size - stroke) / 2;
  const p = Math.max(0, Math.min(100, pct)) / 100;
  return (
    <span className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={t.track} strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color || t.data} strokeWidth={stroke} strokeLinecap="round"
          initial={{ pathLength: reduce ? p : 0 }} animate={{ pathLength: p }} transition={{ duration: 0.9, delay: reduce ? 0 : delay, ease }}
          style={{ opacity: p > 0 ? 1 : 0 }} />
      </svg>
      <span className="absolute text-[12px] font-black tabular-nums" style={{ color: t.text }}><CountUp value={pct} />%</span>
    </span>
  );
}

/** Two running totals over the same weeks: the student (solid, data colour)
    against a comparison (dashed, neutral). Lines draw in; hover a week for
    both values. */
export function LineCompare({ t, labels, a, b, height = 150 }: {
  t: ChartTokens;
  labels: string[];
  a: { name: string; values: number[] };
  b?: { name: string; values: number[] };
  height?: number;
}) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  // Drawn at its real pixel width (measured), so text and lines stay a
  // normal size on wide screens instead of scaling up with the page.
  const hostRef = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(600);
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const measure = () => setW(Math.max(240, Math.round(el.clientWidth)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = height, padL = 28, padR = 10, padT = 10, padB = 20;
  const max = Math.max(1, ...a.values, ...(b?.values || []));
  const n = labels.length;
  const x = (i: number) => padL + (n <= 1 ? 0 : (i / (n - 1)) * (W - padL - padR));
  const y = (v: number) => padT + (1 - v / max) * (H - padT - padB);
  const path = (vals: number[]) => vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const ticks = [0, Math.round(max / 2), Math.round(max)].filter((v, i, arr) => arr.indexOf(v) === i);
  return (
    <div className="relative" ref={hostRef}>
      <div className="flex gap-3 flex-wrap mb-1">
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold" style={{ color: t.text2 }}><span className="w-3 h-[3px] rounded" style={{ background: t.data }} />{a.name}</span>
        {b && <span className="inline-flex items-center gap-1 text-[10px] font-semibold" style={{ color: t.text2 }}><span className="w-3 h-0 border-t-2 border-dashed" style={{ borderColor: t.muted }} />{b.name}</span>}
      </div>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block max-w-full" role="img" aria-label={`${a.name}${b ? ` and ${b.name}` : ''}, running total of tasks done per week`}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * W;
          setHover(Math.max(0, Math.min(n - 1, Math.round(((px - padL) / (W - padL - padR)) * (n - 1)))));
        }}>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={padL} x2={W - padR} y1={y(v)} y2={y(v)} stroke={t.border} strokeWidth={1} />
            <text x={padL - 6} y={y(v) + 3} textAnchor="end" fontSize={10} fill={t.muted}>{v}</text>
          </g>
        ))}
        {labels.map((l, i) => (i % 2 === 0 || n <= 8) && <text key={i} x={x(i)} y={H - 5} textAnchor="middle" fontSize={10} fill={t.muted}>{l}</text>)}
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={padT} y2={H - padB} stroke={t.muted} strokeWidth={1} />}
        {b && (
          // Faded in, not drawn in: animating pathLength replaces the dash pattern.
          <motion.path d={path(b.values)} fill="none" stroke={t.muted} strokeWidth={2} strokeDasharray="5 4"
            initial={{ opacity: reduce ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, ease }} />
        )}
        <motion.path d={path(a.values)} fill="none" stroke={t.data} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round"
          initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease, delay: reduce ? 0 : 0.15 }} />
        {hover !== null && (
          <>
            {b && <circle cx={x(hover)} cy={y(b.values[hover])} r={4} fill={t.muted} stroke={t.card} strokeWidth={2} />}
            <circle cx={x(hover)} cy={y(a.values[hover])} r={5} fill={t.data} stroke={t.card} strokeWidth={2} />
          </>
        )}
      </svg>
      {hover !== null && (
        <div className="absolute z-20 pointer-events-none px-2 py-1 rounded-md text-[11px] font-semibold shadow-lg whitespace-pre-line"
          style={{ left: `${Math.min(70, (x(hover) / W) * 100)}%`, top: 18, background: t.light ? '#0f172a' : '#E4E9F2', color: t.light ? '#ffffff' : '#0f172a' }}>
          {`Week of ${labels[hover]}\n${a.name}: ${a.values[hover]}${b ? `\n${b.name}: ${b.values[hover].toFixed(1)}` : ''}`}
        </div>
      )}
    </div>
  );
}

/** Small dropdown for filtering a chart (sits in a Section's header row). */
export function FilterSelect({ t, value, onChange, options, label }: {
  t: ChartTokens; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; label: string;
}) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}
      className="text-[11px] font-semibold rounded-md border px-1.5 py-0.5 cursor-pointer max-w-[180px]"
      style={{ background: t.card, borderColor: t.border, color: t.text2 }}>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

/** "Summary › Unit › Task" trail for drill-down. */
export function Breadcrumb({ t, trail }: { t: ChartTokens; trail: { label: string; onClick?: () => void }[] }) {
  return (
    <nav className="flex items-center gap-1 flex-wrap text-[11px] font-bold">
      {trail.map((c, i) => (
        <React.Fragment key={i}>
          {i > 0 && <ChevronRight className="w-3 h-3" style={{ color: t.muted }} />}
          {c.onClick ? (
            <button type="button" onClick={c.onClick} className="cursor-pointer hover:underline" style={{ color: t.data }}>{c.label}</button>
          ) : (
            <span style={{ color: t.text }}>{c.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

const DAY = 86400000;
export const WEEK = 7 * DAY;
export const weekStart = (ts: number) => { const d = new Date(ts); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
/** Start of each of the last n weeks (local Monday midnight), oldest first.
    Steps back by calendar weeks, not 7 x 24 h: across the clocks changing
    (late Oct / late Mar) a fixed 7-day step lands an hour off midnight and
    no task's weekStart() ever matched those weeks - the chart was blank. */
export const lastWeeks = (n: number) => {
  const now = new Date(weekStart(Date.now()));
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - 7 * (n - 1 - i));
    return weekStart(d.getTime());
  });
};
export const shortDate = (ts: number) => new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
