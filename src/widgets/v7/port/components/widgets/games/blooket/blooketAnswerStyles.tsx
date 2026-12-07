/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Triangle, Diamond, Circle, Square } from 'lucide-react';

/** The Kahoot/Blooket convention this redesign borrows: each of the 4
 * answer slots gets its OWN fixed bright colour + shape (not just a
 * colour), so right/wrong is recognisable at a glance and isn't lost on
 * a colour-blind player — matched by index across every screen (host
 * preview, student buttons, reveal) so the SAME option is always the
 * same colour+shape everywhere it appears. */
export const ANSWER_STYLES = [
  { bg: 'bg-rose-500', solidText: 'text-rose-500', Icon: Triangle },
  { bg: 'bg-sky-500', solidText: 'text-sky-500', Icon: Diamond },
  { bg: 'bg-amber-400', solidText: 'text-amber-500', Icon: Circle },
  { bg: 'bg-emerald-500', solidText: 'text-emerald-500', Icon: Square },
] as const;

export function AnswerShapeIcon({ index, className }: { index: number; className?: string }) {
  const style = ANSWER_STYLES[index % ANSWER_STYLES.length];
  const Icon = style.Icon;
  return <Icon className={className} fill="currentColor" />;
}
