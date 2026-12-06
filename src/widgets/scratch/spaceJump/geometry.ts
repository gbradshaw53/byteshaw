/**
 * Pure geometry/sequence helpers for the scene — pulled out of
 * SpaceJumpActivity.tsx (which was over the project's 500-line convention)
 * since none of this needs component state.
 */

export type JumpDistance = 1 | 2 | 3 | 4;
export interface JumpStep { kind: 'jump'; distance: JumpDistance }
export interface RepeatStep { kind: 'repeat'; count: number; distance: JumpDistance }
export interface LaneStep { kind: 'lane'; dir: -1 | 1 }
export type SeqStep = JumpStep | RepeatStep | LaneStep;
export type ExpandedMove = { kind: 'jump'; distance: number } | { kind: 'lane'; dir: -1 | 1 };

export const JUMP_DISTANCES: JumpDistance[] = [1, 2, 3, 4];
export const JUMP_CLASS = 'bg-sky-700 text-white';
export const REPEAT_CLASS = 'bg-orange-400 text-[#1a1400]';
export const LANE_CLASS = 'bg-violet-600 text-white';

export const MIN_REPEAT = 2;
export const MAX_REPEAT = 10;

// Pixel geometry for the endless-runner-style scene: lanes are fixed
// horizontal columns (no horizontal scroll needed — there are only ever
// three of them), forward progress scrolls VERTICALLY, the robot moving
// up-screen toward the horizon as it advances. This is the whole reason
// "sideways" needed a tilted camera in the first place: on the original
// flat side-view, a lane shift and a forward step would have looked
// identical — there was no second axis to tell them apart.
export const TILE_SIZE = 66;
const LANE_STEP = 88;
export const laneLeft = (lane: number) => 22 + lane * LANE_STEP;
const ROW_STEP = 82;
// Robot sprites are ~184x150/202x161 (see space_jump_robot_*.png) — wider
// than tall, so displayed at this width the height follows automatically
// via the <img>'s own aspect ratio rather than a hardcoded value.
export const ROBOT_WIDTH = 72;

/** Distance-from-the-top offset for a given forward-progress value — progress
 * 0 (the launch pad) sits at the BOTTOM of the content box, closest to the
 * viewer; higher progress sits nearer the top, i.e. further away. Framed
 * this way (top-down, like any normal scroll position) rather than via
 * `bottom`, so the scroll-to-center math (SpaceJumpActivity.tsx's
 * scrollToProgress) is the same one-line formula horizontal scrolling used
 * before, just swapped to the vertical axis. */
export function topOffset(progress: number, maxProgress: number): number {
  return (maxProgress - progress) * ROW_STEP;
}

/** Unrolls repeat blocks into the flat list of individual moves the robot
 * actually executes — e.g. a "repeat 3 × jump 2" block becomes three
 * separate forward jumps. Nesting isn't supported (a repeat block always
 * wraps a single jump distance) and Left/Right are never repeatable (three
 * lanes is never worth a loop) — same "just enough for the lesson" scope
 * as the Maze's repeat2. */
export function expandSequence(seq: SeqStep[]): ExpandedMove[] {
  const out: ExpandedMove[] = [];
  for (const step of seq) {
    if (step.kind === 'jump') {
      out.push({ kind: 'jump', distance: step.distance });
    } else if (step.kind === 'lane') {
      out.push({ kind: 'lane', dir: step.dir });
    } else {
      for (let i = 0; i < step.count; i++) out.push({ kind: 'jump', distance: step.distance });
    }
  }
  return out;
}
