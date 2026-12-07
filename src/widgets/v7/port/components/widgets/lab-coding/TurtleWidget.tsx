import React, { useRef, useEffect } from 'react';
import { safeLocalStorageSet, safeLocalStorageGet } from '../../../utils/safeStorage';
import { portalScopedKey } from '../../../utils/portalFamily';

interface TurtleWidgetProps {
  blockId?: string;
  onStudentScoreChange?: (points: number) => void;
}

export const TurtleWidget: React.FC<TurtleWidgetProps> = ({ blockId, onStudentScoreChange }) => {
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'TURTLE_CHALLENGE_COMPLETE') {
        if (onStudentScoreChange && blockId) {
          const loggedInUser = safeLocalStorageGet('cs_logged_in_user') || '';
          const userKey = loggedInUser && loggedInUser.trim() ? loggedInUser.toLowerCase().trim().replace(/[^a-z0-9_@-]/g, '_') : 'guest_student';
          const storageKey = portalScopedKey(`cs_completed_blocks_${userKey}`);
          const savedBlocks = safeLocalStorageGet(storageKey);
          const parsedBlocks = savedBlocks ? JSON.parse(savedBlocks) : {};
          
          const uniqueKey = `${blockId}_turtle_${event.data.challengeId}`;
          if (!parsedBlocks[uniqueKey]) {
            parsedBlocks[uniqueKey] = true;
            safeLocalStorageSet(storageKey, JSON.stringify(parsedBlocks));
            onStudentScoreChange(15);
          }
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [blockId, onStudentScoreChange]);

  return (
    <div className="w-full h-[800px] border border-slate-700/50 rounded-xl overflow-hidden bg-slate-900 shadow-xl relative">
      <iframe 
        src="/v7/turtle/turtle.html" 
        className="w-full h-full border-0"
        title="Turtle Graphics Widget"
      />
    </div>
  );
};
