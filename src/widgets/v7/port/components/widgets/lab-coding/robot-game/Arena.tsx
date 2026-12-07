import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { RobotConfig, ArenaState, TutorialChallenge } from './types';
import { createInitialArenaState, updateRobotPhysics, stepRobotProgram, updateArenaSimulation, ARENA_WIDTH, ARENA_HEIGHT } from './compiler';
import { drawArena } from './arena/arenaRenderer';
import { audio } from '../../../../lib/audio';
import { Play, Pause, RotateCcw, Crosshair, Trophy } from 'lucide-react';

interface ArenaProps {
  roster: RobotConfig[];
  activeChallenge: TutorialChallenge | null;
  onCompleteChallenge: (challengeId: string) => void;
  onAddScore: (points: number) => void;
}

export const Arena: React.FC<ArenaProps> = ({
  roster,
  activeChallenge,
  onCompleteChallenge,
  onAddScore,
}) => {
  const [selectedBotIds, setSelectedBotIds] = useState<string[]>([roster[0]?.id || 'r1']);
  const [arenaState, setArenaState] = useState<ArenaState>(() => createInitialArenaState([roster[0] || {
    id: 'r1',
    name: 'DefaultBot',
    chassis: 'tank',
    weapon: 'laser',
    color: '#39ff14',
    program: []
  }]));
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [roundWinner, setRoundWinner] = useState<string | null>(null);

  // The simulation world used to be permanently 800x450 regardless of how
  // much screen the arena panel actually had, so filling the screen with
  // it (see the frame below) meant scaling the whole world up — bigger
  // screen, bigger robots. Measuring the frame and feeding its real size
  // into createInitialArenaState instead means free play fills the full
  // width with more battlefield, not a zoomed-in version of the same
  // small one; robot/obstacle sizes are untouched in arenaHelpers.ts, so
  // they stay a constant on-screen size either way. Never applied to
  // challenge sessions (see createInitialArenaState) — those keep the
  // original fixed 800x450 every tutorial's coordinates were authored
  // against. Floor matches the original size; ceiling avoids an
  // unreasonably huge world on an ultrawide monitor.
  const frameRef = useRef<HTMLDivElement>(null);
  const [worldSize, setWorldSize] = useState({ width: ARENA_WIDTH, height: ARENA_HEIGHT });

  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.min(1600, Math.max(ARENA_WIDTH, Math.round(rect.width)));
      const h = Math.round(w * (ARENA_HEIGHT / ARENA_WIDTH));
      setWorldSize(prev => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The HP/Energy stat cards below the canvas used to read straight off
  // arenaState.robots, which re-renders every simulation step — passive
  // energy regen (+0.5/tick, every tick, for any bot below max) meant those
  // numbers changed on essentially every animation frame (~60/sec, more at
  // higher speed multipliers), which read as constant flicker rather than a
  // readable stat. The canvas itself already redraws every frame straight
  // from stateRef (see the draw call below) regardless of React's render
  // cycle, so simulation smoothness doesn't depend on how often React
  // re-renders — only the on-screen NUMBERS needed to update less often.
  // displayRobots is synced from the simulation a few times a second while
  // playing (see the loop below) instead of on every step.
  const [displayRobots, setDisplayRobots] = useState(arenaState.robots);
  const lastDisplaySyncRef = useRef(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number | null>(null);
  const stateRef = useRef(arenaState);
  stateRef.current = arenaState;

  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  const speedRef = useRef(speedMultiplier);
  speedRef.current = speedMultiplier;

  // Keep the stat cards in sync immediately for every NON-simulation change
  // (initial load, bot selection, reset, challenge switch) — these only
  // ever happen while paused, so there's no flicker risk; the throttled
  // sync below takes over the instant playback starts.
  useEffect(() => {
    if (!isPlaying) {
      setDisplayRobots(arenaState.robots);
    }
  }, [arenaState, isPlaying]);

  useEffect(() => {
    if (!isPlaying) {
      const activeBots = roster.filter(r => selectedBotIds.includes(r.id));
      if (activeBots.length === 0 && roster.length > 0) {
        setSelectedBotIds([roster[0].id]);
      }
      const newState = createInitialArenaState(activeBots.length > 0 ? activeBots : [roster[0]], activeChallenge, worldSize.width, worldSize.height);
      setArenaState(newState);
      setRoundWinner(null);
    }
  }, [selectedBotIds, roster, activeChallenge, worldSize]);

  const handleToggleBotSelection = (botId: string) => {
    if (isPlaying) return;
    if (selectedBotIds.includes(botId)) {
      if (selectedBotIds.length > 1) {
        setSelectedBotIds(selectedBotIds.filter(id => id !== botId));
      }
    } else {
      if (selectedBotIds.length < 4) {
        setSelectedBotIds([...selectedBotIds, botId]);
      }
    }
  };

  const resetArena = () => {
    audio.init();
    audio.playClick();
    setIsPlaying(false);
    const activeBots = roster.filter(r => selectedBotIds.includes(r.id));
    const newState = createInitialArenaState(activeBots.length > 0 ? activeBots : [roster[0]], activeChallenge, worldSize.width, worldSize.height);
    setArenaState(newState);
    setRoundWinner(null);
  };

  useEffect(() => {
    let lastTime = performance.now();

    const loop = (time: number) => {
      const dt = (time - lastTime) / 1000;
      lastTime = time;

      if (isPlayingRef.current) {
        const steps = speedRef.current;
        for (let s = 0; s < steps; s++) {
          setArenaState(currentState => {
            if (currentState.gameOver) return currentState;

            const nextBots = currentState.robots.map(bot => {
              if (bot.isDestroyed) return bot;
              return stepRobotProgram(bot, currentState.robots, currentState.obstacles, currentState.hazards);
            });

            let nextProjectiles = [...(currentState.projectiles || [])];
            nextBots.forEach(bot => {
              if (bot.spawnProjectile) {
                bot.spawnProjectile = false;
                const speed = 9;
                const pX = bot.x + Math.cos(bot.angle) * (bot.radius + 12);
                const pY = bot.y + Math.sin(bot.angle) * (bot.radius + 12);
                nextProjectiles.push({
                  id: `proj-${Math.random().toString(36).substring(2, 9)}`,
                  sourceRobotId: bot.id,
                  x: pX,
                  y: pY,
                  vx: Math.cos(bot.angle) * speed,
                  vy: Math.sin(bot.angle) * speed,
                  radius: 4,
                  color: bot.color,
                  damage: bot.weapon === 'saw' ? 25 : 20,
                  distanceTraveled: 0,
                  maxDistance: 450
                });
              }
            });

            const { updatedRobots: nextPhysics, updatedProjectiles } = updateArenaSimulation(
              nextBots,
              nextProjectiles,
              currentState.obstacles,
              currentState.hazards,
              currentState.arenaWidth,
              currentState.arenaHeight
            );

            let winner = currentState.roundWinner;
            let gameOver = currentState.gameOver;

            const aliveBots = nextPhysics.filter(b => !b.isDestroyed);
            if (!winner) {
              if (activeChallenge) {
                if (activeChallenge.id === 'tut-1') {
                  const goal = currentState.goals[0];
                  if (goal && !goal.collected) {
                    const primary = nextPhysics[0];
                    if (primary) {
                      const dist = Math.hypot(primary.x - goal.x, primary.y - goal.y);
                      if (dist < goal.radius + primary.radius) {
                        goal.collected = true;
                        winner = primary.name;
                        gameOver = true;
                        onCompleteChallenge('tut-1');
                        onAddScore(50);
                        audio.playShieldBlock();
                      }
                    }
                  }
                } else if (activeChallenge.id === 'tut-2' || activeChallenge.id === 'tut-3') {
                  const enemies = nextPhysics.filter(b => b.id.startsWith('dummy') || b.id.startsWith('ram'));
                  if (enemies.every(e => e.isDestroyed)) {
                    winner = nextPhysics.find(b => !b.id.startsWith('dummy') && !b.id.startsWith('ram'))?.name || 'Cadet';
                    gameOver = true;
                    onCompleteChallenge(activeChallenge.id);
                    onAddScore(100);
                    audio.playExplosion();
                  }
                }
              } else {
                if (aliveBots.length <= 1 && nextPhysics.length > 1) {
                  winner = aliveBots.length === 1 ? aliveBots[0].name : 'DRAW / STALEMATE';
                  gameOver = true;
                  if (aliveBots.length === 1 && !aliveBots[0].id.startsWith('dummy')) {
                    onAddScore(75);
                  }
                  audio.playExplosion();
                }
              }
            }

            if (gameOver && !roundWinner && winner) {
              setRoundWinner(winner);
              setIsPlaying(false);
            }

            return {
              ...currentState,
              robots: nextPhysics,
              projectiles: updatedProjectiles,
              roundWinner: winner,
              gameOver: gameOver
            };
          });
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          drawArena(ctx, stateRef.current);
        }
      }

      // Sync the readable stat cards at most ~6 times/sec while playing —
      // frequent enough to feel live, slow enough to actually read.
      if (isPlayingRef.current && time - lastDisplaySyncRef.current > 160) {
        lastDisplaySyncRef.current = time;
        setDisplayRobots(stateRef.current.robots);
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [activeChallenge, onCompleteChallenge, onAddScore, roundWinner]);

  return (
    <div id="combat-arena-panel" className="bg-[#0c0c0e] border border-white/10 rounded-sm p-5 shadow-[0_0_20px_rgba(0,0,0,0.5)] h-full min-h-0 flex flex-col justify-between">
      <div className="flex justify-between items-center border-b border-white/10 pb-3 flex-wrap gap-3">
        <div>
          <h2 className="text-sm font-black font-display tracking-widest text-[#39ff14] flex items-center gap-2 uppercase">
            <Crosshair size={16} className="text-[#39ff14]" />
            LIVE COMBAT ARENA // AUTOMATED SIMULATION
          </h2>
          <p className="text-[11px] text-white/50 font-sans mt-0.5">
            {activeChallenge ? `Active Lab Challenge: ${activeChallenge.title}` : 'Select up to 4 contestant bots from your depot roster and run simulation.'}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {!activeChallenge && (
            <div className="flex items-center gap-1 bg-[#111114] p-1 rounded-sm border border-white/10">
              <span className="text-[9px] font-mono text-white/40 uppercase px-2 font-black">ROSTERS:</span>
              {roster.map(bot => {
                const isSelected = selectedBotIds.includes(bot.id);
                return (
                  <button
                    key={bot.id}
                    id={`arena-bot-toggle-${bot.id}`}
                    onClick={() => handleToggleBotSelection(bot.id)}
                    disabled={isPlaying}
                    className={`px-2.5 py-1 rounded-sm text-[9px] font-mono font-black uppercase transition cursor-pointer select-none ${
                      isSelected
                        ? 'bg-[#39ff14]/20 text-[#39ff14] border border-[#39ff14]/40 shadow-[0_0_8px_rgba(57,255,20,0.1)]'
                        : 'bg-white/5 text-white/40 border border-white/5 hover:bg-white/10'
                    }`}
                  >
                    {bot.name}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-1 bg-[#111114] p-1 rounded-sm border border-white/10">
            <span className="text-[9px] font-mono text-white/40 uppercase px-2 font-black">SPEED:</span>
            {[1, 2, 4].map(spd => (
              <button
                key={spd}
                id={`arena-speed-${spd}x`}
                onClick={() => setSpeedMultiplier(spd)}
                className={`px-2 py-1 rounded-sm text-[9px] font-mono font-black uppercase transition cursor-pointer select-none ${
                  speedMultiplier === spd
                    ? 'bg-[#39ff14] text-black shadow-[0_0_8px_rgba(57,255,20,0.3)]'
                    : 'bg-white/5 text-white/50 hover:bg-white/10'
                }`}
              >
                {spd}X
              </button>
            ))}
          </div>

          <button
            id="arena-reset-btn"
            onClick={resetArena}
            className="flex items-center gap-1.5 px-3 py-2 bg-white/5 hover:bg-white/15 text-white/80 border border-white/10 rounded-sm text-[10px] font-mono font-black uppercase tracking-wider transition cursor-pointer select-none"
          >
            <RotateCcw size={12} />
            RESET
          </button>

          <button
            id="arena-play-pause-btn"
            onClick={() => {
              audio.init();
              setIsPlaying(!isPlaying);
              audio.playClick();
            }}
            className={`flex items-center gap-2 px-5 py-2 rounded-sm text-[10px] font-mono font-black uppercase tracking-widest transition cursor-pointer select-none ${
              isPlaying
                ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                : 'bg-[#39ff14] hover:bg-white text-black shadow-[0_0_15px_rgba(57,255,20,0.3)]'
            }`}
          >
            {isPlaying ? <Pause size={13} /> : <Play size={13} />}
            {isPlaying ? 'PAUSE SIMULATION' : 'START SIMULATION'}
          </button>
        </div>
      </div>

      {/* Was a fixed aspect-[16/9] box capped at max-h-[440px] — a hard
          ceiling well short of the screen space actually available below
          the header/tabs, and later a fixed 800x450 world that just got
          zoomed in when this frame was allowed to grow. Free play's world
          now scales with this frame's real measured size (see worldSize
          above), so a wider frame shows a wider battlefield at the same
          robot scale, not a bigger picture of a small one. The canvas's
          own width/height attributes match that measured world size 1:1,
          so object-contain never has to scale the rendered image up or
          down at all — it stays exactly full width/height. */}
      <div ref={frameRef} className="my-4 relative w-full flex-1 min-h-[300px] bg-[#070709] border border-white/10 rounded-sm overflow-hidden shadow-[inset_0_0_30px_rgba(0,0,0,0.9)] flex items-center justify-center">
        <div className="absolute inset-0 bg-scanlines pointer-events-none opacity-20" />

        <canvas
          ref={canvasRef}
          width={arenaState.arenaWidth}
          height={arenaState.arenaHeight}
          className="w-full h-full object-contain"
        />

        {roundWinner && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center text-center p-6 space-y-4 animate-fade-in z-20">
            <div className="p-3 bg-[#39ff14]/10 border border-[#39ff14]/30 rounded-full text-[#39ff14] animate-bounce">
              <Trophy size={36} />
            </div>
            <div>
              <span className="text-xs font-mono text-white/40 uppercase tracking-widest block mb-1">
                COMBAT SIMULATION ROUND CONCLUDED
              </span>
              <h3 className="text-3xl font-black font-display tracking-tight text-[#39ff14] uppercase">
                WINNER: {roundWinner}
              </h3>
            </div>
            <p className="text-xs font-mono text-white/70 max-w-md uppercase leading-relaxed">
              {activeChallenge ? 'Lab challenge objectives successfully cleared! Score points awarded.' : 'All opponent combat bots have been successfully decommissioned.'}
            </p>
            <button
              id="arena-play-again-btn"
              onClick={resetArena}
              className="mt-4 px-6 py-3 bg-[#39ff14] hover:bg-white text-black font-black font-mono text-xs uppercase tracking-widest rounded-sm transition cursor-pointer shadow-[0_0_20px_rgba(57,255,20,0.3)]"
            >
              DEPLOY NEXT ROUND 🚀
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {displayRobots.map(bot => (
          <div
            key={bot.id}
            className={`p-3 rounded-sm border flex flex-col justify-between font-mono ${
              bot.isDestroyed
                ? 'bg-red-500/10 border-red-500/30 opacity-60'
                : 'bg-[#111114] border-white/10'
            }`}
          >
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: bot.color }} />
                <span className="font-extrabold text-white text-xs uppercase truncate max-w-[100px]">{bot.name}</span>
              </div>
              <span className={`text-[8px] px-1.5 py-0.5 rounded-sm font-black ${bot.isDestroyed ? 'bg-red-500 text-white' : 'bg-white/10 text-[#39ff14]'}`}>
                {bot.isDestroyed ? 'DESTROYED' : 'ONLINE'}
              </span>
            </div>

            <div className="space-y-1 text-[10px]">
              <div className="flex justify-between text-white/60">
                <span>HEALTH:</span>
                <span className={bot.health < 40 ? 'text-red-400 font-bold' : 'text-[#39ff14] font-bold'}>
                  {Math.round(bot.health)} / {bot.maxHealth} HP
                </span>
              </div>
              <div className="w-full bg-black/60 h-1.5 rounded-full overflow-hidden border border-white/5">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.max(0, (bot.health / bot.maxHealth) * 100)}%`,
                    backgroundColor: bot.health < 40 ? '#ef4444' : bot.color
                  }}
                />
              </div>

              <div className="flex justify-between text-white/50 pt-1">
                <span>ENERGY:</span>
                <span className="text-[#38bdf8] font-bold">{Math.round(bot.energy)} EN</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
