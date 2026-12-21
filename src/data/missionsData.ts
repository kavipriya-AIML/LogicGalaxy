import type { PublicMission } from '../types';

export const MISSIONS_DATA: PublicMission[] = [
  // ================= PYTHON MISSIONS (5 Playable) =================
  {
    id: 'py-m1',
    slug: 'count-energy-cells',
    skillSlug: 'python',
    conceptSlug: 'loops',
    title: 'Count Working Energy Cells',
    planetArea: 'Power Core Bay',
    difficulty: 'easy',
    story:
      'Your orbital robot scout inspects solar energy cells along Docking Bay 4. Damaged cells have a charge of 0 or below, while working cells have a positive charge (> 0).',
    objective:
      'Write a function `count_working(cells)` that takes a list of integers `cells` and returns how many cells have a charge strictly greater than 0.',
    starterCode: `def count_working(cells):
    working = 0
    for charge in cells:
        # Check if charge > 0 and update working
        pass
    return working

# Quick test run
sample = [12, 0, 8, -3, 15]
print("Working cells:", count_working(sample))`,
    examples: [
      { input: 'count_working([12, 0, 8, -3, 15])', output: '3', explanation: '12, 8, and 15 are > 0.' },
      { input: 'count_working([0, -1, 0])', output: '0', explanation: 'No cells have charge > 0.' },
    ],
    hints: [
      'Loop over each item in `cells` using `for charge in cells:`.',
      'Inside the loop, add `if charge > 0:` and increment `working += 1`.',
      'Complete body:\n```python\ndef count_working(cells):\n    working = 0\n    for charge in cells:\n        if charge > 0:\n            working += 1\n    return working\n```',
    ],
    whatIf: {
      title: 'Empty Cargo Rack',
      changedCondition: 'What if the robot inspects an empty rack (`cells = []`) or a rack with a `None` sensor reading (`[10, None, 5]`)?',
      prompt: 'Predict what happens if `cells` contains `None` without a guard, then update `count_working(cells)` to safely skip `None` values and handle `[]`.',
      predictionOptions: [
        'It crashes with TypeError when comparing None > 0',
        'It silently treats None as 100',
        'It returns -1 automatically',
      ],
    },
  },
  {
    id: 'py-m2',
    slug: 'shield-temp-alert',
    skillSlug: 'python',
    conceptSlug: 'conditionals',
    title: 'Shield Temperature Alert',
    planetArea: 'Thermal Control Deck',
    difficulty: 'easy',
    story:
      'Hull shields heat up during asteroid storms. The Robot Laboratory needs a classifier to trigger cooling thrusters at the right temperature.',
    objective:
      'Write a function `shield_status(temp)` that returns `"CRITICAL"` if `temp >= 90`, `"WARNING"` if `temp >= 70`, and `"NORMAL"` otherwise.',
    starterCode: `def shield_status(temp):
    # Return "CRITICAL", "WARNING", or "NORMAL"
    return "NORMAL"

print(shield_status(95))
print(shield_status(72))
print(shield_status(45))`,
    examples: [
      { input: 'shield_status(95)', output: '"CRITICAL"' },
      { input: 'shield_status(70)', output: '"WARNING"' },
      { input: 'shield_status(69)', output: '"NORMAL"' },
    ],
    hints: [
      'Check the highest threshold (`temp >= 90`) first so 95 does not match `>= 70`.',
      'Use `if temp >= 90:`, `elif temp >= 70:`, and `else:`.',
      'Complete body:\n```python\ndef shield_status(temp):\n    if temp >= 90:\n        return "CRITICAL"\n    elif temp >= 70:\n        return "WARNING"\n    else:\n        return "NORMAL"\n```',
    ],
    whatIf: {
      title: 'Corrupted Sub-Zero Sensor',
      changedCondition: 'What if a broken sensor reports a negative temperature (`temp < 0`)?',
      prompt: 'Predict what the original function returns for `shield_status(-20)`, then update it to return `"SENSOR_ERROR"` whenever `temp < 0`.',
      predictionOptions: [
        'It returns "NORMAL" even though negative temperatures indicate a sensor fault',
        'It raises a SyntaxError',
        'It returns "CRITICAL"',
      ],
    },
  },
  {
    id: 'py-m3',
    slug: 'beacon-average-signal',
    skillSlug: 'python',
    conceptSlug: 'variables',
    title: 'Average Beacon Signal',
    planetArea: 'Telemetry Relay Tower',
    difficulty: 'medium',
    story:
      'Deep-space beacons send five signal strength readings back to the Robot Laboratory. You need the average signal strength rounded to 2 decimal places.',
    objective:
      'Write a function `average_signal(readings)` that returns the mean of a list of numbers rounded to 2 decimals (`round(avg, 2)`).',
    starterCode: `def average_signal(readings):
    total = 0
    for val in readings:
        total += val
    return round(total / len(readings), 2)

signals = [80, 90, 75, 85, 95]
print("Average:", average_signal(signals))`,
    examples: [
      { input: 'average_signal([80, 90, 75, 85, 95])', output: '85.0' },
      { input: 'average_signal([10, 20, 25])', output: '18.33' },
    ],
    hints: [
      'Sum all values and divide by `len(readings)`.',
      'Use `round(value, 2)` to round to 2 decimal places.',
      'For the What-If test, check `if len(readings) == 0:` and filter out `None` values before dividing.',
    ],
    whatIf: {
      title: 'Missing Beacon Packet',
      changedCondition: 'One beacon reading is missing (`None`) or the list is completely empty (`[]`), e.g. `[80, None, 90]` or `[]`.',
      prompt: 'Predict what happens on `[80, None, 90]` or `[]`, then update `average_signal(readings)` to ignore `None` values and return `0` when there are no valid readings.',
      predictionOptions: [
        'It crashes with TypeError on None or ZeroDivisionError on an empty list',
        'It automatically skips None and returns 85.0',
        'It returns None without error',
      ],
    },
  },
  {
    id: 'py-m4',
    slug: 'cargo-manifest-filter',
    skillSlug: 'python',
    conceptSlug: 'lists',
    title: 'Cargo Manifest Priority Filter',
    planetArea: 'Orbital Cargo Dock',
    difficulty: 'medium',
    story:
      'Supply pods arrive at the station with varying weights. Heavy pods (>= 50 kg) must be routed to the Heavy Lift Bay in order.',
    objective:
      'Write a function `heavy_pods(weights)` that returns a new list containing only the weights that are `>= 50`, preserving their original order.',
    starterCode: `def heavy_pods(weights):
    heavy = []
    for w in weights:
        # Append weights >= 50
        pass
    return heavy

print(heavy_pods([20, 55, 49, 80, 50]))`,
    examples: [
      { input: 'heavy_pods([20, 55, 49, 80, 50])', output: '[55, 80, 50]' },
      { input: 'heavy_pods([10, 25])', output: '[]' },
    ],
    hints: [
      'Create an empty list `heavy = []` and loop over `weights`.',
      'If `w >= 50`, call `heavy.append(w)`.',
      'Remember `>= 50` includes 50 itself!',
    ],
    whatIf: {
      title: 'Duplicate & Negative Weights',
      changedCondition: 'Some manifest sensors accidentally report negative numbers (`-15`) or duplicate valid weights (`[50, 50, -5, 70]`).',
      prompt: 'Predict the output if we only want unique valid weights `>= 50` (no duplicates), then update `heavy_pods(weights)` so duplicates are not added twice.',
      predictionOptions: [
        'The original loop keeps duplicate 50s in the list',
        'Python lists automatically remove duplicates',
        'Negative numbers cause append() to crash',
      ],
    },
  },
  {
    id: 'py-m5',
    slug: 'safe-fuel-divider',
    skillSlug: 'python',
    conceptSlug: 'error-handling',
    title: 'Safe Fuel Allocation',
    planetArea: 'Propulsion Engineering Lab',
    difficulty: 'hard',
    story:
      'Before launch, fuel must be split equally among active thrusters. If 0 thrusters are active, dividing naively crashes the flight computer!',
    objective:
      'Write a function `fuel_per_thruster(total_fuel, thrusters)` that returns `round(total_fuel / thrusters, 2)` when `thrusters > 0`, and returns `0` when `thrusters <= 0` or `total_fuel < 0`.',
    starterCode: `def fuel_per_thruster(total_fuel, thrusters):
    # Guard against zero or negative thrusters and negative fuel
    return round(total_fuel / thrusters, 2)

print(fuel_per_thruster(100, 4))`,
    examples: [
      { input: 'fuel_per_thruster(100, 4)', output: '25.0' },
      { input: 'fuel_per_thruster(100, 0)', output: '0' },
    ],
    hints: [
      'Check `if thrusters <= 0 or total_fuel < 0:` at the start of the function.',
      'Return `0` immediately before doing any division.',
      'Complete body:\n```python\ndef fuel_per_thruster(total_fuel, thrusters):\n    if thrusters <= 0 or total_fuel < 0:\n        return 0\n    return round(total_fuel / thrusters, 2)\n```',
    ],
    whatIf: {
      title: 'Missing Fuel Telemetry (None)',
      changedCondition: 'What if `total_fuel` or `thrusters` arrives as `None` during telemetry loss?',
      prompt: 'Predict what happens when `fuel_per_thruster(None, 2)` runs without a `None` check, then handle `total_fuel is None or thrusters is None` by returning `0`.',
      predictionOptions: [
        'It raises TypeError because None cannot be compared with < 0 or divided',
        'It returns 0 automatically',
        'It treats None as 1',
      ],
    },
  },

  // ================= SQL MISSIONS (5 Playable) =================
  {
    id: 'sql-m1',
    slug: 'missing-passenger-tickets',
    skillSlug: 'sql',
    conceptSlug: 'null-handling',
    title: 'Find Missing Spaceship Tickets',
    planetArea: 'Starport Boarding Gate',
    difficulty: 'easy',
    story:
      'Starliner Nova is preparing for hyperjump, but boarding logs show some passengers without an assigned boarding ticket.',
    objective:
      'Write a SQL query to select `id, name, cabin` from the `passengers` table for passengers whose `ticket_code` is missing (`NULL`), ordered by `id ASC`.',
    schemaSql: `CREATE TABLE passengers (id INTEGER PRIMARY KEY, name TEXT, cabin TEXT, ticket_code TEXT);
INSERT INTO passengers VALUES
  (1, 'Aria Chen', 'Deck A', 'NV-101'),
  (2, 'Leo Patel', 'Deck B', NULL),
  (3, 'Mina Novak', 'Deck A', 'NV-104'),
  (4, 'Samira Okafor', 'Deck C', NULL),
  (5, 'Tariq Gomez', 'Deck B', 'NV-109');`,
    starterCode: `-- Find passengers whose ticket_code is missing (NULL)
SELECT id, name, cabin
FROM passengers
WHERE ticket_code IS NULL
ORDER BY id ASC;`,
    examples: [
      { input: 'passengers table (5 rows)', output: 'Rows for Leo Patel (id 2) and Samira Okafor (id 4)' },
    ],
    hints: [
      'Do not use `= NULL`; SQL requires `IS NULL` to match missing values.',
      'Select only `id, name, cabin` in that exact column order.',
      'Finish with `ORDER BY id ASC`.',
    ],
    whatIf: {
      title: 'Empty String Tickets',
      changedCondition: 'Some older terminals saved an unissued ticket as an empty string `""` instead of `NULL`.',
      prompt: 'Predict what `WHERE ticket_code IS NULL` misses when a row has `ticket_code = ""`, then update the query to find rows where `ticket_code IS NULL OR ticket_code = ""`.',
      predictionOptions: [
        'IS NULL misses empty string "" rows because "" is not NULL',
        'IS NULL automatically matches empty strings too',
        'Empty strings cause a SQL syntax error',
      ],
    },
  },
  {
    id: 'sql-m2',
    slug: 'active-thruster-bays',
    skillSlug: 'sql',
    conceptSlug: 'select-filtering',
    title: 'Active Thruster Diagnostics',
    planetArea: 'Database City Power Grid',
    difficulty: 'easy',
    story:
      'Flight Control needs an instant list of docking bays that are currently `ONLINE` and have power output at least `80`.',
    objective:
      'Query `bay_code, power_level` from `thruster_bays` where `status = \'ONLINE\'` and `power_level >= 80`, ordered by `bay_code ASC`.',
    schemaSql: `CREATE TABLE thruster_bays (id INTEGER PRIMARY KEY, bay_code TEXT, status TEXT, power_level INTEGER);
INSERT INTO thruster_bays VALUES
  (1, 'BAY-01', 'ONLINE', 92),
  (2, 'BAY-02', 'OFFLINE', 95),
  (3, 'BAY-03', 'ONLINE', 64),
  (4, 'BAY-04', 'ONLINE', 80),
  (5, 'BAY-05', 'MAINTENANCE', 88);`,
    starterCode: `SELECT bay_code, power_level
FROM thruster_bays
WHERE status = 'ONLINE'
-- Add power_level condition and ORDER BY`,
    examples: [
      { input: 'thruster_bays (5 rows)', output: 'BAY-01 (92), BAY-04 (80)' },
    ],
    hints: [
      'Combine both conditions with `AND`: `status = \'ONLINE\' AND power_level >= 80`.',
      '"At least 80" means `>= 80` (inclusive).',
      'End with `ORDER BY bay_code ASC;`.',
    ],
    whatIf: {
      title: 'Include Standby Reserves',
      changedCondition: 'Control now also wants `STANDBY` bays if their `power_level >= 90`.',
      prompt: 'Predict why combining `AND` and `OR` without parentheses can return wrong rows, then add `(status = \'ONLINE\' AND power_level >= 80) OR (status = \'STANDBY\' AND power_level >= 90)`.',
      predictionOptions: [
        'Without parentheses, AND binds tighter than OR and can mismatch thresholds',
        'SQL evaluates OR from right to left ignoring AND',
        'OR is not valid inside WHERE',
      ],
    },
  },
  {
    id: 'sql-m3',
    slug: 'top-fastest-shuttles',
    skillSlug: 'sql',
    conceptSlug: 'sorting-limits',
    title: 'Fastest Rescue Shuttles',
    planetArea: 'Orbital Launch Ring',
    difficulty: 'medium',
    story:
      'An asteroid beacon needs rapid inspection. Dispatch wants the top 3 fastest active shuttles ready on the pad.',
    objective:
      'Select `shuttle_name, max_speed` from `shuttles` where `ready = 1`, ordered from fastest to slowest (`max_speed DESC`), limited to 3 rows.',
    schemaSql: `CREATE TABLE shuttles (id INTEGER PRIMARY KEY, shuttle_name TEXT, max_speed INTEGER, ready INTEGER);
INSERT INTO shuttles VALUES
  (1, 'Comet-1', 4200, 1),
  (2, 'Vega-X', 5800, 1),
  (3, 'Nova-9', 6100, 0),
  (4, 'Orion-4', 5100, 1),
  (5, 'Pulse-7', 4950, 1);`,
    starterCode: `SELECT shuttle_name, max_speed
FROM shuttles
WHERE ready = 1
ORDER BY max_speed DESC
LIMIT 3;`,
    examples: [
      { input: 'shuttles (5 rows)', output: 'Vega-X (5800), Orion-4 (5100), Pulse-7 (4950)' },
    ],
    hints: [
      'Filter `WHERE ready = 1` before sorting so offline shuttles (like Nova-9) are excluded.',
      'Use `ORDER BY max_speed DESC` for fastest first.',
      'Use `LIMIT 3` at the end.',
    ],
    whatIf: {
      title: 'Tie-Breaker & Top 2 Only',
      changedCondition: 'Two shuttles can tie in speed; dispatch now wants only the top 2 shuttles, breaking ties alphabetically by `shuttle_name ASC`.',
      prompt: 'Predict what happens when two shuttles have the same `max_speed`, then update `ORDER BY max_speed DESC, shuttle_name ASC LIMIT 2`.',
      predictionOptions: [
        'Without a tie-breaker column, tied rows can appear in arbitrary order',
        'SQL automatically sorts ties by shuttle_name',
        'LIMIT 2 causes an error on ties',
      ],
    },
  },
  {
    id: 'sql-m4',
    slug: 'mission-supply-totals',
    skillSlug: 'sql',
    conceptSlug: 'aggregations',
    title: 'Supply Depot Totals',
    planetArea: 'Database City Logistics Hub',
    difficulty: 'medium',
    story:
      'Quartermasters track supply crates by category across multiple warehouses. They need total crate quantities per category.',
    objective:
      'Select `category, SUM(quantity) AS total_qty` from `supplies`, grouped by `category`, ordered by `total_qty DESC`.',
    schemaSql: `CREATE TABLE supplies (id INTEGER PRIMARY KEY, category TEXT, quantity INTEGER, depot TEXT);
INSERT INTO supplies VALUES
  (1, 'Oxygen', 40, 'Alpha'),
  (2, 'Water', 120, 'Alpha'),
  (3, 'Oxygen', 60, 'Beta'),
  (4, 'SolarCells', 25, 'Beta'),
  (5, 'Water', 80, 'Gamma');`,
    starterCode: `SELECT category, SUM(quantity) AS total_qty
FROM supplies
GROUP BY category
ORDER BY total_qty DESC;`,
    examples: [
      { input: 'supplies (5 rows)', output: 'Water: 200, Oxygen: 100, SolarCells: 25' },
    ],
    hints: [
      'Every non-aggregated column in SELECT (`category`) must appear in `GROUP BY`.',
      'Alias `SUM(quantity) AS total_qty` so the output column name matches.',
      'Order by `total_qty DESC`.',
    ],
    whatIf: {
      title: 'Filter Low-Stock Categories',
      changedCondition: 'Now only report categories whose `SUM(quantity) >= 100`.',
      prompt: 'Predict why `WHERE SUM(quantity) >= 100` fails in SQL, then use `HAVING SUM(quantity) >= 100` after `GROUP BY category`.',
      predictionOptions: [
        'WHERE cannot filter aggregated sums; HAVING is required after GROUP BY',
        'WHERE filters groups automatically',
        'GROUP BY must come after ORDER BY',
      ],
    },
  },
  {
    id: 'sql-m5',
    slug: 'crew-spacecraft-roster',
    skillSlug: 'sql',
    conceptSlug: 'joins',
    title: 'Crew & Spacecraft Roster',
    planetArea: 'Central Command Spire',
    difficulty: 'hard',
    story:
      'Command needs a unified roster pairing each crew member with their assigned spacecraft name from two separate tables.',
    objective:
      'Write a SQL query returning `c.crew_name, s.ship_name` by joining `crew c` with `spacecraft s` on `c.ship_id = s.id`, ordered by `c.crew_name ASC`.',
    schemaSql: `CREATE TABLE spacecraft (id INTEGER PRIMARY KEY, ship_name TEXT);
CREATE TABLE crew (id INTEGER PRIMARY KEY, crew_name TEXT, ship_id INTEGER);
INSERT INTO spacecraft VALUES (10, 'Voyager-7'), (20, 'Horizon-3');
INSERT INTO crew VALUES (1, 'Kiran', 10), (2, 'Elena', 20), (3, 'Mateo', NULL);`,
    starterCode: `SELECT c.crew_name, s.ship_name
FROM crew c
INNER JOIN spacecraft s ON c.ship_id = s.id
ORDER BY c.crew_name ASC;`,
    examples: [
      { input: 'crew (3) + spacecraft (2)', output: 'Elena -> Horizon-3, Kiran -> Voyager-7' },
    ],
    hints: [
      'Use `INNER JOIN spacecraft s ON c.ship_id = s.id`.',
      'Select `c.crew_name, s.ship_name`.',
      'For the What-If challenge, switch `INNER JOIN` to `LEFT JOIN` to keep unassigned crew.',
    ],
    whatIf: {
      title: 'Include Unassigned Cadets',
      changedCondition: 'Mateo has `ship_id = NULL` (unassigned). Command wants ALL crew members listed, showing `NULL` when no ship is assigned.',
      prompt: 'Predict which crew member disappears with `INNER JOIN`, then change `INNER JOIN` to `LEFT JOIN` so Mateo is included.',
      predictionOptions: [
        'INNER JOIN drops Mateo because his ship_id is NULL',
        'INNER JOIN replaces Mateo with Voyager-7',
        'LEFT JOIN drops Elena and Kiran',
      ],
    },
  },

  // ================= JAVASCRIPT PREVIEW (Coming Soon) =================
  {
    id: 'js-preview-1',
    slug: 'virtual-robot-button-click',
    skillSlug: 'javascript',
    conceptSlug: 'events',
    title: 'Make a Virtual Robot React to a Click',
    planetArea: 'Interactive Space Park',
    difficulty: 'easy',
    comingSoon: true,
    story:
      'In the Interactive Space Park, visitors press a neon console button to make Sparky the Robot wave and light up its antenna.',
    objective:
      'Coming soon in a future LogicGalaxy release: wire a DOM click handler to update the robot state.',
    starterCode: `// Interactive JavaScript Park missions are coming soon!
const button = document.querySelector('#wave-btn');
button.addEventListener('click', () => {
  robot.wave();
});`,
    examples: [{ input: 'Click #wave-btn', output: 'Robot waves & antenna glows cyan' }],
    hints: [
      'JavaScript Interactive Space Park missions are scheduled for the next milestone.',
      'Explore Python Robot Laboratory and SQL Database City today!',
      'Stay tuned for live DOM sandbox missions.',
    ],
  },
];
