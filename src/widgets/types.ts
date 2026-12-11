import type { ComponentType } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { BlockType, CurriculumBlock } from '../content/types';

export interface WidgetViewProps {
  block: CurriculumBlock;
  /** True while an admin is editing the page. */
  adminMode: boolean;
  /** Saves a change to the block into the page draft (admin mode only). */
  onChange: (block: CurriculumBlock) => void;
  /** True when the widget is open on its own, full-window (from its tile). */
  opened?: boolean;
}

export interface WidgetEditorProps {
  block: CurriculumBlock;
  onChange: (block: CurriculumBlock) => void;
}

export type WidgetCategory = 'Basics' | 'Learning' | 'Interactive' | 'Block coding' | 'Classroom' | 'Games' | 'Teacher planning';

export interface WidgetDefinition {
  type: BlockType;
  label: string;
  description: string;
  category: WidgetCategory;
  icon: LucideIcon;
  /** Starting data for a new widget of this type. */
  create: () => Omit<CurriculumBlock, 'id' | 'type'>;
  /** What readers see. */
  View: ComponentType<WidgetViewProps>;
  /** The settings panel shown when an admin presses Edit (optional). */
  Editor?: ComponentType<WidgetEditorProps>;
  /** The Editor has its own live preview, so the View is hidden while editing. */
  editorReplacesView?: boolean;
}
