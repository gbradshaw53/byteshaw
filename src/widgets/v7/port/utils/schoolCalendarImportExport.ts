/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// CSV + JSON import/export for the School Calendar (date types, academic
// terms, half-terms/holidays/key dates) — lets a school back up its
// calendar, edit term dates in a spreadsheet and re-import, or copy the
// same calendar into another school's settings, without going through the
// AI PDF/photo import (which is built for reading an official, unstructured
// term-dates document rather than round-tripping data already in the app).

export interface SchoolCalendarDateType {
  id: string;
  name: string;
  color: string;
  description?: string;
}
export interface SchoolCalendarTerm {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
}
export interface SchoolCalendarHalfTerm {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  type?: string;
}
export interface SchoolCalendarExportData {
  dateTypes: SchoolCalendarDateType[];
  schoolTerms: SchoolCalendarTerm[];
  schoolHalfTerms: SchoolCalendarHalfTerm[];
}

export function exportSchoolCalendarJson(data: SchoolCalendarExportData): string {
  return JSON.stringify(data, null, 2);
}

export function parseSchoolCalendarJson(text: string): SchoolCalendarExportData {
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object') throw new Error('Not a valid school calendar backup file.');
  return {
    dateTypes: Array.isArray(parsed.dateTypes) ? parsed.dateTypes : [],
    schoolTerms: Array.isArray(parsed.schoolTerms) ? parsed.schoolTerms : [],
    schoolHalfTerms: Array.isArray(parsed.schoolHalfTerms) ? parsed.schoolHalfTerms : [],
  };
}

const CSV_HEADER = ['Kind', 'ID', 'Title', 'StartDate', 'EndDate', 'TypeId', 'Color', 'Description'];

function csvEscape(value: string | undefined): string {
  const v = value ?? '';
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export function exportSchoolCalendarCsv(data: SchoolCalendarExportData): string {
  const rows: string[][] = [CSV_HEADER];
  data.dateTypes.forEach(dt => rows.push(['DateType', dt.id, dt.name, '', '', '', dt.color, dt.description || '']));
  data.schoolTerms.forEach(t => rows.push(['Term', t.id, t.title, t.startDate, t.endDate, '', '', '']));
  data.schoolHalfTerms.forEach(h => rows.push(['HalfTerm', h.id, h.title, h.startDate, h.endDate, h.type || '', '', '']));
  return rows.map(row => row.map(csvEscape).join(',')).join('\n');
}

// Minimal RFC-4180-ish line splitter — handles quoted fields containing
// commas, but not quoted fields spanning multiple lines, which the export
// side above never produces (titles/descriptions are single-line inputs).
function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') { current += '"'; i++; }
      else if (ch === '"') { inQuotes = false; }
      else { current += ch; }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      fields.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current);
  return fields;
}

export function parseSchoolCalendarCsv(text: string): SchoolCalendarExportData {
  const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length === 0) throw new Error('That file has no rows to import.');

  const header = parseCsvLine(lines[0]).map(h => h.trim().toLowerCase());
  const col = (name: string) => header.indexOf(name.toLowerCase());
  const kindIdx = col('Kind');
  if (kindIdx === -1) throw new Error('Not a recognised school calendar CSV — missing a "Kind" column.');
  const idIdx = col('ID');
  const titleIdx = col('Title');
  const startIdx = col('StartDate');
  const endIdx = col('EndDate');
  const typeIdx = col('TypeId');
  const colorIdx = col('Color');
  const descIdx = col('Description');

  const dateTypes: SchoolCalendarDateType[] = [];
  const schoolTerms: SchoolCalendarTerm[] = [];
  const schoolHalfTerms: SchoolCalendarHalfTerm[] = [];

  lines.slice(1).forEach((line, i) => {
    const fields = parseCsvLine(line);
    const kind = (fields[kindIdx] || '').trim();
    const id = fields[idIdx] || `imported-${Date.now()}-${i}`;
    const title = fields[titleIdx] || '';
    if (kind === 'DateType') {
      dateTypes.push({ id, name: title, color: fields[colorIdx] || 'indigo', description: fields[descIdx] || undefined });
    } else if (kind === 'Term') {
      schoolTerms.push({ id, title, startDate: fields[startIdx] || '', endDate: fields[endIdx] || '' });
    } else if (kind === 'HalfTerm') {
      schoolHalfTerms.push({ id, title, startDate: fields[startIdx] || '', endDate: fields[endIdx] || '', type: fields[typeIdx] || undefined });
    }
  });

  return { dateTypes, schoolTerms, schoolHalfTerms };
}

export function downloadTextFile(filename: string, contents: string, mimeType: string) {
  const blob = new Blob([contents], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
