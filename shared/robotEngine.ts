// Safe, deterministic grid-based Robot Lab simulation engine powered by shared/pythonEngine.ts.
// Runs identically in browser preview and isolated Node worker_threads.

import {
  executePython,
  PythonRuntimeError,
  type NativeObject,
  type TraceStep,
} from './pythonEngine.js';

export type Direction = 'N' | 'E' | 'S' | 'W';

export interface GridCoord {
  x: number;
  y: number;
}

export interface RobotScenarioGoal {
  requireGoalTile?: boolean;
  minBatteriesPicked?: number;
  minBatteriesDelivered?: number;
  exactMoves?: number;
  requireNoCollision?: boolean;
}

export interface RobotScenario {
  id: string;
  label: string;
  width: number;
  height: number;
  start: GridCoord;
  startDir: Direction;
  goal: GridCoord;
  obstacles: GridCoord[];
  batteries: GridCoord[];
  dropZones: GridCoord[];
  maxCommands?: number;
  goalSpec: RobotScenarioGoal;
}

export interface RobotStateSnapshot {
  x: number;
  y: number;
  facing: Direction;
  carriedBatteries: number;
  pickedCount: number;
  deliveredCount: number;
  remainingBatteries: GridCoord[];
  droppedTiles: GridCoord[];
  visitedPath: GridCoord[];
  movesCount: number;
  commandsExecuted: number;
  lastAction: string;
  lastScan: string | null;
  collided: boolean;
  collisionLine: number | null;
  collisionTile: GridCoord | null;
  collisionReason: string | null;
}

export interface RobotExecutionResult {
  supported: boolean;
  unsupportedReason?: string;
  success: boolean;
  error?: string;
  errorLine?: number;
  output: string[];
  steps: TraceStep[];
  finalVariables: Record<string, unknown>;
  finalState: RobotStateSnapshot;
  initialState: RobotStateSnapshot;
  truncated?: boolean;
}

export interface RobotScenarioCheckResult {
  scenarioId: string;
  label: string;
  passed: boolean;
  summary: string;
  error?: string;
  errorLine?: number;
  finalState: RobotStateSnapshot;
}

const DIR_ORDER: Direction[] = ['N', 'E', 'S', 'W'];
const DIR_DELTA: Record<Direction, GridCoord> = {
  N: { x: 0, y: -1 },
  E: { x: 1, y: 0 },
  S: { x: 0, y: 1 },
  W: { x: -1, y: 0 },
};

function sameCoord(a: GridCoord, b: GridCoord): boolean {
  return a.x === b.x && a.y === b.y;
}

function hasCoord(list: GridCoord[], target: GridCoord): boolean {
  return list.some((p) => sameCoord(p, target));
}

function createInitialState(scenario: RobotScenario): RobotStateSnapshot {
  return {
    x: scenario.start.x,
    y: scenario.start.y,
    facing: scenario.startDir,
    carriedBatteries: 0,
    pickedCount: 0,
    deliveredCount: 0,
    remainingBatteries: scenario.batteries.map((b) => ({ ...b })),
    droppedTiles: [],
    visitedPath: [{ ...scenario.start }],
    movesCount: 0,
    commandsExecuted: 0,
    lastAction: 'Ready on launch tile',
    lastScan: null,
    collided: false,
    collisionLine: null,
    collisionTile: null,
    collisionReason: null,
  };
}

function cloneState(s: RobotStateSnapshot): RobotStateSnapshot {
  return {
    ...s,
    remainingBatteries: s.remainingBatteries.map((b) => ({ ...b })),
    droppedTiles: s.droppedTiles.map((d) => ({ ...d })),
    visitedPath: s.visitedPath.map((p) => ({ ...p })),
    collisionTile: s.collisionTile ? { ...s.collisionTile } : null,
  };
}

export function executeRobotProgram(
  code: string,
  scenario: RobotScenario,
  options: { maxSteps?: number } = {}
): RobotExecutionResult {
  const maxCommands = scenario.maxCommands ?? 80;
  const initial = createInitialState(scenario);
  const state = cloneState(initial);

  const checkCommandLimit = (line: number) => {
    state.commandsExecuted += 1;
    if (state.commandsExecuted > maxCommands) {
      throw new PythonRuntimeError(
        'CommandLimitError',
        `Robot stopped after ${maxCommands} commands (safety limit reached).`,
        line
      );
    }
  };

  const robotObj: NativeObject = {
    __pyNative: true,
    name: 'robot',
    snapshot: () => cloneState(state) as unknown as Record<string, unknown>,
    methods: {
      move: (_args, line) => {
        checkCommandLimit(line);
        const delta = DIR_DELTA[state.facing];
        const nx = state.x + delta.x;
        const ny = state.y + delta.y;

        if (nx < 0 || ny < 0 || nx >= scenario.width || ny >= scenario.height) {
          state.collided = true;
          state.collisionLine = line;
          state.collisionTile = { x: nx, y: ny };
          state.collisionReason = `Boundary collision: robot.move() on line ${line} tried to move outside the ${scenario.width}x${scenario.height} grid to (${nx}, ${ny}).`;
          state.lastAction = `CRASHED at boundary (${nx}, ${ny})`;
          throw new PythonRuntimeError('CollisionError', state.collisionReason, line);
        }

        if (hasCoord(scenario.obstacles, { x: nx, y: ny })) {
          state.collided = true;
          state.collisionLine = line;
          state.collisionTile = { x: nx, y: ny };
          state.collisionReason = `Obstacle collision: robot.move() on line ${line} hit the obstacle at (${nx}, ${ny}).`;
          state.lastAction = `CRASHED into obstacle (${nx}, ${ny})`;
          throw new PythonRuntimeError('CollisionError', state.collisionReason, line);
        }

        state.x = nx;
        state.y = ny;
        state.movesCount += 1;
        state.visitedPath.push({ x: nx, y: ny });
        state.lastAction = `Moved ${state.facing} to (${nx}, ${ny})`;
        return null;
      },

      turn_left: (_args, line) => {
        checkCommandLimit(line);
        const idx = DIR_ORDER.indexOf(state.facing);
        state.facing = DIR_ORDER[(idx + 3) % 4];
        state.lastAction = `Turned left -> facing ${state.facing}`;
        return null;
      },

      turn_right: (_args, line) => {
        checkCommandLimit(line);
        const idx = DIR_ORDER.indexOf(state.facing);
        state.facing = DIR_ORDER[(idx + 1) % 4];
        state.lastAction = `Turned right -> facing ${state.facing}`;
        return null;
      },

      pick: (_args, line) => {
        checkCommandLimit(line);
        const idx = state.remainingBatteries.findIndex((b) => b.x === state.x && b.y === state.y);
        if (idx === -1) {
          throw new PythonRuntimeError(
            'RobotActionError',
            `robot.pick() on line ${line} found no battery on tile (${state.x}, ${state.y}).`,
            line
          );
        }
        state.remainingBatteries.splice(idx, 1);
        state.carriedBatteries += 1;
        state.pickedCount += 1;
        state.lastAction = `Picked up battery at (${state.x}, ${state.y})`;
        return true;
      },

      drop: (_args, line) => {
        checkCommandLimit(line);
        if (state.carriedBatteries <= 0) {
          throw new PythonRuntimeError(
            'RobotActionError',
            `robot.drop() on line ${line} failed: robot is carrying 0 batteries.`,
            line
          );
        }
        state.carriedBatteries -= 1;
        state.droppedTiles.push({ x: state.x, y: state.y });
        if (hasCoord(scenario.dropZones, { x: state.x, y: state.y })) {
          state.deliveredCount += 1;
          state.lastAction = `Delivered battery to drop zone (${state.x}, ${state.y})`;
        } else {
          state.lastAction = `Dropped battery at (${state.x}, ${state.y})`;
        }
        return true;
      },

      scan: (_args, line) => {
        checkCommandLimit(line);
        const delta = DIR_DELTA[state.facing];
        const nx = state.x + delta.x;
        const ny = state.y + delta.y;
        let sensor = 'empty';
        if (nx < 0 || ny < 0 || nx >= scenario.width || ny >= scenario.height) sensor = 'wall';
        else if (hasCoord(scenario.obstacles, { x: nx, y: ny })) sensor = 'obstacle';
        else if (hasCoord(state.remainingBatteries, { x: nx, y: ny })) sensor = 'battery';
        else if (hasCoord(scenario.dropZones, { x: nx, y: ny })) sensor = 'drop_zone';
        else if (sameCoord(scenario.goal, { x: nx, y: ny })) sensor = 'goal';

        state.lastScan = sensor;
        state.lastAction = `Scanned ahead (${nx}, ${ny}) -> "${sensor}"`;
        return sensor;
      },
    },
  };

  const execRes = executePython(code, {
    injectedGlobals: { robot: robotObj },
    maxSteps: options.maxSteps ?? 400,
    onStepSnapshot: () => cloneState(state) as unknown as Record<string, unknown>,
  });

  return {
    supported: execRes.supported,
    unsupportedReason: execRes.unsupportedReason,
    success: execRes.success,
    error: execRes.error,
    errorLine: execRes.errorLine,
    output: execRes.output,
    steps: execRes.steps,
    finalVariables: execRes.finalVariables,
    finalState: cloneState(state),
    initialState: initial,
    truncated: execRes.truncated,
  };
}

export function evaluateRobotScenarios(
  code: string,
  scenarios: RobotScenario[]
): { passedAll: boolean; results: RobotScenarioCheckResult[] } {
  const results: RobotScenarioCheckResult[] = scenarios.map((sc) => {
    const run = executeRobotProgram(code, sc);
    if (!run.supported) {
      return {
        scenarioId: sc.id,
        label: sc.label,
        passed: false,
        summary: run.unsupportedReason ?? 'Unsupported Python syntax.',
        error: run.unsupportedReason,
        errorLine: run.errorLine,
        finalState: run.finalState,
      };
    }
    if (!run.success) {
      return {
        scenarioId: sc.id,
        label: sc.label,
        passed: false,
        summary: run.error ?? 'Execution error.',
        error: run.error,
        errorLine: run.errorLine,
        finalState: run.finalState,
      };
    }

    const checks: string[] = [];
    const g = sc.goalSpec;

    if (g.requireNoCollision !== false && run.finalState.collided) {
      checks.push('avoid collision');
    }
    if (g.requireGoalTile && !sameCoord({ x: run.finalState.x, y: run.finalState.y }, sc.goal)) {
      checks.push(`reach goal (${sc.goal.x}, ${sc.goal.y}) [ended at (${run.finalState.x}, ${run.finalState.y})]`);
    }
    if (g.minBatteriesPicked !== undefined && run.finalState.pickedCount < g.minBatteriesPicked) {
      checks.push(`pick ${g.minBatteriesPicked} battery/batteries [picked ${run.finalState.pickedCount}]`);
    }
    if (g.minBatteriesDelivered !== undefined && run.finalState.deliveredCount < g.minBatteriesDelivered) {
      checks.push(`deliver ${g.minBatteriesDelivered} battery/batteries to drop zone [delivered ${run.finalState.deliveredCount}]`);
    }
    if (g.exactMoves !== undefined && run.finalState.movesCount !== g.exactMoves) {
      checks.push(`move exactly ${g.exactMoves} tile(s) [moved ${run.finalState.movesCount}]`);
    }

    const passed = checks.length === 0;
    return {
      scenarioId: sc.id,
      label: sc.label,
      passed,
      summary: passed ? 'All scenario conditions satisfied.' : `Missing: ${checks.join('; ')}.`,
      finalState: run.finalState,
    };
  });

  return {
    passedAll: results.length > 0 && results.every((r) => r.passed),
    results,
  };
}
