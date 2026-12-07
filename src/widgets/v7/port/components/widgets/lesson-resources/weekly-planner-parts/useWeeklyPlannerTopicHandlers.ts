/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumBlock, WeeklyPlannerTopic } from '../../../../types';
import { WeeklyPlannerState } from './useWeeklyPlannerState';

export function useWeeklyPlannerTopicHandlers(
  block: CurriculumBlock,
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void,
  state: WeeklyPlannerState,
) {
  const { activeTopicId, setActiveTopicId, setActivePlannerWeekId } = state;

  // --- Topic-related helpers ---
  const handleToggleUseTopics = (enabled: boolean) => {
    if (!block.weeklyPlannerData) return;
    
    const currentTopics = block.weeklyPlannerData.topics || [];
    let updatedTopics = [...currentTopics];
    
    if (enabled && updatedTopics.length === 0) {
      updatedTopics = [
        { id: 'topic-1', title: 'Topic 1: Foundations & Systems', description: 'Core principles and initial concepts.' },
        { id: 'topic-2', title: 'Topic 2: Problem Solving & Logic', description: 'Algorithmic thinking and structures.' },
      ];
    }
    
    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        useTopics: enabled,
        topics: updatedTopics,
        weeks: block.weeklyPlannerData.weeks,
      }
    });

    if (enabled && updatedTopics.length > 0) {
      setActiveTopicId('all');
    } else {
      setActiveTopicId(null);
    }
  };

  const handleAddTopic = () => {
    if (!block.weeklyPlannerData) return;
    const currentTopics = block.weeklyPlannerData.topics || [];
    const nextNum = currentTopics.length + 1;
    const newTopic: WeeklyPlannerTopic = {
      id: `topic-${Date.now()}`,
      title: `Topic ${nextNum}: New Topic Focus`,
      description: 'Enter topic overview and scope...',
    };
    
    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        topics: [...currentTopics, newTopic],
      }
    });

    if (!activeTopicId) {
      setActiveTopicId(newTopic.id);
    }
  };

  const handleUpdateTopic = (topicId: string, updatedFields: Partial<WeeklyPlannerTopic>) => {
    if (!block.weeklyPlannerData || !block.weeklyPlannerData.topics) return;
    const topics = block.weeklyPlannerData.topics.map(t => {
      if (t.id === topicId) {
        return { ...t, ...updatedFields };
      }
      return t;
    });
    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        topics,
      }
    });
  };

  const handleDeleteTopic = (topicId: string) => {
    if (!block.weeklyPlannerData || !block.weeklyPlannerData.topics) return;
    const topics = block.weeklyPlannerData.topics.filter(t => t.id !== topicId);
    
    const weeks = block.weeklyPlannerData.weeks.map(w => {
      // Drop the deleted topic from the extra-tags list too — left as-is
      // it would keep showing a badge for a topic that no longer exists.
      // A list left with 0-1 entries collapses back to undefined (falls
      // through to plain topicId via getWeekTopicIds), same shape the
      // active-week editor itself writes.
      const remainingExtra = w.topicIds?.filter(id => id !== topicId);
      const topicIds = remainingExtra && remainingExtra.length > 1 ? remainingExtra : undefined;

      if (w.topicId === topicId) {
        return { ...w, topicId: topics[0]?.id || undefined, topicIds };
      }
      if (topicIds !== w.topicIds) {
        return { ...w, topicIds };
      }
      return w;
    });
    
    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        topics,
        weeks,
      }
    });

    if (activeTopicId === topicId) {
      setActiveTopicId(topics[0]?.id || null);
    }
  };

  const handleMoveTopicUp = (topicId: string) => {
    if (!block.weeklyPlannerData || !block.weeklyPlannerData.topics) return;
    const topics = [...block.weeklyPlannerData.topics];
    const idx = topics.findIndex(t => t.id === topicId);
    if (idx <= 0) return;
    const temp = topics[idx];
    topics[idx] = topics[idx - 1];
    topics[idx - 1] = temp;
    
    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        topics,
      }
    });
  };

  const handleMoveTopicDown = (topicId: string) => {
    if (!block.weeklyPlannerData || !block.weeklyPlannerData.topics) return;
    const topics = [...block.weeklyPlannerData.topics];
    const idx = topics.findIndex(t => t.id === topicId);
    if (idx < 0 || idx === topics.length - 1) return;
    const temp = topics[idx];
    topics[idx] = topics[idx + 1];
    topics[idx + 1] = temp;
    
    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        topics,
      }
    });
  };

  const handleSelectTopic = (topicId: string) => {
    setActiveTopicId(topicId);
    const firstWeekInTopic = block.weeklyPlannerData?.weeks.find(w => w.topicId === topicId);
    if (firstWeekInTopic) {
      setActivePlannerWeekId(firstWeekInTopic.id);
    }
  };


  return {
    handleToggleUseTopics, handleAddTopic, handleUpdateTopic, handleDeleteTopic,
    handleMoveTopicUp, handleMoveTopicDown, handleSelectTopic,
  };
}

export type WeeklyPlannerTopicHandlers = ReturnType<typeof useWeeklyPlannerTopicHandlers>;
