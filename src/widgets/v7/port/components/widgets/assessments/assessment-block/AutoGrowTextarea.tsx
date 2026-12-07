/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';

/** A plain <textarea> that grows to fit its content instead of needing a
 * manual drag-resize or internal scrollbar — question/instruction text in
 * the Assessment Lab's editors routinely runs longer than a fixed 2-row
 * box, and teachers kept having to drag it open just to read what they'd
 * typed. Re-measures on every value change (not just user typing), so it
 * also grows correctly when a question is loaded/replaced programmatically
 * (e.g. AI-generated content, switching questions). */
export function AutoGrowTextarea({ value, className, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      value={value}
      rows={1}
      className={`${className || ''} overflow-hidden resize-none`}
      {...rest}
    />
  );
}
