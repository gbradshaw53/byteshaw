import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { LANE_COUNT, SPACE_JUMP_LEVELS, simulateSpaceJumpPath, spaceJumpTileKey } from './content';
import { playAllStagesClearSound, playFallSound, playJumpSound, playStageClearSound } from './sounds';
import { ROBOT_WIDTH, TILE_SIZE, expandSequence, laneLeft, topOffset, type SeqStep } from './geometry';
import SequencePanel from './SequencePanel';
// CC0 (public domain) sprites: Kenney's "Robot Pack" robot and a CC0 sci-fi
// platform tile, both from opengameart.org (copied from CompshawV7).
import robotIdle1 from '../../../assets/images/space_jump_robot_idle1.png';
import robotIdle2 from '../../../assets/images/space_jump_robot_idle2.png';
import robotJump from '../../../assets/images/space_jump_robot_jump.png';
import platformTile from '../../../assets/images/space_jump_platform.png';

interface Particle { id: number; x: number; y: number; type: 'thruster' | 'dust' }
interface Hop { key: number; dx: number; dy: number; duration: number; height: number }

interface Props {
  cleared: boolean[];
  onCleared: (level: number) => void;
}

const SCENE_W = 312;
const SCENE_H = 440;
const wait = (ms: number) => new Promise((res) => setTimeout(res, ms));

/** Robot Space Jump: stage picker, the scrolling space board, and the block panel. */
export default function SpaceJumpActivity({ cleared, onCleared }: Props) {
  const [current, setCurrent] = useState(0);
  const level = SPACE_JUMP_LEVELS[current];
  const solution = useMemo(() => simulateSpaceJumpPath(level.path), [level]);
  const [sequence, setSequence] = useState<SeqStep[]>([]);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  // Where the robot rests; a hop animates a transform from there.
  const [rest, setRest] = useState({ progress: 0, lane: 1 });
  const [hop, setHop] = useState<Hop | null>(null);
  const [fell, setFell] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [shake, setShake] = useState(0);
  const [idleFrame, setIdleFrame] = useState(0);
  const counter = useRef(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => void (alive.current = false);
  }, []);

  useEffect(() => {
    if (hop || fell) return;
    const t = setInterval(() => setIdleFrame((f) => 1 - f), 380);
    return () => clearInterval(t);
  }, [hop, fell]);

  const top = (progress: number) => topOffset(progress, solution.endProgress);

  const scrollTo = (progress: number, behavior: ScrollBehavior = 'smooth') => {
    const el = trackRef.current;
    if (el) el.scrollTo({ top: Math.max(0, top(progress) + TILE_SIZE / 2 - el.clientHeight / 2), behavior });
  };
  // Start each stage scrolled to the launch pad (scroll 0 is the flag end).
  useEffect(() => scrollTo(0, 'auto'), [current]); // eslint-disable-line react-hooks/exhaustive-deps

  const spawn = (x: number, y: number, type: Particle['type'], count: number) => {
    const made = Array.from({ length: count }, () => ({ id: ++counter.current, x: x + Math.random() * 10 - 5, y, type }));
    setParticles((p) => [...p, ...made]);
    setTimeout(() => alive.current && setParticles((p) => p.filter((q) => !made.includes(q))), 450);
  };

  const placeAtStart = () => {
    setRest({ progress: 0, lane: 1 });
    setHop(null);
    setFell(false);
    setMessage(null);
  };

  const goTo = (i: number) => {
    setCurrent(i);
    setSequence([]);
    placeAtStart();
  };

  const reset = () => {
    placeAtStart();
    scrollTo(0);
  };

  const run = async () => {
    if (!sequence.length || running) return;
    setRunning(true);
    placeAtStart();
    scrollTo(0);
    await wait(150);
    let progress = 0;
    let lane = 1;
    for (const move of expandSequence(sequence)) {
      if (!alive.current) return;
      const from = { progress, lane };
      if (move.kind === 'jump') progress += move.distance;
      else lane = Math.max(0, Math.min(LANE_COUNT - 1, lane + move.dir));
      // Bigger jumps take longer and arc higher; a lane shift is always the same.
      const duration = move.kind === 'jump' ? 260 + move.distance * 40 : 300;
      const height = move.kind === 'jump' ? 20 + move.distance * 8 : 26;
      setHop({ key: ++counter.current, dx: laneLeft(lane) - laneLeft(from.lane), dy: top(progress) - top(from.progress), duration, height });
      playJumpSound();
      spawn(laneLeft(from.lane) + TILE_SIZE / 2, top(from.progress) + TILE_SIZE / 2 + 20, 'thruster', 4);
      scrollTo(progress);
      await wait(duration);
      if (!alive.current) return;
      setRest({ progress, lane });
      setHop(null);
      if (!solution.platforms.has(spaceJumpTileKey(progress, lane))) {
        setFell(true);
        playFallSound();
        setShake((s) => s + 1);
        setMessage({ text: '💥 The robot fell into the void! Reset and try a different sequence.', ok: false });
        setRunning(false);
        return;
      }
      spawn(laneLeft(lane) + TILE_SIZE / 2, top(progress) + TILE_SIZE / 2 + 10, 'dust', 3);
    }
    if (progress === solution.endProgress && lane === solution.endLane) {
      onCleared(current);
      const last = current === SPACE_JUMP_LEVELS.length - 1;
      (last ? playAllStagesClearSound : playStageClearSound)();
      setMessage({ text: last ? '🎉 All stages cleared — the robot made it across every platform!' : '🎉 Platform cleared! Choose the next stage to carry on.', ok: true });
    } else {
      setMessage({ text: 'Landed safely, but that’s not the final platform yet — add more moves and run again.', ok: false });
    }
    setRunning(false);
  };

  const tiles = useMemo(() => Array.from(solution.platforms, (key) => key.split(':').map(Number) as [number, number]), [solution]);
  const contentHeight = Math.max(top(0) + TILE_SIZE + 30, SCENE_H);

  return (
    <div className="grid gap-4 @3xl:grid-cols-2">
      <div key={shake} className={`min-w-0 rounded-xl border border-line bg-card p-4 ${shake ? 'animate-space-jump-shake' : ''}`}>
        <div className="mb-1.5 flex min-w-0 flex-nowrap gap-1 overflow-x-auto pb-1" role="group" aria-label="Stages">
          {SPACE_JUMP_LEVELS.map((_, i) => {
            const locked = i > 0 && !cleared[i - 1] && i !== current;
            return (
              <button
                key={i}
                type="button"
                disabled={locked || running}
                aria-current={i === current ? 'step' : undefined}
                aria-label={`Stage ${i + 1}${cleared[i] ? ', cleared' : locked ? ', locked' : ''}`}
                onClick={() => goTo(i)}
                className={`min-h-8 shrink-0 rounded-full border px-2.5 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40 ${
                  i === current ? 'border-teal bg-gcse-soft text-gcse-ink' : cleared[i] ? 'border-teal text-teal' : 'border-line bg-surface text-muted'
                }`}
              >
                {i + 1}{cleared[i] ? '✓' : ''}
              </button>
            );
          })}
        </div>
        <h4 className="mt-1 mb-0.5 text-sm">Stage {current + 1} · {level.title}</h4>
        <p className="mt-0 mb-2 text-sm text-muted">{level.goal}</p>

        {/* The tilted floor is its own layer; the sprites sit in a flat scrolling layer above it. */}
        <div className="relative mx-auto max-w-full overflow-hidden rounded-lg border border-[#1d3358] bg-[#050a14]" style={{ width: SCENE_W, height: SCENE_H }}>
          <div
            className="absolute inset-0"
            aria-hidden
            style={{
              boxShadow: 'inset 0 3px 0 0 rgba(56,189,248,0.5)',
              background:
                'repeating-linear-gradient(90deg, rgba(56,189,248,0.35) 0px, rgba(56,189,248,0.35) 2px, transparent 2px, transparent 24px), repeating-linear-gradient(0deg, rgba(56,189,248,0.15) 0px, rgba(56,189,248,0.15) 1px, transparent 1px, transparent 22px), linear-gradient(180deg, #16264a 0%, #050a14 100%)',
              transform: 'perspective(320px) rotateX(55deg)',
              transformOrigin: 'bottom',
            }}
          />
          <div ref={trackRef} className="absolute inset-0 overflow-x-hidden overflow-y-auto" role="img" aria-label={`Robot in lane ${rest.lane + 1} of 3, ${rest.progress} of ${solution.endProgress} tiles along.${fell ? ' It fell.' : ''}`}>
            <div className="relative" style={{ width: SCENE_W, height: contentHeight }}>
              {tiles.map(([progress, lane]) => {
                const target = progress === solution.endProgress && lane === solution.endLane;
                return (
                  <div key={`${progress}:${lane}`} className="absolute" style={{ left: laneLeft(lane), top: top(progress), width: TILE_SIZE, height: TILE_SIZE }}>
                    <div className="absolute inset-0 rounded-md" style={{ boxShadow: `0 0 14px 3px ${target ? 'rgba(251,191,36,0.55)' : 'rgba(34,211,238,0.35)'}` }} />
                    <img src={platformTile} alt="" className="relative size-full object-contain" style={target ? { filter: 'sepia(1) saturate(4) hue-rotate(-10deg) brightness(1.1)' } : undefined} />
                    {target && <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-sm">🚩</span>}
                  </div>
                );
              })}

              {particles.map((p) => (
                <span
                  key={p.id}
                  aria-hidden
                  className={`pointer-events-none absolute ${p.type === 'thruster' ? 'animate-space-jump-thruster text-orange-400' : 'animate-space-jump-dust text-slate-400'}`}
                  style={{ left: p.x, top: p.y, fontSize: p.type === 'thruster' ? 13 : 16 }}
                >
                  {p.type === 'thruster' ? '✦' : '💨'}
                </span>
              ))}

              <div className="absolute flex items-end justify-center" style={{ left: laneLeft(rest.lane), top: top(rest.progress) - 6, width: TILE_SIZE, height: 56 }}>
                <div
                  className="absolute bottom-1 size-10 rounded-full"
                  style={{ background: `radial-gradient(circle, ${fell ? 'rgba(244,63,94,0.5)' : 'rgba(250,204,21,0.5)'} 0%, transparent 70%)` }}
                />
                <img
                  key={hop ? `hop-${hop.key}` : fell ? 'fell' : 'rest'}
                  src={hop || fell ? robotJump : idleFrame === 0 ? robotIdle1 : robotIdle2}
                  alt=""
                  className={`relative ${hop ? 'animate-space-jump-arc' : fell ? 'animate-space-jump-fall' : 'animate-gentle-float'}`}
                  style={{
                    width: ROBOT_WIDTH,
                    filter: fell ? 'sepia(1) saturate(6) hue-rotate(-50deg) brightness(0.85)' : undefined,
                    ...(hop
                      ? ({ '--jump-dx': `${hop.dx}px`, '--jump-dy': `${hop.dy}px`, '--jump-height': `${hop.height}px`, animationDuration: `${hop.duration}ms` } as CSSProperties)
                      : {}),
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <SequencePanel sequence={sequence} onChange={setSequence} showRepeat={level.showRepeatBlocks} running={running} onRun={run} onReset={reset} message={message} />
    </div>
  );
}
