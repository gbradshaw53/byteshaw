/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { CurriculumBlock, RevisionTopic, RevisionSession } from '../types';
import { getFreshIdToken } from '../utils/firebaseClient';
import { downloadJsonFile } from '../utils/curriculumExport';
import { generateId, toIsoDate, startOfWeek, daysUntil, buildAutoPlan, Confidence, CONFIDENCE_RANK, topLevelKeyOf } from './revisionPlannerHelpers';
import { RevisionPlannerSetupView } from './RevisionPlannerSetupView';
import { RevisionPlannerCalendarView } from './RevisionPlannerCalendarView';
import { appConfirm } from '../utils/appDialog';
import { EDEXCEL_GCSE_CS_TOPICS } from '../data/edexcelGcseCsTopics';
import { useRevisionPlannerWidget1 } from './useRevisionPlannerWidget1';
import { useRevisionPlannerWidget2 } from './useRevisionPlannerWidget2';
import PlanFileBar from '../../progress/PlanFileBar';

export interface RevisionPlannerWidgetProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  allBlocks?: CurriculumBlock[];
}

export function getSchoolId(): string {
  return (typeof localStorage !== 'undefined' && localStorage.getItem('cs_school_id')) || 'default-school';
}

export function getLoggedInUser(): string {
  return (typeof localStorage !== 'undefined' && localStorage.getItem('cs_logged_in_user')) || '';
}

export async function revisionFetch(path: string, options?: RequestInit): Promise<Response> {
  const token = await getFreshIdToken();
  return fetch(path, {
    ...options,
    headers: {
      ...(options?.headers || {}),
      'Authorization': `Bearer ${token || ''}`,
      'x-school-id': getSchoolId(),
    },
  });
}

export default function RevisionPlannerWidget({ block, isTeacherMode, onUpdateBlock, allBlocks = [] }: RevisionPlannerWidgetProps) {
  const s1 = useRevisionPlannerWidget1({ block, isTeacherMode, onUpdateBlock, allBlocks });
  const s = useRevisionPlannerWidget2(s1);
  const { data, topics, mode, setMode, calView, setCalView, sessions, targetGrade, confidence, isLoading, isSaving, sessionsPerWeek, setSessionsPerWeek, isAiSuggesting, aiStrategyNote, pickerDate, setPickerDate, pickerTopicId, setPickerTopicId, pickerNotes, setPickerNotes, importError, fileInputRef, studentKey, saveTargetGrade, rateConfidence, updateData, addTopic, updateTopic, deleteTopic, loadEdexcelSpec, moveTopic, exportTopicsJson, triggerImport, handleImportFile, today, examDate, goPrevMonth, goNextMonth, goToday, monthGrid, monthLabel, sessionsByDate, topicById, openPicker, confirmAddSession, toggleComplete, removeSession, unscheduleTopic, autoBuildPlan, aiSuggestPlan, scheduledTopicIds, completedCount, topicsWithNoSession, plannedPct, completedPct, countdown, topicGroups, allDone, redCount, areaBreakdown } = s;
  if (isTeacherMode && mode === 'setup') {
    return (
      <RevisionPlannerSetupView
        block={block}
        allBlocks={allBlocks}
        topics={topics}
        examDate={examDate}
        examLabel={data.examLabel}
        specUrl={data.specUrl}
        specLabel={data.specLabel}
        importError={importError}
        fileInputRef={fileInputRef}
        handleImportFile={handleImportFile}
        exportTopicsJson={exportTopicsJson}
        triggerImport={triggerImport}
        loadEdexcelSpec={loadEdexcelSpec}
        setMode={setMode}
        updateData={updateData}
        moveTopic={moveTopic}
        updateTopic={updateTopic}
        deleteTopic={deleteTopic}
        addTopic={addTopic}
      />
    );
  }

  // ---- Render: student (or teacher preview) calendar mode ----

  // ByteShaw: plans are kept in this browser, so pupils can save them to a file and load them again.
  const planBar = (
    <PlanFileBar
      kind="revision-planner"
      widgetId={block.id}
      title={block.title || 'Revision plan'}
      hasPlan={sessions.length > 0 || !!targetGrade || Object.keys(confidence).length > 0}
      getPlan={() => (sessions.length || targetGrade || Object.keys(confidence).length ? { sessions, targetGrade, confidence } : null)}
      onLoad={(plan: { sessions?: typeof sessions; targetGrade?: string; confidence?: typeof confidence }) => {
        const grade = typeof plan.targetGrade === 'string' ? plan.targetGrade : '';
        const conf = plan.confidence && typeof plan.confidence === 'object' ? plan.confidence : {};
        s1.setTargetGrade(grade);
        s1.setConfidence(conf);
        s1.saveSessions(Array.isArray(plan.sessions) ? plan.sessions : [], grade, conf);
      }}
    />
  );

  return (
    <>
    {planBar}
    <RevisionPlannerCalendarView
      data={data}
      topics={topics}
      isTeacherMode={isTeacherMode}
      studentKey={studentKey}
      isSaving={isSaving}
      countdown={countdown}
      allDone={allDone}
      scheduledTopicIds={scheduledTopicIds}
      plannedPct={plannedPct}
      completedCount={completedCount}
      completedPct={completedPct}
      sessions={sessions}
      targetGrade={targetGrade}
      saveTargetGrade={saveTargetGrade}
      confidence={confidence}
      rateConfidence={rateConfidence}
      redCount={redCount}
      areaBreakdown={areaBreakdown}
      isLoading={isLoading}
      topicsWithNoSession={topicsWithNoSession}
      sessionsPerWeek={sessionsPerWeek}
      setSessionsPerWeek={setSessionsPerWeek}
      autoBuildPlan={autoBuildPlan}
      aiSuggestPlan={aiSuggestPlan}
      isAiSuggesting={isAiSuggesting}
      aiStrategyNote={aiStrategyNote}
      calView={calView}
      setCalView={setCalView}
      topicGroups={topicGroups}
      openPicker={openPicker}
      unscheduleTopic={unscheduleTopic}
      today={today}
      monthGrid={monthGrid}
      monthLabel={monthLabel}
      goPrevMonth={goPrevMonth}
      goNextMonth={goNextMonth}
      goToday={goToday}
      sessionsByDate={sessionsByDate}
      examDate={examDate}
      topicById={topicById}
      toggleComplete={toggleComplete}
      removeSession={removeSession}
      pickerDate={pickerDate}
      setPickerDate={setPickerDate}
      pickerTopicId={pickerTopicId}
      setPickerTopicId={setPickerTopicId}
      pickerNotes={pickerNotes}
      setPickerNotes={setPickerNotes}
      confirmAddSession={confirmAddSession}
      setMode={setMode}
    />
    </>
  );
}
