import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

import { executeRobotProgram, evaluateRobotScenarios } from '../shared/robotEngine.ts';
import { ROBOT_MISSIONS } from '../src/data/robotMissionsData.ts';
import { BUG_CHALLENGES } from '../src/data/bugDetectiveData.ts';
import { ROBOT_MISSION_HIDDEN_SCENARIOS } from '../backend/src/data/authoritativeContent.ts';
import { createApp } from '../backend/src/app.ts';

test('Robot executes loop movement accurately and records exact step-by-step robotState for time travel', () => {
  const m1 = ROBOT_MISSIONS[0];
  const res = executeRobotProgram('x = 3\nfor i in range(x):\n    robot.move()', m1.scenario);
  assert.equal(res.supported, true);
  assert.equal(res.success, true);
  assert.equal(res.finalState.x, 3);
  assert.equal(res.finalState.y, 2);
  assert.equal(res.finalState.movesCount, 3);

  // Verify Previous/Next Step restores exact distinct recorded positions
  const moveSteps = res.steps.filter(
    (s) => s.event === 'call' && s.description.includes('robot.move()')
  );
  assert.equal(moveSteps.length, 3);
  assert.equal((moveSteps[0].robotState as { x: number }).x, 1);
  assert.equal((moveSteps[1].robotState as { x: number }).x, 2);
  assert.equal((moveSteps[2].robotState as { x: number }).x, 3);
});

test('Robot detects obstacle and boundary collisions with exact colliding line and tile', () => {
  const m3 = ROBOT_MISSIONS[2]; // obstacle at (2, 2)
  const hit = executeRobotProgram('robot.move()\nrobot.move()', m3.scenario);
  assert.equal(hit.success, false);
  assert.equal(hit.finalState.collided, true);
  assert.equal(hit.finalState.collisionLine, 2);
  assert.deepEqual(hit.finalState.collisionTile, { x: 2, y: 2 });
  assert.match(hit.finalState.collisionReason ?? '', /obstacle/i);

  const wallHit = executeRobotProgram('for i in range(8):\n    robot.move()', ROBOT_MISSIONS[0].scenario);
  assert.equal(wallHit.success, false);
  assert.equal(wallHit.finalState.collided, true);
  assert.match(wallHit.finalState.collisionReason ?? '', /boundary/i);
});

test('Robot enforces command limits and rejects unsupported syntax honestly', () => {
  const inf = executeRobotProgram('while True:\n    robot.turn_left()', ROBOT_MISSIONS[0].scenario);
  assert.equal(inf.success, false);
  assert.match(inf.error ?? '', /limit/i);

  const badSyntax = executeRobotProgram('import math\nrobot.move()', ROBOT_MISSIONS[0].scenario);
  assert.equal(badSyntax.supported, false);
  assert.match(badSyntax.unsupportedReason ?? '', /import/i);
});

test('Robot supports pick, drop, and scan commands on Mission 6 delivery route', () => {
  const m6 = ROBOT_MISSIONS[5];
  const smartSolution = `
def detour_east():
    robot.turn_left()
    robot.move()
    robot.turn_right()
    robot.move()
    robot.move()
    robot.turn_right()
    robot.move()
    robot.turn_left()

robot.move()
robot.pick()
if robot.scan() == "obstacle":
    detour_east()
else:
    robot.move()
    robot.move()
robot.drop()
robot.move()
`;
  const hiddenSuites = ROBOT_MISSION_HIDDEN_SCENARIOS['robot-m6'];
  assert.ok(hiddenSuites.length >= 2);
  const evalRes = evaluateRobotScenarios(smartSolution, hiddenSuites);
  assert.equal(evalRes.passedAll, true, JSON.stringify(evalRes.results, null, 2));
});

test('Robot Mission 5 catches hard-coded paths via hidden obstacle shift test', () => {
  const hardCoded = `
robot.move()
robot.turn_left()
robot.move()
robot.turn_right()
robot.move()
robot.move()
robot.turn_right()
robot.move()
robot.turn_left()
robot.move()
`;
  const evalRes = evaluateRobotScenarios(hardCoded, ROBOT_MISSION_HIDDEN_SCENARIOS['robot-m5']);
  assert.equal(evalRes.passedAll, false);
  assert.equal(evalRes.results[0].passed, true);
  assert.equal(evalRes.results[1].passed, false);
});

test('All 6 robot missions and 6 bug detective challenges exist cleanly', () => {
  assert.equal(ROBOT_MISSIONS.length, 6);
  assert.equal(BUG_CHALLENGES.length, 6);
});

test('Server endpoints enforce auth for robot/bug submit and grade sandbox robot/bug fixes', async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address() as { port: number };
  const base = `http://127.0.0.1:${addr.port}`;

  try {
    const rUnauth = await fetch(`${base}/api/missions/robot/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ missionId: 'robot-m1', code: 'robot.move()' }),
    });
    assert.equal(rUnauth.status, 401);

    const bUnauth = await fetch(`${base}/api/missions/bugs/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bugId: 'bug-1', code: 'robot.move()' }),
    });
    assert.equal(bUnauth.status, 401);

    const rPass = await fetch(`${base}/api/sandbox/robot/grade`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        missionId: 'robot-m1',
        code: 'for i in range(3):\n    robot.move()',
      }),
    });
    assert.equal(rPass.status, 200);
    const rPassJson = (await rPass.json()) as { passed: boolean };
    assert.equal(rPassJson.passed, true);

    const bPass = await fetch(`${base}/api/sandbox/bugs/grade`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bugId: 'bug-6',
        code: 'SELECT id, name FROM passengers WHERE ticket_code IS NULL ORDER BY id ASC;',
      }),
    });
    assert.equal(bPass.status, 200);
    const bPassJson = (await bPass.json()) as { passed: boolean };
    assert.equal(bPassJson.passed, true);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('Production dist/ bundle does not expose hidden robot scenarios or bug suites', () => {
  const distDir = path.resolve(process.cwd(), 'dist');
  assert.ok(fs.existsSync(distDir));
  const forbidden = ['ROBOT_MISSION_HIDDEN_SCENARIOS', 'BUG_DETECTIVE_SUITES', 'robot-m5-hidden-shift', 'robot-m6-hidden-clear'];
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (/\.(js|html|css)$/i.test(e.name)) {
        const text = fs.readFileSync(full, 'utf8');
        for (const marker of forbidden) {
          assert.equal(text.includes(marker), false, `Found "${marker}" inside ${full}`);
        }
      }
    }
  };
  walk(distDir);
});
