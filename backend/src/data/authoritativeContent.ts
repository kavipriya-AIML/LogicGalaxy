// Server-side authoritative answer keys and hidden test suites.
// NEVER bundle this file into the frontend production build.
import { MULTI_SKILL_ANSWER_KEYS, type ServerQuestionAnswerKey } from './multiSkillAnswerKeys.js';
import { ALL_PRACTICE_KEYS } from './practiceKeys/index.js';

export type QuestionAnswerKey = ServerQuestionAnswerKey;

export interface PythonMissionTestSuite {
  skillSlug: 'python';
  missionId: string;
  standardHarness: string;
  standardExpectedOutput: string;
  whatIfHarness: string;
  whatIfExpectedOutput: string;
  whatIfExpectedPrediction: string;
}

export interface SqlMissionTestSuite {
  skillSlug: 'sql';
  missionId: string;
  schemaSql: string;
  standardExpectedColumns: string[];
  standardExpectedRows: unknown[][];
  whatIfSchemaSql: string;
  whatIfExpectedColumns: string[];
  whatIfExpectedRows: unknown[][];
  whatIfExpectedPrediction: string;
}

export type MissionTestSuite = PythonMissionTestSuite | SqlMissionTestSuite;

export const QUESTION_ANSWER_KEYS: Record<string, QuestionAnswerKey> = {
  ...MULTI_SKILL_ANSWER_KEYS,
  ...ALL_PRACTICE_KEYS,
  'py-q1': {
    questionId: 'py-q1',
    correctOption: '15',
    explanation: 'energy starts at 10, then energy = 10 + 5 updates it to 15.',
  },
  'py-q2': {
    questionId: 'py-q2',
    correctOption: 'WARM',
    explanation: '75 > 80 is False, 75 >= 70 is True, so the elif branch prints WARM.',
  },
  'py-q3': {
    questionId: 'py-q3',
    correctOption: '0, 1, 2',
    explanation: 'range(3) generates integers starting at 0 up to (not including) 3: 0, 1, 2.',
  },
  'py-q4': {
    questionId: 'py-q4',
    correctOption: '9',
    explanation: 'append(9) adds 9 to the end, and index -1 reads the last element.',
  },
  'py-q5': {
    questionId: 'py-q5',
    correctOption: '7',
    explanation: 'boost(3) returns 6, and 6 + 1 equals 7.',
  },
  'py-q6': {
    questionId: 'py-q6',
    correctOption: '3 2',
    explanation: '17 // 5 is 3 (floor division) and 17 % 5 is 2 (remainder).',
  },
  'py-q7': {
    questionId: 'py-q7',
    correctOption: '20 <= fuel <= 50',
    explanation: 'Chained comparisons with <= include both 20 and 50.',
  },
  'py-q8': {
    questionId: 'py-q8',
    correctOption: '8',
    explanation: '2 is not > 2, so only 5 and 3 are summed: 5 + 3 = 8.',
  },
  'py-q9': {
    questionId: 'py-q9',
    correctOption: '2',
    explanation: 'x=2 prints 2; x=4 triggers continue; x=8 triggers break before printing.',
  },
  'py-q10': {
    questionId: 'py-q10',
    correctOption: '2',
    explanation: 'pop() removes "C", leaving 2 items in bay.',
  },
  'py-q11': {
    questionId: 'py-q11',
    correctOption: '[20, 40]',
    explanation: 'nums[1:4] is [2, 3, 4]; even items are 2 and 4; multiplied by 10 gives [20, 40].',
  },
  'py-q12': {
    questionId: 'py-q12',
    correctOption: 'OK',
    explanation: '0 < 0 is False, so check(0) executes return "OK".',
  },
  'py-q13': {
    questionId: 'py-q13',
    correctOption: 'ZeroDivisionError',
    explanation: 'Dividing any number by 0 raises ZeroDivisionError in Python.',
  },
  'py-q14': {
    questionId: 'py-q14',
    correctOption: 'SAFE',
    explanation: '10 / 0 raises ZeroDivisionError, jumping to the except block which prints SAFE.',
  },
  'py-q15': {
    questionId: 'py-q15',
    correctOption: 'To avoid ZeroDivisionError when the input list is empty',
    explanation: 'An empty list has length 0, which causes division by zero unless guarded.',
  },

  // SQL
  'sql-q1': {
    questionId: 'sql-q1',
    correctOption: "SELECT name, sector FROM ships WHERE status = 'ACTIVE';",
    explanation: 'SELECT lists columns, FROM chooses the table, and WHERE filters rows.',
  },
  'sql-q2': {
    questionId: 'sql-q2',
    correctOption: 'WHERE ticket_code IS NULL',
    explanation: 'In SQL, NULL checks require IS NULL rather than = NULL.',
  },
  'sql-q3': {
    questionId: 'sql-q3',
    correctOption: 'ORDER BY speed DESC LIMIT 3',
    explanation: 'ORDER BY ... DESC puts highest speeds first and LIMIT 3 keeps the top 3.',
  },
  'sql-q4': {
    questionId: 'sql-q4',
    correctOption: 'The number of rows in crew where role is Engineer',
    explanation: 'COUNT(*) counts all rows matching the WHERE filter.',
  },
  'sql-q5': {
    questionId: 'sql-q5',
    correctOption: 'When you want to keep all crew members even if their ship_id has no match in ships',
    explanation: 'LEFT JOIN keeps every row from the left table (crew) even without a right-table match.',
  },
  'sql-q6': {
    questionId: 'sql-q6',
    correctOption: 'SELECT * FROM cargo WHERE weight BETWEEN 10 AND 50;',
    explanation: 'BETWEEN 10 AND 50 is inclusive of both boundary values.',
  },
  'sql-q7': {
    questionId: 'sql-q7',
    correctOption: "WHERE code LIKE 'GX-%'",
    explanation: 'LIKE uses % as a multi-character wildcard.',
  },
  'sql-q8': {
    questionId: 'sql-q8',
    correctOption: 'Returns fuel_bonus if non-null, or 0 if fuel_bonus is NULL',
    explanation: 'COALESCE returns the first non-NULL expression in its arguments.',
  },
  'sql-q9': {
    questionId: 'sql-q9',
    correctOption: '15',
    explanation: 'AVG ignores NULL values, averaging 10 and 20 to get 15.',
  },
  'sql-q10': {
    questionId: 'sql-q10',
    correctOption: 'SELECT ... FROM ... WHERE ... ORDER BY ... LIMIT',
    explanation: 'Standard SQL clause order is SELECT, FROM, WHERE, ORDER BY, LIMIT.',
  },
  'sql-q11': {
    questionId: 'sql-q11',
    correctOption: 'Sorts alphabetically by planet, breaking ties by highest score first',
    explanation: 'ORDER BY sorts left-to-right: planet ASC first, then score DESC within ties.',
  },
  'sql-q12': {
    questionId: 'sql-q12',
    correctOption: 'SUM()',
    explanation: 'SUM(column) totals numeric values across rows.',
  },
  'sql-q13': {
    questionId: 'sql-q13',
    correctOption: 'HAVING COUNT(*) > 3',
    explanation: 'HAVING filters grouped rows after GROUP BY; WHERE cannot reference aggregates.',
  },
  'sql-q14': {
    questionId: 'sql-q14',
    correctOption: 'ON',
    explanation: 'JOIN ... ON specifies the join condition linking two tables.',
  },
  'sql-q15': {
    questionId: 'sql-q15',
    correctOption: 'WHERE s.id IS NULL',
    explanation: 'Unmatched LEFT JOIN rows produce NULLs in the right table columns (s.id IS NULL).',
  },
};

export const MISSION_TEST_SUITES: Record<string, MissionTestSuite> = {
  'py-m1': {
    skillSlug: 'python',
    missionId: 'py-m1',
    standardHarness: `
__r1 = count_working([12, 0, 8, -3, 15])
__r2 = count_working([0, -1, 0])
__r3 = count_working([5, 5, 1])
print("__VERIFY__:", __r1, __r2, __r3)
`,
    standardExpectedOutput: '__VERIFY__: 3 0 3',
    whatIfHarness: `
__w1 = count_working([])
__w2 = count_working([10, None, 5, -2, None, 1])
print("__VERIFY__:", __w1, __w2)
`,
    whatIfExpectedOutput: '__VERIFY__: 0 3',
    whatIfExpectedPrediction: 'It crashes with TypeError when comparing None > 0',
  },
  'py-m2': {
    skillSlug: 'python',
    missionId: 'py-m2',
    standardHarness: `
print("__VERIFY__:", shield_status(95), shield_status(90), shield_status(70), shield_status(69))
`,
    standardExpectedOutput: '__VERIFY__: CRITICAL CRITICAL WARNING NORMAL',
    whatIfHarness: `
print("__VERIFY__:", shield_status(-20), shield_status(-1), shield_status(0), shield_status(91))
`,
    whatIfExpectedOutput: '__VERIFY__: SENSOR_ERROR SENSOR_ERROR NORMAL CRITICAL',
    whatIfExpectedPrediction: 'It returns "NORMAL" even though negative temperatures indicate a sensor fault',
  },
  'py-m3': {
    skillSlug: 'python',
    missionId: 'py-m3',
    standardHarness: `
print("__VERIFY__:", average_signal([80, 90, 75, 85, 95]), average_signal([10, 20, 25]))
`,
    standardExpectedOutput: '__VERIFY__: 85 18.33',
    whatIfHarness: `
print("__VERIFY__:", average_signal([]), average_signal([None, None]), average_signal([80, None, 90]))
`,
    whatIfExpectedOutput: '__VERIFY__: 0 0 85',
    whatIfExpectedPrediction: 'It crashes with TypeError on None or ZeroDivisionError on an empty list',
  },
  'py-m4': {
    skillSlug: 'python',
    missionId: 'py-m4',
    standardHarness: `
print("__VERIFY__:", heavy_pods([20, 55, 49, 80, 50]), heavy_pods([10, 25]))
`,
    standardExpectedOutput: '__VERIFY__: [55, 80, 50] []',
    whatIfHarness: `
print("__VERIFY__:", heavy_pods([50, 50, -5, 70, 70, 49]))
`,
    whatIfExpectedOutput: '__VERIFY__: [50, 70]',
    whatIfExpectedPrediction: 'The original loop keeps duplicate 50s in the list',
  },
  'py-m5': {
    skillSlug: 'python',
    missionId: 'py-m5',
    standardHarness: `
print("__VERIFY__:", fuel_per_thruster(100, 4), fuel_per_thruster(100, 0), fuel_per_thruster(-10, 2))
`,
    standardExpectedOutput: '__VERIFY__: 25 0 0',
    whatIfHarness: `
print("__VERIFY__:", fuel_per_thruster(None, 2), fuel_per_thruster(50, None), fuel_per_thruster(90, 3))
`,
    whatIfExpectedOutput: '__VERIFY__: 0 0 30',
    whatIfExpectedPrediction: 'It raises TypeError because None cannot be compared with < 0 or divided',
  },

  // SQL
  'sql-m1': {
    skillSlug: 'sql',
    missionId: 'sql-m1',
    schemaSql: `CREATE TABLE passengers (id INTEGER PRIMARY KEY, name TEXT, cabin TEXT, ticket_code TEXT);
INSERT INTO passengers VALUES
  (1, 'Aria Chen', 'Deck A', 'NV-101'),
  (2, 'Leo Patel', 'Deck B', NULL),
  (3, 'Mina Novak', 'Deck A', 'NV-104'),
  (4, 'Samira Okafor', 'Deck C', NULL),
  (5, 'Tariq Gomez', 'Deck B', 'NV-109');`,
    standardExpectedColumns: ['id', 'name', 'cabin'],
    standardExpectedRows: [
      [2, 'Leo Patel', 'Deck B'],
      [4, 'Samira Okafor', 'Deck C'],
    ],
    whatIfSchemaSql: `CREATE TABLE passengers (id INTEGER PRIMARY KEY, name TEXT, cabin TEXT, ticket_code TEXT);
INSERT INTO passengers VALUES
  (1, 'Aria Chen', 'Deck A', 'NV-101'),
  (2, 'Leo Patel', 'Deck B', NULL),
  (3, 'Mina Novak', 'Deck A', ''),
  (4, 'Samira Okafor', 'Deck C', NULL);`,
    whatIfExpectedColumns: ['id', 'name', 'cabin'],
    whatIfExpectedRows: [
      [2, 'Leo Patel', 'Deck B'],
      [3, 'Mina Novak', 'Deck A'],
      [4, 'Samira Okafor', 'Deck C'],
    ],
    whatIfExpectedPrediction: 'IS NULL misses empty string "" rows because "" is not NULL',
  },
  'sql-m2': {
    skillSlug: 'sql',
    missionId: 'sql-m2',
    schemaSql: `CREATE TABLE thruster_bays (id INTEGER PRIMARY KEY, bay_code TEXT, status TEXT, power_level INTEGER);
INSERT INTO thruster_bays VALUES
  (1, 'BAY-01', 'ONLINE', 92),
  (2, 'BAY-02', 'OFFLINE', 95),
  (3, 'BAY-03', 'ONLINE', 64),
  (4, 'BAY-04', 'ONLINE', 80),
  (5, 'BAY-05', 'MAINTENANCE', 88);`,
    standardExpectedColumns: ['bay_code', 'power_level'],
    standardExpectedRows: [
      ['BAY-01', 92],
      ['BAY-04', 80],
    ],
    whatIfSchemaSql: `CREATE TABLE thruster_bays (id INTEGER PRIMARY KEY, bay_code TEXT, status TEXT, power_level INTEGER);
INSERT INTO thruster_bays VALUES
  (1, 'BAY-01', 'ONLINE', 92),
  (2, 'BAY-02', 'STANDBY', 95),
  (3, 'BAY-03', 'STANDBY', 82),
  (4, 'BAY-04', 'ONLINE', 80);`,
    whatIfExpectedColumns: ['bay_code', 'power_level'],
    whatIfExpectedRows: [
      ['BAY-01', 92],
      ['BAY-02', 95],
      ['BAY-04', 80],
    ],
    whatIfExpectedPrediction: 'Without parentheses, AND binds tighter than OR and can mismatch thresholds',
  },
  'sql-m3': {
    skillSlug: 'sql',
    missionId: 'sql-m3',
    schemaSql: `CREATE TABLE shuttles (id INTEGER PRIMARY KEY, shuttle_name TEXT, max_speed INTEGER, ready INTEGER);
INSERT INTO shuttles VALUES
  (1, 'Comet-1', 4200, 1),
  (2, 'Vega-X', 5800, 1),
  (3, 'Nova-9', 6100, 0),
  (4, 'Orion-4', 5100, 1),
  (5, 'Pulse-7', 4950, 1);`,
    standardExpectedColumns: ['shuttle_name', 'max_speed'],
    standardExpectedRows: [
      ['Vega-X', 5800],
      ['Orion-4', 5100],
      ['Pulse-7', 4950],
    ],
    whatIfSchemaSql: `CREATE TABLE shuttles (id INTEGER PRIMARY KEY, shuttle_name TEXT, max_speed INTEGER, ready INTEGER);
INSERT INTO shuttles VALUES
  (1, 'Zeta-2', 5800, 1),
  (2, 'Alpha-1', 5800, 1),
  (3, 'Nova-9', 6100, 0),
  (4, 'Orion-4', 5100, 1);`,
    whatIfExpectedColumns: ['shuttle_name', 'max_speed'],
    whatIfExpectedRows: [
      ['Alpha-1', 5800],
      ['Zeta-2', 5800],
    ],
    whatIfExpectedPrediction: 'Without a tie-breaker column, tied rows can appear in arbitrary order',
  },
  'sql-m4': {
    skillSlug: 'sql',
    missionId: 'sql-m4',
    schemaSql: `CREATE TABLE supplies (id INTEGER PRIMARY KEY, category TEXT, quantity INTEGER, depot TEXT);
INSERT INTO supplies VALUES
  (1, 'Oxygen', 40, 'Alpha'),
  (2, 'Water', 120, 'Alpha'),
  (3, 'Oxygen', 60, 'Beta'),
  (4, 'SolarCells', 25, 'Beta'),
  (5, 'Water', 80, 'Gamma');`,
    standardExpectedColumns: ['category', 'total_qty'],
    standardExpectedRows: [
      ['Water', 200],
      ['Oxygen', 100],
      ['SolarCells', 25],
    ],
    whatIfSchemaSql: `CREATE TABLE supplies (id INTEGER PRIMARY KEY, category TEXT, quantity INTEGER, depot TEXT);
INSERT INTO supplies VALUES
  (1, 'Oxygen', 40, 'Alpha'),
  (2, 'Water', 120, 'Alpha'),
  (3, 'Oxygen', 60, 'Beta'),
  (4, 'SolarCells', 25, 'Beta'),
  (5, 'Water', 80, 'Gamma');`,
    whatIfExpectedColumns: ['category', 'total_qty'],
    whatIfExpectedRows: [
      ['Water', 200],
      ['Oxygen', 100],
    ],
    whatIfExpectedPrediction: 'WHERE cannot filter aggregated sums; HAVING is required after GROUP BY',
  },
  'sql-m5': {
    skillSlug: 'sql',
    missionId: 'sql-m5',
    schemaSql: `CREATE TABLE spacecraft (id INTEGER PRIMARY KEY, ship_name TEXT);
CREATE TABLE crew (id INTEGER PRIMARY KEY, crew_name TEXT, ship_id INTEGER);
INSERT INTO spacecraft VALUES (10, 'Voyager-7'), (20, 'Horizon-3');
INSERT INTO crew VALUES (1, 'Kiran', 10), (2, 'Elena', 20), (3, 'Mateo', NULL);`,
    standardExpectedColumns: ['crew_name', 'ship_name'],
    standardExpectedRows: [
      ['Elena', 'Horizon-3'],
      ['Kiran', 'Voyager-7'],
    ],
    whatIfSchemaSql: `CREATE TABLE spacecraft (id INTEGER PRIMARY KEY, ship_name TEXT);
CREATE TABLE crew (id INTEGER PRIMARY KEY, crew_name TEXT, ship_id INTEGER);
INSERT INTO spacecraft VALUES (10, 'Voyager-7'), (20, 'Horizon-3');
INSERT INTO crew VALUES (1, 'Kiran', 10), (2, 'Elena', 20), (3, 'Mateo', NULL);`,
    whatIfExpectedColumns: ['crew_name', 'ship_name'],
    whatIfExpectedRows: [
      ['Elena', 'Horizon-3'],
      ['Kiran', 'Voyager-7'],
      ['Mateo', null],
    ],
    whatIfExpectedPrediction: 'INNER JOIN drops Mateo because his ship_id is NULL',
  },
};

import type { RobotScenario } from '../../../shared/robotEngine.js';

export const ROBOT_MISSION_HIDDEN_SCENARIOS: Record<string, RobotScenario[]> = {
  'robot-m1': [
    {
      id: 'robot-m1-public',
      label: 'Standard Test Bay (0,2 -> 3,2)',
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
  ],
  'robot-m2': [
    {
      id: 'robot-m2-public',
      label: 'Corridor Pickup (2 batteries)',
      width: 5,
      height: 5,
      start: { x: 0, y: 2 },
      startDir: 'E',
      goal: { x: 4, y: 2 },
      obstacles: [],
      batteries: [
        { x: 1, y: 2 },
        { x: 3, y: 2 },
      ],
      dropZones: [],
      goalSpec: { requireGoalTile: true, minBatteriesPicked: 2, requireNoCollision: true },
    },
  ],
  'robot-m3': [
    {
      id: 'robot-m3-public',
      label: 'Center Barrier (2,2)',
      width: 5,
      height: 5,
      start: { x: 0, y: 2 },
      startDir: 'E',
      goal: { x: 4, y: 2 },
      obstacles: [{ x: 2, y: 2 }],
      batteries: [],
      dropZones: [],
      goalSpec: { requireGoalTile: true, requireNoCollision: true },
    },
  ],
  'robot-m4': [
    {
      id: 'robot-m4-public',
      label: 'Maintenance Strip (4 batteries)',
      width: 6,
      height: 5,
      start: { x: 0, y: 2 },
      startDir: 'E',
      goal: { x: 5, y: 2 },
      obstacles: [],
      batteries: [
        { x: 1, y: 2 },
        { x: 2, y: 2 },
        { x: 3, y: 2 },
        { x: 4, y: 2 },
      ],
      dropZones: [],
      goalSpec: { requireGoalTile: true, minBatteriesPicked: 4, requireNoCollision: true },
    },
  ],
  'robot-m5': [
    {
      id: 'robot-m5-public',
      label: 'Visible Sensor Bay (obstacle at 2,2)',
      width: 5,
      height: 5,
      start: { x: 0, y: 2 },
      startDir: 'E',
      goal: { x: 4, y: 2 },
      obstacles: [{ x: 2, y: 2 }],
      batteries: [],
      dropZones: [],
      goalSpec: { requireGoalTile: true, requireNoCollision: true },
    },
    {
      id: 'robot-m5-hidden-shift',
      label: 'Hidden Shift Test (obstacle at 1,2)',
      width: 5,
      height: 5,
      start: { x: 0, y: 2 },
      startDir: 'E',
      goal: { x: 4, y: 2 },
      obstacles: [{ x: 1, y: 2 }],
      batteries: [],
      dropZones: [],
      goalSpec: { requireGoalTile: true, requireNoCollision: true },
    },
  ],
  'robot-m6': [
    {
      id: 'robot-m6-public',
      label: 'Relay Delivery Bay (obstacle at 2,2)',
      width: 5,
      height: 5,
      start: { x: 0, y: 2 },
      startDir: 'E',
      goal: { x: 4, y: 2 },
      obstacles: [{ x: 2, y: 2 }],
      batteries: [{ x: 1, y: 2 }],
      dropZones: [{ x: 3, y: 2 }],
      goalSpec: {
        requireGoalTile: true,
        minBatteriesPicked: 1,
        minBatteriesDelivered: 1,
        requireNoCollision: true,
      },
    },
    {
      id: 'robot-m6-hidden-clear',
      label: 'Hidden Clear-Lane Test (no obstacle)',
      width: 5,
      height: 5,
      start: { x: 0, y: 2 },
      startDir: 'E',
      goal: { x: 4, y: 2 },
      obstacles: [],
      batteries: [{ x: 1, y: 2 }],
      dropZones: [{ x: 3, y: 2 }],
      goalSpec: {
        requireGoalTile: true,
        minBatteriesPicked: 1,
        minBatteriesDelivered: 1,
        requireNoCollision: true,
      },
    },
  ],
};

export interface BugDetectiveSuite {
  bugId: string;
  mode: 'robot' | 'python' | 'sql';
  conceptSlug: string;
  robotScenarios?: RobotScenario[];
  pythonHarness?: string;
  pythonExpected?: string;
  sqlSchema?: string;
  sqlExpectedCols?: string[];
  sqlExpectedRows?: unknown[][];
}

export const BUG_DETECTIVE_SUITES: Record<string, BugDetectiveSuite> = {
  'bug-1': {
    bugId: 'bug-1',
    mode: 'robot',
    conceptSlug: 'loops',
    robotScenarios: [
      {
        id: 'bug-1-check',
        label: 'Move exactly 3 tiles to (3, 2)',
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
    ],
  },
  'bug-2': {
    bugId: 'bug-2',
    mode: 'robot',
    conceptSlug: 'variables',
    robotScenarios: [
      {
        id: 'bug-2-check',
        label: 'Syntax fix & dock at (2, 2)',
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
    ],
  },
  'bug-3': {
    bugId: 'bug-3',
    mode: 'robot',
    conceptSlug: 'conditionals',
    robotScenarios: [
      {
        id: 'bug-3-check',
        label: 'Turn left at obstacle to reach (2, 1)',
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
    ],
  },
  'bug-4': {
    bugId: 'bug-4',
    mode: 'robot',
    conceptSlug: 'variables',
    robotScenarios: [
      {
        id: 'bug-4-check',
        label: 'Use distance = 3 variable',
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
    ],
  },
  'bug-5': {
    bugId: 'bug-5',
    mode: 'python',
    conceptSlug: 'loops',
    pythonHarness: `print("__VERIFY__:", sum_positive([5, -2, 10, 0, 3]))`,
    pythonExpected: '__VERIFY__: 18',
  },
  'bug-6': {
    bugId: 'bug-6',
    mode: 'sql',
    conceptSlug: 'null-handling',
    sqlSchema: `CREATE TABLE passengers (id INTEGER PRIMARY KEY, name TEXT, ticket_code TEXT);
INSERT INTO passengers VALUES (1, 'Aria', 'NV-101'), (2, 'Leo', NULL), (3, 'Mina', NULL);`,
    sqlExpectedCols: ['id', 'name'],
    sqlExpectedRows: [
      [2, 'Leo'],
      [3, 'Mina'],
    ],
  },
};
