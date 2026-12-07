/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AqaNeaGuideData } from '../types';

/**
 * Default seed content for the AQA NEA Guide widget — sourced from AQA's
 * own specification (section 4.14, "Non-exam assessment — the computing
 * practical project"). Extracted out of defaultBlockFactoryPart2.ts (which
 * only runs once, when a new widget is first added) into its own function
 * so AqaNeaGuideBlock.tsx's "Reset to Default Guidance" button can pull the
 * exact same content back into an EXISTING widget instance — a spec
 * correction made here only ever reached newly-added widgets otherwise,
 * since a widget's aqaNeaGuideData is saved once and never re-derived from
 * this file on its own.
 */
export function getDefaultAqaNeaGuideData(): AqaNeaGuideData {
  return {
    title: 'AQA NEA Guide',
    level: 'A-Level',
    totalMarksNote: '75 marks total — 20% of the A-level grade. Breakdown (AQA spec 4.14.1.3): Analysis 9, Documented Design 12, Technical Solution 42, Testing 8, Evaluation 4.',
    overview: "The NEA (Non-Exam Assessment) is a programming project marked by your teacher and moderated by AQA, assessed in five sections — Analysis, Documented Design, Technical Solution, Testing, and Evaluation. The Technical Solution alone is worth 42 of the 75 marks, by far the biggest single component. AQA doesn't expect you to work through these strictly in order and never look back — project development is iterative, so it's normal to revisit your Analysis or Design as you learn more while building. A sensible strategy is to tackle the 'critical path' (the part everything else depends on) early. Use the tabs above to see what's expected in each section, tick off the checklist as you go, and check the Tips & Pitfalls tab before you start.",
    deadlineNote: '',
    stages: [
      {
        id: 'nea-analysis',
        title: '1. Analysis',
        summary: 'Understand the problem, the end user, and what success looks like before writing any code.',
        guidance: "Produce a clear statement of the problem area and the specific problem you're solving or investigating, who it's for, and how you researched it — give enough background that a third party (unfamiliar with the problem) could understand it. Write a numbered list of measurable, single-purpose objectives, worded precisely enough that there's no ambiguity, covering all the required functionality or areas of investigation. Arrive at these objectives through genuine dialogue with your intended user, not by assuming what they need. Where useful, model the problem in a way that will feed directly into Design — e.g. an E-R model or a graph/network model.",
        tips: [
          "Talk to your actual end user — objectives AQA credits are ones arrived at \"through dialogue\", not guesswork.",
          "Write objectives that are specific, measurable and single-purpose — each one should be checkable with a yes/no answer later.",
          "Give enough background that someone with no knowledge of the problem could understand it from your write-up alone.",
          "If it will help your Design stage, model the problem now (e.g. an E-R diagram) — this is credited here, not just useful later.",
        ],
        checklist: [
          { id: 'nea-a-1', text: 'Clear statement of the problem area and the specific problem' },
          { id: 'nea-a-2', text: 'Explains who the problem is being solved/investigated for, and how it was researched' },
          { id: 'nea-a-3', text: 'Enough background for a third party to understand the problem' },
          { id: 'nea-a-4', text: 'Numbered list of measurable, single-purpose, unambiguous objectives covering all required functionality' },
          { id: 'nea-a-5', text: 'Objectives arrived at through dialogue with the intended user' },
          { id: 'nea-a-6', text: 'Problem modelled where useful for Design (e.g. E-R model, graph model)' },
        ],
        marksNote: '9 marks (AQA spec 4.14.3.1 — three levels, 1–3 / 4–6 / 7–9)',
        example: "Example: a student built a sign-up and attendance tracker for their school's Clubs & Societies coordinator, who was managing 15 clubs on one shared spreadsheet edited by several staff — causing version conflicts and no easy way to spot over-committed students.\n\nSuccess criteria written after interviewing the coordinator:\n1. Staff can add/remove students from a specific club's register.\n2. The system flags any student enrolled in more than 3 clubs.\n3. Attendance can be recorded per session and viewed as a percentage per student.\n4. Data can be exported to CSV for the whole-school register audit.\n\nExisting solution reviewed: the shared spreadsheet — flexible, but slow to search and prone to being overwritten by two staff at once.",
      },
      {
        id: 'nea-design',
        title: '2. Documented Design',
        summary: 'Describe how the solution is structured clearly enough that a third party could follow it without looking at the code.',
        guidance: "Articulate your design with enough clarity that a third party could understand how the key aspects of the solution/investigation are structured, and what it depends on (e.g. numerical/scientific libraries, a particular database or web framework). The emphasis is on communicating the design, not sticking to one rigid format — a mix of diagrams and prose is fine: algorithms, SQL, data structures, database relations, and pseudocode where relevant, plus screenshots or mockups where a user interface is involved.",
        tips: [
          "AQA marks how clearly a third party could follow your design — a marker directly inspecting your code to understand it scores the lowest level.",
          'Say what your design depends on (a library, framework, or database engine), not just what it does.',
          'Mix diagrams and prose as needed — pseudocode, ERDs, flowcharts, and screenshots are all acceptable.',
          "Keep designs realistic — don't design something you won't have time to build.",
        ],
        checklist: [
          { id: 'nea-d-1', text: 'A third party could understand how the solution is structured without seeing the code' },
          { id: 'nea-d-2', text: 'States what the design relies on (libraries, framework, database, etc.)' },
          { id: 'nea-d-3', text: 'Algorithm design (pseudocode/flowcharts) for key processes' },
          { id: 'nea-d-4', text: 'Data structures / database design documented (e.g. ERD)' },
          { id: 'nea-d-5', text: 'UI mockups, wireframes, or screenshots included where relevant' },
        ],
        marksNote: '12 marks (AQA spec 4.14.3.2 — four levels, 1–3 / 4–6 / 7–9 / 10–12)',
        example: "Example (same clubs tracker project):\n- Relies on: Python 3 with the built-in sqlite3 module for storage — stated up front, since the design depends on it.\n- Data structures: a Student record (name, form, list of club memberships) and a Club record (name, capacity, list of members), linked via a simple ERD — a join table between Students and Clubs.\n- Algorithm (pseudocode) for success criterion 2, the over-enrolled check:\n  FOR EACH student IN students:\n      IF COUNT(student.clubs) > 3 THEN\n          FLAG student AS over-enrolled\n- UI wireframe: a coordinator dashboard with a club list on the left, a student search bar at the top, and an attendance grid on the right — sketched so a marker can see the layout without running the program.",
      },
      {
        id: 'nea-development',
        title: '3. Technical Solution',
        summary: 'By far the largest section — the actual program, judged on completeness and on the technical skill it demonstrates.',
        guidance: "Worth 42 of the 75 marks — split into Completeness of the solution (15 marks: how much of your own requirements you actually achieved) and Techniques used (27 marks: the level of technical skill you demonstrate, benchmarked against AQA's three skill groups — roughly, Group C is single-dimensional arrays/linear search/basic calculations; Group B is multi-dimensional arrays, records, files, OOP, bubble sort/binary search; Group A is complex data models, hash tables/trees/graphs, recursion, and complex OOP). Provide program listings that are annotated and self-documenting (meaningful identifier names, well-structured code that needs few comments to follow), plus an overview guide (filenames, how to run it) and explanations of any genuinely tricky sections, divided into clearly labelled parts so a third party can navigate it.",
        tips: [
          'Aim your algorithms/data structures at the skill group (A/B/C) that matches your target grade — check AQA\'s Table 1 for examples at each level.',
          'Self-documenting code (meaningful names, clean structure) scores higher than code that needs a comment to explain every line.',
          'Include an overview guide: filenames, how to actually run your solution, and what depends on what.',
          "Back up your work regularly (version control or dated folders) — losing work close to the deadline is avoidable.",
        ],
        checklist: [
          { id: 'nea-dev-1', text: 'Program listing(s) provided, annotated and self-documenting' },
          { id: 'nea-dev-2', text: 'Overview guide included (filenames, how to run it)' },
          { id: 'nea-dev-3', text: 'Difficult-to-follow code sections explained' },
          { id: 'nea-dev-4', text: 'Code divided into clearly labelled sections for easy navigation' },
          { id: 'nea-dev-5', text: 'Techniques used match the intended skill group (see AQA Table 1: Group A/B/C)' },
          { id: 'nea-dev-6', text: 'Solution implements as much of the requirements as possible' },
        ],
        marksNote: '42 marks — Completeness of solution 15 + Techniques used 27 (AQA spec 4.14.3.3)',
        example: "Example (same clubs tracker project):\n\nOverview guide extract: \"Run main.py with Python 3.11. clubs.db (SQLite) is created automatically on first run if it doesn't exist. Student records are keyed by student ID, held in a dictionary for fast lookup rather than a list.\"\n\nExplanation of a tricky section (included alongside the code, not just in comments): \"The remove_student_from_club() method originally removed a student from every club at once, because every Club object was sharing the same underlying list reference rather than its own copy. Fixed by giving each Club its own list on creation.\" This is exactly the kind of thing AQA wants explained in prose, not left for a marker to work out by reading the code alone.\n\nTechnique level: using a dictionary for O(1) student lookup and a join table between Students and Clubs sits at Group B/A in AQA's Table 1, rather than the simpler single-list, linear-search approach (Group C).",
      },
      {
        id: 'nea-testing',
        title: '4. Testing',
        summary: 'A carefully chosen representative sample of testing, not a record of every single test you ran.',
        guidance: "Present your testing evidence in a structured way (a table works well): the test performed, its purpose (if not obvious), the test data, the expected outcome, and the actual outcome with a sample of the evidence (e.g. before/after screenshots). AQA is explicit that the emphasis is on a carefully selected, representative sample that demonstrates your solution is robust (or your investigation thorough) and meets your requirements — not on recording every possible test you could run.",
        tips: [
          "Quality over quantity — a well-chosen representative sample beats an exhaustive list of every test you ran.",
          'Cover normal, boundary and erroneous/invalid data for your most important requirements, not just the happy path.',
          'Explain the purpose of a test whenever it isn\'t obvious, not just the data and outcome.',
          'Provide sample evidence (e.g. before/after screenshots) for the tests you include, not just a table of ticks.',
        ],
        checklist: [
          { id: 'nea-t-1', text: 'Testing presented in a structured way (e.g. a table)' },
          { id: 'nea-t-2', text: 'A carefully selected, representative sample — not every test run' },
          { id: 'nea-t-3', text: 'Normal, boundary and erroneous data covered for key requirements' },
          { id: 'nea-t-4', text: 'Expected and actual outcomes recorded, with sample evidence' },
          { id: 'nea-t-5', text: 'Evidence demonstrates the requirements have been achieved and the solution is robust' },
        ],
        marksNote: '8 marks (AQA spec 4.14.3.5 — four levels, 1–2 / 3–4 / 5–6 / 7–8)',
        example: "Example (same clubs tracker project) — a row from the test table for success criterion 2 (flag over-enrolled students):\n\nTest: add a 4th club to a student already in 3.\nData type: boundary/erroneous.\nExpected outcome: student is added, then immediately flagged as over-enrolled.\nActual outcome: student added and flagged as over-enrolled, matching expected.\nEvidence: screenshot #14 showing the flag appear in the coordinator dashboard.\n\nOther cases tested for the same criterion: normal (a student with exactly 2 clubs, no flag), boundary (exactly 3 clubs, no flag — 4 is the trigger), erroneous (adding a student ID that doesn't exist — correctly rejected with an error message instead of crashing).",
      },
      {
        id: 'nea-evaluation',
        title: '5. Evaluation',
        summary: 'Only 4 marks, but they specifically require independent feedback, not just your own opinion.',
        guidance: "Assess how well your finished outcome meets ALL of its requirements — not just the ones that went well. Get INDEPENDENT feedback (not just your own opinion) on how well it meets its requirements, and actually discuss that feedback rather than just quoting it — feedback gathered during prototyping counts too, as long as you reference it clearly. Finish by discussing how the outcome could realistically be improved if you revisited the problem.",
        tips: [
          "AQA explicitly credits independent feedback — your own opinion of your own work isn't enough for the top marks here.",
          'Address every requirement, including the ones you didn\'t fully meet — ignoring a missed requirement is penalised, not rewarded.',
          'Discuss feedback, don\'t just quote it — say what it means and what you did (or would do) about it.',
          "Suggest specific, realistic improvements if the problem were revisited, not vague ones like 'make it better'.",
        ],
        checklist: [
          { id: 'nea-e-1', text: 'Outcome assessed against every requirement, including any not fully met' },
          { id: 'nea-e-2', text: 'Independent feedback obtained (not just your own opinion)' },
          { id: 'nea-e-3', text: 'Feedback evaluated and discussed in a meaningful way' },
          { id: 'nea-e-4', text: 'Realistic discussion of how the outcome could be improved if revisited' },
        ],
        marksNote: '4 marks (AQA spec 4.14.3.6 — one mark per level, 1–4)',
        example: "Example (same clubs tracker project):\n\nSuccess criterion 2 (flag over-enrolled students) was fully met — verified against 3 test students during testing.\n\nEnd-user feedback: the coordinator said the CSV export (criterion 4) saved her roughly 30 minutes a week she'd previously spent copying data from the spreadsheet by hand.\n\nLimitation: the coordinator also asked for the export to include each student's contact email, which the current version doesn't support — a clear, specific improvement for a future version, rather than a vague 'make it better'.",
      },
    ],
    commonPitfalls: [
      'Starting to code before the Analysis and Design are finished.',
      'Success criteria that are too vague to test against later.',
      'No evidence of the development process — only the finished code.',
      'Testing that only shows things working, with no normal/boundary/erroneous data.',
      "An Evaluation that doesn't refer back to the original success criteria.",
      'Leaving write-up/documentation until the very end instead of writing as you go.',
      "Choosing a project that's too big (or too simple) to realistically finish and evidence well in the time available.",
    ],
  };
}
