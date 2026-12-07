/** Classroom tools, games and teacher planning widgets copied from CompshawV7 (code in ./port/). */
import {
  BookMarked, CalendarDays, CalendarRange, ClipboardList, Compass, Dices, Gamepad2, Hexagon, Map, MapPinned, Milestone, NotebookPen,
  PenLine, Route, Swords, Timer, TrafficCone, Trophy, Vote, Wand2, Wind, Bot,
} from 'lucide-react';
import { ported } from './portedWidget';

export const classWidgets = [
  // Classroom tools: everyone gets the controls; a visitor's changes stay in their browser.
  ported({ type: 'classroom_timer', label: 'Classroom timer', description: 'Countdown timer for activities.', category: 'Classroom', icon: Timer, teacherTool: true, load: () => import('./port/components/widgets/teacher-tools/ClassroomTimerBlock'), name: 'ClassroomTimerBlock' }),
  ported({ type: 'spinner_wheel', label: 'Spinner wheel', description: 'Spin a wheel to pick a name or topic.', category: 'Classroom', icon: Dices, teacherTool: true, load: () => import('./port/components/widgets/teacher-tools/SpinnerWheelBlock'), name: 'SpinnerWheelBlock' }),
  ported({ type: 'traffic_light', label: 'Traffic light', description: 'Red, amber, green: how is everyone getting on?', category: 'Classroom', icon: TrafficCone, teacherTool: true, load: () => import('./port/components/widgets/teacher-tools/TrafficLightBlock'), name: 'TrafficLightBlock' }),
  ported({ type: 'quick_poll', label: 'Quick poll', description: 'A show-of-hands poll with live counts.', category: 'Classroom', icon: Vote, teacherTool: true, load: () => import('./port/components/widgets/teacher-tools/QuickPollBlock'), name: 'QuickPollBlock' }),
  ported({ type: 'whiteboard', label: 'Whiteboard', description: 'Draw and write on a whiteboard.', category: 'Classroom', icon: PenLine, teacherTool: true, load: () => import('./port/components/widgets/whiteboard/WhiteboardBlock'), name: 'WhiteboardBlock' }),
  ported({ type: 'do_now', label: 'Do now', description: 'A starter task for the beginning of a lesson.', category: 'Classroom', icon: ClipboardList, load: () => import('./port/components/widgets/lesson-resources/do-now/DoNowBlock'), name: 'DoNowBlock' }),
  ported({ type: 'what_now', label: 'What now?', description: 'What to do next when you have finished.', category: 'Classroom', icon: Compass, load: () => import('./port/components/widgets/lesson-resources/what-now/WhatNowBlock'), name: 'WhatNowBlock' }),

  // Games.
  ported({ type: 'blooket_game', label: 'Quiz game', description: 'A Blooket-style quiz game.', category: 'Games', icon: Trophy, load: () => import('./port/components/widgets/games/blooket/BlooketGameBlock'), name: 'BlooketGameBlock' }),
  ported({ type: 'bytepoly', label: 'BytePoly', description: 'A computing board game: answer questions to buy and build.', category: 'Games', icon: Gamepad2, titleOnly: true, load: () => import('./port/components/widgets/games/bytepoly/BytePolyBlock'), name: 'BytePolyBlock' }),
  ported({ type: 'hex_clash', label: 'Hex Clash', description: 'A hex-grid strategy game.', category: 'Games', icon: Hexagon, titleOnly: true, load: () => import('./port/components/widgets/games/hex-clash/HexClashBlock'), name: 'HexClashBlock' }),
  ported({ type: 'robot_game', label: 'Robot battle', description: 'Program a robot and battle it.', category: 'Games', icon: Bot, titleOnly: true, load: () => import('./port/components/widgets/lab-coding/robot-game/RobotGameBlock'), name: 'RobotGameBlock' }),
  ported({ type: 'text_adventure', label: 'Text adventure', description: 'A computing text adventure.', category: 'Games', icon: Swords, load: () => import('./port/components/widgets/games/text-adventure/TextAdventureBlock'), name: 'TextAdventureBlock' }),
  ported({ type: 'tile_adventure', label: 'Tile adventure', description: 'Explore a tile map and answer questions.', category: 'Games', icon: MapPinned, load: () => import('./port/components/widgets/games/tile-adventure/TileAdventureBlock'), name: 'TileAdventureBlock' }),
  ported({ type: 'office_balloon', label: 'Office balloon quest', description: 'An office-software quest game.', category: 'Games', icon: Wind, titleOnly: true, load: () => import('./port/components/widgets/games/office-balloon/OfficeBalloonQuestWidget'), name: 'OfficeBalloonQuestWidget' }),

  // Teacher planning.
  ported({ type: 'scheme_of_work', label: 'Scheme of work', description: 'Units and lessons for a year or course.', category: 'Teacher planning', icon: BookMarked, load: () => import('./port/components/widgets/lesson-resources/SchemeOfWorkBlock'), name: 'SchemeOfWorkBlock' }),
  ported({ type: 'lesson_planner', label: 'Lesson plan', description: 'A lesson plan: aims, activities and resources.', category: 'Teacher planning', icon: NotebookPen, load: () => import('./port/components/widgets/lesson-resources/LessonPlannerBlock'), name: 'LessonPlannerBlock' }),
  ported({ type: 'year_planner', label: 'Year planner', description: 'The school year, week by week.', category: 'Teacher planning', icon: CalendarRange, load: () => import('./port/components/widgets/lesson-resources/YearPlannerBlock'), name: 'YearPlannerBlock' }),
  ported({ type: 'weekly_planner', label: 'Weekly planner', description: 'Topics and lessons week by week.', category: 'Teacher planning', icon: CalendarDays, load: () => import('./port/components/widgets/lesson-resources/WeeklyPlannerBlock'), name: 'WeeklyPlannerBlock' }),
  ported({ type: 'revision_planner', label: 'Revision planner', description: 'Plan revision before exams.', category: 'Teacher planning', icon: Wand2, load: () => import('./port/components/RevisionPlannerWidget'), name: 'default' }),
  ported({ type: 'curriculum_map', label: 'Curriculum map', description: 'The course on one page.', category: 'Teacher planning', icon: Map, load: () => import('./port/components/widgets/lesson-resources/CurriculumMapBlock'), name: 'CurriculumMapBlock' }),
  ported({ type: 'programme_map', label: 'Programme map', description: 'How topics build from year to year.', category: 'Teacher planning', icon: Route, load: () => import('./port/components/widgets/lesson-resources/ProgrammeMapBlock'), name: 'ProgrammeMapBlock' }),
  ported({ type: 'learning_path', label: 'Learning path', description: 'Steps through a topic, one after another.', category: 'Teacher planning', icon: Milestone, load: () => import('./port/components/widgets/lesson-resources/LearningPathBlock'), name: 'default' }),
];

