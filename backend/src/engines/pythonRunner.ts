import { Worker } from 'node:worker_threads';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import type { PythonExecutionResult } from '../../../shared/pythonEngine.js';
import type {
  RobotExecutionResult,
  RobotScenario,
  RobotScenarioCheckResult,
} from '../../../shared/robotEngine.js';

const WORKER_TIMEOUT_MS = 1800;

function resolveTsxLoaderUrl(): string | null {
  try {
    const req = createRequire(import.meta.url);
    return pathToFileURL(req.resolve('tsx')).href;
  } catch {
    return null;
  }
}

function runWorker<T>(workerData: unknown, onTimeout: () => T): Promise<T> {
  return new Promise((resolve) => {
    const isTs = import.meta.url.endsWith('.ts');
    const workerUrl = new URL(isTs ? './pythonWorker.ts' : './pythonWorker.js', import.meta.url);
    const tsxLoader = isTs ? resolveTsxLoaderUrl() : null;

    let settled = false;
    const worker = new Worker(workerUrl, {
      workerData,
      ...(isTs && tsxLoader ? { execArgv: ['--import', tsxLoader] } : isTs ? { execArgv: process.execArgv } : {}),
    });

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      void worker.terminate();
      resolve(onTimeout());
    }, WORKER_TIMEOUT_MS);

    worker.on('message', (msg: T) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(msg);
    });

    worker.on('error', () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(onTimeout());
    });

    worker.on('exit', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (code !== 0) resolve(onTimeout());
    });
  });
}

export function runPythonIsolated(params: {
  code: string;
  harnessCode?: string;
  injectedGlobals?: Record<string, unknown>;
  maxSteps?: number;
}): Promise<PythonExecutionResult> {
  return runWorker<PythonExecutionResult>(
    { mode: 'python', ...params },
    () => ({
      supported: true,
      success: false,
      error: `Execution timed out after ${WORKER_TIMEOUT_MS}ms in isolated worker.`,
      output: [],
      steps: [],
      finalVariables: {},
    })
  );
}

export function evaluateRobotIsolated(
  code: string,
  scenarios: RobotScenario[]
): Promise<{ passedAll: boolean; results: RobotScenarioCheckResult[] }> {
  return runWorker<{ passedAll: boolean; results: RobotScenarioCheckResult[] }>(
    { mode: 'robot-eval', code, robotScenarios: scenarios },
    () => ({
      passedAll: false,
      results: scenarios.map((sc) => ({
        scenarioId: sc.id,
        label: sc.label,
        passed: false,
        summary: `Robot evaluation timed out after ${WORKER_TIMEOUT_MS}ms.`,
        error: 'Execution timed out.',
        finalState: {
          x: sc.start.x,
          y: sc.start.y,
          facing: sc.startDir,
          carriedBatteries: 0,
          pickedCount: 0,
          deliveredCount: 0,
          remainingBatteries: sc.batteries,
          droppedTiles: [],
          visitedPath: [sc.start],
          movesCount: 0,
          commandsExecuted: 0,
          lastAction: 'Timed out',
          lastScan: null,
          collided: false,
          collisionLine: null,
          collisionTile: null,
          collisionReason: null,
        },
      })),
    })
  );
}

export type { RobotExecutionResult };
