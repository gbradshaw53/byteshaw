/** The flowchart designer's data (CompshawV7's FlowchartData), stored in a block's `data` field. */
export const ALL_FLOWCHART_SHAPE_TYPES = [
  'rectangle', 'diamond', 'parallelogram', 'start', 'stop',
  'document', 'manual_input', 'storage', 'display', 'comm_link',
] as const;

export interface FlowchartData {
  shapes: {
    id: string;
    type: (typeof ALL_FLOWCHART_SHAPE_TYPES)[number];
    x: number;
    y: number;
    width: number;
    height: number;
    text: string;
    color: string;
  }[];
  connectors: {
    id: string;
    fromNodeId: string;
    toNodeId: string;
    points: { x: number; y: number }[];
    type: 'straight' | 'curve' | 'angular';
    label?: string;
    fromPort?: 'top' | 'right' | 'bottom' | 'left';
    toPort?: 'top' | 'right' | 'bottom' | 'left';
    color?: string;
    arrowMode?: 'end' | 'start' | 'both' | 'none';
  }[];
}
