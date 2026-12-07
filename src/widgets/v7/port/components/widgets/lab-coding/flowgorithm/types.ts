import { FlowBlock, Subroutine, VarState, StackFrame, InterpreterState } from './evaluator';
import { CurriculumBlock } from '../../../../types';

export interface FlowgorithmWidgetProps {
  block?: CurriculumBlock;
  onUpdateBlock?: (updatedBlock: CurriculumBlock) => void;
  blockId?: string;
  onStudentScoreChange?: (points: number) => void;
  /** Whether the current user can edit this exact widget — gates whether
   * their edits are saved as the shared starting template (block.
   * flowgorithmData) rather than as their own private per-student work. */
  isTeacherMode?: boolean;
  userRole?: string;
  sectionId?: string;
}

// NOTE: 'console' here is the Call Stack tab (a naming leftover from
// before this widget had a real console-output view) — 'output' below is
// the genuine program console (print statements, input prompts), moved
// here from the sidebar's own "Console Terminal" card so it sits full-
// width right under the canvas instead of buried at the bottom of a
// narrow sidebar column.
export type ActiveTabType = 'console' | 'watch' | 'pseudocode' | 'output';
export type SubModalMode = 'create' | 'edit';

export interface DialogState {
  show: boolean;
  title: string;
  message: string;
  type: 'alert' | 'confirm';
  onConfirm?: () => void;
}
