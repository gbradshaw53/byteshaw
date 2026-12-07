import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { ComponentInfo, MICROBIT_COMPONENTS } from './microbitComponents';
import { SCENARIOS } from './microbitScenarios';
import { awardXpOnce } from '../../../../utils/studentXpOnce';
import { saveAssessmentScore, fetchRecordedScore } from '../../../../utils/assessmentScoreTracking';

/** Quiz rounds per game; the Markbook mark is how many were placed right first time. */
export const QUIZ_ROUNDS = 5;

export function useMicroBitData(blockId: string | undefined, onStudentScoreChange?: (points: number) => void, blockTitle?: string) {
  const [activeTab, setActiveTab] = useState<'explorer' | 'game' | 'scenarios' | 'challenges'>('explorer');
  const [currentSide, setCurrentSide] = useState<'front' | 'back'>('front');
  const [selectedComponent, setSelectedComponent] = useState<ComponentInfo>(MICROBIT_COMPONENTS[0]);

  // Game state
  const [gameScore, setGameScore] = useState<number>(0);
  const [activeTargetComponent, setActiveTargetComponent] = useState<ComponentInfo>(MICROBIT_COMPONENTS[0]);
  const [gameFeedback, setGameFeedback] = useState<string | null>(null);
  const [gameCompleted, setGameCompleted] = useState<boolean>(false);
  const [askedIds, setAskedIds] = useState<string[]>([]);
  // Markbook: correct first time this game, whether this target has had a
  // wrong drop, a lock while the next target loads, and the best mark
  // already recorded (a replay never lowers it).
  const [firstTry, setFirstTry] = useState(0);
  const missedThisTarget = useRef(false);
  const locked = useRef(false);
  const bestRecorded = useRef<number | null>(null);
  const [markStatus, setMarkStatus] = useState<'idle' | 'saving' | 'saved' | 'kept' | 'error'>('idle');
  const [bestMark, setBestMark] = useState<number | null>(null);

  useEffect(() => {
    if (!blockId) return;
    fetchRecordedScore(blockId).then((r) => {
      if (r) { bestRecorded.current = r.earned; setBestMark(r.earned); }
    });
  }, [blockId]);
  const [activeScenario, setActiveScenario] = useState(SCENARIOS[0]);
  const [scenarioCodeType, setScenarioCodeType] = useState<'block' | 'python'>('block');

  // Restart labeling challenge
  const startChallenge = () => {
    const shuffled = [...MICROBIT_COMPONENTS].sort(() => 0.5 - Math.random());
    setActiveTargetComponent(shuffled[0]);
    setAskedIds([shuffled[0].id]);
    setFirstTry(0);
    missedThisTarget.current = false;
    locked.current = false;
    setMarkStatus('idle');
    setGameScore(0);
    setGameFeedback(null);
    setGameCompleted(false);
  };

  const handleComponentClick = (comp: ComponentInfo) => {
    setSelectedComponent(comp);
  };

  const handleGameDrop = (comp: ComponentInfo) => {
    if (locked.current || gameCompleted) return;
    if (comp.id === activeTargetComponent.id) {
      locked.current = true;
      const nextScore = gameScore + 1;
      const nextFirstTry = firstTry + (missedThisTarget.current ? 0 : 1);
      setFirstTry(nextFirstTry);
      setGameScore(nextScore);
      setGameFeedback('Correct! 🎉 Spot on!');
      confetti({ particleCount: 30, spread: 60 });
      if (nextScore >= QUIZ_ROUNDS) {
        setGameCompleted(true);
        setGameFeedback('Challenge Complete! You are a micro:bit Master! 🏆');
        confetti({ particleCount: 100, spread: 80 });
        awardXpOnce(blockId, 'microbit_challenge', 10, onStudentScoreChange);
        if (blockId) {
          const prevBest = bestRecorded.current;
          if (prevBest !== null && prevBest >= nextFirstTry) {
            setMarkStatus('kept');
          } else {
            setMarkStatus('saving');
            saveAssessmentScore({
              blockId,
              blockTitle: blockTitle || 'micro:bit Component Quiz',
              blockType: 'quiz',
              earned: nextFirstTry,
              max: QUIZ_ROUNDS,
              markComplete: true,
            }).then((r) => {
              if (r.success) { bestRecorded.current = nextFirstTry; setBestMark(nextFirstTry); }
              setMarkStatus(r.success ? 'saved' : 'error');
            });
          }
        }
      } else {
        setTimeout(() => {
          const notAsked = MICROBIT_COMPONENTS.filter(c => !askedIds.includes(c.id) && c.id !== activeTargetComponent.id);
          const remaining = notAsked.length ? notAsked : MICROBIT_COMPONENTS.filter(c => c.id !== activeTargetComponent.id);
          const next = remaining[Math.floor(Math.random() * remaining.length)];
          setActiveTargetComponent(next);
          missedThisTarget.current = false;
          locked.current = false;
          setAskedIds((ids) => [...ids, next.id]);
          setGameFeedback(null);
        }, 1200);
      }
    } else {
      missedThisTarget.current = true;
      setGameFeedback('Not quite! Make sure you are dropping on the correct component. 🔍');
    }
  };

  return {
    activeTab,
    setActiveTab,
    currentSide,
    setCurrentSide,
    selectedComponent,
    setSelectedComponent,
    gameScore,
    activeTargetComponent,
    gameFeedback,
    gameCompleted,
    firstTry,
    markStatus,
    bestMark,
    activeScenario,
    setActiveScenario,
    scenarioCodeType,
    setScenarioCodeType,
    startChallenge,
    handleComponentClick,
    handleGameDrop,
  };
}
