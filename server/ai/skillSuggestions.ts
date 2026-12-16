/** Skill tags for a Scheme of Work unit or lesson: Gemini's suggestions, or V7's word-list fallback (copied from CompshawV7). */
import { generateJson } from './vertex';

export interface SkillSuggestion {
  skill: string;
  rationale: string;
}

// A small, generic set of CS-pedagogy skills to pad out suggestions only
// once every other signal below is exhausted — never invented at random,
// always the same short, defensible list, and only ever used to fill
// remaining slots, not as the whole result.
const GENERIC_FALLBACK_SKILLS = [
  'Computational Thinking', 'Problem Solving', 'Logical Reasoning',
  'Debugging', 'Collaboration', 'Decomposition', 'Abstraction', 'Evaluation',
];

// Maps common GCSE/KS3 Computer Science lesson vocabulary to the skills a
// lesson on that topic actually develops. This is what makes the offline
// (no Gemini) fallback vary meaningfully by lesson instead of degrading to
// the same generic list every time — exact-word overlap against a school's
// own Skills Library alone rarely fires (a lesson titled "Sorting
// algorithms" shares no whole word with a library entry titled "Algorithmic
// Thinking"), so without this every lesson fell through to the identical
// GENERIC_FALLBACK_SKILLS padding regardless of content.
const TOPIC_SKILL_KEYWORDS: { pattern: RegExp; skills: string[] }[] = [
  { pattern: /\bdebug|\berror|\bbug\b|troubleshoot/i, skills: ['Debugging', 'Systematic Testing', 'Attention to Detail'] },
  { pattern: /\bloop|iterat|\bfor\b|\bwhile\b|repetition/i, skills: ['Iterative Thinking', 'Pattern Recognition', 'Computational Thinking'] },
  { pattern: /variable|data type|constant/i, skills: ['Abstraction', 'Data Modelling', 'Precision'] },
  { pattern: /algorithm|\bsort|\bsearch/i, skills: ['Algorithmic Thinking', 'Efficiency Analysis', 'Logical Reasoning'] },
  { pattern: /network|protocol|internet|topology/i, skills: ['Systems Thinking', 'Networking Concepts', 'Technical Reasoning'] },
  { pattern: /security|cyber|encrypt|malware|threat/i, skills: ['Risk Assessment', 'Critical Analysis', 'Ethical Reasoning'] },
  { pattern: /database|\bsql\b|\bquery|queries/i, skills: ['Data Analysis', 'Structured Querying', 'Precision'] },
  { pattern: /hardware|\bcpu\b|memory|storage|component/i, skills: ['Systems Thinking', 'Technical Reasoning', 'Analysis'] },
  { pattern: /python|program(ming)?|\bcode\b|coding|function|subroutine/i, skills: ['Computational Thinking', 'Problem Solving', 'Precision'] },
  { pattern: /ethic|legal|privacy|impact|society/i, skills: ['Ethical Reasoning', 'Critical Evaluation', 'Analysis'] },
  { pattern: /project|group work|\bteam\b|collaborat|pair programming/i, skills: ['Collaboration', 'Communication', 'Teamwork'] },
  { pattern: /present|explain|communicat/i, skills: ['Communication', 'Explaining Concepts', 'Clarity'] },
  { pattern: /\btest(ing)?\b|evaluat|refine|review/i, skills: ['Evaluation', 'Iterative Refinement', 'Attention to Detail'] },
  { pattern: /design|\bplan\b|decompos/i, skills: ['Decomposition', 'Design Thinking', 'Planning'] },
  { pattern: /boolean|logic gate|truth table/i, skills: ['Logical Reasoning', 'Boolean Logic', 'Analysis'] },
  { pattern: /binary|number system|hexadecimal|convert/i, skills: ['Numerical Reasoning', 'Abstraction', 'Precision'] },
  { pattern: /compress|representation|encoding|\bascii\b|unicode/i, skills: ['Abstraction', 'Data Modelling', 'Analysis'] },
  { pattern: /\bimage|pixel|resolution|colour depth/i, skills: ['Data Modelling', 'Analysis', 'Precision'] },
  { pattern: /\bsound\b|audio|sample rate|bit depth/i, skills: ['Data Modelling', 'Analysis', 'Precision'] },
  { pattern: /translator|compiler|interpreter|assembler|\bide\b/i, skills: ['Systems Thinking', 'Technical Reasoning', 'Analysis'] },
  { pattern: /operating system|\bos\b\b|utility software/i, skills: ['Systems Thinking', 'Technical Reasoning', 'Analysis'] },
  { pattern: /input|output|user interface|\bui\b|usability/i, skills: ['Design Thinking', 'Evaluation', 'Communication'] },
  { pattern: /array|list|data structure|stack|queue/i, skills: ['Data Modelling', 'Abstraction', 'Computational Thinking'] },
  { pattern: /recursion|recursive/i, skills: ['Abstraction', 'Logical Reasoning', 'Computational Thinking'] },
  { pattern: /object.?oriented|\boop\b|class(es)?|inheritance/i, skills: ['Abstraction', 'Design Thinking', 'Computational Thinking'] },
  { pattern: /flowchart|pseudocode|trace table/i, skills: ['Decomposition', 'Design Thinking', 'Logical Reasoning'] },
  { pattern: /quiz|exam|assessment|exit ticket/i, skills: ['Evaluation', 'Self-Assessment', 'Analysis'] },
  { pattern: /robot|automat|sensor|actuator/i, skills: ['Systems Thinking', 'Design Thinking', 'Problem Solving'] },
  { pattern: /\bai\b|machine learning|artificial intelligence/i, skills: ['Critical Analysis', 'Ethical Reasoning', 'Evaluation'] },
  { pattern: /web ?(site|dev)|html|css|javascript/i, skills: ['Design Thinking', 'Computational Thinking', 'Communication'] },
  { pattern: /environment|sustainab|carbon|e-?waste/i, skills: ['Critical Evaluation', 'Ethical Reasoning', 'Analysis'] },
];

/**
 * Offline (no Gemini) skill-suggestion heuristic: ranks the school's own
 * Skills Library entries by keyword overlap with the lesson/unit's title +
 * context (objectives or topic summary), adds topic-relevant skills from
 * TOPIC_SKILL_KEYWORDS (so the result actually reflects what the lesson is
 * about even when the library has no exact-word match), then pads with
 * generic CS skills only if there still aren't enough — so a school with an
 * empty library still gets a sensible, non-embarrassing starting set rather
 * than nothing, and a lesson with a thin library match doesn't just show
 * the same eight generic words every time.
 */
export function getLocalSkillSuggestions(title: string, context: string, librarySuggestions: string[]): SkillSuggestion[] {
  const searchText = `${title} ${context}`.toLowerCase();
  const searchWords = Array.from(new Set(searchText.split(/\W+/).filter((w) => w.length > 3)));

  // Substring overlap (not just exact-word) so morphological variants match
  // — a lesson about "programming" should match a library skill titled
  // "Program Design", which whole-word overlap alone would miss.
  const scored = librarySuggestions
    .map((skill) => {
      const skillWords = skill.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
      const overlap = skillWords.filter((sw) => searchWords.some((w) => sw.includes(w) || w.includes(sw))).length;
      return { skill, overlap };
    })
    .filter((s) => s.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap)
    .map((s) => s.skill);

  const result: SkillSuggestion[] = scored.map((skill) => ({
    skill,
    rationale: `Already in your Skills Library and its wording overlaps with this title/context.`,
  }));
  const pushUnique = (skill: string, rationale: string) => {
    if (!result.some((s) => s.skill.toLowerCase() === skill.toLowerCase())) result.push({ skill, rationale });
  };

  for (const { pattern, skills } of TOPIC_SKILL_KEYWORDS) {
    if (result.length >= 6) break;
    if (pattern.test(searchText)) {
      skills.forEach((skill) => pushUnique(skill, `Commonly developed when teaching a topic like this.`));
    }
  }

  for (const fallback of GENERIC_FALLBACK_SKILLS) {
    if (result.length >= 6) break;
    pushUnique(fallback, `A general Computer Science skill applicable to most lessons.`);
  }
  return result.slice(0, 6);
}

/** Gemini's 4–6 skill tags with reasons (prefers the school's skills library). Throws if the AI doesn't answer. */
export async function aiSkillSuggestions(title: string, context: string, librarySuggestions: string[]): Promise<SkillSuggestion[]> {
    const librarySection = librarySuggestions.length > 0
      ? `The school's existing skills library for this year group includes: ${librarySuggestions.join(', ')}. Prefer reusing these (matched exactly) where relevant so tagging stays consistent across teachers — only suggest a new skill when nothing in the list genuinely fits.`
      : `This year group has no skills library entries yet, so suggest sensible new ones.`;

    const systemInstruction = `You are an expert UK Secondary School Computer Science teacher tagging a Scheme of Work with the specific skills it develops (not knowledge/content — skills like "Debugging", "Decomposition", "Pair Programming", "Algorithmic Thinking").
${librarySection}
Return 4-6 short skill tags (2-4 words each) relevant to the given title/context. For each one, give a short (max 1 sentence) rationale specific to THIS lesson/unit, explaining why it develops that skill.
You MUST respond with a valid JSON object ONLY, no markdown code fences.
JSON Schema: { "skills": [{ "skill": "string", "rationale": "string" }] }`;
    const userMessage = `Title: "${title}"\nContext: "${context}"\nSuggest the skills this develops, and why.`;

    const result = await generateJson<{ skills?: unknown }>(systemInstruction, userMessage, 15000);
    return Array.isArray(result.skills)
      ? result.skills
          .filter((s): s is { skill: string; rationale?: unknown } => !!s && typeof (s as { skill?: unknown }).skill === 'string')
          .map((s) => ({ skill: s.skill.trim(), rationale: typeof s.rationale === 'string' ? s.rationale : '' }))
          .filter((s) => s.skill)
          .slice(0, 8)
      : [];
}
