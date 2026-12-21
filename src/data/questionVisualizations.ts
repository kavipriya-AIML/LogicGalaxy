import type { VisualizationType } from '../types/visualization';

export interface QuestionVisualEntry {
  scenario?: string;
  visualizationType: VisualizationType;
  visualizationData: Record<string, unknown>;
  accessibleDescription: string;
}

const mkConv = (
  setting: 'classroom' | 'meeting' | 'email' | 'review' | 'workshop',
  contextLabel: string,
  participants: Array<{ name: string; role: string }>,
  messages: Array<{ speaker: string; role: 'presenter' | 'audience' | 'teammate' | 'mentor' | 'sender' | 'recipient'; text: string }>,
  accessibleDescription: string
): QuestionVisualEntry => ({
  visualizationType: 'conversation',
  visualizationData: { setting, contextLabel, participants, messages },
  accessibleDescription,
});

const mkRel = (
  title: string,
  nodes: Array<{ id: string; label: string; role?: 'premise' | 'claim' | 'entity' | 'factor' | 'option' | 'outcome' }>,
  edges: Array<{ from: string; to: string; label: string; kind?: 'implies' | 'blocks' | 'questions' | 'supports' | 'contradicts' }>,
  accessibleDescription: string,
  premises?: string[]
): QuestionVisualEntry => ({
  visualizationType: 'relationship',
  visualizationData: { title, nodes, edges, ...(premises ? { premises } : {}) },
  accessibleDescription,
});

const mkTeam = (
  title: string,
  deadlineLabel: string,
  members: Array<{
    name: string;
    role: string;
    workloadPct: number;
    task: string;
    status: 'on-track' | 'blocked' | 'overloaded' | 'available' | 'pending';
    dependsOn?: string;
  }>,
  accessibleDescription: string,
  tradeOffs?: Array<{ label: string; impact: string; risk: 'low' | 'medium' | 'high' }>
): QuestionVisualEntry => ({
  visualizationType: 'team-board',
  visualizationData: { title, deadlineLabel, members, ...(tradeOffs ? { tradeOffs } : {}) },
  accessibleDescription,
});

const mkDb = (
  tables: Array<{ name: string; columns: string[]; rows: Array<Array<string | number | null>> }>,
  accessibleDescription: string,
  querySnippet?: string,
  stages?: string[],
  note?: string,
  scenario?: string
): QuestionVisualEntry => ({
  ...(scenario ? { scenario } : {}),
  visualizationType: 'database-table',
  visualizationData: { tables, querySnippet, stages, note },
  accessibleDescription,
});

const mkRobot = (
  codeSnippet: string,
  accessibleDescription: string,
  scenario: string,
  opts?: {
    cols?: number;
    rows?: number;
    start?: { x: number; y: number; dir: 'N' | 'E' | 'S' | 'W' };
    batteries?: Array<{ x: number; y: number }>;
    obstacles?: Array<{ x: number; y: number }>;
    label?: string;
  }
): QuestionVisualEntry => ({
  scenario,
  visualizationType: 'robot-grid',
  visualizationData: {
    codeSnippet,
    label: opts?.label ?? 'Python Lab Trace Inspector',
    cols: opts?.cols ?? 4,
    rows: opts?.rows ?? 3,
    start: opts?.start ?? { x: 0, y: 1, dir: 'E' },
    batteries: opts?.batteries ?? [],
    obstacles: opts?.obstacles ?? [],
  },
  accessibleDescription,
});

export const QUESTION_VISUALIZATIONS: Record<string, QuestionVisualEntry> = {
  // ================= PYTHON (15) =================
  'py-q1': mkRobot(
    'energy = 10\nenergy = energy + 5\nprint(energy)',
    'Robotics energy-cell counter starts at 10 and updates by adding 5 before printing the result.',
    'A lab technician initializes a solar drone\'s energy variable to 10, then recharges it by adding 5 before printing the readout.',
    { batteries: [{ x: 2, y: 1 }], label: 'Drone Energy Readout' }
  ),
  'py-q2': mkRobot(
    'temp = 75\nif temp > 80:\n    print("ALERT")\nelif temp >= 70:\n    print("WARM")\nelse:\n    print("OK")',
    'Temperature sensor reads 75 degrees and enters an if/elif/else decision chain.',
    'Your rover\'s thermal sensor records a cabin temperature of 75 degrees. Trace which branch executes to report the rover\'s status.',
    { label: 'Thermal Sensor Branching' }
  ),
  'py-q3': mkRobot(
    'for i in range(3):\n    print(i)',
    'A for-loop repeats three times over range(3), emitting each loop index in order.',
    'A patrol robot executes a loop with range(3) to log each checkpoint index it passes.',
    { cols: 4, rows: 1, start: { x: 0, y: 0, dir: 'E' }, batteries: [{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }], label: 'Patrol Loop Trace' }
  ),
  'py-q4': mkRobot(
    'pods = [4, 7, 2]\npods.append(9)\nprint(pods[-1])',
    'A list of cargo pod weights starts with [4, 7, 2], appends 9, and reads index -1.',
    'Cargo bay sensors store pod weights in a Python list. After docking pod 9, the console prints pods[-1].',
    { label: 'Cargo Bay List Memory' }
  ),
  'py-q5': mkRobot(
    'def boost(power):\n    return power * 2\n\nresult = boost(3) + 1\nprint(result)',
    'Function boost doubles its input argument; caller passes 3 and adds 1 to the returned value.',
    'Thruster control calls boost(3) to calculate a doubled thrust value, adds 1 calibration unit, and prints the total.',
    { label: 'Function Return Trace' }
  ),
  'py-q6': mkRobot(
    'a = 17 // 5\nb = 17 % 5\nprint(a, b)',
    'Seventeen spare parts are split into crates of 5 using floor division and modulo.',
    'Warehouse automation packs 17 spare cells into crates holding 5 cells each and logs full crates (//) and leftover cells (%).',
    { label: 'Crate Packing Math Trace' }
  ),
  'py-q7': mkRobot(
    'fuel = 35  # test value between 20 and 50\n# Check inclusive range [20, 50]',
    'Boolean range check testing whether fuel lies between 20 and 50 inclusive.',
    'Safety software must trigger green status whenever a shuttle\'s fuel percentage is between 20 and 50 inclusive.',
    { label: 'Safe Fuel Range Gate' }
  ),
  'py-q8': mkRobot(
    'total = 0\nfor n in [2, 5, 3]:\n    if n > 2:\n        total += n\nprint(total)',
    'Loop checks each battery reading in [2, 5, 3] and accumulates values strictly greater than 2.',
    'A filter routine inspects power cells [2, 5, 3] and sums only the cells rated strictly above 2.',
    { label: 'Filtered Sum Trace' }
  ),
  'py-q9': mkRobot(
    'x = 1\nwhile x < 10:\n    x *= 2\n    if x == 4:\n        continue\n    if x > 6:\n        break\n    print(x)',
    'While loop doubles x each iteration with continue at 4 and break when x exceeds 6.',
    'Signal calibration doubles multiplier x inside a while loop with early continue and break guards.',
    { label: 'While Loop Flow Trace' }
  ),
  'py-q10': mkRobot(
    'bay = ["A", "B", "C"]\nbay.pop()\nprint(len(bay))',
    'Docking bay list holds three items, removes the last item with pop(), and prints remaining length.',
    'Launch bay clears its last docked module using pop() and reports how many modules remain.',
    { label: 'Docking Bay Stack Trace' }
  ),
  'py-q11': mkRobot(
    'nums = [1, 2, 3, 4, 5]\nres = [n * 10 for n in nums[1:4] if n % 2 == 0]\nprint(res)',
    'List comprehension slices nums[1:4], filters even integers, and multiplies each by 10.',
    'A telemetry script slices middle readings from [1, 2, 3, 4, 5], keeps even values, and scales them by 10.',
    { label: 'Slice & Filter Trace' }
  ),
  'py-q12': mkRobot(
    'def check(v):\n    if v < 0:\n        return "LOW"\n    return "OK"\n\nprint(check(0))',
    'Function check receives 0, tests v < 0, and returns a status string.',
    'Voltage monitor calls check(0) on a boundary sensor reading to verify whether it warns LOW or OK.',
    { label: 'Boundary Return Check' }
  ),
  'py-q13': {
    scenario: 'A spacecraft telemetry report divides total signal strength by count, which dropped to 0 during a brief blackout.',
    ...mkRel(
      'Division Safety Scenario',
      [
        { id: 't', label: 'total = 120', role: 'entity' },
        { id: 'c', label: 'count = 0', role: 'factor' },
        { id: 'op', label: 'total / count', role: 'claim' },
        { id: 'err', label: 'Runtime Exception?', role: 'outcome' },
      ],
      [
        { from: 't', to: 'op', label: 'numerator' },
        { from: 'c', to: 'op', label: 'denominator = 0', kind: 'contradicts' },
        { from: 'op', to: 'err', label: 'raises', kind: 'implies' },
      ],
      'Diagram showing total divided by count when count equals zero triggering a Python exception.'
    ),
  },
  'py-q14': mkRobot(
    'try:\n    val = 10 / 0\n    print("DONE")\nexcept ZeroDivisionError:\n    print("SAFE")',
    'Exception handler wraps division by zero inside try/except ZeroDivisionError.',
    'A fault-tolerant lander wraps an unsafe division inside try/except so telemetry stays online.',
    { label: 'Try/Except Execution Trace' }
  ),
  'py-q15': {
    scenario: 'A sensor analytics module averages a list of readings, which can occasionally arrive empty when a drone loses contact.',
    ...mkRel(
      'Empty Input Guard',
      [
        { id: 'in', label: 'numbers = []', role: 'entity' },
        { id: 'len', label: 'len(numbers) == 0', role: 'factor' },
        { id: 'div', label: 'sum / len', role: 'claim' },
        { id: 'safe', label: 'Guard Branch', role: 'outcome' },
      ],
      [
        { from: 'in', to: 'len', label: 'checks size' },
        { from: 'len', to: 'safe', label: 'if True', kind: 'supports' },
        { from: 'in', to: 'div', label: 'unguarded', kind: 'contradicts' },
      ],
      'Diagram comparing guarded empty-list handling versus unguarded division by zero.'
    ),
  },

  // ================= SQL (15) =================
  'sql-q1': mkDb(
    [{
      name: 'ships',
      columns: ['id', 'name', 'sector', 'status'],
      rows: [
        [1, 'Orion', 'Alpha', 'ACTIVE'],
        [2, 'Vega', 'Beta', 'REPAIR'],
        [3, 'Lyra', 'Gamma', 'ACTIVE'],
      ],
    }],
    'Table ships with columns id, name, sector, and status containing ACTIVE and REPAIR rows.',
    undefined,
    ['FROM', 'WHERE', 'SELECT'],
    'Focus on selecting only name and sector for active ships.',
    'Mission control needs a report showing only the name and sector of currently ACTIVE ships from the ships table.'
  ),
  'sql-q2': mkDb(
    [{
      name: 'passengers',
      columns: ['id', 'name', 'ticket_code'],
      rows: [
        [101, 'Asha', 'T-901'],
        [102, 'Ben', null],
        [103, 'Cara', 'T-904'],
        [104, 'Dev', null],
      ],
    }],
    'Table passengers showing two rows with valid ticket_code strings and two rows with NULL.',
    'SELECT name FROM passengers WHERE _____;',
    ['FROM', 'WHERE NULL check', 'SELECT'],
    'Notice how SQL represents missing values as NULL.',
    'Boarding security wants to list every passenger whose ticket_code is missing (NULL) in the passengers table.'
  ),
  'sql-q3': mkDb(
    [{
      name: 'shuttles',
      columns: ['id', 'callsign', 'speed'],
      rows: [
        [1, 'S-01', 420],
        [2, 'S-02', 880],
        [3, 'S-03', 610],
        [4, 'S-04', 950],
        [5, 'S-05', 790],
      ],
    }],
    'Table shuttles listing 5 shuttles with unsorted speed values from 420 to 950.',
    'SELECT callsign, speed FROM shuttles _____;',
    ['FROM', 'ORDER BY', 'LIMIT'],
    'Decide sort direction before slicing the top 3 rows.',
    'Launch dispatch needs the 3 fastest shuttles from the shuttles table.'
  ),
  'sql-q4': mkDb(
    [{
      name: 'crew',
      columns: ['id', 'name', 'role'],
      rows: [
        [1, 'Maya', 'Engineer'],
        [2, 'Leo', 'Pilot'],
        [3, 'Zoe', 'Engineer'],
        [4, 'Sam', 'Medic'],
      ],
    }],
    'Table crew with four rows across Engineer, Pilot, and Medic roles.',
    "SELECT COUNT(*) FROM crew WHERE role = 'Engineer';",
    ['FROM crew', "WHERE role = 'Engineer'", 'COUNT(*)'],
    'Row filtering happens before counting.',
    'HR analytics runs an aggregation query on the crew table to tally engineering staff.'
  ),
  'sql-q5': mkDb(
    [
      { name: 'crew', columns: ['id', 'name', 'ship_id'], rows: [[1, 'Maya', 10], [2, 'Leo', 99]] },
      { name: 'ships', columns: ['id', 'ship_name'], rows: [[10, 'Orion']] },
    ],
    'Two tables: crew has Maya (ship_id 10) and Leo (ship_id 99), while ships only has id 10.',
    'SELECT c.name, s.ship_name FROM crew c _____ ships s ON c.ship_id = s.id;',
    ['crew (left)', 'JOIN ships', 'Keep unmatched?'],
    'Leo has no matching ship row in ships.',
    'Operations needs a roster of every crew member, including Leo whose ship assignment does not yet match a record in ships.'
  ),
  'sql-q6': mkDb(
    [{
      name: 'cargo',
      columns: ['crate_id', 'label', 'weight'],
      rows: [[1, 'Tools', 10], [2, 'Food', 32], [3, 'Lead', 65], [4, 'Seeds', 50]],
    }],
    'Table cargo with crate weights 10, 32, 65, and 50 kg.',
    undefined,
    ['FROM cargo', 'WHERE range', 'SELECT'],
    'Check whether boundary weights 10 and 50 should be included.',
    'Payload engineers need every crate weighing between 10 and 50 kg inclusive.'
  ),
  'sql-q7': mkDb(
    [{
      name: 'ships',
      columns: ['id', 'code'],
      rows: [[1, 'GX-104'], [2, 'AR-220'], [3, 'GX-999'], [4, 'BGX-01']],
    }],
    'Table ships with codes GX-104, AR-220, GX-999, and BGX-01.',
    undefined,
    ['FROM ships', 'WHERE LIKE', 'SELECT'],
    'Compare prefix matching vs substring matching.',
    'Security wants to match only ship codes that start with the prefix "GX-".'
  ),
  'sql-q8': mkDb(
    [{
      name: 'pilots',
      columns: ['name', 'fuel_bonus'],
      rows: [['Maya', 50], ['Leo', null], ['Zoe', 20]],
    }],
    'Table pilots with fuel_bonus containing 50, NULL, and 20.',
    'SELECT name, COALESCE(fuel_bonus, 0) FROM pilots;',
    ['Read column', 'Check NULL', 'Return value'],
    'COALESCE picks the first non-NULL expression.',
    'Finance cleans NULL bonus values into zero for display without deleting any pilot rows.'
  ),
  'sql-q9': mkDb(
    [{
      name: 'scores',
      columns: ['id', 'score'],
      rows: [[1, 10], [2, null], [3, 20]],
    }],
    'Table scores with three rows containing 10, NULL, and 20.',
    'SELECT AVG(score) FROM scores;',
    ['Scan scores', 'Aggregate behavior', 'Divide'],
    'Pay careful attention to how AVG treats NULL rows.',
    'A grading report runs AVG(score) over a table containing one missing (NULL) score.'
  ),
  'sql-q10': mkDb(
    [{
      name: 'telemetry',
      columns: ['node', 'cpu', 'status'],
      rows: [['A', 90, 'WARN'], ['B', 40, 'OK'], ['C', 75, 'WARN']],
    }],
    'Sample telemetry table illustrating SQL logical clause ordering.',
    'SELECT → FROM → WHERE → ORDER BY → LIMIT',
    ['SELECT', 'FROM', 'WHERE', 'ORDER BY', 'LIMIT'],
    'Arrange clauses in valid SQL syntax order.',
    'A new teammate wrote a SQL query whose clauses are out of order and fail to parse.'
  ),
  'sql-q11': mkDb(
    [{
      name: 'scores',
      columns: ['planet', 'score'],
      rows: [['Mars', 70], ['Mars', 95], ['Venus', 60], ['Venus', 85]],
    }],
    'Table scores with Mars and Venus entries ready to be sorted by two columns.',
    'SELECT * FROM scores ORDER BY planet ASC, score DESC;',
    ['Sort planet ASC', 'Break ties score DESC'],
    'Left-to-right priority determines tie-breaking.',
    'Leaderboard service sorts student scores alphabetically by planet and breaks ties inside each planet.'
  ),
  'sql-q12': mkDb(
    [{
      name: 'expenses',
      columns: ['id', 'item', 'cost'],
      rows: [[1, 'Battery', 200], [2, 'Sensor', 350], [3, 'Cable', 50]],
    }],
    'Table expenses with three numeric cost values ready to total.',
    'SELECT ___(cost) FROM expenses;',
    ['Read cost column', 'Aggregate total'],
    'Choose the standard SQL summation keyword.',
    'Club treasurer wants the total combined cost of all equipment rows.'
  ),
  'sql-q13': mkDb(
    [{
      name: 'shuttles',
      columns: ['station', 'shuttle_id'],
      rows: [['North', 1], ['North', 2], ['North', 3], ['North', 4], ['South', 5]],
    }],
    'Table shuttles showing North station with 4 shuttles and South station with 1.',
    'SELECT station, COUNT(*) FROM shuttles GROUP BY station _____;',
    ['GROUP BY station', 'Count per group', 'Filter groups'],
    'Aggregate filters run after grouping.',
    'Operations wants only stations hosting more than 3 shuttles.'
  ),
  'sql-q14': mkDb(
    [
      { name: 'crew', columns: ['id', 'ship_id'], rows: [[1, 10], [2, 20]] },
      { name: 'ships', columns: ['id', 'name'], rows: [[10, 'Orion'], [20, 'Lyra']] },
    ],
    'Foreign key crew.ship_id linked to primary key ships.id.',
    'SELECT * FROM crew JOIN ships ___ crew.ship_id = ships.id;',
    ['crew', 'JOIN ships', 'Join condition'],
    'Identify the keyword introducing the key match condition.',
    'You are linking crew assignments to vessel names across two normalized tables.'
  ),
  'sql-q15': mkDb(
    [
      { name: 'crew', columns: ['id', 'name', 'ship_id'], rows: [[1, 'Maya', 10], [2, 'Leo', 99]] },
      { name: 'ships', columns: ['id', 'name'], rows: [[10, 'Orion']] },
    ],
    'LEFT JOIN between crew and ships showing unmatched ship columns becoming NULL.',
    'SELECT c.name FROM crew c LEFT JOIN ships s ON c.ship_id = s.id _____;',
    ['LEFT JOIN', 'Unmatched -> NULL', 'Filter missing'],
    'Inspect which side becomes NULL when no ship matches.',
    'Safety audit must detect crew members assigned to ship IDs missing from the ships registry.'
  ),

  // ================= COMMUNICATION (8) =================
  'comm-q1': mkConv(
    'classroom',
    'Live Project Presentation · Class Q&A',
    [{ name: 'You', role: 'Presenter' }, { name: 'Classmate', role: 'Audience' }],
    [
      { speaker: 'You', role: 'presenter', text: 'So the backend pipeline normalizes our sensor payload before indexing...' },
      { speaker: 'Classmate', role: 'audience', text: 'Sorry, I didn\'t understand what that part actually does.' },
    ],
    'Classroom presentation where a classmate signals confusion after a technical explanation.'
  ),
  'comm-q2': mkConv(
    'meeting',
    'Sprint Check-in · 3 Days to Demo',
    [{ name: 'Teammate', role: 'Developer' }, { name: 'Group', role: 'Team' }],
    [
      { speaker: 'Teammate', role: 'teammate', text: 'If we add another feature now, I worry testing won\'t fit before Friday.' },
      { speaker: 'Others', role: 'audience', text: 'Let\'s just push faster and decide later!' },
    ],
    'Group meeting where a teammate raises a timeline risk while others rush past it.'
  ),
  'comm-q3': mkConv(
    'email',
    'Draft Email to Faculty Mentor',
    [{ name: 'You', role: 'Sender' }, { name: 'Faculty Mentor', role: 'Recipient' }],
    [
      { speaker: 'You', role: 'sender', text: 'Subject: Extension Request — Lab Dataset Delay (2 Days)' },
      { speaker: 'Faculty Mentor', role: 'recipient', text: 'Expecting clear reason, proposed date, and respectful tone.' },
    ],
    'Email draft workspace for requesting a two-day lab extension professionally.'
  ),
  'comm-q4': mkConv(
    'classroom',
    '2-Minute Non-Technical Demo Opening',
    [{ name: 'You', role: 'Student Presenter' }, { name: 'Teachers', role: 'Non-Technical Audience' }],
    [
      { speaker: 'Teachers', role: 'audience', text: 'We don\'t program — show us why this app matters for students.' },
      { speaker: 'You', role: 'presenter', text: '[Compose your 2–3 sentence plain-language opening]' },
    ],
    'Audience of teachers with no programming background waiting for a clear, jargon-free opening.'
  ),
  'comm-q5': mkConv(
    'meeting',
    'Team Status Update · 48 Hours to Demo',
    [{ name: 'You', role: 'Update Author' }, { name: 'Teammate', role: 'Data Owner' }],
    [
      { speaker: 'Design', role: 'teammate', text: 'Status: Completed.' },
      { speaker: 'Data Import', role: 'mentor', text: 'Blocker: Missing CSV file needed today.' },
    ],
    'Project update card highlighting completed design, blocked data import, and 48-hour deadline.'
  ),
  'comm-q6': mkConv(
    'review',
    'Async Instructions to Classmate',
    [{ name: 'You', role: 'Sender' }, { name: 'Classmate', role: 'Recipient' }],
    [
      { speaker: 'Classmate', role: 'recipient', text: 'How do I submit our group report? There are a few steps, right?' },
    ],
    'Chat request asking for clear, error-free multi-step submission instructions.'
  ),
  'comm-q7': mkConv(
    'review',
    'Peer Slide Deck Review',
    [{ name: 'You', role: 'Reviewer' }, { name: 'Friend', role: 'Slide Author' }],
    [
      { speaker: 'Slide 4', role: 'mentor', text: 'Chart shows revenue bars, but Y-axis has no units or scale label.' },
    ],
    'Slide deck review showing a chart missing Y-axis units awaiting constructive feedback.'
  ),
  'comm-q8': mkConv(
    'meeting',
    'Stakeholder Alignment Meeting',
    [{ name: 'Stakeholder A', role: 'Launch Speed' }, { name: 'Stakeholder B', role: 'Quality & Testing' }],
    [
      { speaker: 'Stakeholder A', role: 'teammate', text: 'We must launch by Friday!' },
      { speaker: 'Stakeholder B', role: 'audience', text: 'We cannot ship without thorough testing!' },
    ],
    'Two stakeholders expressing competing priorities of launch speed versus testing depth.'
  ),

  // ================= QUANTITATIVE APTITUDE (8) =================
  'apt-q1': {
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Total Club Budget',
      totalValue: 12000,
      unit: 'units',
      segments: [
        { label: 'Transport', amountLabel: '35% of budget', percent: 35, color: '#22d3ee' },
        { label: 'Materials', amountLabel: '4,200 units', value: 4200, color: '#a855f7' },
        { label: 'Remaining', amountLabel: '?', color: '#334155', isUnknown: true },
      ],
      note: 'Calculate Transport first, then find the unknown remaining bar.',
    },
    accessibleDescription: 'Budget bar totaling 12,000 units split into Transport (35%), Materials (4,200 units), and an unknown Remaining segment.',
  },
  'apt-q2': {
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'ratio',
      title: 'Battery Packs : Sensor Kits (3 : 2)',
      groups: [
        { label: 'Battery Packs (3 parts)', count: 18, color: '#22d3ee' },
        { label: 'Sensor Kits (2 parts)', count: 0, color: '#a855f7', unknown: true },
      ],
      note: 'Each ratio part represents the same number of items.',
    },
    accessibleDescription: 'Ratio bar showing 3 parts equal to 18 battery packs alongside 2 unknown parts for sensor kits.',
  },
  'apt-q3': {
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Bookstore Monthly Revenue',
      xLabel: 'Month',
      yLabel: 'Revenue (units)',
      seriesLabel: 'Revenue',
      points: [
        { label: 'Month 1', value: 10000 },
        { label: 'Month 2', value: 12500 },
        { label: 'Month 3', value: 15000, highlight: true },
      ],
      table: {
        headers: ['Month', 'Units Sold', 'Revenue (units)'],
        rows: [['Month 1', 200, 10000], ['Month 2', 250, 12500], ['Month 3', 300, 15000]],
      },
    },
    accessibleDescription: 'Bar chart showing bookstore revenue of 10,000 in Month 1, 12,500 in Month 2, and 15,000 in Month 3.',
  },
  'apt-q4': {
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'work-rate',
      title: 'Combined Review Rate (1 Deck)',
      groups: [
        { label: 'Student A', count: 6, color: '#38bdf8', rateLabel: '1 deck / 6 hrs' },
        { label: 'Student B', count: 3, color: '#a78bfa', rateLabel: '1 deck / 3 hrs' },
      ],
      note: 'Add work completed per hour together rather than averaging hours.',
    },
    accessibleDescription: 'Work-rate comparison: Student A finishes 1 deck in 6 hours; Student B finishes 1 deck in 3 hours.',
  },
  'apt-q5': {
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Original Ticket Price',
      totalValue: 200,
      unit: 'units',
      segments: [
        { label: 'Step 1: −20% Discount', amountLabel: '20% off 200', percent: 20, color: '#34d399' },
        { label: 'Discounted Base', amountLabel: '?', value: 0, color: '#38bdf8', isUnknown: true },
        { label: 'Step 2: +10% Fee', amountLabel: '10% of new base', color: '#f59e0b', isUnknown: true },
      ],
      note: 'Percentages apply sequentially to the updated base.',
    },
    accessibleDescription: 'Sequential pricing diagram starting at 200 units, minus 20% discount, then plus 10% fee on the discounted base.',
  },
  'apt-q6': {
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'probability',
      title: 'Quiz Card Deck Distribution',
      groups: [
        { label: 'Easy cards', count: 3, color: '#34d399' },
        { label: 'Medium cards', count: 5, color: '#fbbf24' },
        { label: 'Hard cards', count: 2, color: '#f43f5e' },
      ],
      note: 'One card is drawn uniformly at random.',
    },
    accessibleDescription: 'Probability breakdown showing 3 easy, 5 medium, and 2 hard cards in the quiz box.',
  },
  'apt-q7': {
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Updated Project Budget',
      totalValue: 15000,
      unit: 'units',
      segments: [
        { label: 'Transport', amountLabel: '35% of 15,000', percent: 35, color: '#22d3ee' },
        { label: 'Fixed Materials', amountLabel: '4,200 units', value: 4200, color: '#a855f7' },
        { label: 'Remaining', amountLabel: '?', color: '#334155', isUnknown: true },
      ],
    },
    accessibleDescription: 'Updated budget bar totaling 15,000 units with 35% transport, 4,200 fixed materials, and unknown remaining.',
  },
  'apt-q8': {
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Tasks Completed by Team',
      xLabel: 'Team',
      yLabel: 'Tasks',
      seriesLabel: 'Completed',
      points: [
        { label: 'Team A', value: 18 },
        { label: 'Team B', value: 24 },
        { label: 'Team C', value: 30 },
      ],
    },
    accessibleDescription: 'Bar chart showing Team A completed 18 tasks, Team B completed 24, and Team C completed 30.',
  },

  // ================= LOGICAL REASONING (10) =================
  'logic-q1': {
    visualizationType: 'ordering',
    visualizationData: {
      items: ['Ben', 'Cara', 'Asha', 'Dev'],
      constraints: [
        'Asha presents immediately before Ben.',
        'Cara presents last (4th).',
        'Dev cannot present 1st.',
      ],
      slotCount: 4,
      label: 'Presentation Order Constraints',
    },
    accessibleDescription: 'Interactive ordering board for four students (Asha, Ben, Cara, Dev) with three stated ordering constraints.',
  },
  'logic-q2': mkRel(
    'Deductive Premises',
    [
      { id: 'p1', label: 'Verified Mission', role: 'premise' },
      { id: 'p2', label: 'Evidence Card Awarded', role: 'outcome' },
      { id: 'ravi', label: 'Ravi: Verified Mission Today', role: 'entity' },
    ],
    [
      { from: 'p1', to: 'p2', label: 'always awards', kind: 'implies' },
      { from: 'ravi', to: 'p1', label: 'matches', kind: 'supports' },
    ],
    'Relationship diagram connecting Premise 1 (verified mission awards evidence card) and Premise 2 (Ravi completed a verified mission).',
    ['Every verified mission awards an evidence card.', 'Ravi completed a verified mission today.']
  ),
  'logic-q3': mkRel(
    'Correlation vs Causation Check',
    [
      { id: 'ws', label: 'Evening Workshop', role: 'entity' },
      { id: 'sc', label: 'Higher Quiz Scores', role: 'outcome' },
      { id: 'h', label: 'Hidden Factor (?)', role: 'factor' },
    ],
    [
      { from: 'ws', to: 'sc', label: 'claimed cause', kind: 'questions' },
      { from: 'h', to: 'ws', label: 'may influence', kind: 'implies' },
      { from: 'h', to: 'sc', label: 'may influence', kind: 'implies' },
    ],
    'Causal diagram highlighting a potential hidden factor influencing both workshop attendance and quiz scores.'
  ),
  'logic-q4': mkRel(
    'Server Room Consistency Check',
    [
      { id: 's1', label: 'Door Locked → Alarm Armed', role: 'premise' },
      { id: 's2', label: 'Door IS Locked', role: 'entity' },
      { id: 's3', label: 'Alarm NOT Armed', role: 'claim' },
    ],
    [
      { from: 's2', to: 's1', label: 'triggers rule', kind: 'implies' },
      { from: 's1', to: 's3', label: 'compare!', kind: 'contradicts' },
    ],
    'Diagram comparing the three server room statements for logical consistency.'
  ),
  'logic-q5': {
    visualizationType: 'ordering',
    visualizationData: {
      items: ['Deployment', 'Testing', 'Approval', 'Coding'],
      constraints: [
        'Testing runs after Coding.',
        'Deployment runs immediately after Approval.',
        'Approval cannot run before Testing.',
      ],
      slotCount: 4,
      label: 'Release Pipeline Constraints',
    },
    accessibleDescription: 'Interactive release sequence board for Coding, Testing, Approval, and Deployment with stated ordering rules.',
  },
  'logic-q6': mkRel(
    'Conditional Rule Diagram',
    [
      { id: 'rain', label: 'Rain (P)', role: 'premise' },
      { id: 'in', label: 'Demo Indoors (Q)', role: 'outcome' },
      { id: 'obs', label: 'Observed: Demo Outdoors', role: 'entity' },
    ],
    [
      { from: 'rain', to: 'in', label: 'if P then Q', kind: 'implies' },
      { from: 'obs', to: 'in', label: 'not Q observed', kind: 'contradicts' },
    ],
    'Logic flow showing If Rain then Indoors, alongside observation that the demo is outdoors.'
  ),
  'logic-q7': mkRel(
    'Alternative Causes Map',
    [
      { id: 'btn', label: 'Button Color Change', role: 'entity' },
      { id: 'tr', label: 'Traffic +20% (Oct)', role: 'outcome' },
      { id: 'c1', label: 'Other Event?', role: 'factor' },
      { id: 'c2', label: 'Tracking Change?', role: 'factor' },
    ],
    [
      { from: 'btn', to: 'tr', label: 'observed before', kind: 'questions' },
      { from: 'c1', to: 'tr', label: 'possible cause', kind: 'implies' },
      { from: 'c2', to: 'tr', label: 'measurement?', kind: 'implies' },
    ],
    'Diagram comparing button color change against alternative explanations for October traffic growth.'
  ),
  'logic-q8': mkRel(
    'Exclusive Signs Puzzle',
    [
      { id: 'a', label: 'Sign A: Key IN Drawer 1', role: 'premise' },
      { id: 'b', label: 'Sign B: Key NOT in Drawer 1', role: 'premise' },
      { id: 'rule', label: 'Exactly 1 Sign Is True', role: 'claim' },
    ],
    [
      { from: 'a', to: 'b', label: 'direct opposites', kind: 'contradicts' },
      { from: 'a', to: 'rule', label: 'or', kind: 'supports' },
      { from: 'b', to: 'rule', label: 'or', kind: 'supports' },
    ],
    'Diagram of two mutually opposite signs where exactly one must be true.'
  ),
  'logic-q9': {
    visualizationType: 'sequence',
    visualizationData: {
      category: 'number',
      caption: 'Satellite Telemetry Pulse Sequence — inspect consecutive gaps',
      items: [
        { label: '2', shape: 'circle', color: '#22d3ee' },
        { label: '6', shape: 'square', color: '#38bdf8' },
        { label: '12', shape: 'triangle', color: '#818cf8' },
        { label: '20', shape: 'diamond', color: '#a855f7' },
        { label: '?', shape: 'hexagon', color: '#f59e0b', isMissing: true },
        { label: '42', shape: 'circle', color: '#34d399' },
      ],
    },
    accessibleDescription: 'Number sequence diagram showing 2, 6, 12, 20, missing question mark, and 42.',
  },
  'logic-q10': {
    visualizationType: 'direction-grid',
    visualizationData: {
      cols: 5,
      rows: 5,
      start: { x: 0, y: 0, facing: 'N' },
      instructions: [
        'Start at (0, 0) facing North.',
        'Move 2 tiles North.',
        'Turn right (East) and move 3 tiles East.',
        'Turn right (South) and move 1 tile South.',
      ],
      landmarks: [{ x: 0, y: 0, label: 'Start', kind: 'start' }],
      caption: 'Campus Map Grid · Origin (0,0) at Bottom-Left',
    },
    accessibleDescription: '5 by 5 compass map grid starting at (0,0) facing North with three movement commands.',
  },

  // ================= PROBLEM SOLVING (8) =================
  'ps-q1': mkRel(
    '9 AM Slowdown Investigation',
    [
      { id: 'sym', label: 'Portal Slow at 9 AM', role: 'claim' },
      { id: 'net', label: 'Network?', role: 'factor' },
      { id: 'db', label: 'Database?', role: 'factor' },
      { id: 'cpu', label: 'Server CPU?', role: 'factor' },
    ],
    [
      { from: 'net', to: 'sym', label: 'check metrics', kind: 'questions' },
      { from: 'db', to: 'sym', label: 'check slow queries', kind: 'questions' },
      { from: 'cpu', to: 'sym', label: 'check load', kind: 'questions' },
    ],
    'Root-cause branching diagram showing possible bottlenecks to inspect before changing the portal.'
  ),
  'ps-q2': {
    visualizationType: 'ordering',
    visualizationData: {
      items: ['Optional icon tweak', 'Quiz due next week', 'Team sync blocking teammates today', 'Urgent assignment due tomorrow'],
      constraints: [
        'High urgency + blocking others should rank at the top.',
        'Hard deadlines come before flexible or optional tweaks.',
      ],
      slotCount: 4,
      label: 'Priority Ranking Board',
    },
    accessibleDescription: 'Priority ordering board comparing four competing tasks by urgency and impact.',
  },
  'ps-q3': mkTeam(
    'Risk Mitigation Checklist',
    'Release Week',
    [
      { name: 'Feature Rollout', role: 'System', workloadPct: 80, task: 'Deploy to users', status: 'pending' },
      { name: 'Rollback Plan', role: 'Safety', workloadPct: 30, task: 'Revert if error spikes', status: 'available' },
    ],
    'Deployment readiness view highlighting change safety and rollback preparation.',
    [
      { label: 'Big-bang release', impact: 'High disruption if bugs appear', risk: 'high' },
      { label: 'Phased + rollback', impact: 'Limits blast radius and protects users', risk: 'low' },
    ]
  ),
  'ps-q4': {
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Candidate Solutions Comparison',
      xLabel: 'Criteria',
      yLabel: 'Weight',
      seriesLabel: 'Priority',
      points: [
        { label: 'Cost', value: 70 },
        { label: 'Speed', value: 85, highlight: true },
        { label: 'Reliability', value: 95 },
      ],
    },
    accessibleDescription: 'Decision criteria chart weighing Cost, Speed, and Reliability across options.',
  },
  'ps-q5': mkRel(
    'Bug Triage Flow',
    [
      { id: 'rep', label: 'User Report', role: 'entity' },
      { id: 'repro', label: 'Reproduce Steps', role: 'factor' },
      { id: 'iso', label: 'Isolate Cause', role: 'premise' },
      { id: 'fix', label: 'Targeted Fix', role: 'outcome' },
    ],
    [
      { from: 'rep', to: 'repro', label: 'verify' },
      { from: 'repro', to: 'iso', label: 'narrow scope' },
      { from: 'iso', to: 'fix', label: 'resolve', kind: 'supports' },
    ],
    'Problem-solving flow from user report through reproduction, isolation, and targeted fix.'
  ),
  'ps-q6': mkRel(
    'Constraint Trade-off Check',
    [
      { id: 'scope', label: 'Scope', role: 'factor' },
      { id: 'time', label: 'Fixed Time', role: 'premise' },
      { id: 'qual', label: 'Quality', role: 'factor' },
    ],
    [
      { from: 'time', to: 'scope', label: 'constrains', kind: 'blocks' },
      { from: 'time', to: 'qual', label: 'constrains', kind: 'blocks' },
    ],
    'Project constraint triangle showing fixed time constraining scope and quality.'
  ),
  'ps-q7': mkTeam(
    'Experiment Iteration Board',
    'Hypothesis Cycle',
    [
      { name: 'Hypothesis', role: 'Plan', workloadPct: 50, task: 'Define measurable goal', status: 'on-track' },
      { name: 'Small Test', role: 'Verify', workloadPct: 40, task: 'Collect real evidence', status: 'available' },
    ],
    'Small-experiment board illustrating testing an idea before scaling.'
  ),
  'ps-q8': mkRel(
    'Decision Matrix Evaluation',
    [
      { id: 'o1', label: 'Option A', role: 'option' },
      { id: 'o2', label: 'Option B', role: 'option' },
      { id: 'c', label: 'Shared Criteria', role: 'premise' },
      { id: 'best', label: 'Evidence-Based Choice', role: 'outcome' },
    ],
    [
      { from: 'o1', to: 'c', label: 'score' },
      { from: 'o2', to: 'c', label: 'score' },
      { from: 'c', to: 'best', label: 'selects', kind: 'supports' },
    ],
    'Decision matrix diagram scoring options against consistent shared criteria.'
  ),

  // ================= TEAMWORK (8) =================
  'team-q1': mkTeam(
    'Team Delivery Board',
    'Due in 3 Days',
    [
      { name: 'Member A', role: 'Frontend', workloadPct: 70, task: 'UI views', status: 'on-track' },
      { name: 'Member B', role: 'Data', workloadPct: 95, task: 'Blocked integration', status: 'blocked', dependsOn: 'API schema' },
      { name: 'Member C', role: 'QA', workloadPct: 45, task: 'Test cases', status: 'available' },
      { name: 'Member D', role: 'Docs', workloadPct: 60, task: 'Demo slides', status: 'on-track' },
    ],
    'Four-member team board with Member B blocked and overloaded while Member C has spare capacity.'
  ),
  'team-q2': mkConv(
    'meeting',
    'Design Disagreement in Team Sync',
    [{ name: 'You', role: 'Teammate' }, { name: 'Peer', role: 'Designer' }],
    [
      { speaker: 'Peer', role: 'teammate', text: 'I strongly prefer layout B because it feels cleaner.' },
      { speaker: 'You', role: 'presenter', text: 'How do we decide fairly without turning this personal?' },
    ],
    'Team meeting where two teammates disagree on design direction.'
  ),
  'team-q3': mkTeam(
    'Shared Accountability Board',
    'Sprint End',
    [
      { name: 'Alex', role: 'Backend', workloadPct: 80, task: 'Core endpoints', status: 'on-track' },
      { name: 'Priya', role: 'UI', workloadPct: 75, task: 'Dashboard polish', status: 'on-track' },
      { name: 'Sam', role: 'Testing', workloadPct: 50, task: 'Smoke checks', status: 'available' },
    ],
    'Shared sprint board illustrating visibility into task ownership and dependencies.'
  ),
  'team-q4': mkTeam(
    'Dependency Handoff Map',
    'Tomorrow Noon',
    [
      { name: 'Design', role: 'Upstream', workloadPct: 90, task: 'Final assets', status: 'on-track' },
      { name: 'Build', role: 'Downstream', workloadPct: 40, task: 'Wire UI', status: 'blocked', dependsOn: 'Design' },
    ],
    'Handoff board where Build waits on Design assets.'
  ),
  'team-q5': mkConv(
    'review',
    'Constructive Peer Feedback',
    [{ name: 'You', role: 'Teammate' }, { name: 'Partner', role: 'Writer' }],
    [
      { speaker: 'Partner', role: 'teammate', text: 'I submitted the draft early — any feedback?' },
    ],
    'Peer feedback scenario asking for specific, respectful review.'
  ),
  'team-q6': mkTeam(
    'Overload Rebalancing Board',
    '2 Days Left',
    [
      { name: 'Lead Dev', role: 'Core', workloadPct: 100, task: '4 critical tasks', status: 'overloaded' },
      { name: 'Helper', role: 'Support', workloadPct: 35, task: '1 minor task', status: 'available' },
    ],
    'Workload board showing one overloaded teammate and one available teammate.'
  ),
  'team-q7': mkConv(
    'meeting',
    'Inclusive Meeting Discussion',
    [{ name: 'Quiet Member', role: 'Analyst' }, { name: 'Vocal Group', role: 'Team' }],
    [
      { speaker: 'Vocal Group', role: 'audience', text: 'Okay everyone agrees? Let\'s move on.' },
      { speaker: 'Quiet Member', role: 'teammate', text: '(Has not spoken yet — may hold a key observation.)' },
    ],
    'Team meeting where one teammate has not had space to share input.'
  ),
  'team-q8': mkTeam(
    'Retrospective Improvement Board',
    'Post-Demo Review',
    [
      { name: 'What Worked', role: 'Keep', workloadPct: 80, task: 'Daily 5-min sync', status: 'on-track' },
      { name: 'Friction', role: 'Improve', workloadPct: 60, task: 'Late PR reviews', status: 'pending' },
    ],
    'Post-project retrospective summarizing wins and one process improvement.'
  ),

  // ================= LEADERSHIP (8) =================
  'lead-q1': mkTeam(
    'Resource Allocation Decision',
    'Launch in 48 Hours',
    [
      { name: 'Core Bug', role: 'P0 Blocker', workloadPct: 90, task: 'Blocks login for users', status: 'blocked' },
      { name: 'Theme Polish', role: 'P2 Nice-to-have', workloadPct: 40, task: 'Extra visual shine', status: 'pending' },
    ],
    'Leadership prioritization board balancing a launch-blocking bug against visual polish.',
    [
      { label: 'Fix blocker first', impact: 'Protects reliable launch', risk: 'low' },
      { label: 'Ship polish first', impact: 'Users hit broken login', risk: 'high' },
    ]
  ),
  'lead-q2': mkTeam(
    'Delegation & Ownership Board',
    'Next Sprint',
    [
      { name: 'Junior Dev', role: 'Growth Opportunity', workloadPct: 50, task: 'Ready to own module', status: 'available' },
      { name: 'Tech Lead', role: 'Mentor', workloadPct: 85, task: 'Review & guide', status: 'on-track' },
    ],
    'Delegation board illustrating autonomy with clear guardrails and support.',
    [
      { label: 'Micromanage every line', impact: 'Slows team & lowers trust', risk: 'high' },
      { label: 'Clear goal + check-ins', impact: 'Builds ownership & speed', risk: 'low' },
    ]
  ),
  'lead-q3': mkTeam(
    'Scope vs Deadline Trade-off',
    'Hard Friday Deadline',
    [
      { name: 'Must-Have Core', role: 'MVP', workloadPct: 80, task: 'Essential workflow', status: 'on-track' },
      { name: 'Stretch Extras', role: 'Optional', workloadPct: 65, task: 'Deferrable features', status: 'pending' },
    ],
    'Leadership trade-off view separating must-have MVP deliverables from stretch scope.',
    [
      { label: 'Cut stretch extras', impact: 'Ships core cleanly on Friday', risk: 'low' },
      { label: 'Keep everything', impact: 'Risk of missed deadline & bugs', risk: 'high' },
    ]
  ),
  'lead-q4': mkConv(
    'meeting',
    'Communicating a Difficult Priority Change',
    [{ name: 'You', role: 'Project Lead' }, { name: 'Team', role: 'Contributors' }],
    [
      { speaker: 'Context', role: 'mentor', text: 'A stakeholder moved the demo up by two days.' },
    ],
    'Leadership communication scenario announcing a schedule shift transparently.'
  ),
  'lead-q5': mkTeam(
    'Team Morale & Burnout Watch',
    'Mid-Semester Crunch',
    [
      { name: 'Team Avg', role: 'Health', workloadPct: 95, task: 'Working late 4 nights', status: 'overloaded' },
      { name: 'Buffer Options', role: 'Action', workloadPct: 30, task: 'Trim non-core items', status: 'available' },
    ],
    'Burnout-warning board showing sustained overload and capacity recovery choices.',
    [
      { label: 'Protect rest & trim scope', impact: 'Sustainable quality', risk: 'low' },
      { label: 'Push more overtime', impact: 'Errors & burnout risk', risk: 'high' },
    ]
  ),
  'lead-q6': mkConv(
    'meeting',
    'Coaching a Struggling Contributor',
    [{ name: 'Lead', role: 'Mentor' }, { name: 'Contributor', role: 'Owner' }],
    [
      { speaker: 'Contributor', role: 'teammate', text: 'I missed the checkpoint and feel stuck on the setup.' },
    ],
    'One-on-one coaching scenario pairing empathy with clear accountability.'
  ),
  'lead-q7': mkTeam(
    'Risk Ownership & Transparency',
    'Executive Review',
    [
      { name: 'Data Risk', role: 'Known Gap', workloadPct: 70, task: 'Needs validation pass', status: 'blocked' },
      { name: 'Mitigation', role: 'Plan', workloadPct: 45, task: 'Run audit script', status: 'available' },
    ],
    'Leadership review showing honest risk reporting paired with mitigation plan.'
  ),
  'lead-q8': mkRel(
    'Cross-Team Alignment',
    [
      { id: 't1', label: 'Team A Goal', role: 'entity' },
      { id: 't2', label: 'Team B Goal', role: 'entity' },
      { id: 'sh', label: 'Shared Outcome', role: 'outcome' },
    ],
    [
      { from: 't1', to: 'sh', label: 'contributes', kind: 'supports' },
      { from: 't2', to: 'sh', label: 'contributes', kind: 'supports' },
    ],
    'Alignment diagram connecting two teams around a shared customer outcome.'
  ),

  // ================= JAVASCRIPT (8) =================
  'js-q1': mkRel(
    'Async Event Loop Flow',
    [
      { id: 'clk', label: 'Button Click', role: 'entity' },
      { id: 'api', label: 'fetch() Promise', role: 'factor' },
      { id: 'ui', label: 'Update UI State', role: 'outcome' },
    ],
    [
      { from: 'clk', to: 'api', label: 'triggers' },
      { from: 'api', to: 'ui', label: 'await resolves', kind: 'implies' },
    ],
    'Browser event flow showing button click triggering an async request and UI update.'
  ),
  'js-q2': mkRel(
    'DOM Event Handling',
    [
      { id: 'ev', label: 'submit Event', role: 'entity' },
      { id: 'def', label: 'Browser Reload', role: 'claim' },
      { id: 'pd', label: 'preventDefault()', role: 'factor' },
    ],
    [
      { from: 'ev', to: 'def', label: 'default action', kind: 'implies' },
      { from: 'pd', to: 'def', label: 'stops', kind: 'blocks' },
    ],
    'Diagram showing how preventDefault stops the default form reload behavior.'
  ),
  'js-q3': mkRel(
    'Array Immutability Check',
    [
      { id: 'orig', label: 'Original State Array', role: 'entity' },
      { id: 'mut', label: 'Direct Mutation', role: 'factor' },
      { id: 'copy', label: 'New Reference [...arr]', role: 'outcome' },
    ],
    [
      { from: 'orig', to: 'mut', label: 'UI skips rerender', kind: 'contradicts' },
      { from: 'orig', to: 'copy', label: 'triggers rerender', kind: 'supports' },
    ],
    'State diagram contrasting in-place array mutation with returning a new reference.'
  ),
  'js-q4': mkRel(
    'Strict Equality Comparison',
    [
      { id: 'a', label: 'Value: "5" (string)', role: 'entity' },
      { id: 'b', label: 'Value: 5 (number)', role: 'entity' },
      { id: 'op', label: '== vs ===', role: 'claim' },
    ],
    [
      { from: 'a', to: 'op', label: 'type string' },
      { from: 'b', to: 'op', label: 'type number' },
    ],
    'Comparison diagram showing string "5" versus number 5 under loose and strict equality.'
  ),
  'js-q5': mkRel(
    'Closure Scope Capture',
    [
      { id: 'out', label: 'Outer Function Scope', role: 'premise' },
      { id: 'in', label: 'Returned Handler', role: 'outcome' },
    ],
    [{ from: 'out', to: 'in', label: 'remembers variable', kind: 'implies' }],
    'Scope diagram showing inner function retaining access to outer variables.'
  ),
  'js-q6': mkRel(
    'Strict Equality Check (===)',
    [
      { id: 'n', label: '0 (number)', role: 'entity' },
      { id: 's', label: '"0" (string)', role: 'entity' },
      { id: 'op', label: '=== (no coercion)', role: 'factor' },
    ],
    [
      { from: 'n', to: 'op', label: 'type number' },
      { from: 's', to: 'op', label: 'type string' },
    ],
    'Comparison diagram contrasting number 0 and string "0" under strict equality ===.'
  ),
  'js-q7': mkRel(
    'Event Bubbling Path',
    [
      { id: 'b', label: 'Inner Button', role: 'entity' },
      { id: 'c', label: 'Card Container', role: 'factor' },
      { id: 'd', label: 'Document Root', role: 'outcome' },
    ],
    [
      { from: 'b', to: 'c', label: 'bubbles up', kind: 'implies' },
      { from: 'c', to: 'd', label: 'bubbles up', kind: 'implies' },
    ],
    'DOM tree showing click events bubbling from child button up through container to document.'
  ),
  'js-q8': mkRel(
    'Debouncing Search Input',
    [
      { id: 'k', label: 'Rapid Keystrokes', role: 'entity' },
      { id: 't', label: 'Reset Timer (300ms)', role: 'factor' },
      { id: 'req', label: 'Single API Request', role: 'outcome' },
    ],
    [
      { from: 'k', to: 't', label: 'delays' },
      { from: 't', to: 'req', label: 'fires once idle', kind: 'supports' },
    ],
    'Flow diagram illustrating debounced keystrokes firing one API call after pause.'
  ),

  // ================= JAVA (8) =================
  'java-q1': mkRel(
    'Java Collection Choice',
    [
      { id: 'req', label: 'Unique Student IDs', role: 'premise' },
      { id: 'ds', label: 'Fast Lookup & No Dupes', role: 'outcome' },
    ],
    [{ from: 'req', to: 'ds', label: 'select collection', kind: 'implies' }],
    'Requirement diagram mapping uniqueness constraints to Java collection choice.'
  ),
  'java-q2': mkRel(
    'Null Return Risk',
    [
      { id: 'call', label: 'findUser() → null', role: 'entity' },
      { id: 'meth', label: '.toLowerCase()', role: 'claim' },
      { id: 'err', label: 'Exception?', role: 'outcome' },
    ],
    [
      { from: 'call', to: 'meth', label: 'dereference', kind: 'contradicts' },
      { from: 'meth', to: 'err', label: 'throws', kind: 'implies' },
    ],
    'Control diagram showing method call on a null reference in Java.'
  ),
  'java-q3': mkRel(
    'List Index Bounds',
    [
      { id: 'sz', label: 'tasks.size() = 3', role: 'premise' },
      { id: 'idx', label: 'Valid indices: 0, 1, 2', role: 'entity' },
      { id: 'bug', label: 'Loop i <= size()', role: 'claim' },
    ],
    [
      { from: 'bug', to: 'idx', label: 'reads index 3!', kind: 'contradicts' },
      { from: 'sz', to: 'idx', label: '0-based range' },
    ],
    'Bounds diagram comparing valid indices 0..size-1 against an off-by-one loop condition.'
  ),
  'java-q4': mkRel(
    'Interface Decoupling',
    [
      { id: 'svc', label: 'AlertService', role: 'entity' },
      { id: 'iface', label: 'Notifier Interface', role: 'premise' },
      { id: 'impl', label: 'Email / SMS / Push', role: 'outcome' },
    ],
    [
      { from: 'svc', to: 'iface', label: 'depends on' },
      { from: 'impl', to: 'iface', label: 'implements', kind: 'supports' },
    ],
    'OOP architecture diagram showing AlertService decoupled via a Notifier interface.'
  ),
  'java-q5': mkRel(
    'Frequency Counter Design',
    [
      { id: 'w', label: 'Word Stream', role: 'entity' },
      { id: 'm', label: 'Key → Count Map', role: 'outcome' },
    ],
    [{ from: 'w', to: 'm', label: 'O(1) lookup + increment', kind: 'supports' }],
    'Data structure diagram mapping unique words to integer occurrence counts.'
  ),
  'java-q6': mkRel(
    'Safe Map Default',
    [
      { id: 'k', label: 'Missing Key in Map', role: 'entity' },
      { id: 'd', label: 'Default Score = 0', role: 'outcome' },
    ],
    [{ from: 'k', to: 'd', label: 'fallback lookup', kind: 'supports' }],
    'Diagram illustrating safe fallback retrieval when a Map key is absent.'
  ),
  'java-q7': mkRel(
    'Loop String Allocation',
    [
      { id: 'imm', label: 'Immutable String +', role: 'factor' },
      { id: 'sb', label: 'Mutable StringBuilder', role: 'outcome' },
    ],
    [
      { from: 'imm', to: 'sb', label: '50,000 appends -> compare', kind: 'questions' },
    ],
    'Memory comparison between immutable string copying and mutable buffer appending.'
  ),
  'java-q8': mkRel(
    'Resource Safety Lifecycle',
    [
      { id: 'open', label: 'Open File Stream', role: 'entity' },
      { id: 'ex', label: 'IOException Possible', role: 'factor' },
      { id: 'cls', label: 'Guaranteed close()', role: 'outcome' },
    ],
    [
      { from: 'open', to: 'ex', label: 'may throw' },
      { from: 'ex', to: 'cls', label: 'auto-closed?', kind: 'supports' },
    ],
    'Lifecycle diagram showing automatic resource cleanup even when exceptions fire.'
  ),

  // ================= TIME MANAGEMENT (8) =================
  'tm-q1': {
    visualizationType: 'ordering',
    visualizationData: {
      items: [
        'Organize old folders from last semester',
        'Review slide typos for Friday demo',
        'Finish lab report due today at 5 PM',
        'Unblock teammate waiting on your file (10 min)',
      ],
      constraints: [
        'Current time: 10 AM Monday.',
        'One 10-min task is blocking another teammate.',
        'One major report has a hard 5 PM deadline today.',
      ],
      slotCount: 4,
      label: 'Daily Task Priority Queue',
    },
    accessibleDescription: 'Interactive priority board listing four tasks with effort estimates, dependencies, and deadlines.',
  },
  'tm-q2': {
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Available Study Window',
      totalValue: 6,
      unit: 'hours',
      segments: [
        { label: 'Practice Tests', amountLabel: '2.5 hrs', value: 2.5, color: '#22d3ee' },
        { label: 'Weak Topics', amountLabel: '1.5 hrs', value: 1.5, color: '#a855f7' },
        { label: 'Break', amountLabel: '0.5 hr', value: 0.5, color: '#34d399' },
        { label: 'Buffer (?)', amountLabel: '?', color: '#334155', isUnknown: true },
      ],
      note: 'Find how many hours remain free as buffer time.',
    },
    accessibleDescription: 'Time budget bar totaling 6 hours split into 2.5h practice, 1.5h weak topics, 0.5h break, and unknown buffer.',
  },
  'tm-q3': {
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Typical Morning Fragmentation',
      horizonLabel: '9 AM – 12 PM',
      items: [
        { label: 'Reactive Chat Replies', window: '9:00 – 10:30 AM', priority: 'low', startPct: 0, spanPct: 50 },
        { label: 'Notifications / Switching', window: '10:30 – 12:00 PM', priority: 'medium', startPct: 50, spanPct: 45 },
        { label: 'Core Project Work', window: 'Not started!', priority: 'critical', startPct: 95, spanPct: 5 },
      ],
    },
    accessibleDescription: 'Morning timeline showing reactive chat and switching consuming 9 AM to noon before core work starts.',
  },
  'tm-q4': {
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Compressed 5-Day Report Schedule',
      horizonLabel: 'Day 1 – Day 5 (1 day lost)',
      items: [
        { label: 'Lab Maintenance Outage', window: 'Unavailable', priority: 'critical', startPct: 20, spanPct: 20 },
        { label: 'Core Report Sections', window: 'Must finish', priority: 'high', startPct: 0, spanPct: 65 },
        { label: 'Optional Polish', window: 'Flexible', priority: 'low', startPct: 65, spanPct: 25 },
      ],
    },
    accessibleDescription: '5-day timeline showing an outage removing one workday from the report schedule.',
  },
  'tm-q5': {
    visualizationType: 'budget',
    visualizationData: {
      totalLabel: 'Exam Prep Window',
      totalValue: 3,
      unit: 'hours',
      segments: [
        { label: 'Topic A (50% · Weak)', amountLabel: '?', color: '#f43f5e', isUnknown: true },
        { label: 'Topic B (30% · Mod)', amountLabel: '?', color: '#fbbf24', isUnknown: true },
        { label: 'Topic C (20% · Strong)', amountLabel: '?', color: '#34d399', isUnknown: true },
      ],
      note: 'Allocate all 3 hours by exam weight and mastery gap.',
    },
    accessibleDescription: 'Three-hour exam allocation bar across weighted Topics A (50% weak), B (30% moderate), and C (20% strong).',
  },
  'tm-q6': {
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Past Estimate vs Actual Duration',
      xLabel: 'Lab',
      yLabel: 'Relative Effort (%)',
      seriesLabel: 'Actual vs Estimate',
      points: [
        { label: 'Estimate', value: 100 },
        { label: 'Lab 1 Actual', value: 128 },
        { label: 'Lab 2 Actual', value: 132 },
        { label: 'Lab 3 Actual', value: 130, highlight: true },
      ],
    },
    accessibleDescription: 'Bar chart comparing 100% baseline estimates to actual durations averaging 130% across three labs.',
  },
  'tm-q7': {
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Task Dependency Backward Plan',
      horizonLabel: 'Day 1 – Day 5 Demo',
      items: [
        { label: 'Task X (3 days)', window: 'Prerequisite', priority: 'critical', durationHours: 72, startPct: 0, spanPct: 60 },
        { label: 'Task Y (1 day)', window: 'Depends on X', priority: 'high', durationHours: 24, dependency: 'Task X', startPct: 60, spanPct: 20 },
        { label: 'Final Demo', window: 'Day 5', priority: 'critical', startPct: 80, spanPct: 20 },
      ],
    },
    accessibleDescription: 'Timeline with Task X (3 days), dependent Task Y (1 day), and Final Demo on Day 5.',
  },
  'tm-q8': {
    visualizationType: 'timeline',
    visualizationData: {
      title: 'Overlapping Tomorrow Deadlines',
      horizonLabel: 'Tonight → Tomorrow PM',
      items: [
        { label: 'Assignment A (High weight)', window: 'Due tomorrow PM', priority: 'critical', startPct: 0, spanPct: 100 },
        { label: 'Assignment B (Overlapping)', window: 'Due tomorrow PM', priority: 'high', startPct: 10, spanPct: 90 },
      ],
    },
    accessibleDescription: 'Timeline displaying two overlapping deadlines due tomorrow afternoon with finite capacity tonight.',
  },

  // ================= DATA SCIENCE (8) =================
  'ds-q1': {
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Weekly Campus Cafe Orders',
      xLabel: 'Week',
      yLabel: 'Orders',
      seriesLabel: 'Weekly Orders',
      points: [
        { label: 'Wk 1', value: 210 },
        { label: 'Wk 2', value: 220 },
        { label: 'Wk 3 (Exams)', value: 410, highlight: true },
        { label: 'Wk 4', value: 215 },
        { label: 'Wk 5', value: 225 },
      ],
    },
    accessibleDescription: 'Bar chart of weekly cafe orders peaking at 410 during exam Week 3 and returning near 220 afterward.',
  },
  'ds-q2': {
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Intern Monthly Stipends',
      xLabel: 'Intern',
      yLabel: 'Units',
      seriesLabel: 'Stipend',
      points: [
        { label: 'I-1', value: 10 },
        { label: 'I-2', value: 12 },
        { label: 'I-3', value: 12 },
        { label: 'I-4', value: 14 },
        { label: 'I-5 (Outlier)', value: 100, highlight: true },
      ],
    },
    accessibleDescription: 'Bar chart showing four stipends between 10 and 14 units and one extreme outlier at 100 units.',
  },
  'ds-q3': mkDb(
    [{
      name: 'raw_survey_csv',
      columns: ['user_id', 'age', 'score'],
      rows: [
        ['u1', 21, 88],
        ['u1', 21, 88],
        ['u2', -5, null],
        ['u3', 22, null],
      ],
    }],
    'Raw CSV preview showing duplicate user u1, impossible age -5, and blank score cells.',
    undefined,
    ['Deduplicate', 'Validate Bounds', 'Handle Missing'],
    'Inspect anomalies before modeling.'
  ),
  'ds-q4': {
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Mission Funnel Counts',
      xLabel: 'Stage',
      yLabel: 'Students',
      seriesLabel: 'Count',
      points: [
        { label: 'Viewed', value: 400 },
        { label: 'Started', value: 120, highlight: true },
        { label: 'Completed', value: 60, highlight: true },
      ],
    },
    accessibleDescription: 'Funnel bar chart with 400 viewed, 120 started, and 60 completed students.',
  },
  'ds-q5': {
    visualizationType: 'ratio',
    visualizationData: {
      variant: 'probability',
      title: 'Session Class Balance',
      groups: [
        { label: 'Normal sessions (98%)', count: 98, color: '#38bdf8' },
        { label: 'Rare bug (2%)', count: 2, color: '#f43f5e' },
      ],
      note: 'Compare accuracy against positive-class detection.',
    },
    accessibleDescription: 'Imbalanced dataset diagram showing 98 normal sessions and 2 rare bug sessions.',
  },
  'ds-q6': {
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Signups by Skill Category',
      xLabel: 'Category',
      yLabel: 'Signups',
      seriesLabel: 'Sample',
      points: [
        { label: 'Python', value: 180 },
        { label: 'SQL', value: 120 },
        { label: 'Comm', value: 95 },
        { label: 'Aptitude', value: 140 },
        { label: 'Logic', value: 110 },
      ],
    },
    accessibleDescription: 'Discrete category comparison showing signup totals across 5 separate skill categories.',
  },
  'ds-q7': {
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'A/B Test Clicks (n = 20 per group)',
      xLabel: 'Variant',
      yLabel: 'Click Rate (%)',
      seriesLabel: 'Observed %',
      points: [
        { label: 'Variant A (10/20)', value: 50 },
        { label: 'Variant B (12/20)', value: 60, highlight: true },
      ],
    },
    accessibleDescription: 'A/B test bar chart with Variant A at 10/20 (50%) and Variant B at 12/20 (60%).',
  },
  'ds-q8': {
    visualizationType: 'bar-chart',
    visualizationData: {
      title: 'Average Quiz Score Across Months',
      xLabel: 'Month',
      yLabel: 'Avg Score',
      seriesLabel: 'Combined Avg',
      points: [
        { label: 'July', value: 78 },
        { label: 'August', value: 80 },
        { label: 'Sept (+500 New)', value: 61, highlight: true },
      ],
    },
    accessibleDescription: 'Monthly average quiz score dropping in September when 500 newcomers entered a beginner track.',
  },
};
