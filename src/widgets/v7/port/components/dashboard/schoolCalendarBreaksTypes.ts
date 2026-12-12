/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Split out of SchoolCalendarBreaksSection.tsx (which was over the
// project's 500-line convention) so the type shapes can be shared by the
// section itself and the two view subcomponents it renders.

export interface DateTypeItem {
  id: string;
  name: string;
  color: string;
  description?: string;
}

export interface TermItem {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
}

export interface HalfTermItem {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  type?: string;
  yearGroups?: string[];
}
