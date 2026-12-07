import { ExcelData } from '../types';

export interface Lesson {
  id: string;
  title: string;
  instructions: string;
  initialGrid: ExcelData;
  verification?: {
    cell: string;
    expectedFormula: string;
  };
}

export const lessons: Lesson[] = [
  {
    id: 'intro-formulas',
    title: 'Introduction to Formulas',
    instructions: 'Change cell C1 to be the sum of A1 and B1 (=A1+B1).',
    initialGrid: {
      title: 'Intro to Formulas',
      grid: {
        cells: {
          'A1': { value: '10' },
          'B1': { value: '20' },
          'C1': { value: '0' },
        }
      }
    },
    verification: {
      cell: 'C1',
      expectedFormula: '=A1+B1'
    }
  },
  {
    id: 'using-sum',
    title: 'Using SUM',
    instructions: 'Use =SUM(A1:A3) in B4 to total the numbers.',
    initialGrid: {
      title: 'Using SUM',
      grid: {
        cells: {
          'A1': { value: '10' },
          'A2': { value: '20' },
          'A3': { value: '30' },
          'B4': { value: '0' },
        }
      }
    },
    verification: {
      cell: 'B4',
      expectedFormula: '=SUM(A1:A3)'
    }
  },
  {
    id: 'multiplication',
    title: 'Multiplication Task',
    instructions: 'Multiply A1 by B1 in cell C1 (=A1*B1).',
    initialGrid: {
      title: 'Multiplication Task',
      grid: {
        cells: {
          'A1': { value: '4' },
          'B1': { value: '5' },
          'C1': { value: '0' },
        }
      }
    },
    verification: {
      cell: 'C1',
      expectedFormula: '=A1*B1'
    }
  },
  {
    id: 'average',
    title: 'Average Task',
    instructions: 'Calculate the average of A1:A3 in cell B4 (=AVERAGE(A1:A3)).',
    initialGrid: {
      title: 'Average Task',
      grid: {
        cells: {
          'A1': { value: '10' },
          'A2': { value: '20' },
          'A3': { value: '30' },
          'B4': { value: '0' },
        }
      }
    },
    verification: {
      cell: 'B4',
      expectedFormula: '=AVERAGE(A1:A3)'
    }
  }
];
