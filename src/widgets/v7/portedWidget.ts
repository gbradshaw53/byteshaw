import { lazy } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { BlockType } from '../../content/types';
import type { WidgetCategory, WidgetDefinition } from '../types';
import { V7TitleEditor, makeV7Editor, makeV7View, type BridgeOptions, type V7Component } from './V7Bridge';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Loader = () => Promise<Record<string, any>>;

export interface PortSpec extends BridgeOptions {
  type: BlockType;
  label: string;
  description: string;
  category: WidgetCategory;
  icon: LucideIcon;
  /** import() of the V7 file under ./port/ and the name it exports ('default' for a default export). */
  load: Loader;
  name: string;
  /** No settings of its own beyond the title. */
  titleOnly?: boolean;
}

/** A ByteShaw widget for a component copied from CompshawV7; its code loads only on pages that use it. */
export function ported(spec: PortSpec): WidgetDefinition {
  const Widget = lazy(() => spec.load().then((m) => ({ default: m[spec.name] as V7Component }))) as V7Component;
  return {
    type: spec.type,
    label: spec.label,
    description: spec.description,
    category: spec.category,
    icon: spec.icon,
    create: () => ({ title: spec.label, content: '' }),
    View: makeV7View(Widget, spec.label, spec),
    Editor: spec.titleOnly ? V7TitleEditor : makeV7Editor(Widget, spec.label, spec),
    editorReplacesView: !spec.titleOnly,
  };
}
