import React from 'react';
import { Lesson } from '../../../data/lessons';

interface LessonNavigationProps {
  lessons: Lesson[];
  currentIndex: number;
  onSelect: (index: number) => void;
}

export const LessonNavigation: React.FC<LessonNavigationProps> = ({ lessons, currentIndex, onSelect }) => {
  return (
    <div className="flex gap-2 p-2 bg-gray-100 border-b">
      {lessons.map((lesson, index) => (
        <button
          key={lesson.id}
          onClick={() => onSelect(index)}
          className={`px-4 py-2 rounded text-sm ${index === currentIndex ? 'bg-blue-600 text-white' : 'bg-white hover:bg-gray-200'}`}
        >
          {lesson.title}
        </button>
      ))}
    </div>
  );
};
