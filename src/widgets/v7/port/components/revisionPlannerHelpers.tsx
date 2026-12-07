import React from 'react';
import { Flame, Zap, Leaf, Brain, Database, Cpu, Network, Globe2, Code2 } from 'lucide-react';
import { RevisionTopic, RevisionSession } from '../types';

// Real sub-section names from the Edexcel GCSE CS (1CP2) specification —
// a bare "1.1" told a student nothing; this is what actually lets the
// Overview board show what each group of topics IS, not just its code.
// Falls back to showing the bare code for any teacher-authored topic set
// that doesn't use this numbering (sectionKeyOf's own "no prefix" bucket
// already handles that case separately).
export const EDEXCEL_SECTION_TITLES: Record<string, string> = {
  '1.1': 'Decomposition and abstraction',
  '1.2': 'Algorithms',
  '1.3': 'Truth tables',
  '2.1': 'Binary',
  '2.2': 'Data representation',
  '2.3': 'Data storage and compression',
  '3.1': 'Hardware',
  '3.2': 'Software',
  '3.3': 'Programming languages',
  '4.1': 'Networks',
  '4.2': 'Network security',
  '5.1': 'Environmental',
  '5.2': 'Ethical and legal',
  '5.3': 'Cybersecurity',
  '6.1': 'Develop code',
  '6.2': 'Constructs',
  '6.3': 'Data types and structures',
  '6.4': 'Input/output',
  '6.5': 'Operators',
  '6.6': 'Subprograms',
};

// The 6 top-level topic areas — colour and icon per area so the Overview
// board reads as six genuinely distinct zones, not one long flat list of
// same-looking rows.
export const EDEXCEL_TOPIC_AREA_META: Record<string, { name: string; icon: React.ComponentType<any>; gradient: string; tint: string; text: string }> = {
  '1': { name: 'Computational thinking', icon: Brain, gradient: 'from-fuchsia-500 to-purple-600', tint: 'bg-fuchsia-50 dark:bg-fuchsia-950/30 border-fuchsia-200 dark:border-fuchsia-900', text: 'text-fuchsia-700 dark:text-fuchsia-300' },
  '2': { name: 'Data', icon: Database, gradient: 'from-sky-500 to-blue-600', tint: 'bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900', text: 'text-sky-700 dark:text-sky-300' },
  '3': { name: 'Computers', icon: Cpu, gradient: 'from-emerald-500 to-teal-600', tint: 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900', text: 'text-emerald-700 dark:text-emerald-300' },
  '4': { name: 'Networks', icon: Network, gradient: 'from-amber-500 to-orange-600', tint: 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900', text: 'text-amber-700 dark:text-amber-300' },
  '5': { name: 'Issues and impact', icon: Globe2, gradient: 'from-rose-500 to-pink-600', tint: 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900', text: 'text-rose-700 dark:text-rose-300' },
  '6': { name: 'Problem solving with programming', icon: Code2, gradient: 'from-cyan-500 to-blue-600', tint: 'bg-cyan-50 dark:bg-cyan-950/30 border-cyan-200 dark:border-cyan-900', text: 'text-cyan-700 dark:text-cyan-300' },
};

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export const PRIORITY_STYLES: Record<RevisionTopic['priority'], {
  icon: React.ComponentType<any>; dot: string; chip: string; card: string; solid: string; label: string;
}> = {
  high: {
    icon: Flame,
    dot: 'bg-red-500',
    chip: 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300 border-red-300 dark:border-red-800',
    card: 'border-l-4 border-l-red-500',
    solid: 'from-red-500 to-orange-500',
    label: 'High',
  },
  medium: {
    icon: Zap,
    dot: 'bg-amber-500',
    chip: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-300 dark:border-amber-800',
    card: 'border-l-4 border-l-amber-500',
    solid: 'from-amber-500 to-yellow-500',
    label: 'Medium',
  },
  low: {
    icon: Leaf,
    dot: 'bg-emerald-500',
    chip: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
    card: 'border-l-4 border-l-emerald-500',
    solid: 'from-emerald-500 to-teal-500',
    label: 'Low',
  },
};

// Local calendar date, NOT d.toISOString().slice(0, 10) — toISOString
// converts to UTC first, which silently shifts the date back by a day for
// part of the day whenever the browser/server is in a positive UTC offset
// (e.g. British Summer Time) — a student's "today" session landing on
// yesterday's date. getFullYear/getMonth/getDate are local, so this never
// shifts.
export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function startOfWeek(d: Date): Date {
  const copy = new Date(d);
  const day = copy.getDay(); // 0 = Sunday
  const diff = day === 0 ? -6 : 1 - day; // move back to Monday
  copy.setDate(copy.getDate() + diff);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

// A topic's resource link can be an external URL, a jump to another
// widget in this curriculum, or both — url wins when both are set, since
// it's the more universally reliable of the two (no dependency on the
// target block still existing, or on allBlocks being populated for
// whatever context this widget happens to be rendered inside, e.g. a
// Card Deck slide).
export function openTopicLink(topic: RevisionTopic) {
  if (topic.url) {
    window.open(topic.url, '_blank', 'noopener,noreferrer');
  } else if (topic.linkedBlockId) {
    window.dispatchEvent(new CustomEvent('jump-to-block', { detail: { blockId: topic.linkedBlockId } }));
  }
}

/** The top-level topic number ("4" from "4.1.8 ...") a title's spec code
 *  belongs to, or '' if the title carries no numeric spec code at all. */
export function topLevelKeyOf(title: string): string {
  const m = title.match(/^(\d+)\.\d+/);
  return m ? m[1] : '';
}

export function daysUntil(iso: string): number {
  const target = new Date(iso + 'T00:00:00');
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / 86400000);
}

const PRIORITY_RANK: Record<RevisionTopic['priority'], number> = { high: 0, medium: 1, low: 2 };

// A student's own self-rated confidence on a topic — "how sure am I I've
// actually got this?" — separate from the teacher's own priority tag,
// since a teacher can't know which specific topics a given student is
// shaky on. Unrated sits between amber and green (CONFIDENCE_RANK below):
// worse than a topic the student has actively said they're confident in,
// but not flagged as urgently as one they've said they're NOT confident in.
export type Confidence = 'red' | 'amber' | 'green';

export const CONFIDENCE_STYLES: Record<Confidence, { label: string; dot: string; ring: string }> = {
  red: { label: 'Not confident', dot: 'bg-red-500', ring: 'ring-red-400' },
  amber: { label: 'Getting there', dot: 'bg-amber-500', ring: 'ring-amber-400' },
  green: { label: 'Confident', dot: 'bg-emerald-500', ring: 'ring-emerald-400' },
};

export const CONFIDENCE_RANK: Record<Confidence | 'unrated', number> = { red: 0, amber: 1, unrated: 1.5, green: 2 };

/**
 * Turns a flat topic list into a ready-made schedule instead of making a
 * student place dozens of topics on a calendar one at a time — spreads
 * them proportionally across the time left until examDate, at the
 * student's chosen sessions-per-week. Dates always fall on/after today.
 * If there are more topics than available slots, extra topics double up
 * on the same dates as earlier ones rather than being left unscheduled —
 * every topic always ends up with at least one session.
 *
 * Ordering is confidence-first, THEN teacher priority: a topic the student
 * has rated "red" (not confident) gets an earlier slot than a "green" one
 * even if the teacher tagged the green one high-priority — it's the
 * student's own revealed weakness this plan is meant to target, not just
 * the teacher's abstract tag. Red topics also get a second, later revisit
 * session when there's room for one, since one pass is rarely enough for
 * something a student has said they're genuinely not confident on.
 */
export function buildAutoPlan(
  topicsToSchedule: RevisionTopic[],
  examDate: string | null,
  today: Date,
  sessionsPerWeek: number,
  confidence: Record<string, Confidence> = {}
): RevisionSession[] {
  if (topicsToSchedule.length === 0) return [];
  const perWeek = Math.max(1, Math.min(7, Math.round(sessionsPerWeek) || 1));
  const weeksAvailable = examDate
    ? Math.max(1, Math.ceil(daysUntil(examDate) / 7))
    : Math.max(1, Math.ceil(topicsToSchedule.length / perWeek));
  const totalSlots = Math.max(1, weeksAvailable * perWeek);
  const totalDays = weeksAvailable * 7;
  const spacing = totalDays / totalSlots;
  const confRank = (t: RevisionTopic) => CONFIDENCE_RANK[confidence[t.id] || 'unrated'];
  const ordered = [...topicsToSchedule].sort((a, b) => {
    const c = confRank(a) - confRank(b);
    return c !== 0 ? c : PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  });

  const dateForSlot = (slot: number): string => {
    const dayOffset = Math.min(totalDays - 1, Math.round(slot * spacing));
    const date = new Date(today);
    date.setDate(date.getDate() + dayOffset);
    return toIsoDate(date);
  };

  const sessions: RevisionSession[] = ordered.map((topic, i) => {
    const slot = ordered.length <= totalSlots ? i : i % totalSlots;
    return { id: generateId('rs'), topicId: topic.id, date: dateForSlot(slot), completed: false };
  });

  // Extra revisit pass for red topics — only once there's genuinely spare
  // room (more slots than topics need for a single pass), so this never
  // pushes anything else later or doubles up a cramped schedule.
  const spareSlots = totalSlots - ordered.length;
  if (spareSlots > 0) {
    const redTopics = ordered.filter((t) => (confidence[t.id] || 'unrated') === 'red').slice(0, spareSlots);
    redTopics.forEach((topic, i) => {
      // Place the revisit roughly two-thirds of the way through the
      // available slots, not right after the first session — the point
      // is a later check back-in, not an immediate repeat.
      const revisitSlot = Math.min(totalSlots - 1, Math.round(totalSlots * (2 / 3)) + i);
      sessions.push({ id: generateId('rs'), topicId: topic.id, date: dateForSlot(revisitSlot), completed: false, notes: 'Revisit' });
    });
  }

  return sessions;
}

export function ProgressBar({ pct, gradient }: { pct: number; gradient: string }) {
  return (
    <div className="h-2 w-full rounded-full bg-white/30 dark:bg-black/30 overflow-hidden">
      <div
        className={`h-full rounded-full bg-gradient-to-r ${gradient} transition-all duration-500`}
        style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
      />
    </div>
  );
}
