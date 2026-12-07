import { PlannerThemeConfig } from './theme/types';
import { playfulTheme } from './theme/playfulTheme';
import { cleanTheme } from './theme/cleanTheme';
import { teenTheme } from './theme/teenTheme';
import { modernTheme } from './theme/modernTheme';
import { darkPopTheme } from './theme/darkPopTheme';
import { artisticTheme } from './theme/artisticTheme';
import { technologyTheme } from './theme/technologyTheme';
import { cubismTheme } from './theme/cubismTheme';
import { monetTheme } from './theme/monetTheme';
import { futuristicTheme } from './theme/futuristicTheme';
import { defaultTheme } from './theme/defaultTheme';

export type { PlannerThemeConfig } from './theme/types';

const THEME_MAP: Record<string, PlannerThemeConfig> = {
  playful: playfulTheme,
  clean: cleanTheme,
  teen: teenTheme,
  modern: modernTheme,
  'dark-pop': darkPopTheme,
  artistic: artisticTheme,
  technology: technologyTheme,
  cubism: cubismTheme,
  monet: monetTheme,
  futuristic: futuristicTheme,
};

export const getPlannerTheme = (theme: string): PlannerThemeConfig => {
  return THEME_MAP[theme] || defaultTheme;
};
