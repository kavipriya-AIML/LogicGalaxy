import type { Difficulty } from '../types';
import type { RobotScenario } from '@shared/robotEngine';

export interface RobotMission {
  id: string;
  slug: string;
  order: number;
  title: string;
  conceptSlug: string;
  difficulty: Difficulty;
  story: string;
  instructions: string;
  goalSummary: string;
  inputConditions: string;
  starterCode: string;
  scenario: RobotScenario;
  hints: [string, string, string];
  whatIfPresets: Array<{
    id: string;
    label: string;
    description: string;
    predictionOptions: string[];
    expectedPrediction: string;
    scenario: RobotScenario;
  }>;
}

export const ROBOT_MISSIONS: RobotMission[] = [
  {
    id: 'robot-m1',
    slug: 'first-robot-movement',
    order: 1,
    title: 'Mission 1 — First Robot Movement',
    conceptSlug: 'variables',
    difficulty: 'easy',
    story:
      'Power is online inside the Robotics Laboratory. Guide Scout Unit R-01 straight across the test bay to the green docking dock.',
    instructions:
      'Move the robot exactly 3 tiles East from (0, 2) to the goal dock at (3, 2) using robot.move() or a loop.',
    goalSummary: 'Reach goal dock (3, 2) with zero collisions.',
    inputConditions: '5x5 grid · Start (0, 2) facing East · Goal (3, 2) · No obstacles.',
    starterCode: `# Move the robot 3 tiles East to the goal dock
steps = 3
for i in range(steps):
    robot.move()`,
    scenario: {
      id: 'robot-m1-public',
      label: 'Standard Test Bay',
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
      'Each call to robot.move() advances the robot 1 tile in the direction it is facing.',
      'Starting at x=0 facing East, moving 3 times lands at x=3.',
      'Use `for i in range(3):` with `robot.move()` indented 4 spaces underneath.',
    ],
    whatIfPresets: [
      {
        id: 'm1-blocked',
        label: 'Crate at (2, 2)',
        description: 'An unexpected crate blocks tile (2, 2) directly in the path.',
        predictionOptions: [
          'The robot crashes into the obstacle at (2, 2)',
          'The robot jumps over the crate automatically',
          'The robot turns left on its own',
        ],
        expectedPrediction: 'The robot crashes into the obstacle at (2, 2)',
        scenario: {
          id: 'robot-m1-whatif-crate',
          label: 'Blocked Path',
          width: 5,
          height: 5,
          start: { x: 0, y: 2 },
          startDir: 'E',
          goal: { x: 3, y: 2 },
          obstacles: [{ x: 2, y: 2 }],
          batteries: [],
          dropZones: [],
          goalSpec: { requireGoalTile: true, requireNoCollision: true },
        },
      },
    ],
  },
  {
    id: 'robot-m2',
    slug: 'battery-collection',
    order: 2,
    title: 'Mission 2 — Battery Collection',
    conceptSlug: 'variables',
    difficulty: 'easy',
    story:
      'Two solar battery cells are stranded along the charging corridor. Collect both cells before docking at the exit bay.',
    instructions:
      'Move East along row y=2, call robot.pick() on tiles (1, 2) and (3, 2), and finish at goal tile (4, 2).',
    goalSummary: 'Pick up 2 batteries and reach (4, 2).',
    inputConditions: '5x5 grid · Start (0, 2) facing East · Batteries at (1, 2) and (3, 2) · Goal (4, 2).',
    starterCode: `# Collect both batteries and reach the goal at (4, 2)
robot.move()
robot.pick()
robot.move()
robot.move()
# Pick up the second battery and move to (4, 2)`,
    scenario: {
      id: 'robot-m2-public',
      label: 'Corridor Pickup',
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
    hints: [
      'After picking the first battery at (1, 2), two robot.move() calls take you to (3, 2).',
      'Call robot.pick() when standing directly on a battery tile.',
      'Finally, call robot.move() once more to dock at (4, 2).',
    ],
    whatIfPresets: [
      {
        id: 'm2-empty-pick',
        label: 'Battery shifted to (2, 2)',
        description: 'The first battery moved one tile further East to (2, 2).',
        predictionOptions: [
          'robot.pick() raises an error on (1, 2) because no battery is there',
          'robot.pick() teleports the battery from (2, 2)',
          'The robot skips picking without error',
        ],
        expectedPrediction: 'robot.pick() raises an error on (1, 2) because no battery is there',
        scenario: {
          id: 'robot-m2-whatif-shifted',
          label: 'Shifted Battery',
          width: 5,
          height: 5,
          start: { x: 0, y: 2 },
          startDir: 'E',
          goal: { x: 4, y: 2 },
          obstacles: [],
          batteries: [
            { x: 2, y: 2 },
            { x: 3, y: 2 },
          ],
          dropZones: [],
          goalSpec: { requireGoalTile: true, minBatteriesPicked: 2, requireNoCollision: true },
        },
      },
    ],
  },
  {
    id: 'robot-m3',
    slug: 'obstacle-navigation',
    order: 3,
    title: 'Mission 3 — Obstacle Navigation',
    conceptSlug: 'conditionals',
    difficulty: 'easy',
    story:
      'A heavy steel bulkhead blocks the center lane at (2, 2). Steer Scout Unit R-01 cleanly around the barrier to dock at (4, 2).',
    instructions:
      'Use robot.turn_left(), robot.turn_right(), and robot.move() to route around the obstacle at (2, 2) and reach (4, 2).',
    goalSummary: 'Reach (4, 2) without colliding with (2, 2) or walls.',
    inputConditions: '5x5 grid · Start (0, 2) facing East · Obstacle at (2, 2) · Goal (4, 2).',
    starterCode: `# Route around the obstacle at (2, 2) to reach (4, 2)
robot.move()
robot.turn_left()
robot.move()
robot.turn_right()
# Finish steering East past (2, 2) and back down to (4, 2)`,
    scenario: {
      id: 'robot-m3-public',
      label: 'Center Barrier',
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
    hints: [
      'After reaching (1, 1) facing East, move East twice to reach (3, 1).',
      'Then call robot.turn_right() to face South and robot.move() to return to (3, 2).',
      'Call robot.turn_left() to face East again, then robot.move() to land on (4, 2).',
    ],
    whatIfPresets: [
      {
        id: 'm3-double-wall',
        label: 'Double Barrier at (2, 2) & (2, 1)',
        description: 'A second obstacle blocks the north detour tile (2, 1).',
        predictionOptions: [
          'Going north hits the obstacle at (2, 1); route south via y=3 instead',
          'Both routes still pass safely',
          'The wall disappears when scanned',
        ],
        expectedPrediction: 'Going north hits the obstacle at (2, 1); route south via y=3 instead',
        scenario: {
          id: 'robot-m3-whatif-double',
          label: 'North Route Blocked',
          width: 5,
          height: 5,
          start: { x: 0, y: 2 },
          startDir: 'E',
          goal: { x: 4, y: 2 },
          obstacles: [
            { x: 2, y: 2 },
            { x: 2, y: 1 },
          ],
          batteries: [],
          dropZones: [],
          goalSpec: { requireGoalTile: true, requireNoCollision: true },
        },
      },
    ],
  },
  {
    id: 'robot-m4',
    slug: 'loop-automation',
    order: 4,
    title: 'Mission 4 — Loop Automation',
    conceptSlug: 'loops',
    difficulty: 'medium',
    story:
      'Power cells line a long 6-tile maintenance strip. Automate collection using a Python for loop instead of repeating lines by hand.',
    instructions:
      'Use a for loop to sweep tiles (1, 2) through (4, 2), collecting all 4 batteries, and stop at goal (5, 2).',
    goalSummary: 'Collect all 4 batteries and dock at (5, 2).',
    inputConditions: '6x5 grid · Start (0, 2) facing East · Batteries at x=1,2,3,4 (y=2) · Goal (5, 2).',
    starterCode: `# Automate battery pickup with a loop
for i in range(4):
    robot.move()
    # Pick up the battery here
# Move once more to the goal at (5, 2)`,
    scenario: {
      id: 'robot-m4-public',
      label: 'Maintenance Strip',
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
    hints: [
      'Inside the `for i in range(4):` block, add `robot.pick()` after `robot.move()`.',
      'After the loop finishes, the robot stands at (4, 2) facing East.',
      'Add one unindented `robot.move()` after the loop to dock at (5, 2).',
    ],
    whatIfPresets: [
      {
        id: 'm4-short-loop',
        label: 'Only 3 batteries (gap at x=3)',
        description: 'What if tile (3, 2) is empty?',
        predictionOptions: [
          'Calling robot.pick() unconditionally crashes on the empty tile (3, 2)',
          'The loop skips empty tiles silently',
          'range(4) automatically changes to range(3)',
        ],
        expectedPrediction: 'Calling robot.pick() unconditionally crashes on the empty tile (3, 2)',
        scenario: {
          id: 'robot-m4-whatif-gap',
          label: 'Gap in Battery Line',
          width: 6,
          height: 5,
          start: { x: 0, y: 2 },
          startDir: 'E',
          goal: { x: 5, y: 2 },
          obstacles: [],
          batteries: [
            { x: 1, y: 2 },
            { x: 2, y: 2 },
            { x: 4, y: 2 },
          ],
          dropZones: [],
          goalSpec: { requireGoalTile: true, minBatteriesPicked: 3, requireNoCollision: true },
        },
      },
    ],
  },
  {
    id: 'robot-m5',
    slug: 'sensor-decisions',
    order: 5,
    title: 'Mission 5 — Sensor Decisions',
    conceptSlug: 'conditionals',
    difficulty: 'medium',
    story:
      'In deep space, obstacles can shift without warning. Use `robot.scan()` inside a loop so your robot adapts in both the visible bay and hidden test bays!',
    instructions:
      'Write a program that uses `robot.scan()` to detect `"obstacle"` ahead and detour around it (north or south), reaching goal (4, 2). Hidden tests move the obstacle to a different column!',
    goalSummary: 'Reach (4, 2) using sensor logic that works even when obstacle position changes.',
    inputConditions: '5x5 grid · Start (0, 2) facing East · 1 shifting obstacle along y=2 · Goal (4, 2).',
    starterCode: `# Use robot.scan() so your code adapts to hidden obstacle positions!
for step in range(4):
    ahead = robot.scan()
    if ahead == "obstacle":
        # Detour north around the single obstacle tile
        robot.turn_left()
        robot.move()
        robot.turn_right()
        robot.move()
        robot.move()
        robot.turn_right()
        robot.move()
        robot.turn_left()
    elif ahead == "empty" or ahead == "goal":
        robot.move()`,
    scenario: {
      id: 'robot-m5-public',
      label: 'Sensor Bay A (obstacle at 2,2)',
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
    hints: [
      'When detouring over an obstacle tile, the robot advances 2 columns East during the detour.',
      'Check `if ahead == "goal":` or loop with `while robot.scan() != "wall":` carefully so you do not overshoot (4, 2)!',
      'Try stopping immediately once you reach x=4 (track `x = 0` and increment when moving East).',
    ],
    whatIfPresets: [
      {
        id: 'm5-shifted-x1',
        label: 'Hidden Bay Shift (1, 2)',
        description: 'Move the obstacle right in front of launch at (1, 2).',
        predictionOptions: [
          'Sensor logic detects obstacle immediately and detours safely',
          'Hard-coded movement crashes on line 1',
          'robot.scan() always returns empty',
        ],
        expectedPrediction: 'Sensor logic detects obstacle immediately and detours safely',
        scenario: {
          id: 'robot-m5-whatif-x1',
          label: 'Shifted Obstacle (1,2)',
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
      },
    ],
  },
  {
    id: 'robot-m6',
    slug: 'advanced-delivery-route',
    order: 6,
    title: 'Mission 6 — Advanced Delivery Route',
    conceptSlug: 'functions',
    difficulty: 'hard',
    story:
      'Command needs a reusable delivery function: pick up a stranded battery at (1, 2), navigate safely around an obstacle, deliver it onto the violet Drop Zone at (3, 2), and dock at (4, 2).',
    instructions:
      'Collect the battery, deliver it with `robot.drop()` onto the Drop Zone at (3, 2), and reach the Goal dock at (4, 2) without hitting any obstacle.',
    goalSummary: 'Pick 1 battery, deliver 1 battery on Drop Zone (3, 2), and reach (4, 2).',
    inputConditions: '5x5 grid · Start (0, 2) East · Battery (1, 2) · Obstacle (2, 2) · Drop Zone (3, 2) · Goal (4, 2).',
    starterCode: `def detour_east():
    robot.turn_left()
    robot.move()
    robot.turn_right()
    robot.move()
    robot.move()
    robot.turn_right()
    robot.move()
    robot.turn_left()

# 1. Move to battery & pick it up
# 2. Detour around obstacle if scanned
# 3. Drop battery on drop zone (3, 2)
# 4. Dock at goal (4, 2)
robot.move()`,
    scenario: {
      id: 'robot-m6-public',
      label: 'Relay Delivery Bay',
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
    hints: [
      'After `robot.move()` and `robot.pick()` at (1, 2), check `if robot.scan() == "obstacle": detour_east()`.',
      'The detour lands you directly on the violet Drop Zone at (3, 2)!',
      'Call `robot.drop()` at (3, 2), then `robot.move()` to finish at goal dock (4, 2).',
    ],
    whatIfPresets: [
      {
        id: 'm6-south-safe',
        label: 'No Obstacle Clear Lane',
        description: 'What happens if the maintenance crew clears (2, 2) so there is no obstacle?',
        predictionOptions: [
          'Using `if robot.scan() == "obstacle":` skips the detour and delivers directly',
          'Hard-coded detour still works identically',
          'robot.drop() stops working without an obstacle',
        ],
        expectedPrediction: 'Using `if robot.scan() == "obstacle":` skips the detour and delivers directly',
        scenario: {
          id: 'robot-m6-whatif-clear',
          label: 'Clear Delivery Lane',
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
      },
    ],
  },
];
