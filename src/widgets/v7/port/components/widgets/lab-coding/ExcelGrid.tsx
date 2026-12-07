import React, { useState, useEffect } from 'react';
import { ExcelData, Cell } from '../../../types';
import { recalculateGrid } from '../../../utils/recalculateGrid';

interface ExcelGridProps {
  data: ExcelData;
  onUpdate: (data: ExcelData) => void;
  selectedCell: string | null;
  onCellSelect: (key: string | null) => void;
}

export const ExcelGrid: React.FC<ExcelGridProps> = ({ data, onUpdate, selectedCell, onCellSelect }) => {
  const [grid, setGrid] = useState<ExcelData>(data);

  useEffect(() => {
    setGrid(data);
  }, [data]);

  const handleCellChange = (key: string, value: string) => {
    const newCells = { ...grid.grid.cells };
    if (!newCells[key]) newCells[key] = { value: '' };
    
    if (value.startsWith('=')) {
      newCells[key] = { ...newCells[key], formula: value };
    } else {
      newCells[key] = { ...newCells[key], value, formula: undefined };
    }

    const newGrid = recalculateGrid({ cells: newCells });
    const updatedData = { ...grid, grid: newGrid };
    setGrid(updatedData);
    onUpdate(updatedData);
  };

  const rows = Array.from({ length: 12 }, (_, i) => i + 1);
  const cols = Array.from({ length: 8 }, (_, i) => String.fromCharCode(65 + i));

  return (
    <div className="overflow-auto border border-gray-300">
      <table className="table-fixed w-full">
        <thead>
          <tr>
            <th className="w-10 bg-gray-100 border border-gray-300"></th>
            {cols.map(col => <th key={col} className="w-24 bg-gray-100 border border-gray-300">{col}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row}>
              <td className="bg-gray-100 border border-gray-300 text-center font-bold">{row}</td>
              {cols.map(col => {
                const key = `${col}${row}`;
                const cell = grid.grid.cells[key] || { value: '', style: {} };
                return (
                  <td key={key} className={`border border-gray-300 h-8 ${selectedCell === key ? 'ring-2 ring-blue-500' : ''}`}>
                    <input
                      className={`w-full h-full p-1 
                        ${cell.style?.bold ? 'font-bold' : ''}
                        ${cell.style?.italic ? 'italic' : ''}
                        ${cell.style?.textAlign === 'left' ? 'text-left' : cell.style?.textAlign === 'center' ? 'text-center' : cell.style?.textAlign === 'right' ? 'text-right' : ''}
                      `}
                      value={cell.formula || cell.value}
                      onChange={(e) => handleCellChange(key, e.target.value)}
                      onFocus={() => onCellSelect(key)}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
