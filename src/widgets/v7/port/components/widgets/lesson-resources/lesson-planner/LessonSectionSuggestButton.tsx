/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles } from 'lucide-react';
import { LessonSectionFieldDef, useLessonSectionSuggestions } from './useLessonSectionSuggestions';
import { LessonSectionSuggestPopup } from './LessonSectionSuggestPopup';
import { LinkedSowSummary } from './lessonPlanSowLink';

interface PhaseContext {
  phaseName?: string;
  timing?: string;
}

interface LessonSectionSuggestButtonProps {
  /** Which fields this button suggests content for, and their display
   * labels — e.g. Setup asks for priorLearning + keyVocabulary, one phase
   * card asks for phaseDescription/teacherActivity/studentActivity/cfu. */
  fieldDefs: LessonSectionFieldDef[];
  /** The plan's current data (or a relevant subset) — what the AI bases
   * suggestions on alongside the linked Scheme of Work, if any. */
  lessonContext: Record<string, unknown>;
  /** The Scheme of Work lesson/unit this plan is linked to, from
   * lessonPlanSowLink.ts's reverse lookup — null if this plan isn't linked
   * to (or wasn't created from) any Scheme of Work lesson. */
  sowContext: LinkedSowSummary | null;
  /** Set only when this button is suggesting content for one Delivery
   * phase, so the AI knows which phase it's drafting for. */
  phase?: PhaseContext | null;
  /** Current value of each requested field, so the popup can protect
   * already-written text from being silently overwritten. */
  currentValues: Record<string, string>;
  onApply: (values: Record<string, string>) => void;
  className?: string;
  label?: string;
}

const DEFAULT_BUTTON_CLASS = 'inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-950/70 px-2 py-0.5 rounded-md cursor-pointer';

const POPUP_WIDTH = 416; // px — matches LessonSectionSuggestPopup's w-[26rem]

/** Bundles the "AI Suggest" button, its popup, and the fetch hook for one
 * Lesson Plan section (or one Delivery phase) into a single drop-in
 * component — mirrors how SkillFieldWithSuggestions.tsx bundles the same
 * three pieces for the Scheme of Work's Skills field.
 *
 * The popup is portaled to document.body and positioned from the button's
 * own on-screen rect rather than absolute-positioned inline: at least one
 * call site (each Delivery phase card) sits inside an `overflow-hidden`
 * ancestor for its rounded corners, which clipped an inline-positioned
 * popup down to almost nothing and made the clipped-away options
 * unclickable. Portaling escapes that clipping regardless of where this
 * button ends up being used. */
export function LessonSectionSuggestButton({
  fieldDefs, lessonContext, sowContext, phase = null, currentValues, onApply, className, label = 'AI Suggest',
}: LessonSectionSuggestButtonProps) {
  const ai = useLessonSectionSuggestions();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [popupStyle, setPopupStyle] = useState<React.CSSProperties | null>(null);

  const updatePosition = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - POPUP_WIDTH - 8);
    const spaceBelow = window.innerHeight - rect.bottom - 8;
    const spaceAbove = rect.top - 8;
    // Flip above if there's more room above than below, or below is tight (<320px)
    const openAbove = spaceBelow < 320 && spaceAbove > spaceBelow;
    // This button lives inside CreateLessonPlanModal, one of this app's
    // portal-rendered modals — which all use the z-[100010] convention (see
    // e.g. FlowgorithmInstructionsModal's own comment on it). This popup
    // ALSO portals straight to document.body (to escape the phase card's
    // own overflow-hidden clipping — see the component doc comment above),
    // which means it escapes the modal's stacking context too, not just its
    // clipping — so a z-index below the modal's own left it rendering
    // correctly but completely hidden behind the still-open modal on every
    // click, indistinguishable from the button silently doing nothing.
    // 100020 matches the tier this app already uses for something that
    // needs to layer above one of its own z-[100010] modals.
    const POPUP_Z_INDEX = 100020;
    const style: React.CSSProperties = openAbove
      ? { position: 'fixed', left, bottom: window.innerHeight - rect.top + 4, maxHeight: Math.min(spaceAbove, 520), zIndex: POPUP_Z_INDEX }
      : { position: 'fixed', left, top: rect.bottom + 4, maxHeight: Math.min(spaceBelow, 520), zIndex: POPUP_Z_INDEX };
    setPopupStyle(style);
  };

  useEffect(() => {
    if (!ai.isOpen) return;
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ai.isOpen]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => ai.fetchSuggestions(fieldDefs, lessonContext, sowContext, phase)}
        className={className || DEFAULT_BUTTON_CLASS}
        title={sowContext
          ? `AI-suggest this section, grounded in the linked Scheme of Work lesson "${sowContext.lessonTitle || sowContext.unitTitle || ''}"`
          : 'AI-suggest content for this section based on the lesson so far'}
      >
        <Sparkles className="w-3 h-3" /> {label}
      </button>

      {ai.isOpen && popupStyle && createPortal(
        <LessonSectionSuggestPopup
          loading={ai.loading}
          suggestions={ai.suggestions}
          currentValues={currentValues}
          linkedSowLabel={sowContext ? (sowContext.lessonTitle || sowContext.unitTitle || null) : null}
          onApply={onApply}
          onClose={ai.close}
          style={popupStyle}
        />,
        document.body
      )}
    </>
  );
}
