/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { BOARD_SIZE } from './boardData';
import { sound } from './soundEffects';
import { GameState } from './types';

const HOP_INTERVAL_MS = 320;

/** Watches every player's `position` across GameState updates (single-player,
 * bot turns, and polled-in remote multiplayer moves alike — this just diffs
 * state, it doesn't care who moved) and animates each real move as a
 * tile-by-tile hop with a step sound per square and a landing thud at the
 * end, instead of the token silently teleporting straight to its new tile.
 * A player being sent to the Debug Cell (SEGFAULT/RUNTIME ERROR) is a direct
 * teleport in the real game, not a walk, so that's a snap + alert sound
 * rather than a hop. */
export function useTokenHopAnimation(game: GameState | null) {
  const prevPositionRef = useRef<Record<string, number>>({});
  const prevInDebugCellRef = useRef<Record<string, boolean>>({});
  const animatingRef = useRef<Set<string>>(new Set());
  const [displayPositions, setDisplayPositions] = useState<Record<string, number>>({});
  const [hoppingIds, setHoppingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!game) return;

    game.players.forEach((p) => {
      const prevPos = prevPositionRef.current[p.id];
      const wasInDebugCell = prevInDebugCellRef.current[p.id] || false;

      if (prevPos === undefined) {
        prevPositionRef.current[p.id] = p.position;
        prevInDebugCellRef.current[p.id] = p.inDebugCell;
        setDisplayPositions((s) => ({ ...s, [p.id]: p.position }));
        return;
      }

      if (prevPos !== p.position && !animatingRef.current.has(p.id)) {
        const becameJailed = p.inDebugCell && !wasInDebugCell;
        if (becameJailed) {
          sound.playJailAlert();
          setDisplayPositions((s) => ({ ...s, [p.id]: p.position }));
        } else {
          const steps = (p.position - prevPos + BOARD_SIZE) % BOARD_SIZE;
          if (steps === 0) {
            setDisplayPositions((s) => ({ ...s, [p.id]: p.position }));
          } else {
            animatingRef.current.add(p.id);
            setHoppingIds(new Set(animatingRef.current));
            let hopsDone = 0;
            const hop = () => {
              hopsDone += 1;
              const tile = (prevPos + hopsDone) % BOARD_SIZE;
              setDisplayPositions((s) => ({ ...s, [p.id]: tile }));
              if (hopsDone < steps) {
                sound.playStep(hopsDone);
                setTimeout(hop, HOP_INTERVAL_MS);
              } else {
                sound.playLanding();
                animatingRef.current.delete(p.id);
                setHoppingIds(new Set(animatingRef.current));
              }
            };
            sound.playStep(0);
            setTimeout(hop, HOP_INTERVAL_MS);
          }
        }
      }

      prevPositionRef.current[p.id] = p.position;
      prevInDebugCellRef.current[p.id] = p.inDebugCell;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game]);

  return { displayPositions, hoppingIds };
}
