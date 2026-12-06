/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { PY_BASICS_WEEKS, findItem } from './pyBasicsContent';
import { fetchMyPyBasicsProgress, saveMyPyBasicsProgress } from './pyBasicsApi';

export interface BadgeUnlockEvent {
  badgeId: string;
  badgeName: string;
  badgeEmoji: string;
}

/** Owns a student's own progress through Python Basics: which items are
 * completed, stars earned, unlocked badges, and saved code drafts —
 * loaded once on mount, auto-saved (debounced) whenever any of it
 * changes. Watches state via useEffect rather than calling save()
 * directly after each setState, since React state updates are async and
 * a direct call would read stale values from the closure that scheduled
 * it — the same reasoning several other widgets in this app already use
 * for their own debounced-save effects.
 */
export function usePyBasicsProgress(instanceId: string, studentName: string, isStaff: boolean) {
  const [completedItemIds, setCompletedItemIds] = useState<Set<string>>(new Set());
  const [starsByItem, setStarsByItem] = useState<Record<string, number>>({});
  const [unlockedBadges, setUnlockedBadges] = useState<Set<string>>(new Set());
  const [codeDrafts, setCodeDrafts] = useState<Record<string, string>>({});
  // When each item was first passed. The server stamps these itself (they
  // aren't sent in saves); kept here for the pupil's own units graph.
  const [completedAt, setCompletedAt] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);
  const [lastBadgeUnlock, setLastBadgeUnlock] = useState<BadgeUnlockEvent | null>(null);

  useEffect(() => {
    if (isStaff) { setLoaded(true); return; }
    let active = true;
    fetchMyPyBasicsProgress(instanceId).then((p) => {
      if (!active) return;
      if (p) {
        setCompletedItemIds(new Set(p.completedItemIds || []));
        setStarsByItem(p.starsByItem || {});
        setUnlockedBadges(new Set(p.unlockedBadges || []));
        setCodeDrafts(p.codeDrafts || {});
        setCompletedAt(p.completedAt || {});
      }
      setLoaded(true);
    });
    return () => { active = false; };
  }, [instanceId, isStaff]);

  useEffect(() => {
    if (!loaded || isStaff) return;
    const t = setTimeout(() => {
      saveMyPyBasicsProgress(instanceId, {
        studentName,
        completedItemIds: Array.from(completedItemIds),
        starsByItem,
        unlockedBadges: Array.from(unlockedBadges),
        codeDrafts,
      });
    }, 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, isStaff, instanceId, studentName, completedItemIds, starsByItem, unlockedBadges, codeDrafts]);

  const saveCodeDraft = (itemId: string, code: string) => {
    setCodeDrafts((prev) => (prev[itemId] === code ? prev : { ...prev, [itemId]: code }));
  };

  /** Call once a run's output passes an item's check — marks it complete,
      awards its stars, and unlocks any badge this completion earns. */
  const recordPass = (itemId: string): BadgeUnlockEvent | null => {
    const found = findItem(itemId);
    if (!found) return null;
    const { week, item } = found;
    const alreadyDone = completedItemIds.has(itemId);

    setCompletedItemIds((prev) => (prev.has(itemId) ? prev : new Set(prev).add(itemId)));
    if (!alreadyDone) setCompletedAt((prev) => (prev[itemId] ? prev : { ...prev, [itemId]: new Date().toISOString() }));
    if (!alreadyDone && item.stars > 0) {
      setStarsByItem((prev) => ({ ...prev, [itemId]: item.stars }));
    }

    if (alreadyDone) return null; // badges only newly evaluated on a FIRST completion

    const nextCompleted = new Set(completedItemIds).add(itemId);
    let unlocked: BadgeUnlockEvent | null = null;

    // Weekly badges reward just the required core (lesson + exercises) —
    // the same short list every student is actually asked to finish in one
    // lesson. Bonus and extension are genuinely optional extra practice for
    // early finishers (see badge_all_bonus/badge_all_extension below), not
    // required for the ordinary weekly win.
    const weekFullyDone = week.items.filter((i) => i.type === 'lesson' || i.type === 'exercise').every((i) => nextCompleted.has(i.id));
    if (weekFullyDone && !unlockedBadges.has(week.badgeId)) {
      unlocked = { badgeId: week.badgeId, badgeName: week.badgeName, badgeEmoji: week.badgeEmoji };
    }

    const allBonusDone = PY_BASICS_WEEKS.every((w) => w.items.filter((i) => i.type === 'bonus').every((i) => nextCompleted.has(i.id)));
    if (!unlocked && allBonusDone && !unlockedBadges.has('badge_all_bonus')) {
      unlocked = { badgeId: 'badge_all_bonus', badgeName: 'Bonus Hunter', badgeEmoji: '💎' };
    }

    const allExtensionDone = PY_BASICS_WEEKS.every((w) => w.items.filter((i) => i.type === 'extension').every((i) => nextCompleted.has(i.id)));
    if (!unlocked && allExtensionDone && !unlockedBadges.has('badge_all_extension')) {
      unlocked = { badgeId: 'badge_all_extension', badgeName: 'Extension Elite', badgeEmoji: '🧠' };
    }

    const allDone = PY_BASICS_WEEKS.every((w) => w.items.every((i) => nextCompleted.has(i.id)));
    if (!unlocked && allDone && !unlockedBadges.has('badge_complete')) {
      unlocked = { badgeId: 'badge_complete', badgeName: 'Python Pioneer', badgeEmoji: '🏆' };
    }

    if (unlocked) {
      const badgeId = unlocked.badgeId;
      setUnlockedBadges((prev) => (prev.has(badgeId) ? prev : new Set(prev).add(badgeId)));
      setLastBadgeUnlock(unlocked);
    }

    return unlocked;
  };

  const totalStars = Object.values(starsByItem).reduce((a: number, b: number) => a + b, 0);

  return {
    loaded,
    completedItemIds,
    completedAt,
    starsByItem,
    unlockedBadges,
    codeDrafts,
    totalStars,
    saveCodeDraft,
    recordPass,
    lastBadgeUnlock,
    clearLastBadgeUnlock: () => setLastBadgeUnlock(null),
  };
}
