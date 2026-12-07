import { YearPlannerData } from '../../../../types';
import { year7PlannerData } from './default-data/year7Data';
import { year8PlannerData } from './default-data/year8Data';
import { year9PlannerData } from './default-data/year9Data';
import { gcsePlannerData } from './default-data/gcseData';

export const YEAR_PLANNER_DEFAULT_DATA: YearPlannerData = {
  title: 'Academic Year Curriculum Planner',
  description: 'Comprehensive week-by-week academic planner allocating core site curriculum topics across all year groups.',
  yearPlanners: {
    year7: year7PlannerData,
    year8: year8PlannerData,
    year9: year9PlannerData,
    gcse: gcsePlannerData,
  }
};
