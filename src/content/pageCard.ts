import type { BlockType, CurriculumBlock } from './types';
import { widgetPicture } from '../widgets/shared/widgetPicture';

/** Widgets that are part of a page's text, so they show in place rather than as icon tiles. */
export const INLINE_TYPES = new Set<BlockType>(['hero', 'text', 'callout', 'divider', 'image', 'resources', 'links', 'card_container']);

/** What a page's card on its stage shows: a picture and what's on the page. Worked out when the page is saved. */
export interface PageCard {
  /** A small picture (a /thumbs/ address) from the page's widgets or lesson cards. */
  picture?: string;
  /** Activities shown as icon tiles. */
  activities: number;
  /** Lessons in the page's lesson-card decks. */
  lessons: number;
}

export function pageCard(blocks: CurriculumBlock[]): PageCard {
  const card: PageCard = { activities: 0, lessons: 0 };
  for (const b of blocks) {
    if (b.type === 'card_container') {
      const cards = b.cardContainerData?.cards ?? [];
      card.lessons += cards.length;
      card.picture ??= cards.find((c) => c.picture)?.picture;
    } else if (!INLINE_TYPES.has(b.type)) {
      card.activities += 1;
    }
    card.picture ??= widgetPicture(b) ?? undefined;
  }
  return card;
}
