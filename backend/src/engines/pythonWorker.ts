import { parentPort, workerData } from 'node:worker_threads';
import { executePython, runPythonWithHarness } from '../../../shared/pythonEngine.js';
import {
  evaluateRobotScenarios,
  executeRobotProgram,
  type RobotScenario,
} from '../../../shared/robotEngine.js';

interface WorkerInput {
  mode?: 'python' | 'robot-run' | 'robot-eval';
  code: string;
  harnessCode?: string;
  injectedGlobals?: Record<string, unknown>;
  maxSteps?: number;
  robotScenario?: RobotScenario;
  robotScenarios?: RobotScenario[];
}

const input = workerData as WorkerInput;

if (input.mode === 'robot-run' && input.robotScenario) {
  parentPort?.postMessage(
    executeRobotProgram(input.code, input.robotScenario, { maxSteps: input.maxSteps })
  );
} else if (input.mode === 'robot-eval' && input.robotScenarios) {
  parentPort?.postMessage(evaluateRobotScenarios(input.code, input.robotScenarios));
} else {
  const result = input.harnessCode
    ? runPythonWithHarness(input.code, input.harnessCode, {
        injectedGlobals: input.injectedGlobals,
        maxSteps: input.maxSteps,
      })
    : executePython(input.code, {
        injectedGlobals: input.injectedGlobals,
        maxSteps: input.maxSteps,
      });
  parentPort?.postMessage(result);
}
