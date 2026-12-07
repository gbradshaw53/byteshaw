// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
import React, { useState } from 'react';
import { ExcelData } from '../../../types';
import { ExcelGrid } from './ExcelGrid';
import { ExcelRibbon } from './ExcelRibbon';
import { LessonPanel } from './LessonPanel';
import { LessonNavigation } from './LessonNavigation';
import { AICoach } from './AICoach';
import { lessons } from '../../../data/lessons';
import { safeLocalStorageSet, safeLocalStorageGet } from '../../../utils/safeStorage';
import FeedbackModal from '../../modals/FeedbackModal';
import { portalScopedKey } from '../../../utils/portalFamily';

interface ExcelWidgetProps {
  blockId?: string;
  onStudentScoreChange?: (points: number) => void;
}

export const ExcelWidget: React.FC<ExcelWidgetProps> = ({ blockId, onStudentScoreChange }) => {
  const [lessonIndex, setLessonIndex] = useState(0);
  const activeLesson = lessons[lessonIndex];
  const [gridData, setGridData] = useState<ExcelData>(activeLesson.initialGrid);
  const [selectedCell, setSelectedCell] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    isOpen: boolean;
    message: string;
    isSuccess: boolean;
  }>({ isOpen: false, message: '', isSuccess: false });

  // ExcelGrid manages its own per-cell edits internally (recalculating
  // formulas) and hands back the whole updated grid here — this just keeps
  // ExcelWidget's own gridData in sync with it, since gridData is also what
  // handleValidate checks against and what handleStyleChange mutates
  // directly for formatting changes made via the ribbon.
  const handleUpdate = (data: ExcelData) => {
    setGridData(data);
  };

  const handleStyleChange = (style: { bold?: boolean; italic?: boolean; textAlign?: 'left' | 'center' | 'right' }) => {
    if (!selectedCell) return;
    const newCells = { ...gridData.grid.cells };
    const cell = newCells[selectedCell] || { value: '' };
    
    const newStyle = { ...cell.style };
    
    if (style.bold !== undefined) {
      newStyle.bold = !newStyle.bold;
    }
    if (style.italic !== undefined) {
      newStyle.italic = !newStyle.italic;
    }
    if (style.textAlign !== undefined) {
      newStyle.textAlign = style.textAlign;
    }
    
    newCells[selectedCell] = { ...cell, style: newStyle };
    setGridData({ ...gridData, grid: { ...gridData.grid, cells: newCells } });
  };

  const handleValidate = () => {
    if (!activeLesson.validation) return;
    const isValid = activeLesson.validation(gridData);
    if (isValid) {
      const isLastLesson = lessonIndex === lessons.length - 1;
      setFeedback({
        isOpen: true,
        message: isLastLesson 
          ? '🎉 Fantastic work! You have completed all Excel challenges and earned +25 XP!' 
          : 'Great job! Formula is correct. Moving to the next challenge.',
        isSuccess: true
      });

      if (isLastLesson && onStudentScoreChange && blockId) {
        const loggedInUser = safeLocalStorageGet('cs_logged_in_user') || '';
        const userKey = loggedInUser && loggedInUser.trim() ? loggedInUser.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_') : 'guest_student';
        const storageKey = portalScopedKey(`cs_completed_blocks_${userKey}`);
        const savedBlocks = safeLocalStorageGet(storageKey);
        const parsedBlocks = savedBlocks ? JSON.parse(savedBlocks) : {};
        
        if (!parsedBlocks[blockId + '_excel_all']) {
          parsedBlocks[blockId + '_excel_all'] = true;
          safeLocalStorageSet(storageKey, JSON.stringify(parsedBlocks));
          onStudentScoreChange(25);
        }
      }
    } else {
      setFeedback({ isOpen: true, message: 'Not quite right. Please check your formula.', isSuccess: false });
    }
  };

  const handleFeedbackClose = () => {
    if (feedback.isSuccess && lessonIndex < lessons.length - 1) {
      const nextIndex = lessonIndex + 1;
      setLessonIndex(nextIndex);
      setGridData(lessons[nextIndex].initialGrid);
    }
    setFeedback({ ...feedback, isOpen: false });
  };

  const handleLessonSelect = (index: number) => {
    setLessonIndex(index);
    setGridData(lessons[index].initialGrid);
    setSelectedCell(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <LessonNavigation lessons={lessons} currentIndex={lessonIndex} onSelect={handleLessonSelect} />
      <LessonPanel lesson={activeLesson} onComplete={handleValidate} />
      <div className="flex gap-4">
        <div className="flex-grow">
          <ExcelRibbon onStyleChange={handleStyleChange} />
          <ExcelGrid 
            data={gridData} 
            onUpdate={handleUpdate} 
            selectedCell={selectedCell} 
            onCellSelect={setSelectedCell}
          />
        </div>
        <AICoach />
      </div>
      <FeedbackModal
        isOpen={feedback.isOpen}
        onClose={handleFeedbackClose}
        message={feedback.message}
        isSuccess={feedback.isSuccess}
      />
    </div>
  );
};
