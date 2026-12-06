/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface NeuralConnectionsSvgProps {
  tempInput: number;
  humidInput: number;
  weightT1: number;
  weightT2: number;
  weightH1: number;
  weightH2: number;
  weightOut1: number;
  weightOut2: number;
  hidden1: number;
  hidden2: number;
}

/** The animated connection lines + weight-value badges linking the neural net's nodes. */
export function NeuralConnectionsSvg({
  tempInput, humidInput, weightT1, weightT2, weightH1, weightH2, weightOut1, weightOut2, hidden1, hidden2
}: NeuralConnectionsSvgProps) {
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
      {/* Temp -> Hidden1 */}
      <line
        x1="15%" y1="34%" x2="50%" y2="34%"
        stroke={weightT1 > 0 ? '#06b6d4' : '#f43f5e'}
        strokeWidth={Math.max(1, Math.abs(weightT1) * 6)}
        opacity={tempInput ? 0.85 : 0.15}
        strokeDasharray={tempInput ? "6,4" : "none"}
        className={tempInput ? "animate-flow-line" : ""}
      />
      {/* Temp -> Hidden2 */}
      <line
        x1="15%" y1="34%" x2="50%" y2="72%"
        stroke={weightT2 > 0 ? '#06b6d4' : '#f43f5e'}
        strokeWidth={Math.max(1, Math.abs(weightT2) * 6)}
        opacity={tempInput ? 0.85 : 0.15}
        strokeDasharray={tempInput ? "6,4" : "none"}
        className={tempInput ? "animate-flow-line" : ""}
      />
      {/* Humid -> Hidden1 */}
      <line
        x1="15%" y1="72%" x2="50%" y2="34%"
        stroke={weightH1 > 0 ? '#06b6d4' : '#f43f5e'}
        strokeWidth={Math.max(1, Math.abs(weightH1) * 6)}
        opacity={humidInput ? 0.85 : 0.15}
        strokeDasharray={humidInput ? "6,4" : "none"}
        className={humidInput ? "animate-flow-line" : ""}
      />
      {/* Humid -> Hidden2 */}
      <line
        x1="15%" y1="72%" x2="50%" y2="72%"
        stroke={weightH2 > 0 ? '#06b6d4' : '#f43f5e'}
        strokeWidth={Math.max(1, Math.abs(weightH2) * 6)}
        opacity={humidInput ? 0.85 : 0.15}
        strokeDasharray={humidInput ? "6,4" : "none"}
        className={humidInput ? "animate-flow-line" : ""}
      />

      {/* Hidden1 -> Out */}
      <line
        x1="50%" y1="34%" x2="85%" y2="53%"
        stroke={weightOut1 > 0 ? '#06b6d4' : '#f43f5e'}
        strokeWidth={Math.max(1, Math.abs(weightOut1) * 6)}
        opacity={hidden1 > 0 ? 0.85 : 0.15}
        strokeDasharray={hidden1 > 0 ? "6,4" : "none"}
        className={hidden1 > 0 ? "animate-flow-line" : ""}
      />
      {/* Hidden2 -> Out */}
      <line
        x1="50%" y1="72%" x2="85%" y2="53%"
        stroke={weightOut2 > 0 ? '#06b6d4' : '#f43f5e'}
        strokeWidth={Math.max(1, Math.abs(weightOut2) * 6)}
        opacity={hidden2 > 0 ? 0.85 : 0.15}
        strokeDasharray={hidden2 > 0 ? "6,4" : "none"}
        className={hidden2 > 0 ? "animate-flow-line" : ""}
      />

      {/* WEIGHT VALUE BADGES ON LINES */}
      {/* Temp -> Hidden1 */}
      <g opacity={tempInput ? 1 : 0.45}>
        <rect
          x="32.5%" y="34%"
          width="26" height="12" rx="3"
          transform="translate(-13, -6)"
          fill="#0f172a"
          stroke={weightT1 > 0 ? '#22d3ee' : '#fda4af'}
          strokeWidth="1.2"
        />
        <text
          x="32.5%" y="34%"
          dy="0.5"
          dominantBaseline="middle"
          textAnchor="middle"
          fill={weightT1 > 0 ? '#22d3ee' : '#fda4af'}
          fontSize="8"
          fontFamily="monospace"
          fontWeight="bold"
        >
          {weightT1 > 0 ? '+' : ''}{weightT1.toFixed(1)}
        </text>
      </g>

      {/* Temp -> Hidden2 */}
      <g opacity={tempInput ? 1 : 0.45}>
        <rect
          x="28%" y="48%"
          width="26" height="12" rx="3"
          transform="translate(-13, -6)"
          fill="#0f172a"
          stroke={weightT2 > 0 ? '#22d3ee' : '#fda4af'}
          strokeWidth="1.2"
        />
        <text
          x="28%" y="48%"
          dy="0.5"
          dominantBaseline="middle"
          textAnchor="middle"
          fill={weightT2 > 0 ? '#22d3ee' : '#fda4af'}
          fontSize="8"
          fontFamily="monospace"
          fontWeight="bold"
        >
          {weightT2 > 0 ? '+' : ''}{weightT2.toFixed(1)}
        </text>
      </g>

      {/* Humid -> Hidden1 */}
      <g opacity={humidInput ? 1 : 0.45}>
        <rect
          x="28%" y="58%"
          width="26" height="12" rx="3"
          transform="translate(-13, -6)"
          fill="#0f172a"
          stroke={weightH1 > 0 ? '#22d3ee' : '#fda4af'}
          strokeWidth="1.2"
        />
        <text
          x="28%" y="58%"
          dy="0.5"
          dominantBaseline="middle"
          textAnchor="middle"
          fill={weightH1 > 0 ? '#22d3ee' : '#fda4af'}
          fontSize="8"
          fontFamily="monospace"
          fontWeight="bold"
        >
          {weightH1 > 0 ? '+' : ''}{weightH1.toFixed(1)}
        </text>
      </g>

      {/* Humid -> Hidden2 */}
      <g opacity={humidInput ? 1 : 0.45}>
        <rect
          x="32.5%" y="72%"
          width="26" height="12" rx="3"
          transform="translate(-13, -6)"
          fill="#0f172a"
          stroke={weightH2 > 0 ? '#22d3ee' : '#fda4af'}
          strokeWidth="1.2"
        />
        <text
          x="32.5%" y="72%"
          dy="0.5"
          dominantBaseline="middle"
          textAnchor="middle"
          fill={weightH2 > 0 ? '#22d3ee' : '#fda4af'}
          fontSize="8"
          fontFamily="monospace"
          fontWeight="bold"
        >
          {weightH2 > 0 ? '+' : ''}{weightH2.toFixed(1)}
        </text>
      </g>

      {/* Hidden1 -> Out */}
      <g opacity={hidden1 > 0 ? 1 : 0.45}>
        <rect
          x="67.5%" y="43.5%"
          width="26" height="12" rx="3"
          transform="translate(-13, -6)"
          fill="#0f172a"
          stroke={weightOut1 > 0 ? '#22d3ee' : '#fda4af'}
          strokeWidth="1.2"
        />
        <text
          x="67.5%" y="43.5%"
          dy="0.5"
          dominantBaseline="middle"
          textAnchor="middle"
          fill={weightOut1 > 0 ? '#22d3ee' : '#fda4af'}
          fontSize="8"
          fontFamily="monospace"
          fontWeight="bold"
        >
          {weightOut1 > 0 ? '+' : ''}{weightOut1.toFixed(1)}
        </text>
      </g>

      {/* Hidden2 -> Out */}
      <g opacity={hidden2 > 0 ? 1 : 0.45}>
        <rect
          x="67.5%" y="62.5%"
          width="26" height="12" rx="3"
          transform="translate(-13, -6)"
          fill="#0f172a"
          stroke={weightOut2 > 0 ? '#22d3ee' : '#fda4af'}
          strokeWidth="1.2"
        />
        <text
          x="67.5%" y="62.5%"
          dy="0.5"
          dominantBaseline="middle"
          textAnchor="middle"
          fill={weightOut2 > 0 ? '#22d3ee' : '#fda4af'}
          fontSize="8"
          fontFamily="monospace"
          fontWeight="bold"
        >
          {weightOut2 > 0 ? '+' : ''}{weightOut2.toFixed(1)}
        </text>
      </g>
    </svg>
  );
}
