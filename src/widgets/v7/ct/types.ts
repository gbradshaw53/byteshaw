import { CurriculumBlock } from '../shims';

export interface CTBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  isEditingSettings: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  onStudentScoreChange: (points: number) => void;
}

export type CTTab = 'learn' | 'decomposition' | 'pattern' | 'abstraction' | 'algorithm' | 'debugging' | 'binary_search';
