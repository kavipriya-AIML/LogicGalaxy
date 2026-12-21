import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { getSupabaseAdmin } from '../supabaseAdmin.js';

const router = Router();

router.use(requireAuth, requireAdmin);

const skillSchema = z.object({
  id: z.string().min(1).max(80),
  slug: z.string().min(1).max(80),
  name: z.string().min(1).max(120),
  category: z.string().min(1).max(80),
  description: z.string().max(400).default(''),
  is_featured: z.boolean().default(false),
  is_supported: z.boolean().default(false),
  accent_color: z.string().max(20).default('#22d3ee'),
});

const courseSchema = z.object({
  id: z.string().min(1).max(80),
  slug: z.string().min(1).max(120),
  title: z.string().min(1).max(200),
  provider: z.string().min(1).max(120),
  category: z.string().min(1).max(80),
});

const conceptSchema = z.object({
  id: z.string().min(1).max(80),
  skill_slug: z.enum(['python', 'sql']),
  slug: z.string().min(1).max(80),
  name: z.string().min(1).max(120),
  description: z.string().max(400).default(''),
  order_index: z.number().int().min(0).default(0),
});

const questionSchema = z.object({
  id: z.string().min(1).max(80),
  skill_slug: z.enum(['python', 'sql']),
  concept_slug: z.string().min(1).max(80),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  prompt: z.string().min(5).max(1000),
  code_snippet: z.string().max(2000).nullable().optional(),
  question_type: z.enum(['multiple_choice', 'code_output']),
  options: z.array(z.string()).min(2).max(6),
  hints: z.array(z.string()).length(3),
  correct_option: z.string().min(1),
  explanation: z.string().min(1),
});

const missionSchema = z.object({
  id: z.string().min(1).max(80),
  slug: z.string().min(1).max(100),
  skill_slug: z.enum(['python', 'sql']),
  concept_slug: z.string().min(1).max(80),
  title: z.string().min(2).max(160),
  planet_area: z.string().min(2).max(120),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  story: z.string().min(5).max(1000),
  objective: z.string().min(5).max(1000),
  starter_code: z.string().min(1).max(4000),
  schema_sql: z.string().max(4000).nullable().optional(),
  hints: z.array(z.string()).length(3),
});

router.get('/overview', async (_req, res) => {
  const admin = getSupabaseAdmin()!;
  const [skills, courses, concepts, questions, missions] = await Promise.all([
    admin.from('skills').select('*').order('name').limit(200),
    admin.from('courses').select('*').order('title').limit(200),
    admin.from('concepts').select('*').order('order_index'),
    admin.from('questions').select('*').order('id'),
    admin.from('missions').select('*').order('id'),
  ]);
  res.json({
    skills: skills.data ?? [],
    courses: courses.data ?? [],
    concepts: concepts.data ?? [],
    questions: questions.data ?? [],
    missions: missions.data ?? [],
  });
});

router.post('/skills', async (req, res) => {
  const parsed = skillSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { data, error } = await getSupabaseAdmin()!.from('skills').upsert(parsed.data).select().single();
  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }
  res.json(data);
});

router.post('/courses', async (req, res) => {
  const parsed = courseSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { data, error } = await getSupabaseAdmin()!.from('courses').upsert(parsed.data).select().single();
  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }
  res.json(data);
});

router.post('/concepts', async (req, res) => {
  const parsed = conceptSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { data, error } = await getSupabaseAdmin()!.from('concepts').upsert(parsed.data).select().single();
  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }
  res.json(data);
});

router.post('/questions', async (req, res) => {
  const parsed = questionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { correct_option, explanation, ...qFields } = parsed.data;
  const admin = getSupabaseAdmin()!;
  const { data, error } = await admin.from('questions').upsert(qFields).select().single();
  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }
  await admin.from('question_answer_keys').upsert({
    question_id: qFields.id,
    correct_option,
    explanation,
  });
  res.json(data);
});

router.post('/missions', async (req, res) => {
  const parsed = missionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { data, error } = await getSupabaseAdmin()!.from('missions').upsert(parsed.data).select().single();
  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }
  res.json(data);
});

router.delete('/:table/:id', async (req, res) => {
  const allowedTables = new Set(['skills', 'courses', 'concepts', 'questions', 'missions']);
  if (!allowedTables.has(req.params.table)) {
    res.status(400).json({ error: 'Unsupported table.' });
    return;
  }
  const { error } = await getSupabaseAdmin()!.from(req.params.table).delete().eq('id', req.params.id);
  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }
  res.json({ deleted: true });
});

export default router;
