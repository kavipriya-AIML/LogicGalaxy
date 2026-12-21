import type { RobotScenario } from '@shared/robotEngine';

export interface BugChallenge {
  id: string;
  title: string;
  category:
    | 'Incorrect loop bounds'
    | 'Syntax error'
    | 'Wrong condition'
    | 'Variable error'
    | 'Logic error'
    | 'SQL mistake';
  mode: 'robot' | 'python' | 'sql';
  skillSlug: 'python' | 'sql';
  conceptSlug: string;
  goal: string;
  brokenCode: string;
  scenario?: RobotScenario;
  sqlSchema?: string;
  hints: [string, string, string];
}

export const BUG_CHALLENGES: BugChallenge[] = [
  {
    id: 'bug-1',
    title: 'Short Loop (Missing 1 Tile)',
    category: 'Incorrect loop bounds',
    mode: 'robot',
    skillSlug: 'python',
    conceptSlug: 'loops',
    goal: 'Move the robot exactly 3 tiles East from (0, 2) to dock at (3, 2).',
    brokenCode: `for i in range(2):\n    robot.move()`,
    scenario: {
      id: 'bug-1-view',
      label: 'Loop Bound Bay',
      width: 5,
      height: 5,
      start: { x: 0, y: 2 },
      startDir: 'E',
      goal: { x: 3, y: 2 },
      obstacles: [],
      batteries: [],
      dropZones: [],
      goalSpec: { requireGoalTile: true, exactMoves: 3, requireNoCollision: true },
    },
    hints: [
      'Count how many tiles lie between x=0 and x=3.',
      'Look at the argument passed into `range(...)` on line 1.',
      'In Python, `range(n)` repeats exactly `n` times — `range(2)` stops one tile short.',
    ],
  },
  {
    id: 'bug-2',
    title: 'Missing Colon in Loop Header',
    category: 'Syntax error',
    mode: 'robot',
    skillSlug: 'python',
    conceptSlug: 'variables',
    goal: 'Fix the Python syntax error so the robot moves 2 tiles East to (2, 2).',
    brokenCode: `steps = 2\nfor i in range(steps)\n    robot.move()`,
    scenario: {
      id: 'bug-2-view',
      label: 'Syntax Bay',
      width: 5,
      height: 5,
      start: { x: 0, y: 2 },
      startDir: 'E',
      goal: { x: 2, y: 2 },
      obstacles: [],
      batteries: [],
      dropZones: [],
      goalSpec: { requireGoalTile: true, exactMoves: 2, requireNoCollision: true },
    },
    hints: [
      'Python expects a punctuation character at the end of every `for`, `if`, or `def` header.',
      'Inspect the end of line 2 (`for i in range(steps)`).',
      'Adding a colon `:` signals the start of the indented loop body.',
    ],
  },
  {
    id: 'bug-3',
    title: 'Inverted Sensor Condition',
    category: 'Wrong condition',
    mode: 'robot',
    skillSlug: 'python',
    conceptSlug: 'conditionals',
    goal: 'Scan ahead before entering (2, 2); turn left and move to (2, 1) instead of colliding.',
    brokenCode: `robot.move()\nif robot.scan() != "obstacle":\n    robot.turn_left()\n    robot.move()\n    robot.turn_right()\n    robot.move()\nelse:\n    robot.move()`,
    scenario: {
      id: 'bug-3-view',
      label: 'Condition Bay',
      width: 5,
      height: 5,
      start: { x: 0, y: 2 },
      startDir: 'E',
      goal: { x: 2, y: 1 },
      obstacles: [{ x: 2, y: 2 }],
      batteries: [],
      dropZones: [],
      goalSpec: { requireGoalTile: true, requireNoCollision: true },
    },
    hints: [
      'Watch the replay: the robot crashes straight into (2, 2) even though it scanned it!',
      'Check the comparison operator on line 2 (`!=` vs `==`).',
      'You want to run the detour branch when `robot.scan()` IS equal to `"obstacle"`.',
    ],
  },
  {
    id: 'bug-4',
    title: 'Stale Variable Value',
    category: 'Variable error',
    mode: 'robot',
    skillSlug: 'python',
    conceptSlug: 'variables',
    goal: 'Update the variable so the robot travels 3 tiles East to (3, 2).',
    brokenCode: `distance = 1\nextra = 2\n# Bug: total_steps ignores extra!\ntotal_steps = distance\nfor i in range(total_steps):\n    robot.move()`,
    scenario: {
      id: 'bug-4-view',
      label: 'Variable Bay',
      width: 5,
      height: 5,
      start: { x: 0, y: 2 },
      startDir: 'E',
      goal: { x: 3, y: 2 },
      obstacles: [],
      batteries: [],
      dropZones: [],
      goalSpec: { requireGoalTile: true, exactMoves: 3, requireNoCollision: true },
    },
    hints: [
      'Check the value of `total_steps` in the memory visualizer after line 4.',
      'Line 4 only copies `distance` and ignores `extra`.',
      'Combine both variables with `+` so `total_steps` equals `3`.',
    ],
  },
  {
    id: 'bug-5',
    title: 'Wrong Comparison in Positive Sum',
    category: 'Logic error',
    mode: 'python',
    skillSlug: 'python',
    conceptSlug: 'loops',
    goal: 'Fix `sum_positive(nums)` so it sums only numbers > 0 (`sum_positive([5, -2, 10, 0, 3]) == 18`).',
    brokenCode: `def sum_positive(nums):\n    total = 0\n    for n in nums:\n        if n < 0:\n            total += n\n    return total\n\nprint(sum_positive([5, -2, 10, 0, 3]))`,
    hints: [
      'The function currently prints `-2` instead of `18`!',
      'Inspect the `if` condition inside the loop on line 4.',
      'Change `<` to `>` so only positive numbers are added to `total`.',
    ],
  },
  {
    id: 'bug-6',
    title: 'SQL Missing NULL Comparison',
    category: 'SQL mistake',
    mode: 'sql',
    skillSlug: 'sql',
    conceptSlug: 'null-handling',
    goal: 'Fix the query to return `id, name` for passengers whose `ticket_code` is missing (NULL).',
    sqlSchema: `CREATE TABLE passengers (id INTEGER PRIMARY KEY, name TEXT, ticket_code TEXT);\nINSERT INTO passengers VALUES (1, 'Aria', 'NV-101'), (2, 'Leo', NULL), (3, 'Mina', NULL);`,
    brokenCode: `SELECT id, name\nFROM passengers\nWHERE ticket_code = NULL\nORDER BY id ASC;`,
    hints: [
      'In SQL, `NULL` means unknown — comparing `= NULL` never evaluates to true.',
      'Look at line 3 in the `WHERE` clause.',
      'Replace `= NULL` with the dedicated SQL operator for missing values (`IS NULL`).',
    ],
  },
];
