import type { BlockType, CurriculumBlock } from '../content/types';
import type { WidgetCategory, WidgetDefinition } from './types';
import { newId } from './shared/fields';
import { textWidget } from './basics/TextWidget';
import { imageWidget } from './basics/ImageWidget';
import { youtubeWidget } from './basics/YoutubeWidget';
import { dividerWidget } from './basics/DividerWidget';
import { calloutWidget } from './basics/CalloutWidget';
import { quizWidget } from './learning/QuizWidget';
import { codeWidget } from './learning/CodeWidget';
import { dictionaryWidget } from './learning/DictionaryWidget';
import { linksWidget } from './learning/LinksWidget';
import { bubbleSortWidget } from './interactive/BubbleSortWidget';
import { binaryConverterWidget } from './interactive/BinaryConverterWidget';
import { logicGateWidget } from './interactive/LogicGateWidget';
import { htmlWidget } from './interactive/HtmlWidget';
import { tabbedHtmlWidget } from './interactive/TabbedHtmlWidget';
import { serverAppWidget } from './serverApp/ServerAppWidget';
import { blockCodingWidget } from './scratch/BlockCodingWidget';
import { spaceJumpWidget } from './scratch/SpaceJumpWidget';
import { heroWidget } from './v7/HeroWidget';
import { spotlightWidget } from './v7/SpotlightWidget';
import { activitiesWidget } from './v7/ActivitiesWidget';
import { resourcesWidget } from './v7/ResourcesWidget';
import { cardContainerWidget } from './v7/CardContainerWidget';
import { widgetLinkWidget } from './v7/WidgetLinkWidget';
import { aiAcademyWidget, computationalThinkingWidget, gcsePythonWidget, pyBasicsWidget, recursionWidget } from './v7/AppWidgets';
import { flowchartWidget, systemFlowchartWidget } from './v7/FlowchartWidgets';
import { lessonWidgets } from './v7/PortedLessonWidgets';
import { classWidgets } from './v7/PortedClassWidgets';

/**
 * Every widget type ByteShaw knows. To add one: make a file exporting a
 * WidgetDefinition, add its type to BLOCK_TYPES (and any data field to
 * CurriculumBlock + BLOCK_FIELDS) in src/content/types.ts, and list it here.
 */
export const WIDGETS: WidgetDefinition[] = [
  textWidget,
  heroWidget,
  imageWidget,
  youtubeWidget,
  calloutWidget,
  dividerWidget,
  quizWidget,
  codeWidget,
  dictionaryWidget,
  linksWidget,
  resourcesWidget,
  spotlightWidget,
  activitiesWidget,
  cardContainerWidget,
  widgetLinkWidget,
  bubbleSortWidget,
  binaryConverterWidget,
  logicGateWidget,
  htmlWidget,
  tabbedHtmlWidget,
  serverAppWidget,
  computationalThinkingWidget,
  aiAcademyWidget,
  recursionWidget,
  pyBasicsWidget,
  gcsePythonWidget,
  flowchartWidget,
  systemFlowchartWidget,
  blockCodingWidget,
  spaceJumpWidget,
  ...lessonWidgets,
  ...classWidgets,
];

export const WIDGET_CATEGORIES: WidgetCategory[] = ['Basics', 'Learning', 'Interactive', 'Block coding', 'Classroom', 'Games', 'Teacher planning'];

const BY_TYPE = new Map<BlockType, WidgetDefinition>(WIDGETS.map((w) => [w.type, w]));

export function getWidget(type: BlockType): WidgetDefinition | undefined {
  return BY_TYPE.get(type);
}

export function createBlock(type: BlockType): CurriculumBlock {
  const def = BY_TYPE.get(type);
  if (!def) throw new Error(`Unknown widget type: ${type}`);
  return { id: newId(), type, ...def.create() };
}
