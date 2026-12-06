import React from 'react';
import { Point } from './utils/geometry';

interface ConnectorProps {
  points: Point[];
  type: 'straight' | 'curve' | 'angular';
  isSelected: boolean;
  onSelect: () => void;
}

export const Connector: React.FC<ConnectorProps> = ({ 
  points, type, isSelected, onSelect
}) => {
  const getPathData = () => {
    if (points.length < 2) return '';
    
    if (type === 'straight') {
      return `M ${points[0].x} ${points[0].y} L ${points[points.length - 1].x} ${points[points.length - 1].y}`;
    }
    
    if (type === 'angular') {
        return `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ');
    }

    // Curve (simplified Bézier)
    if (points.length === 2) {
        const cp1x = points[0].x + (points[1].x - points[0].x) / 2;
        const cp1y = points[0].y;
        const cp2x = points[0].x + (points[1].x - points[0].x) / 2;
        const cp2y = points[1].y;
        return `M ${points[0].x} ${points[0].y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${points[1].x} ${points[1].y}`;
    }
    
    // For more than 2 points, it gets complicated quickly.
    // Simple approach for now.
    return `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ');
  };

  return (
    <path 
        d={getPathData()} 
        fill="none" 
        stroke={isSelected ? 'cyan' : 'white'} 
        strokeWidth={4} 
        className="cursor-pointer"
        onClick={onSelect}
    />
  );
};
