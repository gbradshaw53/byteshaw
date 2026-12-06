import { useState, useEffect } from 'react';
import { CurriculumBlock } from '../shims';
import { CTTab } from './types';
import { awardXpOnce, hasAwardedXp } from '../shims';
import { appAlert } from '../shims';

export function useCTState(
  block: CurriculumBlock,
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void,
  onStudentScoreChange: (points: number) => void
) {
  const [activeTab, setActiveTab] = useState<CTTab>('learn');
  const [studentName, setStudentName] = useState<string>('Year 9 Scholar');
  const [selectedPillarFilter, setSelectedPillarFilter] = useState<'all' | 'decomp' | 'pattern' | 'abstract' | 'algo'>('all');

  // Seeded from the persisted cs_completed_blocks_ map, not just false — this
  // used to be purely component-local state, so re-solving an
  // already-completed challenge after a remount/reload (leaving the page and
  // coming back) awarded the same XP again on top of it looking "unsolved".
  const [scores, setScores] = useState<Record<string, boolean>>({
    decomposition: hasAwardedXp(block.id, 'ct_decomposition'),
    pattern: hasAwardedXp(block.id, 'ct_pattern'),
    abstraction: hasAwardedXp(block.id, 'ct_abstraction'),
    algorithm: hasAwardedXp(block.id, 'ct_algorithm'),
    debugging: hasAwardedXp(block.id, 'ct_debugging'),
    binary_search: hasAwardedXp(block.id, 'ct_binary_search'),
  });

  const handleTextChange = (field: keyof CurriculumBlock, value: string) => {
    onUpdateBlock({
      ...block,
      [field]: value
    });
  };

  // Challenge 1: Decomposition State
  const [selectedDecompIds, setSelectedDecompIds] = useState<string[]>([]);
  const [decompFeedback, setDecompFeedback] = useState<'none' | 'success' | 'fail'>('none');

  const handleToggleDecomp = (id: string) => {
    if (decompFeedback === 'success') return;
    setDecompFeedback('none');
    setSelectedDecompIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleVerifyDecomp = () => {
    const essentials = ['decomp-1', 'decomp-2', 'decomp-3', 'decomp-4'];
    const hasAllEssentials = essentials.every(id => selectedDecompIds.includes(id));
    const hasNoNoise = selectedDecompIds.every(id => essentials.includes(id));

    if (hasAllEssentials && hasNoNoise) {
      setDecompFeedback('success');
      setScores(prev => ({ ...prev, decomposition: true }));
      awardXpOnce(block.id, 'ct_decomposition', 15, onStudentScoreChange);
    } else {
      setDecompFeedback('fail');
    }
  };

  // Challenge 2: Pattern Recognition State
  const [selectedPatternId, setSelectedPatternId] = useState<string | null>(null);
  const [isDroneAnimating, setIsDroneAnimating] = useState(false);

  const handlePatternSelect = (id: string, isCorrect: boolean) => {
    setSelectedPatternId(id);
    if (isCorrect) {
      setIsDroneAnimating(true);
      setScores(prev => ({ ...prev, pattern: true }));
      awardXpOnce(block.id, 'ct_pattern', 15, onStudentScoreChange);
      setTimeout(() => setIsDroneAnimating(false), 4500);
    }
  };

  // Challenge 3: Abstraction State
  const [mapLayers, setMapLayers] = useState({
    trees: true,
    clouds: true,
    houses: true,
    subway: true
  });

  const [abstractionStep, setAbstractionStep] = useState<number>(1);
  const [selectedStations, setSelectedStations] = useState<string[]>([]);
  const [abstractFeedback, setAbstractFeedback] = useState<'none' | 'success' | 'fail'>('none');

  const layersAreAbstracted = !mapLayers.trees && !mapLayers.clouds && !mapLayers.houses && mapLayers.subway;

  const toggleLayer = (layer: keyof typeof mapLayers) => {
    if (abstractionStep === 2) return;
    setMapLayers(prev => ({ ...prev, [layer]: !prev[layer] }));
  };

  const handleStationClick = (station: string) => {
    if (abstractFeedback === 'success') return;
    setAbstractFeedback('none');
    setSelectedStations(prev => {
      if (prev.includes(station)) {
        return prev.filter(s => s !== station);
      }
      return [...prev, station];
    });
  };

  const handleVerifyAbstraction = () => {
    const correctPath = ['A', 'B', 'C', 'D'];
    const isCorrectOrder = selectedStations.length === 4 && selectedStations.every((val, index) => val === correctPath[index]);

    if (isCorrectOrder) {
      setAbstractFeedback('success');
      setScores(prev => ({ ...prev, abstraction: true }));
      awardXpOnce(block.id, 'ct_abstraction', 20, onStudentScoreChange);
    } else {
      setAbstractFeedback('fail');
    }
  };

  // Challenge 4: Logic Gates State
  const [inputB, setInputB] = useState<boolean>(false);
  const [inputC, setInputC] = useState<boolean>(false);
  const [gate1Operator, setGate1Operator] = useState<'AND' | 'OR' | 'XOR'>('AND');
  const [gate2Operator, setGate2Operator] = useState<'AND' | 'OR' | 'XOR'>('OR');
  const [logicFeedback, setLogicFeedback] = useState<'none' | 'success' | 'fail'>('none');

  const evaluateLogic = () => {
    const inputA = true;
    let gate1Val = false;
    if (gate1Operator === 'AND') gate1Val = inputA && inputB;
    else if (gate1Operator === 'OR') gate1Val = inputA || inputB;
    else if (gate1Operator === 'XOR') gate1Val = inputA !== inputB;

    let finalVal = false;
    if (gate2Operator === 'AND') finalVal = gate1Val && inputC;
    else if (gate2Operator === 'OR') finalVal = gate1Val || inputC;
    else if (gate2Operator === 'XOR') finalVal = gate1Val !== inputC;

    if (finalVal === true) {
      setLogicFeedback('success');
      setScores(prev => ({ ...prev, algorithm: true }));
      awardXpOnce(block.id, 'ct_algorithm', 20, onStudentScoreChange);
    } else {
      setLogicFeedback('fail');
    }
  };

  // Challenge 5: Debugging State
  const [debugStatus, setDebugStatus] = useState<'idle' | 'running_buggy' | 'running_fixed' | 'patched'>('idle');
  const [selectedFixOption, setSelectedFixOption] = useState<string | null>(null);
  const [carCounter, setCarCounter] = useState<number>(5);
  const [carsSaved, setCarsSaved] = useState<number[]>([]);
  const [debugFeedback, setDebugFeedback] = useState<'none' | 'success' | 'fail'>('none');

  const handleRunBuggyCode = () => {
    setDebugStatus('running_buggy');
    setCarCounter(5);
    setCarsSaved([]);
    setDebugFeedback('none');
  };

  const handleApplyFix = (optionId: string) => {
    setSelectedFixOption(optionId);
    setDebugFeedback('none');
    if (optionId === 'fix-2') {
      setDebugStatus('patched');
    } else {
      setDebugStatus('idle');
    }
  };

  const handleRunPatchedCode = () => {
    if (selectedFixOption !== 'fix-2') {
      setDebugFeedback('fail');
      return;
    }
    setDebugStatus('running_fixed');
    setCarCounter(5);
    setCarsSaved([]);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (debugStatus === 'running_fixed') {
      interval = setInterval(() => {
        setCarCounter(prev => {
          if (prev > 0) {
            setCarsSaved(saved => [...saved, 5 - prev + 1]);
            return prev - 1;
          } else {
            clearInterval(interval);
            setDebugFeedback('success');
            setScores(prevScores => ({ ...prevScores, debugging: true }));
            awardXpOnce(block.id, 'ct_debugging', 20, onStudentScoreChange);
            return 0;
          }
        });
      }, 800);
    }
    return () => clearInterval(interval);
  }, [debugStatus]);

  // Challenge 6: Binary Search State
  const [targetDepth, setTargetDepth] = useState<number>(42);
  const [binaryGuess, setBinaryGuess] = useState<string>('');
  const [guessesList, setGuessesList] = useState<Array<{ depth: number; feedback: 'deeper' | 'shallower' | 'correct' }>>([]);
  const [pingsLeft, setPingsLeft] = useState<number>(7);
  const [binaryStatus, setBinaryStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [minDepth, setMinDepth] = useState<number>(1);
  const [maxDepth, setMaxDepth] = useState<number>(100);
  const [sonarAnimation, setSonarAnimation] = useState<boolean>(false);
  const [activeDivingDepth, setActiveDivingDepth] = useState<number>(10);

  useEffect(() => {
    setTargetDepth(Math.floor(Math.random() * 90) + 10);
  }, []);

  const handlePingSonar = () => {
    const guessNum = parseInt(binaryGuess);
    if (isNaN(guessNum) || guessNum < 1 || guessNum > 100) {
      void appAlert("Please enter a valid depth between 1 and 100!");
      return;
    }

    setSonarAnimation(true);
    setActiveDivingDepth(guessNum);
    setTimeout(() => setSonarAnimation(false), 1500);

    const newPingsLeft = pingsLeft - 1;
    setPingsLeft(newPingsLeft);

    let currentFeedback: 'deeper' | 'shallower' | 'correct' = 'correct';
    if (guessNum === targetDepth) {
      currentFeedback = 'correct';
      setBinaryStatus('won');
      setScores(prev => ({ ...prev, binary_search: true }));
      awardXpOnce(block.id, 'ct_binary_search', 20, onStudentScoreChange);
    } else if (guessNum < targetDepth) {
      currentFeedback = 'deeper';
      setMinDepth(Math.max(minDepth, guessNum + 1));
    } else {
      currentFeedback = 'shallower';
      setMaxDepth(Math.min(maxDepth, guessNum - 1));
    }

    setGuessesList(prev => [...prev, { depth: guessNum, feedback: currentFeedback }]);
    setBinaryGuess('');

    if (guessNum !== targetDepth && newPingsLeft <= 0) {
      setBinaryStatus('lost');
    }
  };

  const handleResetChallenge = (challenge: 'decomp' | 'pattern' | 'abstract' | 'logic' | 'debug' | 'binary') => {
    if (challenge === 'decomp') {
      setSelectedDecompIds([]);
      setDecompFeedback('none');
    } else if (challenge === 'pattern') {
      setSelectedPatternId(null);
      setIsDroneAnimating(false);
    } else if (challenge === 'abstract') {
      setMapLayers({ trees: true, clouds: true, houses: true, subway: true });
      setSelectedStations([]);
      setAbstractionStep(1);
      setAbstractFeedback('none');
    } else if (challenge === 'logic') {
      setInputB(false);
      setInputC(false);
      setGate1Operator('AND');
      setGate2Operator('OR');
      setLogicFeedback('none');
    } else if (challenge === 'debug') {
      setDebugStatus('idle');
      setSelectedFixOption(null);
      setCarCounter(5);
      setCarsSaved([]);
      setDebugFeedback('none');
    } else if (challenge === 'binary') {
      setTargetDepth(Math.floor(Math.random() * 90) + 10);
      setBinaryGuess('');
      setGuessesList([]);
      setPingsLeft(7);
      setBinaryStatus('playing');
      setMinDepth(1);
      setMaxDepth(100);
      setActiveDivingDepth(10);
    }
  };

  const totalCompleted = Object.values(scores).filter(Boolean).length;

  return {
    activeTab, setActiveTab,
    studentName, setStudentName,
    selectedPillarFilter, setSelectedPillarFilter,
    scores,
    handleTextChange,
    selectedDecompIds, decompFeedback, handleToggleDecomp, handleVerifyDecomp,
    selectedPatternId, isDroneAnimating, handlePatternSelect,
    mapLayers, abstractionStep, selectedStations, abstractFeedback, layersAreAbstracted,
    toggleLayer, setAbstractionStep, handleStationClick, handleVerifyAbstraction,
    inputB, inputC, gate1Operator, gate2Operator, logicFeedback,
    setInputB, setInputC, setGate1Operator, setGate2Operator, setLogicFeedback, evaluateLogic,
    debugStatus, selectedFixOption, carCounter, debugFeedback,
    handleRunBuggyCode, handleApplyFix, handleRunPatchedCode,
    targetDepth, binaryGuess, guessesList, pingsLeft, binaryStatus, minDepth, maxDepth, sonarAnimation, activeDivingDepth,
    setBinaryGuess, handlePingSonar,
    handleResetChallenge,
    totalCompleted
  };
}
