import { Router, type NextFunction, type Request, type Response } from 'express';
import { readUser } from '../auth';
import { aiConfigured } from '../ai/vertex';
import { aiSkillSuggestions, getLocalSkillSuggestions } from '../ai/skillSuggestions';
import { aiThemeMappings, cleanPoints, getLocalThemeMappingSuggestions } from '../ai/themeSuggestions';

/**
 * AI help for teacher planning widgets (V7's routes): Gemini on Vertex AI in London; nothing is stored.
 * Signed-in teachers and admins only (each call costs money). If the AI doesn't answer, V7's built-in
 * suggestions are returned instead, so the buttons always give something.
 */
export const aiPlanningRouter = Router();

async function requireTeacher(req: Request, res: Response, next: NextFunction) {
  const user = await readUser(req);
  if (!user) return res.status(401).json({ error: 'Sign in as a teacher to use AI suggestions.' });
  if (!user.isTeacher) return res.status(403).json({ error: 'AI suggestions are for teachers.' });
  next();
}

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
const strings = (v: unknown, count: number) => (Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string').slice(0, count).map((s) => s.slice(0, 120)) : []);

// POST /api/suggest-sow-skills { title, context, librarySuggestions } → { skills: [{ skill, rationale }] }
aiPlanningRouter.post('/suggest-sow-skills', requireTeacher, async (req, res) => {
  const title = text(req.body?.title, 300);
  const context = text(req.body?.context, 6000);
  const library = strings(req.body?.librarySuggestions, 300);
  if (aiConfigured()) {
    try {
      const skills = await aiSkillSuggestions(title, context, library);
      if (skills.length) return res.json({ skills });
    } catch (err) {
      console.warn('[ai] skills: using the built-in list:', (err as Error).message);
    }
  }
  res.json({ skills: getLocalSkillSuggestions(title, context, library) });
});

// POST /api/suggest-theme-mapping { title, context, themeName, points: [{ label, description }] } → { mappings: [{ point, rationale }] }
aiPlanningRouter.post('/suggest-theme-mapping', requireTeacher, async (req, res) => {
  const title = text(req.body?.title, 300);
  const context = text(req.body?.context, 6000);
  const themeName = text(req.body?.themeName, 120) || 'School Theme';
  const points = cleanPoints(req.body?.points).slice(0, 40);
  if (!points.length) return res.json({ mappings: [] });
  if (aiConfigured()) {
    try {
      const mappings = await aiThemeMappings(title, context, themeName, points);
      if (mappings.length) return res.json({ mappings });
    } catch (err) {
      console.warn('[ai] theme mapping: using the built-in paragraphs:', (err as Error).message);
    }
  }
  res.json({ mappings: getLocalThemeMappingSuggestions(title, context, points) });
});
