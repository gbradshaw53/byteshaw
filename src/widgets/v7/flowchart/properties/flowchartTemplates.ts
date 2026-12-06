import { FlowchartData } from '../flowchartTypes';

export interface FlowchartTask {
  id: number;
  title: string;
  desc: string;
  type: 'structural';
}

export interface FlowchartTemplate {
  id: string;
  title: string;
  description: string;
  data: FlowchartData;
}

export const TASKS: FlowchartTask[] = [
  { id: 1, title: 'Basic Process', desc: 'Create: Start -> Action -> Stop.', type: 'structural' },
  { id: 2, title: 'Decision Point', desc: 'Add a Decision (Diamond) node.', type: 'structural' },
  { id: 3, title: 'Timer Logic', desc: 'Create: Start -> Diamond(Time>0?) -> Action(Decrement) -> Loop back to Decision, and Stop.', type: 'structural' },
  { id: 4, title: 'Input/Output', desc: 'Add an Input/Output (Parallelogram) node.', type: 'structural' },
  { id: 5, title: 'Complexity', desc: 'Build a flowchart with 6+ shapes and 5+ connectors.', type: 'structural' },
];

export const TEMPLATES: FlowchartTemplate[] = [
  {
    id: 't1',
    title: 'Simple Sequence',
    description: 'Basic linear flow: Start -> Action -> Stop',
    data: {
      shapes: [
        { id: '1', type: 'start', x: 200, y: 50, width: 100, height: 50, text: 'Start', color: '#059669' },
        { id: '2', type: 'rectangle', x: 190, y: 150, width: 120, height: 60, text: 'Step 1', color: '#2563eb' },
        { id: '3', type: 'stop', x: 200, y: 270, width: 100, height: 50, text: 'Stop', color: '#e11d48' },
      ],
      connectors: [
        {
          id: 'c1',
          fromNodeId: '1',
          toNodeId: '2',
          fromPort: 'bottom',
          toPort: 'top',
          points: [
            { x: 250, y: 100 },
            { x: 250, y: 150 },
          ],
          type: 'straight',
          color: '#ffffff',
        },
        {
          id: 'c2',
          fromNodeId: '2',
          toNodeId: '3',
          fromPort: 'bottom',
          toPort: 'top',
          points: [
            { x: 250, y: 210 },
            { x: 250, y: 270 },
          ],
          type: 'straight',
          color: '#ffffff',
        },
      ],
    },
  },
  {
    id: 't2',
    title: 'Basic Decision',
    description: 'Branching logic with a Diamond decision node',
    data: {
      shapes: [
        { id: '1', type: 'start', x: 200, y: 20, width: 100, height: 50, text: 'Start', color: '#059669' },
        { id: '2', type: 'diamond', x: 190, y: 110, width: 120, height: 80, text: 'Check?', color: '#d97706' },
        { id: '3', type: 'rectangle', x: 360, y: 220, width: 120, height: 60, text: 'Yes Action', color: '#2563eb' },
        { id: '4', type: 'rectangle', x: 20, y: 220, width: 120, height: 60, text: 'No Action', color: '#2563eb' },
        { id: '5', type: 'stop', x: 200, y: 340, width: 100, height: 50, text: 'Stop', color: '#e11d48' },
      ],
      connectors: [
        {
          id: 'c1',
          fromNodeId: '1',
          toNodeId: '2',
          fromPort: 'bottom',
          toPort: 'top',
          points: [
            { x: 250, y: 70 },
            { x: 250, y: 110 },
          ],
          type: 'straight',
          color: '#ffffff',
        },
        {
          id: 'c2',
          fromNodeId: '2',
          toNodeId: '3',
          fromPort: 'right',
          toPort: 'top',
          points: [
            { x: 310, y: 150 },
            { x: 420, y: 150 },
            { x: 420, y: 220 },
          ],
          type: 'angular',
          label: 'Yes',
          color: '#22d3ee',
        },
        {
          id: 'c3',
          fromNodeId: '2',
          toNodeId: '4',
          fromPort: 'left',
          toPort: 'top',
          points: [
            { x: 190, y: 150 },
            { x: 80, y: 150 },
            { x: 80, y: 220 },
          ],
          type: 'angular',
          label: 'No',
          color: '#f43f5e',
        },
        {
          id: 'c4',
          fromNodeId: '3',
          toNodeId: '5',
          fromPort: 'bottom',
          toPort: 'top',
          points: [
            { x: 420, y: 280 },
            { x: 420, y: 310 },
            { x: 250, y: 310 },
            { x: 250, y: 340 },
          ],
          type: 'angular',
          color: '#ffffff',
        },
        {
          id: 'c5',
          fromNodeId: '4',
          toNodeId: '5',
          fromPort: 'bottom',
          toPort: 'top',
          points: [
            { x: 80, y: 280 },
            { x: 80, y: 310 },
            { x: 250, y: 310 },
            { x: 250, y: 340 },
          ],
          type: 'angular',
          color: '#ffffff',
        },
      ],
    },
  },
  {
    id: 't3',
    title: 'User Auth & 2FA Flow',
    description: 'Multi-stage authentication with retry logic and 2FA OTP prompt',
    data: {
      shapes: [
        { id: 's1', type: 'start', x: 200, y: 20, width: 120, height: 50, text: 'Start Auth', color: '#059669' },
        { id: 's2', type: 'parallelogram', x: 180, y: 100, width: 160, height: 60, text: 'Input Credentials', color: '#7c3aed' },
        { id: 's3', type: 'diamond', x: 190, y: 190, width: 140, height: 80, text: 'Valid Password?', color: '#d97706' },
        { id: 's4', type: 'rectangle', x: 400, y: 200, width: 130, height: 60, text: 'Fail Counter +1', color: '#2563eb' },
        { id: 's5', type: 'diamond', x: 570, y: 190, width: 120, height: 80, text: 'Attempts > 3?', color: '#d97706' },
        { id: 's6', type: 'stop', x: 730, y: 205, width: 110, height: 50, text: 'Lock Account', color: '#e11d48' },
        { id: 's7', type: 'diamond', x: 190, y: 300, width: 140, height: 80, text: '2FA Enabled?', color: '#d97706' },
        { id: 's8', type: 'parallelogram', x: 400, y: 310, width: 140, height: 60, text: 'Prompt 2FA OTP', color: '#7c3aed' },
        { id: 's9', type: 'diamond', x: 400, y: 410, width: 140, height: 80, text: 'Valid OTP?', color: '#d97706' },
        { id: 's10', type: 'rectangle', x: 190, y: 420, width: 140, height: 60, text: 'Issue JWT Token', color: '#2563eb' },
        { id: 's11', type: 'stop', x: 200, y: 520, width: 120, height: 50, text: 'Access Granted', color: '#059669' },
      ],
      connectors: [
        { id: 'ca1', fromNodeId: 's1', toNodeId: 's2', fromPort: 'bottom', toPort: 'top', points: [{ x: 260, y: 70 }, { x: 260, y: 100 }], type: 'straight', color: '#ffffff' },
        { id: 'ca2', fromNodeId: 's2', toNodeId: 's3', fromPort: 'bottom', toPort: 'top', points: [{ x: 260, y: 160 }, { x: 260, y: 190 }], type: 'straight', color: '#ffffff' },
        { id: 'ca3', fromNodeId: 's3', toNodeId: 's4', fromPort: 'right', toPort: 'left', points: [{ x: 330, y: 230 }, { x: 400, y: 230 }], type: 'straight', label: 'No', color: '#f43f5e' },
        { id: 'ca4', fromNodeId: 's4', toNodeId: 's5', fromPort: 'right', toPort: 'left', points: [{ x: 530, y: 230 }, { x: 570, y: 230 }], type: 'straight', color: '#ffffff' },
        { id: 'ca5', fromNodeId: 's5', toNodeId: 's6', fromPort: 'right', toPort: 'left', points: [{ x: 690, y: 230 }, { x: 730, y: 230 }], type: 'straight', label: 'Yes', color: '#f43f5e' },
        { id: 'ca6', fromNodeId: 's5', toNodeId: 's2', fromPort: 'top', toPort: 'right', points: [{ x: 630, y: 190 }, { x: 630, y: 130 }, { x: 340, y: 130 }], type: 'angular', label: 'No (Retry)', color: '#38bdf8' },
        { id: 'ca7', fromNodeId: 's3', toNodeId: 's7', fromPort: 'bottom', toPort: 'top', points: [{ x: 260, y: 270 }, { x: 260, y: 300 }], type: 'straight', label: 'Yes', color: '#22d3ee' },
        { id: 'ca8', fromNodeId: 's7', toNodeId: 's8', fromPort: 'right', toPort: 'left', points: [{ x: 330, y: 340 }, { x: 400, y: 340 }], type: 'straight', label: 'Yes', color: '#22d3ee' },
        { id: 'ca9', fromNodeId: 's7', toNodeId: 's10', fromPort: 'bottom', toPort: 'top', points: [{ x: 260, y: 380 }, { x: 260, y: 420 }], type: 'straight', label: 'No', color: '#38bdf8' },
        { id: 'ca10', fromNodeId: 's8', toNodeId: 's9', fromPort: 'bottom', toPort: 'top', points: [{ x: 470, y: 370 }, { x: 470, y: 410 }], type: 'straight', color: '#ffffff' },
        { id: 'ca11', fromNodeId: 's9', toNodeId: 's10', fromPort: 'left', toPort: 'right', points: [{ x: 400, y: 450 }, { x: 330, y: 450 }], type: 'straight', label: 'Yes', color: '#22d3ee' },
        { id: 'ca12', fromNodeId: 's9', toNodeId: 's4', fromPort: 'right', toPort: 'bottom', points: [{ x: 540, y: 450 }, { x: 580, y: 450 }, { x: 580, y: 280 }, { x: 465, y: 280 }, { x: 465, y: 260 }], type: 'angular', label: 'No', color: '#f43f5e' },
        { id: 'ca13', fromNodeId: 's10', toNodeId: 's11', fromPort: 'bottom', toPort: 'top', points: [{ x: 260, y: 480 }, { x: 260, y: 520 }], type: 'straight', color: '#ffffff' },
      ],
    },
  },
  {
    id: 't4',
    title: 'IoT Climate Controller',
    description: 'Automated thermostat control system with live sensor feedback loop',
    data: {
      shapes: [
        { id: 'p1', type: 'start', x: 220, y: 20, width: 120, height: 50, text: 'System Boot', color: '#059669' },
        { id: 'p2', type: 'parallelogram', x: 190, y: 100, width: 180, height: 60, text: 'Read Temp & Humidity', color: '#7c3aed' },
        { id: 'p3', type: 'diamond', x: 210, y: 190, width: 140, height: 80, text: 'Temp > 24°C?', color: '#d97706' },
        { id: 'p4', type: 'rectangle', x: 420, y: 200, width: 140, height: 60, text: 'Activate AC Fan', color: '#2563eb' },
        { id: 'p5', type: 'rectangle', x: 20, y: 200, width: 140, height: 60, text: 'Deactivate AC Fan', color: '#475569' },
        { id: 'p6', type: 'diamond', x: 210, y: 300, width: 140, height: 80, text: 'Humidity < 40%?', color: '#d97706' },
        { id: 'p7', type: 'rectangle', x: 420, y: 310, width: 140, height: 60, text: 'Open Humidifier', color: '#2563eb' },
        { id: 'p8', type: 'rectangle', x: 20, y: 310, width: 140, height: 60, text: 'Close Humidifier', color: '#475569' },
        { id: 'p9', type: 'rectangle', x: 200, y: 420, width: 160, height: 60, text: 'Delay 30s & Log Data', color: '#2563eb' },
      ],
      connectors: [
        { id: 'cb1', fromNodeId: 'p1', toNodeId: 'p2', fromPort: 'bottom', toPort: 'top', points: [{ x: 280, y: 70 }, { x: 280, y: 100 }], type: 'straight', color: '#ffffff' },
        { id: 'cb2', fromNodeId: 'p2', toNodeId: 'p3', fromPort: 'bottom', toPort: 'top', points: [{ x: 280, y: 160 }, { x: 280, y: 190 }], type: 'straight', color: '#ffffff' },
        { id: 'cb3', fromNodeId: 'p3', toNodeId: 'p4', fromPort: 'right', toPort: 'left', points: [{ x: 350, y: 230 }, { x: 420, y: 230 }], type: 'straight', label: 'Yes', color: '#22d3ee' },
        { id: 'cb4', fromNodeId: 'p3', toNodeId: 'p5', fromPort: 'left', toPort: 'right', points: [{ x: 210, y: 230 }, { x: 160, y: 230 }], type: 'straight', label: 'No', color: '#f43f5e' },
        { id: 'cb5', fromNodeId: 'p4', toNodeId: 'p6', fromPort: 'bottom', toPort: 'right', points: [{ x: 490, y: 260 }, { x: 490, y: 340 }, { x: 350, y: 340 }], type: 'angular', color: '#ffffff' },
        { id: 'cb6', fromNodeId: 'p5', toNodeId: 'p6', fromPort: 'bottom', toPort: 'left', points: [{ x: 90, y: 260 }, { x: 90, y: 340 }, { x: 210, y: 340 }], type: 'angular', color: '#ffffff' },
        { id: 'cb7', fromNodeId: 'p6', toNodeId: 'p7', fromPort: 'right', toPort: 'left', points: [{ x: 350, y: 340 }, { x: 420, y: 340 }], type: 'straight', label: 'Yes', color: '#22d3ee' },
        { id: 'cb8', fromNodeId: 'p6', toNodeId: 'p8', fromPort: 'left', toPort: 'right', points: [{ x: 210, y: 340 }, { x: 160, y: 340 }], type: 'straight', label: 'No', color: '#f43f5e' },
        { id: 'cb9', fromNodeId: 'p7', toNodeId: 'p9', fromPort: 'bottom', toPort: 'right', points: [{ x: 490, y: 370 }, { x: 490, y: 450 }, { x: 360, y: 450 }], type: 'angular', color: '#ffffff' },
        { id: 'cb10', fromNodeId: 'p8', toNodeId: 'p9', fromPort: 'bottom', toPort: 'left', points: [{ x: 90, y: 370 }, { x: 90, y: 450 }, { x: 200, y: 450 }], type: 'angular', color: '#ffffff' },
        { id: 'cb11', fromNodeId: 'p9', toNodeId: 'p2', fromPort: 'right', toPort: 'right', points: [{ x: 360, y: 450 }, { x: 600, y: 450 }, { x: 600, y: 130 }, { x: 370, y: 130 }], type: 'angular', label: 'Loop', color: '#22d3ee' },
      ],
    },
  },
  {
    id: 't5',
    title: 'Bubble Sort Algorithm',
    description: 'Nested comparison sorting algorithm with pass reset logic',
    data: {
      shapes: [
        { id: 'b1', type: 'start', x: 220, y: 20, width: 140, height: 50, text: 'Start BubbleSort', color: '#059669' },
        { id: 'b2', type: 'parallelogram', x: 200, y: 100, width: 180, height: 60, text: 'Input Array A, Size N', color: '#7c3aed' },
        { id: 'b3', type: 'rectangle', x: 200, y: 190, width: 180, height: 60, text: 'i = 0, swapped = false', color: '#2563eb' },
        { id: 'b4', type: 'diamond', x: 220, y: 280, width: 140, height: 80, text: 'i < N - 1?', color: '#d97706' },
        { id: 'b5', type: 'diamond', x: 220, y: 390, width: 140, height: 80, text: 'A[i] > A[i+1]?', color: '#d97706' },
        { id: 'b6', type: 'rectangle', x: 420, y: 400, width: 160, height: 60, text: 'Swap A[i] & A[i+1]\nswapped = true', color: '#2563eb' },
        { id: 'b7', type: 'rectangle', x: 220, y: 500, width: 140, height: 60, text: 'i = i + 1', color: '#2563eb' },
        { id: 'b8', type: 'diamond', x: 420, y: 280, width: 140, height: 80, text: 'swapped == true?', color: '#d97706' },
        { id: 'b9', type: 'parallelogram', x: 620, y: 290, width: 160, height: 60, text: 'Output Sorted Array', color: '#7c3aed' },
        { id: 'b10', type: 'stop', x: 640, y: 390, width: 120, height: 50, text: 'End', color: '#e11d48' },
      ],
      connectors: [
        { id: 'cc1', fromNodeId: 'b1', toNodeId: 'b2', fromPort: 'bottom', toPort: 'top', points: [{ x: 290, y: 70 }, { x: 290, y: 100 }], type: 'straight', color: '#ffffff' },
        { id: 'cc2', fromNodeId: 'b2', toNodeId: 'b3', fromPort: 'bottom', toPort: 'top', points: [{ x: 290, y: 160 }, { x: 290, y: 190 }], type: 'straight', color: '#ffffff' },
        { id: 'cc3', fromNodeId: 'b3', toNodeId: 'b4', fromPort: 'bottom', toPort: 'top', points: [{ x: 290, y: 250 }, { x: 290, y: 280 }], type: 'straight', color: '#ffffff' },
        { id: 'cc4', fromNodeId: 'b4', toNodeId: 'b5', fromPort: 'bottom', toPort: 'top', points: [{ x: 290, y: 360 }, { x: 290, y: 390 }], type: 'straight', label: 'Yes', color: '#22d3ee' },
        { id: 'cc5', fromNodeId: 'b5', toNodeId: 'b6', fromPort: 'right', toPort: 'left', points: [{ x: 360, y: 430 }, { x: 420, y: 430 }], type: 'straight', label: 'Yes', color: '#22d3ee' },
        { id: 'cc6', fromNodeId: 'b5', toNodeId: 'b7', fromPort: 'bottom', toPort: 'top', points: [{ x: 290, y: 470 }, { x: 290, y: 500 }], type: 'straight', label: 'No', color: '#f43f5e' },
        { id: 'cc7', fromNodeId: 'b6', toNodeId: 'b7', fromPort: 'bottom', toPort: 'right', points: [{ x: 500, y: 460 }, { x: 500, y: 530 }, { x: 360, y: 530 }], type: 'angular', color: '#ffffff' },
        { id: 'cc8', fromNodeId: 'b7', toNodeId: 'b4', fromPort: 'left', toPort: 'left', points: [{ x: 220, y: 530 }, { x: 150, y: 530 }, { x: 150, y: 320 }, { x: 220, y: 320 }], type: 'angular', label: 'Next i', color: '#38bdf8' },
        { id: 'cc9', fromNodeId: 'b4', toNodeId: 'b8', fromPort: 'right', toPort: 'left', points: [{ x: 360, y: 320 }, { x: 420, y: 320 }], type: 'straight', label: 'No', color: '#f43f5e' },
        { id: 'cc10', fromNodeId: 'b8', toNodeId: 'b3', fromPort: 'top', toPort: 'right', points: [{ x: 490, y: 280 }, { x: 490, y: 220 }, { x: 380, y: 220 }], type: 'angular', label: 'Yes (New Pass)', color: '#22d3ee' },
        { id: 'cc11', fromNodeId: 'b8', toNodeId: 'b9', fromPort: 'right', toPort: 'left', points: [{ x: 560, y: 320 }, { x: 620, y: 320 }], type: 'straight', label: 'No', color: '#f43f5e' },
        { id: 'cc12', fromNodeId: 'b9', toNodeId: 'b10', fromPort: 'bottom', toPort: 'top', points: [{ x: 700, y: 350 }, { x: 700, y: 390 }], type: 'straight', color: '#ffffff' },
      ],
    },
  },
];
