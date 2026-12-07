import {
  Sparkles, HelpCircle, Code, Table, RefreshCw, GitBranch, BookOpen,
  CheckSquare, Image as ImageIcon, Calendar, PenTool, Download, Upload,
  Globe, Cloud, Award, Presentation, Brain, Cpu, PlayCircle,
  FileText, ArrowUpDown, Network, Layers, Layers3, AppWindow, Minus, CalendarRange, MessageCircleQuestion, PanelsTopLeft,
  Shuffle, Boxes, Timer, TrafficCone, CircleDot, Binary, BarChart3, Link2, Star, Waypoints, ClipboardCheck, Gamepad2, Component, ListChecks, Swords, ListTree, FunctionSquare, GraduationCap, Users, FileSignature, Terminal,
} from 'lucide-react';
import React from 'react';

export function getWidgetIcon(type?: string): React.ComponentType<any> {
  switch (type) {
    case 'quiz': return HelpCircle;
    case 'qa': return MessageCircleQuestion;
    case 'sandbox': return Code;
    case 'excel': return Table;
    case 'recursion': return RefreshCw;
    case 'flowchart': 
    case 'flowgorithm': return GitBranch;
    case 'turtle': return PenTool;
    case 'microbit': 
    case 'robot_game':
    case 'von_neumann': 
    case 'ai':
    case 'ai_prompter': return Sparkles;
    case 'powerpoint':
    case 'ppt_presentation': return Presentation;
    case 'ppt_to_app': return AppWindow;
    case 'computational_thinking': return Brain;
    case 'bubble_sort': return ArrowUpDown;
    case 'network_topology': return Network;
    case 'assessment': return Award;
    case 'html': return Globe;
    case 'tabbed_html': return PanelsTopLeft;
    case 'downloads': return Download;
    case 'handin': return Upload;
    case 'youtube': 
    case 'media': return PlayCircle;
    case 'onedrive': return Cloud;
    case 'gallery': return ImageIcon;
    case 'diary': return PenTool;
    case 'scheduler': return Calendar;
    case 'weekly_planner':
    case 'year_planner':
    case 'revision_planner': return CalendarRange;
    case 'scheme_of_work':
    case 'lesson_planner': return FileText;
    case 'activities': return CheckSquare;
    case 'do_now': return CheckSquare;
    case 'gcse_python': return BookOpen;
    case 'past_exams': return BookOpen;
    case 'mind_map': return GitBranch;
    case 'whiteboard': return PenTool;
    case 'card_container': return Layers3;
    case 'divider': return Minus;
    case 'hero':
    case 'spotlight': return Sparkles;
    case 'name_picker': return Shuffle;
    case 'group_generator': return Boxes;
    case 'group_work_teams': return Users;
    case 'classroom_timer': return Timer;
    case 'traffic_light': return TrafficCone;
    case 'spinner_wheel': return CircleDot;
    case 'binary_converter': return Binary;
    case 'logic_gate_builder': return GitBranch;
    case 'quick_poll': return BarChart3;
    case 'linked_widget': return Link2;
    case 'stars_of_week': return Star;
    case 'programme_map': return Waypoints;
    case 'aqa_nea_guide':
    case 'aqa_paper1_2027': return GraduationCap;
    case 'oo_class_designer': return Component;
    case 'program_structure': return ListTree;
    case 'system_flowchart': return Network;
    case 'haskell_workbench': return FunctionSquare;
    case 'text_adventure':
    case 'tile_adventure':
    case 'office_balloon': return Gamepad2;
    case 'queue_ds': return Layers3;
    case 'data_structures_exam': return ListChecks;
    case 'hex_clash':
    case 'blooket_game': return Swords;
    case 'realtime_exam': return FileSignature;
    case 'script_marking': return ClipboardCheck;
    case 'prep_coding': return Terminal;
    default: return Layers;
  }
}

export function getWidgetTypeName(type?: string): string {
  switch (type) {
    case 'quiz': return 'Knowledge Quiz';
    case 'qa': return 'Question & Answer';
    case 'sandbox': return 'Coding Sandbox';
    case 'excel': return 'Spreadsheet Lab';
    case 'recursion': return 'Recursion Visualizer';
    case 'flowchart': 
    case 'flowgorithm': return 'Flowgorithm Lab';
    case 'turtle': return 'Turtle Graphics';
    case 'microbit': return 'micro:bit Explorer';
    case 'robot_game': return 'Robot Game';
    case 'von_neumann': return 'CPU Simulator';
    case 'ai': return 'AI Learning Agent';
    case 'ai_prompter': return 'AI Prompting Pro & Sources';
    case 'powerpoint': return 'Slide Deck';
    case 'ppt_presentation': return 'PowerPoint Presentation';
    case 'ppt_to_app': return 'PowerPoint to App';
    case 'computational_thinking': return 'Computational Thinking';
    case 'bubble_sort': return 'Algorithm Visualizer';
    case 'network_topology': return 'Network Simulator';
    case 'assessment': return 'Assessment Suite';
    case 'past_exams': return 'Past Exams Practice';
    case 'html': return 'Interactive Web App';
    case 'tabbed_html': return 'Tabbed HTML Widget';
    case 'downloads': return 'Downloads Hub';
    case 'handin': return 'Assignment Portal';
    case 'youtube': return 'Video Lesson';
    case 'media': return 'Interactive Media';
    case 'onedrive': return 'OneDrive Resources';
    case 'gallery': return 'Showcase Gallery';
    case 'diary': return 'Reflective Journal';
    case 'scheduler': return 'Workshop Scheduler';
    case 'lesson_planner': return 'Lesson Planner';
    case 'activities': return 'Task Checklist';
    case 'do_now': return 'Do Now Starter';
    case 'gcse_python': return 'GCSE Python Milestone Labs';
    case 'mind_map': return 'Interactive Mind Map';
    case 'whiteboard': return 'Mini-Whiteboard';
    case 'card_container': return 'Card Deck Container';
    case 'divider': return 'Section Divider';
    case 'name_picker': return 'Random Name Picker';
    case 'group_generator': return 'Group Generator';
    case 'group_work_teams': return 'Group Work Teams';
    case 'classroom_timer': return 'Classroom Timer';
    case 'traffic_light': return 'Traffic Light';
    case 'spinner_wheel': return 'Spinner Wheel';
    case 'binary_converter': return 'Binary Converter';
    case 'logic_gate_builder': return 'Logic Gate Truth Table';
    case 'quick_poll': return 'Quick Poll';
    case 'linked_widget': return 'Linked Widget (Mirror)';
    case 'stars_of_week': return 'Stars of the Week';
    case 'programme_map': return 'Programme Map';
    case 'aqa_nea_guide': return 'AQA NEA Guide';
    case 'aqa_paper1_2027': return "AQA Paper 1: Piles O' Tiles (2027)";
    case 'oo_class_designer': return 'OO Class Designer';
    case 'program_structure': return 'Program Structure Diagram';
    case 'system_flowchart': return 'System Flowchart';
    case 'haskell_workbench': return 'Haskell Workbench';
    case 'text_adventure': return 'AI Text Adventure Quest';
    case 'tile_adventure': return 'CS Girls 2D Tile Dungeon';
    case 'queue_ds': return 'Queues Lab (Array & OO)';
    case 'data_structures_exam': return 'Data Structures Exam Skills';
    case 'hex_clash': return 'Hex Clash';
    case 'blooket_game': return 'Blooket Game (Live Quiz Race)';
    case 'office_balloon': return 'Cyber Balloon Quest (Year 7)';
    case 'realtime_exam': return 'Realtime Exam (Surface & AI)';
    case 'script_marking': return 'Script Marking (AI + Teacher)';
    case 'prep_coding': return 'Prep Coding (AI + Teacher Reviewed)';
    default: return 'Interactive Widget';
  }
}

