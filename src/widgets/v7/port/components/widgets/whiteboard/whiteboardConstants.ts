/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Shared marker/highlighter/tip presets — used by both the full
// WhiteboardBlock widget and a student's Whiteboard Session board, so the
// two drawing surfaces offer identical tools rather than two lists that
// can quietly drift apart.

export const MARKER_COLORS = [
  { id: 'black', label: 'Dry-Wipe Black', color: '#0f172a', chalkColor: '#f8fafc' },
  { id: 'blue', label: 'Dry-Wipe Blue', color: '#1d4ed8', chalkColor: '#60a5fa' },
  { id: 'red', label: 'Dry-Wipe Red', color: '#dc2626', chalkColor: '#f87171' },
  { id: 'green', label: 'Dry-Wipe Green', color: '#15803d', chalkColor: '#4ade80' },
  { id: 'purple', label: 'Vivid Purple', color: '#7e22ce', chalkColor: '#c084fc' },
  { id: 'orange', label: 'Marker Orange', color: '#ea580c', chalkColor: '#fb923c' },
];

export const HIGHLIGHTER_COLORS = [
  { id: 'yellow', label: 'Neon Yellow', color: 'rgba(250, 204, 21, 0.45)' },
  { id: 'green', label: 'Neon Green', color: 'rgba(74, 222, 128, 0.45)' },
  { id: 'blue', label: 'Neon Blue', color: 'rgba(56, 189, 248, 0.45)' },
  { id: 'pink', label: 'Neon Pink', color: 'rgba(244, 114, 182, 0.45)' },
];

export const TIP_SIZES = [
  { id: 'fine', label: 'Fine (2px)', size: 2.2, icon: '▪' },
  { id: 'medium', label: 'Medium (4.5px)', size: 4.5, icon: '●' },
  { id: 'thick', label: 'Thick (9px)', size: 9.0, icon: '⬤' },
  { id: 'chisel', label: 'Chisel (16px)', size: 16.0, icon: '█' },
];
