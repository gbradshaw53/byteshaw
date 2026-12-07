// Split out of AqaPaper1GuideBlock.tsx (copied from CompshawV7) to keep files under 500 lines.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Gamepad2, 
  Code, 
  GraduationCap, 
  Layers, 
  RotateCcw, 
  CheckCircle2, 
  BookOpen, 
  Table, 
  Sparkles, 
  FileText, 
  Copy, 
  Check, 
  Calculator,
  HelpCircle,
  ShieldAlert,
  FolderOpen,
  ArrowRight,
  Grid
} from 'lucide-react';
import { CurriculumBlock } from '../../../types';
import { PYTHON_CODE } from './aqaPaper1Code';
import { type TileData, type PileData, type PlayerData } from './AqaPaper1GuideBlock';

export function useAqaPaper1Guide({ block }: { block?: CurriculumBlock }) {
  const [activeTab, setActiveTab] = useState<'walkthrough' | 'simulator' | 'code' | 'uml' | 'exam_tasks'>('walkthrough');

  // Walkthrough Module Selection State
  const [walkthroughStep, setWalkthroughStep] = useState<number>(1);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizFeedback, setQuizFeedback] = useState<Record<string, boolean>>({});

  // Simulator State
  const [boardMode, setBoardMode] = useState<'default' | 'file'>('default');
  const [gridSize, setGridSize] = useState<number>(6);
  const [board, setBoard] = useState<PileData[]>([]);
  const [players, setPlayers] = useState<PlayerData[]>([
    { name: 'Player 1', score: 0 },
    { name: 'Player 2', score: 0 }
  ]);
  const [whoseTurn, setWhoseTurn] = useState<number>(0);
  const [discard, setDiscard] = useState<TileData[]>([]);
  const [turnsSinceMatch, setTurnsSinceMatch] = useState<number>(0);
  const [maxScore, setMaxScore] = useState<number>(10);
  const [selectedPile1, setSelectedPile1] = useState<number | null>(null);
  const [selectedPile2, setSelectedPile2] = useState<number | null>(null);
  const [gameLog, setGameLog] = useState<string[]>([]);
  const [revealedTiles, setRevealedTiles] = useState<{ idx: number; tile: TileData }[]>([]);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [winnerMessage, setWinnerMessage] = useState<string>('');

  // Feature Toggles (Exam Modifications)
  const [enableBonusPoints, setEnableBonusPoints] = useState<boolean>(false);
  const [enableStalemateRule, setEnableStalemateRule] = useState<boolean>(false);

  // Coordinate Calculator Tool State
  const [calcX, setCalcX] = useState<number>(2);
  const [calcY, setCalcY] = useState<number>(5);

  // Initialize Board
  const initGame = (mode: 'default' | 'file') => {
    setBoardMode(mode);
    setSelectedPile1(null);
    setSelectedPile2(null);
    setRevealedTiles([]);
    setIsGameOver(false);
    setWinnerMessage('');
    setDiscard([]);
    setTurnsSinceMatch(0);

    if (mode === 'default') {
      const size = 6;
      setGridSize(size);
      setMaxScore(10);
      setPlayers([
        { name: 'Player 1', score: 0 },
        { name: 'Player 2', score: 0 }
      ]);
      setWhoseTurn(0);

      const newBoard: PileData[] = [];
      for (let i = 0; i < 36; i++) {
        newBoard.push({
          max: 3,
          bonus: 0,
          tiles: [
            { symbol: 'A', points: 1 },
            { symbol: 'B', points: 2 },
            { symbol: 'A', points: 1 }
          ]
        });
      }
      setBoard(newBoard);
      setGameLog(['Default 6x6 game loaded (36 piles, 3 tiles each, max score 10).']);
    } else {
      // game1.txt (4x4 board)
      const size = 4;
      setGridSize(size);
      setMaxScore(15);
      setPlayers([
        { name: 'Boris', score: 0 },
        { name: 'Poppy', score: 0 }
      ]);
      setWhoseTurn(0);

      const fileData: { bonus: number; tiles: TileData[] }[] = [
        { bonus: 2, tiles: [{ symbol: 'A', points: 1 }, { symbol: 'E', points: 1 }, { symbol: 'H', points: 3 }, { symbol: 'J', points: 2 }] },
        { bonus: 0, tiles: [{ symbol: 'E', points: 1 }, { symbol: 'Q', points: 4 }, { symbol: 'K', points: 4 }, { symbol: 'J', points: 2 }, { symbol: 'J', points: 2 }] },
        { bonus: 0, tiles: [{ symbol: 'O', points: 1 }, { symbol: 'E', points: 1 }, { symbol: 'H', points: 3 }] },
        { bonus: 0, tiles: [{ symbol: 'O', points: 1 }, { symbol: 'E', points: 1 }, { symbol: 'H', points: 3 }] },
        { bonus: 0, tiles: [{ symbol: 'A', points: 1 }, { symbol: 'E', points: 1 }, { symbol: 'H', points: 3 }] },
        { bonus: 0, tiles: [{ symbol: 'A', points: 1 }, { symbol: 'H', points: 1 }, { symbol: 'H', points: 3 }] },
        { bonus: 0, tiles: [{ symbol: 'E', points: 1 }, { symbol: 'E', points: 1 }, { symbol: 'H', points: 3 }] },
        { bonus: 0, tiles: [{ symbol: 'A', points: 1 }, { symbol: 'Q', points: 4 }, { symbol: 'F', points: 3 }] },
        { bonus: 0, tiles: [{ symbol: 'U', points: 1 }, { symbol: 'E', points: 1 }, { symbol: 'H', points: 3 }] },
        { bonus: 0, tiles: [{ symbol: 'A', points: 1 }, { symbol: 'E', points: 1 }, { symbol: 'H', points: 3 }] },
        { bonus: 4, tiles: [{ symbol: 'U', points: 5 }, { symbol: 'E', points: 1 }, { symbol: 'K', points: 4 }] },
        { bonus: 2, tiles: [{ symbol: 'A', points: 1 }, { symbol: 'K', points: 4 }, { symbol: 'H', points: 3 }] },
        { bonus: 0, tiles: [{ symbol: 'A', points: 1 }, { symbol: 'E', points: 1 }, { symbol: 'K', points: 1 }] },
        { bonus: 0, tiles: [{ symbol: 'R', points: 1 }, { symbol: 'K', points: 3 }, { symbol: 'H', points: 3 }] },
        { bonus: 0, tiles: [{ symbol: 'R', points: 1 }, { symbol: 'F', points: 3 }, { symbol: 'K', points: 7 }] },
        { bonus: 0, tiles: [{ symbol: 'A', points: 1 }, { symbol: 'E', points: 1 }, { symbol: 'H', points: 3 }] }
      ];

      const newBoard: PileData[] = fileData.map((d) => ({
        bonus: d.bonus,
        max: d.tiles.length,
        tiles: [...d.tiles]
      }));

      setBoard(newBoard);
      setGameLog(['game1.txt loaded (16 piles, Boris vs Poppy, max score 15).']);
    }
  };

  useEffect(() => {
    initGame('default');
  }, []);

  const getIndex = (x: number, y: number, size = gridSize) => {
    return x - 1 + (y - 1) * size;
  };

  const handleTileClick = (index: number) => {
    if (isGameOver) return;
    if (board[index]?.tiles.length === 0) {
      setGameLog((prev) => [`⚠️ Pile at index ${index} is empty! Please select a pile with tiles.`, ...prev]);
      return;
    }

    if (selectedPile1 === null) {
      setSelectedPile1(index);
    } else if (selectedPile2 === null) {
      if (selectedPile1 === index) {
        setGameLog((prev) => ['⚠️ You must select two distinct piles!', ...prev]);
        return;
      }
      setSelectedPile2(index);
      evaluateTurn(selectedPile1, index);
    }
  };

  const evaluateTurn = (p1Idx: number, p2Idx: number) => {
    const pile1 = board[p1Idx];
    const pile2 = board[p2Idx];

    const t1 = pile1.tiles[0];
    const t2 = pile2.tiles[0];

    setRevealedTiles([
      { idx: p1Idx, tile: t1 },
      { idx: p2Idx, tile: t2 }
    ]);

    const activePlayer = players[whoseTurn];
    const nextTurnsSinceMatch = turnsSinceMatch + 1;

    if (t1 && t2 && t1.symbol === t2.symbol) {
      // MATCH FOUND!
      let scoreInc = t1.points + t2.points;
      let bonusAwarded = 0;

      if (enableBonusPoints) {
        bonusAwarded = pile1.bonus + pile2.bonus;
        scoreInc += bonusAwarded;
      }

      // Pop tiles off piles
      const newBoard = [...board];
      newBoard[p1Idx] = { ...pile1, tiles: pile1.tiles.slice(1) };
      newBoard[p2Idx] = { ...pile2, tiles: pile2.tiles.slice(1) };
      setBoard(newBoard);

      // Add to discard
      setDiscard((prev) => [t1, t2, ...prev]);

      // Update Player Score
      const newPlayers = [...players];
      newPlayers[whoseTurn] = {
        ...activePlayer,
        score: activePlayer.score + scoreInc
      };
      setPlayers(newPlayers);
      setTurnsSinceMatch(0);

      const bonusMsg = bonusAwarded > 0 ? ` (+ ${bonusAwarded} bonus points from piles!)` : '';
      setGameLog((prev) => [
        `🎯 MATCH! ${activePlayer.name} found matching '${t1.symbol}' tiles! Gained ${scoreInc} points${bonusMsg}.`,
        ...prev
      ]);

      checkGameOver(newBoard, newPlayers, 0);
    } else {
      // MISMATCH
      setTurnsSinceMatch(nextTurnsSinceMatch);
      setGameLog((prev) => [
        `❌ NO MATCH: ${activePlayer.name} picked '${t1.symbol}' (P${t1.points}) and '${t2.symbol}' (P${t2.points}). Tiles turned back face-down.`,
        ...prev
      ]);

      checkGameOver(board, players, nextTurnsSinceMatch);
    }

    setWhoseTurn((prev) => (prev + 1) % players.length);

    setTimeout(() => {
      setSelectedPile1(null);
      setSelectedPile2(null);
      setRevealedTiles([]);
    }, 2200);
  };

  const checkGameOver = (currentBoard: PileData[], currentPlayers: PlayerData[], currentTurnsWithoutMatch: number) => {
    const maxReached = currentPlayers.some((p) => p.score >= maxScore);
    const noTiles = currentBoard.every((p) => p.tiles.length === 0);
    const isStalemate = enableStalemateRule && currentTurnsWithoutMatch >= 10;

    if (maxReached || noTiles || isStalemate) {
      setIsGameOver(true);
      if (isStalemate) {
        setWinnerMessage(`Game Over due to Stalemate! No matches found in ${currentTurnsWithoutMatch} turns.`);
      } else if (currentPlayers[0].score > currentPlayers[1].score) {
        setWinnerMessage(`🏆 ${currentPlayers[0].name} has won with ${currentPlayers[0].score} points!`);
      } else if (currentPlayers[1].score > currentPlayers[0].score) {
        setWinnerMessage(`🏆 ${currentPlayers[1].name} has won with ${currentPlayers[1].score} points!`);
      } else {
        setWinnerMessage(`🤝 The game ended in a DRAW! Both players scored ${currentPlayers[0].score} points.`);
      }
    }
  };

  const handleQuizAnswer = (qKey: string, optionIdx: number, correctIdx: number) => {
    setQuizAnswers((prev) => ({ ...prev, [qKey]: optionIdx }));
    setQuizFeedback((prev) => ({ ...prev, [qKey]: optionIdx === correctIdx }));
  };
  const [copied, setCopied] = useState(false);
  const handleCopyCode = () => {
    navigator.clipboard.writeText(PYTHON_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return { block, activeTab, setActiveTab, walkthroughStep, setWalkthroughStep, quizAnswers, setQuizAnswers, quizFeedback, setQuizFeedback, boardMode, setBoardMode, gridSize, setGridSize, board, setBoard, players, setPlayers, whoseTurn, setWhoseTurn, discard, setDiscard, turnsSinceMatch, setTurnsSinceMatch, maxScore, setMaxScore, selectedPile1, setSelectedPile1, selectedPile2, setSelectedPile2, gameLog, setGameLog, revealedTiles, setRevealedTiles, isGameOver, setIsGameOver, winnerMessage, setWinnerMessage, enableBonusPoints, setEnableBonusPoints, enableStalemateRule, setEnableStalemateRule, calcX, setCalcX, calcY, setCalcY, initGame, getIndex, handleTileClick, evaluateTurn, checkGameOver, handleQuizAnswer, copied, setCopied, handleCopyCode };
}

export type AqaPaper1GuideState = ReturnType<typeof useAqaPaper1Guide>;
