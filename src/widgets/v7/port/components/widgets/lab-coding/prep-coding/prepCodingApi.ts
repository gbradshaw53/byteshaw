/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { apiFetch } from '../../../../utils/api';
import { getFreshIdToken } from '../../../../utils/firebaseClient';
import { isStaffRole } from '../../../../utils/userRoles';
import { PrepCodingQuestion } from '../../../../typesPrepCoding';

export interface TeacherReview {
  byQuestion: Record<string, { marks: number | null; comment: string }>;
  overall: string;
  at: string;
  by: string;
}

async function headers(json = false): Promise<Record<string, string>> {
  const token = await getFreshIdToken();
  return {
    ...(json ? { 'Content-Type': 'application/json' } : {}),
    Authorization: `Bearer ${token || ''}`,
    'x-school-id': (typeof localStorage !== 'undefined' && localStorage.getItem('cs_school_id')) || 'default-school',
  };
}

async function call<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await apiFetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data as T;
}

/** A student's own teacher feedback for this widget, plus which questions
 *  (by task text) the server still holds a submission for: anything not in
 *  that list was unsubmitted by the teacher. Students only; staff get nulls. */
export function useMyTeacherReview(blockId: string, userRole?: string) {
  const [review, setReview] = useState<TeacherReview | null>(null);
  const [submitted, setSubmitted] = useState<string[] | null>(null);
  useEffect(() => {
    if (isStaffRole(userRole)) return;
    let active = true;
    (async () => {
      try {
        const data = await call<{ teacherReview: TeacherReview | null; submitted?: string[] }>(`/api/prep-coding/${encodeURIComponent(blockId)}/my-review`, { headers: await headers() });
        if (!active) return;
        setReview(data.teacherReview);
        setSubmitted(Array.isArray(data.submitted) ? data.submitted : null);
      } catch { /* no feedback shown if it can't load */ }
    })();
    return () => { active = false; };
  }, [blockId, userRole]);
  return { review, submitted };
}

/** Staff: let a student redo some questions (by task text), or all of them. */
export async function unsubmitPrep(blockId: string, studentId: string, body: { questions?: string[]; all?: boolean }): Promise<{ removed: number; aiMarks: unknown[] }> {
  return call(`/api/prep-coding/${encodeURIComponent(blockId)}/unsubmit/${encodeURIComponent(studentId)}`, {
    method: 'POST', headers: await headers(true), body: JSON.stringify(body),
  });
}

export async function saveTeacherReview(blockId: string, studentId: string, body: { byQuestion: TeacherReview['byQuestion']; overall: string }): Promise<TeacherReview> {
  const data = await call<{ teacherReview: TeacherReview }>(`/api/prep-coding/${encodeURIComponent(blockId)}/review/${encodeURIComponent(studentId)}`, {
    method: 'PUT', headers: await headers(true), body: JSON.stringify(body),
  });
  return data.teacherReview;
}

export interface GenerateOptions { topic: string; count: number; difficulty: 'easy' | 'medium' | 'hard' | 'mixed'; level: 'ks3' | 'gcse' | 'alevel'; language: string; notes?: string }

export async function generatePrepQuestions(opts: GenerateOptions): Promise<Omit<PrepCodingQuestion, 'id'>[]> {
  const data = await call<{ questions: Omit<PrepCodingQuestion, 'id'>[] }>('/api/ai/prep-coding/generate', {
    method: 'POST', headers: await headers(true), body: JSON.stringify(opts),
  });
  return data.questions;
}
