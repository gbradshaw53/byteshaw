import React from 'react';
import { Lesson } from '../../../data/lessons';

interface LessonPanelProps {
  lesson: Lesson;
  onComplete: () => void;
}

export const LessonPanel: React.FC<LessonPanelProps> = ({ lesson, onComplete }) => {
  return (
    <div className="bg-white p-4 border rounded shadow">
      <h2 className="text-xl font-bold mb-2">{lesson.title}</h2>
      <p className="mb-4 text-gray-700">{lesson.instructions}</p>
      <button 
        onClick={onComplete}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        Check Task
      </button>
    </div>
  );
};
