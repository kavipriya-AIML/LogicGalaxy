import fs from 'node:fs';
import path from 'node:path';
import { SKILLS_CATALOG } from '../src/data/skillsCatalog';
import { COURSES_CATALOG } from '../src/data/coursesCatalog';
import { CONCEPTS_DATA } from '../src/data/conceptsData';
import { QUESTIONS_DATA } from '../src/data/questionsData';
import { MISSIONS_DATA } from '../src/data/missionsData';
import { ACHIEVEMENTS_DATA } from '../src/data/achievementsData';
import { QUESTION_ANSWER_KEYS, MISSION_TEST_SUITES } from '../backend/src/data/authoritativeContent';

const root = process.cwd();
const outDir = path.join(root, 'database', 'seed');
fs.mkdirSync(outDir, { recursive: true });

function sqlStr(v: unknown): string {
  if (v === null || v === undefined) return 'NULL';
  return `'${String(v).replace(/'/g, "''")}'`;
}

function sqlJson(v: unknown): string {
  if (v === null || v === undefined) return 'NULL';
  return `${sqlStr(JSON.stringify(v))}::jsonb`;
}

const lines: string[] = [
  '-- LogicGalaxy Catalog Seed Data (Idempotent)',
  `-- Skills: ${SKILLS_CATALOG.length}, Courses: ${COURSES_CATALOG.length}, Concepts: ${CONCEPTS_DATA.length}, Questions: ${QUESTIONS_DATA.length}, Missions: ${MISSIONS_DATA.length}`,
  '',
  '-- 1. Skills Catalog',
];

for (const s of SKILLS_CATALOG) {
  lines.push(
    `INSERT INTO public.skills (id, slug, name, category, description, planet_name, planet_theme, is_featured, is_supported, accent_color) VALUES (${sqlStr(
      s.id
    )}, ${sqlStr(s.slug)}, ${sqlStr(s.name)}, ${sqlStr(s.category)}, ${sqlStr(s.description)}, ${sqlStr(
      s.planetName
    )}, ${sqlStr(s.planetTheme)}, ${s.isFeatured}, ${s.isSupported}, ${sqlStr(
      s.accentColor
    )}) ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, category = EXCLUDED.category, description = EXCLUDED.description, planet_name = EXCLUDED.planet_name, planet_theme = EXCLUDED.planet_theme, is_featured = EXCLUDED.is_featured, is_supported = EXCLUDED.is_supported, accent_color = EXCLUDED.accent_color;`
  );
}

lines.push('', '-- 2. Courses Catalog');
for (const c of COURSES_CATALOG) {
  lines.push(
    `INSERT INTO public.courses (id, slug, title, provider, category) VALUES (${sqlStr(c.id)}, ${sqlStr(
      c.slug
    )}, ${sqlStr(c.title)}, ${sqlStr(c.provider)}, ${sqlStr(
      c.category
    )}) ON CONFLICT (slug) DO NOTHING;`
  );
}

lines.push('', '-- 3. Concepts');
for (const con of CONCEPTS_DATA) {
  lines.push(
    `INSERT INTO public.concepts (id, skill_slug, slug, name, description, order_index) VALUES (${sqlStr(
      con.id
    )}, ${sqlStr(con.skillSlug)}, ${sqlStr(con.slug)}, ${sqlStr(con.name)}, ${sqlStr(
      con.description
    )}, ${con.orderIndex}) ON CONFLICT (skill_slug, slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, order_index = EXCLUDED.order_index;`
  );
}

lines.push('', '-- 4. Public Questions');
for (const q of QUESTIONS_DATA) {
  lines.push(
    `INSERT INTO public.questions (id, skill_slug, concept_slug, difficulty, prompt, code_snippet, question_type, options, hints, is_initial, initial_order) VALUES (${sqlStr(
      q.id
    )}, ${sqlStr(q.skillSlug)}, ${sqlStr(q.conceptSlug)}, ${sqlStr(q.difficulty)}, ${sqlStr(
      q.prompt
    )}, ${sqlStr(q.codeSnippet)}, ${sqlStr(q.questionType)}, ${sqlJson(q.options ?? null)}, ${sqlJson(
      q.hints
    )}, ${q.isInitial}, ${q.initialOrder ?? 'NULL'}) ON CONFLICT (id) DO UPDATE SET prompt = EXCLUDED.prompt, code_snippet = EXCLUDED.code_snippet, options = EXCLUDED.options, hints = EXCLUDED.hints;`
  );
}

lines.push('', '-- 5. Protected Question Answer Keys');
for (const key of Object.values(QUESTION_ANSWER_KEYS)) {
  lines.push(
    `INSERT INTO public.question_answer_keys (question_id, correct_option, explanation) VALUES (${sqlStr(
      key.questionId
    )}, ${sqlStr(key.correctOption)}, ${sqlStr(
      key.explanation
    )}) ON CONFLICT (question_id) DO UPDATE SET correct_option = EXCLUDED.correct_option, explanation = EXCLUDED.explanation;`
  );
}

lines.push('', '-- 6. Missions');
for (const m of MISSIONS_DATA) {
  lines.push(
    `INSERT INTO public.missions (id, slug, skill_slug, concept_slug, title, planet_area, difficulty, story, objective, starter_code, schema_sql, examples, hints, what_if, coming_soon) VALUES (${sqlStr(
      m.id
    )}, ${sqlStr(m.slug)}, ${sqlStr(m.skillSlug)}, ${sqlStr(m.conceptSlug)}, ${sqlStr(m.title)}, ${sqlStr(
      m.planetArea
    )}, ${sqlStr(m.difficulty)}, ${sqlStr(m.story)}, ${sqlStr(m.objective)}, ${sqlStr(
      m.starterCode
    )}, ${sqlStr(m.schemaSql)}, ${sqlJson(m.examples)}, ${sqlJson(m.hints)}, ${sqlJson(
      m.whatIf ?? null
    )}, ${Boolean(m.comingSoon)}) ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, story = EXCLUDED.story, objective = EXCLUDED.objective, starter_code = EXCLUDED.starter_code, what_if = EXCLUDED.what_if;`
  );
}

lines.push('', '-- 7. Protected Mission Test Cases');
lines.push('DELETE FROM public.mission_test_cases;');
for (const suite of Object.values(MISSION_TEST_SUITES)) {
  if (suite.skillSlug === 'python') {
    lines.push(
      `INSERT INTO public.mission_test_cases (mission_id, is_what_if, harness_code, expected_output, expected_prediction) VALUES (${sqlStr(
        suite.missionId
      )}, FALSE, ${sqlStr(suite.standardHarness)}, ${sqlStr(suite.standardExpectedOutput)}, NULL);`
    );
    lines.push(
      `INSERT INTO public.mission_test_cases (mission_id, is_what_if, harness_code, expected_output, expected_prediction) VALUES (${sqlStr(
        suite.missionId
      )}, TRUE, ${sqlStr(suite.whatIfHarness)}, ${sqlStr(suite.whatIfExpectedOutput)}, ${sqlStr(
        suite.whatIfExpectedPrediction
      )});`
    );
  } else {
    lines.push(
      `INSERT INTO public.mission_test_cases (mission_id, is_what_if, schema_sql, expected_columns, expected_rows, expected_prediction) VALUES (${sqlStr(
        suite.missionId
      )}, FALSE, ${sqlStr(suite.schemaSql)}, ${sqlJson(suite.standardExpectedColumns)}, ${sqlJson(
        suite.standardExpectedRows
      )}, NULL);`
    );
    lines.push(
      `INSERT INTO public.mission_test_cases (mission_id, is_what_if, schema_sql, expected_columns, expected_rows, expected_prediction) VALUES (${sqlStr(
        suite.missionId
      )}, TRUE, ${sqlStr(suite.whatIfSchemaSql)}, ${sqlJson(suite.whatIfExpectedColumns)}, ${sqlJson(
        suite.whatIfExpectedRows
      )}, ${sqlStr(suite.whatIfExpectedPrediction)});`
    );
  }
}

lines.push('', '-- 8. Achievements');
for (const a of ACHIEVEMENTS_DATA) {
  lines.push(
    `INSERT INTO public.achievements (slug, title, description, icon) VALUES (${sqlStr(a.slug)}, ${sqlStr(
      a.title
    )}, ${sqlStr(a.description)}, ${sqlStr(
      a.icon
    )}) ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, icon = EXCLUDED.icon;`
  );
}

const outPath = path.join(outDir, '001_seed_catalog.sql');
fs.writeFileSync(outPath, lines.join('\n') + '\n', 'utf8');
console.log(
  `Generated ${outPath} (${SKILLS_CATALOG.length} skills, ${COURSES_CATALOG.length} courses, ${QUESTIONS_DATA.length} questions, ${MISSIONS_DATA.length} missions).`
);
