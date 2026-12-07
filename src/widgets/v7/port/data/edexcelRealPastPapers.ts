/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PastExamQuestion } from '../typesAssessment';
import { EDEXCEL_SUMMER2018_QUESTIONS } from './edexcelPastPapers/summer2018';
import { EDEXCEL_SUMMER2019_QUESTIONS } from './edexcelPastPapers/summer2019';
import { EDEXCEL_AUTUMN2020_QUESTIONS } from './edexcelPastPapers/autumn2020';
import { EDEXCEL_AUTUMN2021_QUESTIONS } from './edexcelPastPapers/autumn2021';
import { EDEXCEL_SUMMER2022_QUESTIONS } from './edexcelPastPapers/summer2022';
import { EDEXCEL_SUMMER2023_QUESTIONS } from './edexcelPastPapers/summer2023';
import { EDEXCEL_SUMMER2024_QUESTIONS } from './edexcelPastPapers/summer2024';

// Split by exam series into src/data/edexcelPastPapers/ to keep each file under
// the 500-line limit; this file just re-assembles them in original order.
export const REAL_PAST_PAPER_QUESTIONS: PastExamQuestion[] = [
  ...EDEXCEL_SUMMER2018_QUESTIONS,
  ...EDEXCEL_SUMMER2019_QUESTIONS,
  ...EDEXCEL_AUTUMN2020_QUESTIONS,
  ...EDEXCEL_AUTUMN2021_QUESTIONS,
  ...EDEXCEL_SUMMER2022_QUESTIONS,
  ...EDEXCEL_SUMMER2023_QUESTIONS,
  ...EDEXCEL_SUMMER2024_QUESTIONS,
];

export const EDEXCEL_PAPER1_QUESTIONS = REAL_PAST_PAPER_QUESTIONS;
