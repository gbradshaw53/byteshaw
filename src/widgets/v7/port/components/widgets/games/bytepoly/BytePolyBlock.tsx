/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw, Wifi } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { safeLocalStorageGet } from '../../../../utils/safeStorage';
import { ActiveGameView } from './ActiveGameView';
import { LobbyPanel } from './LobbyPanel';
import { PlayerPieceToken } from './PlayerPieceToken';
import { PLAYER_TOKENS } from './playerTokens';
import { useByteGameEngine } from './useByteGameEngine';
import { useByteGameMultiplayer } from './useByteGameMultiplayer';

interface BytePolyBlockProps {
  block?: CurriculumBlock;
  onStudentScoreChange?: (points: number) => void;
  isFullscreen?: boolean;
  setIsFullscreen?: (val: boolean) => void;
}

type Mode = 'menu' | 'single' | 'online';

function getDisplayName(): string {
  const raw = safeLocalStorageGet('cs_logged_in_user') || '';
  return raw.trim() || 'You';
}

/** Thin shell: menu → single-player (vs. bots) or online (invite year-group
 * classmates) — both ultimately render the same ActiveGameView against the
 * same GameState/dispatch shape, whether it's coming from the local
 * reducer-backed engine or the polling multiplayer hook. */
export function BytePolyBlock({ block, onStudentScoreChange, isFullscreen, setIsFullscreen }: BytePolyBlockProps) {
  const blockId = block?.id || 'bytepoly-standalone';
  const [humanName] = useState(getDisplayName);
  const [mode, setMode] = useState<Mode>('menu');
  const [botCount, setBotCount] = useState(2);

  const sp = useByteGameEngine(blockId, humanName);
  const mp = useByteGameMultiplayer();

  const [awardedForGameEnd, setAwardedForGameEnd] = useState(false);
  const lastProgressRef = useRef<{ assets: number }>({ assets: 0 });

  const activeGame = mode === 'single' ? sp.game : mode === 'online' ? mp.game : null;
  const myId = mode === 'single' ? 'human' : mp.myUid || '';
  const me = activeGame?.players.find((p) => p.id === myId);

  // Small, frequent XP trickle tied to real progress (buying an asset)
  // rather than one lump sum only at the very end.
  useEffect(() => {
    if (!activeGame || !me || !onStudentScoreChange) return;
    if (me.ownedTileIds.length > lastProgressRef.current.assets) {
      onStudentScoreChange((me.ownedTileIds.length - lastProgressRef.current.assets) * 5);
    }
    lastProgressRef.current = { assets: me.ownedTileIds.length };
  }, [activeGame, me, onStudentScoreChange]);

  useEffect(() => {
    if (!activeGame || activeGame.status !== 'ended' || awardedForGameEnd) return;
    setAwardedForGameEnd(true);
    if (onStudentScoreChange) {
      onStudentScoreChange(activeGame.winnerId === myId ? 25 : 10);
    }
  }, [activeGame, awardedForGameEnd, onStudentScoreChange, myId]);

  const handleStartSingle = () => {
    setAwardedForGameEnd(false);
    lastProgressRef.current = { assets: 0 };
    sp.startNewGame(botCount);
    setMode('single');
  };

  const handleBackToMenu = () => {
    setAwardedForGameEnd(false);
    setMode('menu');
  };

  // A finished game's "Play Again"/"Back to Menu" button must actually
  // clear that mode's game state AND return to the top-level menu — without
  // the mode reset, activeGame goes null while mode stays 'single'/'online'
  // and neither the menu nor the lobby's own empty-state renders, leaving a
  // blank screen.
  const handlePlayAgain = () => {
    if (mode === 'single') sp.resetGame();
    else void mp.endGame();
    handleBackToMenu();
  };

  if (mode === 'menu') {
    return (
      <div className="bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-2xl p-8 text-center space-y-5" id={`block-bytepoly-${blockId}`}>
        <div>
          <div className="flex items-center justify-center gap-1.5 mb-3">
            {PLAYER_TOKENS.slice(0, 5).map((t) => (
              <React.Fragment key={t.id}><PlayerPieceToken token={t} size="md" /></React.Fragment>
            ))}
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">KS3 Computing</span>
          <h2 className="text-2xl font-black text-white mt-1">BytePoly</h2>
          <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto">
            A Monopoly-style board game of CS topics — buy Hardware Assets, charge rent, dodge Segfaults, and survive System Interrupts.
          </p>
        </div>

        {sp.game ? (
          <button type="button" onClick={() => setMode('single')} className="px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-black text-sm cursor-pointer">
            Resume Your Game
          </button>
        ) : (
          <>
            <div className="flex items-center justify-center gap-2">
              <label className="text-xs text-slate-400">Opponents:</label>
              {[1, 2].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setBotCount(n)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                    botCount === n ? 'bg-cyan-600 border-cyan-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-500'
                  }`}
                >
                  {n} bot{n > 1 ? 's' : ''}
                </button>
              ))}
            </div>
            <button type="button" onClick={handleStartSingle} className="px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-black text-sm cursor-pointer transition-colors shadow-lg">
              Play Solo vs. Bots
            </button>
          </>
        )}

        <div className="pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={() => setMode('online')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-indigo-600 text-indigo-300 hover:bg-indigo-950/40 font-black text-sm cursor-pointer transition-colors"
          >
            <Wifi className="w-4 h-4" /> Play Online with Classmates
          </button>
          <p className="text-[11px] text-slate-500 mt-2">Invite students in your year group, each on their own device.</p>
        </div>
      </div>
    );
  }

  if (mode === 'online' && (!mp.game || mp.game.status !== 'active')) {
    return (
      <div className="bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-2xl p-6" id={`block-bytepoly-${blockId}`}>
        <LobbyPanel mp={mp} onBack={handleBackToMenu} />
      </div>
    );
  }

  if (!activeGame || !myId) return null;

  return (
    <div className={`bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-2xl overflow-hidden ${isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''}`} id={`block-bytepoly-${blockId}`}>
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400">KS3 Computing {mode === 'online' ? '· Online' : ''}</span>
          <h2 className="text-base font-black text-white">BytePoly</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePlayAgain}
            title={mode === 'single' ? 'New game' : 'End game'}
            className="p-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          {setIsFullscreen && (
            <button type="button" onClick={() => setIsFullscreen(!isFullscreen)} title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'} className="p-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 cursor-pointer">
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      <ActiveGameView
        game={activeGame}
        myId={myId}
        dispatch={mode === 'single' ? sp.dispatch : mp.dispatch}
        onPlayAgain={handlePlayAgain}
        playAgainLabel={mode === 'single' ? 'Play Again' : 'Back to Menu'}
      />
    </div>
  );
}
