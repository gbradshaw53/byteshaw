/** Three parallel lanes (left/centre/right) the robot can shift between —
 * paired with the tilted 3D floor in SpaceJumpActivity.tsx, which is what
 * makes "sideways" legible as a direction distinct from "forward" at all;
 * on a flat side-view, a lane shift and a forward step would look
 * identical. Lane 0 = left, 1 = centre (start), 2 = right. */
export const LANE_COUNT = 3;
export const START_LANE = 1;

/** A number is a forward jump of that many tiles in the CURRENT lane; 'L'/
 * 'R' shifts one lane over without changing forward progress. Clamped at
 * the outer lanes (an 'L' already at lane 0 is a same-lane no-op) rather
 * than rejected, so a level's path can never describe an invalid state. */
export type SpaceJumpMoveSpec = number | 'L' | 'R';

export interface SpaceJumpLevel {
  title: string;
  goal: string;
  /** The single intended solution — platform tiles are derived from this
   * path's own checkpoints (see simulateSpaceJumpPath), same "one correct
   * route, not an open sandbox" convention as the original single-lane
   * version and the Maze puzzle it was modelled on. */
  path: SpaceJumpMoveSpec[];
  /** Repeat blocks only ever apply to forward Jump N blocks (not to Left/
   * Right — three lanes gives at most a 2-step shift, never worth a loop),
   * and only show in the palette once a level's path first needs one. */
  showRepeatBlocks: boolean;
}

export interface SpaceJumpSolution {
  /** Every "progress:lane" checkpoint the intended path actually visits —
   * landing anywhere else at any point is the void. */
  platforms: Set<string>;
  endProgress: number;
  endLane: number;
}

export function spaceJumpTileKey(progress: number, lane: number): string {
  return `${progress}:${lane}`;
}

/** Walks a level's path from (progress 0, centre lane) and records every
 * checkpoint it passes through — the flat "does your run pass through
 * exactly these tiles" check both the level's own rendering and
 * SpaceJumpActivity's run simulation are built on. */
export function simulateSpaceJumpPath(path: SpaceJumpMoveSpec[]): SpaceJumpSolution {
  let progress = 0;
  let lane = START_LANE;
  const platforms = new Set<string>([spaceJumpTileKey(0, START_LANE)]);
  for (const step of path) {
    if (step === 'L') lane = Math.max(0, lane - 1);
    else if (step === 'R') lane = Math.min(LANE_COUNT - 1, lane + 1);
    else progress += step;
    platforms.add(spaceJumpTileKey(progress, lane));
  }
  return { platforms, endProgress: progress, endLane: lane };
}

/** Thirty stages, split into seven difficulty tiers so a student who's
 * fully occupied for two minutes on the old five-stage version has a real
 * curriculum's worth of content here instead:
 *   1-3   pure forward sequencing, no lanes yet (matches the old opening)
 *   4-6   introduces Left/Right — short, single lane shift each
 *   7-9   introduces Repeat (long same-distance runs), still simple lanes
 *   10-13 Repeat runs AND multiple lane shifts combined
 *   14-18 longer sequences (10-14 moves), two separate repeat runs
 *   19-24 longer still (13-18 moves), frequent lane shifts
 *   25-30 the final gauntlet — up to 27 moves, everything combined
 */
export const SPACE_JUMP_LEVELS: SpaceJumpLevel[] = [
  { title: 'First Hops', goal: 'Jump the robot from the launch pad to the flag. Watch the gap size before each jump — landing in the void ends the run.', path: [2, 2, 3], showRepeatBlocks: false },
  { title: 'Longer Leaps', goal: "Five jumps this time, and they're not all the same size. Plan the whole sequence before you hit Run.", path: [1, 3, 2, 4, 1], showRepeatBlocks: false },
  { title: 'Mixed Distances', goal: 'No pattern to lean on here — read every gap carefully.', path: [3, 1, 4, 2, 3], showRepeatBlocks: false },
  { title: 'Shift Right', goal: 'New move: Move Right shifts the robot one lane over without any forward progress. Use it once to reach the flag.', path: [2, 'R', 3], showRepeatBlocks: false },
  { title: 'Shift Left', goal: 'Same idea, the other way — Move Left shifts back a lane.', path: [3, 'L', 2], showRepeatBlocks: false },
  { title: 'There and Back', goal: 'Shift right, then left again, with jumps either side.', path: [2, 'R', 2, 'L', 3], showRepeatBlocks: false },
  { title: 'Loop Launch', goal: 'Six jumps in a row, all the same size. You COULD tap "Jump 3" six times… or drop in a Repeat block and let it do the work.', path: [3, 3, 3, 3, 3, 3], showRepeatBlocks: true },
  { title: 'Repeat, Then Shift', goal: 'A repeating run, then one lane shift to finish.', path: [2, 2, 2, 2, 'R', 3], showRepeatBlocks: true },
  { title: 'Shift, Then Repeat', goal: 'This time the shift comes first.', path: [1, 1, 1, 1, 'L', 4], showRepeatBlocks: true },
  { title: 'Double Repeat', goal: 'Two separate repeating runs, split by a single lane shift.', path: [2, 2, 2, 'R', 3, 3, 3], showRepeatBlocks: true },
  { title: 'Sandwich', goal: 'A repeat run, then a single jump either side of a shift.', path: [4, 4, 4, 'R', 1, 'L', 2], showRepeatBlocks: true },
  { title: 'Zig and Zag', goal: 'Single jumps and two lane shifts in a row — plan the whole path before running it.', path: [1, 'R', 4, 'L', 2, 3], showRepeatBlocks: true },
  { title: 'Two Repeats, One Shift', goal: 'Two repeating runs either side of a single shift.', path: [2, 2, 2, 2, 'R', 3, 3, 3, 'L', 1], showRepeatBlocks: true },
  { title: 'Double Trouble', goal: 'Two repeating runs and two lane shifts this time.', path: [3, 3, 3, 'R', 2, 2, 2, 2, 'L', 1, 4], showRepeatBlocks: true },
  { title: 'Varied Run', goal: 'Single jumps, a repeat run, and a shift all in one sequence.', path: [1, 4, 'R', 2, 2, 2, 'L', 3, 3, 3], showRepeatBlocks: true },
  { title: 'Three Shifts', goal: 'Left, right, left again — track which lane you\'re actually in.', path: [2, 'R', 3, 'L', 4, 'R', 1], showRepeatBlocks: true },
  { title: 'Long Haul', goal: 'The longest sequence yet — take it one block at a time.', path: [1, 1, 1, 1, 'R', 2, 2, 2, 'L', 3, 4], showRepeatBlocks: true },
  { title: 'Both Repeats', goal: 'Two repeat runs of different sizes, either side of a shift.', path: [4, 4, 4, 4, 'L', 1, 1, 1, 'R', 2, 3], showRepeatBlocks: true },
  { title: 'Four Lanes of Travel', goal: 'Three separate lane shifts, woven between jumps.', path: [2, 'R', 1, 'L', 3, 'R', 2, 'L', 4], showRepeatBlocks: true },
  { title: 'Marathon', goal: 'Three repeat runs across three different lanes — this one takes real planning.', path: [3, 3, 3, 'R', 2, 2, 2, 2, 'L', 1, 1, 1, 'L', 4], showRepeatBlocks: true },
  { title: 'Cross Country', goal: 'Long runs, three shifts, ending on the far lane.', path: [1, 4, 4, 'R', 3, 3, 3, 'L', 2, 2, 2, 2, 'R', 1, 1], showRepeatBlocks: true },
  { title: 'Zigzag Marathon', goal: 'Four separate repeat runs, shifting lane between every one.', path: [2, 2, 'R', 1, 1, 1, 1, 'L', 4, 4, 4, 'R', 3, 3], showRepeatBlocks: true },
  { title: 'Full Traverse', goal: 'Every lane, several repeat runs — read it carefully before building.', path: [3, 3, 3, 3, 'L', 2, 2, 2, 'R', 1, 1, 1, 1, 'L', 4], showRepeatBlocks: true },
  { title: 'Long Shift Chain', goal: 'Three lane shifts, four repeat runs — the longest one yet.', path: [4, 4, 4, 4, 'R', 2, 2, 2, 2, 'L', 1, 1, 1, 1, 'L', 3, 3, 3], showRepeatBlocks: true },
  { title: 'Gauntlet I', goal: 'Everything you\'ve learned so far, in one long run.', path: [2, 2, 2, 'R', 1, 1, 1, 1, 'L', 4, 4, 4, 'R', 3, 3, 3, 'L', 2, 2], showRepeatBlocks: true },
  { title: 'Gauntlet II', goal: 'Four repeat runs, three shifts — keep track of your lane.', path: [1, 1, 1, 1, 'R', 3, 3, 3, 'L', 2, 2, 2, 2, 'R', 4, 4, 4, 'L', 1, 1], showRepeatBlocks: true },
  { title: 'Gauntlet III', goal: 'The longest run yet — build it in sections and check each one.', path: [3, 3, 3, 3, 'L', 1, 1, 1, 'R', 2, 2, 2, 2, 'L', 4, 4, 4, 'R', 3, 3], showRepeatBlocks: true },
  { title: 'Gauntlet IV', goal: 'Four repeat runs of four different sizes, three shifts between them.', path: [2, 2, 2, 2, 'R', 1, 1, 1, 1, 'L', 3, 3, 3, 'R', 4, 4, 4, 4, 'L', 2, 2, 2], showRepeatBlocks: true },
  { title: 'Gauntlet V', goal: 'Almost the final stage — this one has more moves than any before it.', path: [4, 4, 4, 4, 'L', 2, 2, 2, 2, 'R', 1, 1, 1, 1, 'R', 3, 3, 3, 3], showRepeatBlocks: true },
  { title: 'Final Frontier', goal: 'The full challenge — repeat runs of every size, shifts in both directions. Take your time and build it carefully.', path: [1, 1, 1, 1, 'R', 3, 3, 3, 3, 'L', 2, 2, 2, 2, 'L', 4, 4, 4, 4, 'R', 1, 1, 1, 1, 'R', 3, 3, 3], showRepeatBlocks: true },
];
