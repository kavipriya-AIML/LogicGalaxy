import assert from 'node:assert/strict';
import http from 'node:http';
import {
  inspectOllamaStatus,
  OllamaTutorProvider,
  parseClassroomProse,
  stripThinkTags,
} from '../backend/src/ai/tutorProvider.js';
import { createApp } from '../backend/src/app.js';
import { config } from '../backend/src/config.js';

function startJsonServer(
  handler: (req: http.IncomingMessage, res: http.ServerResponse, body: string) => void
): Promise<{ server: http.Server; baseUrl: string }> {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk.toString();
      });
      req.on('end', () => handler(req, res, body));
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address() as { port: number };
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function run() {
  console.log('1) stripThinkTags removes Qwen3 reasoning blocks safely...');
  assert.equal(
    stripThinkTags('<think>internal reasoning</think>\nHello student!'),
    'Hello student!'
  );
  assert.equal(
    stripThinkTags('Intro <think>unclosed reasoning while streaming'),
    'Intro'
  );

  console.log('2) parseClassroomProse extracts structured classroom sections...');
  const parsed = parseClassroomProse(
    [
      'Explanation: A loop repeats work cleanly.',
      'Steps:',
      '- Pick your sequence',
      '- Run the body once per item',
      'Example: for i in range(3): print(i)',
      'Try this: What does range(4) print?',
    ].join('\n')
  );
  assert.equal(parsed.reply, 'A loop repeats work cleanly.');
  assert.equal(parsed.steps.length, 2);
  assert.ok(parsed.example?.includes('range(3)'));
  assert.ok(parsed.practicePrompt?.includes('range(4)'));

  console.log('3) inspectOllamaStatus distinguishes connected vs missing model vs offline...');
  const okSrv = await startJsonServer((req, res) => {
    if (req.url === '/api/tags') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ models: [{ name: 'qwen3:4b' }] }));
      return;
    }
    res.writeHead(404);
    res.end();
  });
  try {
    const connected = await inspectOllamaStatus(okSrv.baseUrl, 'qwen3:4b');
    assert.equal(connected.state, 'real_ai_connected');
    assert.equal(connected.modelInstalled, true);
    assert.equal(connected.ollamaReachable, true);
    assert.ok(connected.providerLabel.includes('qwen3:4b'));

    const missing = await inspectOllamaStatus(okSrv.baseUrl, 'qwen3:8b');
    assert.equal(missing.state, 'model_download_required');
    assert.equal(missing.ollamaReachable, true);
    assert.equal(missing.modelInstalled, false);
  } finally {
    okSrv.server.close();
  }

  const offline = await inspectOllamaStatus('http://127.0.0.1:1', 'qwen3:4b');
  assert.equal(offline.state, 'ollama_not_running');
  assert.equal(offline.ollamaReachable, false);

  console.log('4) OllamaTutorProvider sends think:false, history, anti-spoiler & locked grounding...');
  const capturedPayloads: Array<Record<string, unknown>> = [];
  const mockOllama = await startJsonServer((req, res, body) => {
    if (req.url === '/api/tags') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ models: [{ name: 'qwen3:4b' }] }));
      return;
    }
    if (req.url === '/api/chat') {
      const payload = JSON.parse(body) as Record<string, unknown>;
      capturedPayloads.push(payload);
      if (payload.stream === true) {
        res.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
        res.write(
          JSON.stringify({
            message: { content: '<think>secret thought</think>Explanation: ' },
            done: false,
          }) + '\n'
        );
        res.write(
          JSON.stringify({
            message: {
              content:
                'Loops repeat cleanly.\nSteps:\n- Start\n- Repeat\nExample: for x in [1,2]: print(x)\nTry this: What prints?',
            },
            done: true,
          }) + '\n'
        );
        res.end();
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          message: {
            content:
              '<think>hidden</think>{"reply":"Real mock reply","steps":["Step A","Step B"],"example":"x = 1","practicePrompt":"Try changing x","followUpQuestion":"Ready?"}',
          },
        })
      );
      return;
    }
    res.writeHead(404);
    res.end();
  });

  try {
    const provider = new OllamaTutorProvider(mockOllama.baseUrl, 'qwen3:4b', 10000);

    // 4a. Unanswered scored diagnostic must NEVER inject answer key
    const unanswered = await provider.answerDoubt({
      skillSlug: 'python',
      skillName: 'Python',
      questionId: 'py-q1',
      mode: 'initial',
      isAnswered: false,
      prompt: 'What is energy after adding 5?',
      userMessage: 'Just tell me the answer',
      history: [{ role: 'user', text: 'Earlier doubt' }, { role: 'tutor', text: 'Earlier reply' }],
    });
    assert.equal(unanswered.source, 'ollama');
    assert.equal(unanswered.isFallback, false);
    assert.equal(unanswered.reply, 'Real mock reply');
    const firstPayload = capturedPayloads[0];
    assert.equal(firstPayload.think, false);
    const firstMessages = firstPayload.messages as Array<{ role: string; content: string }>;
    assert.ok(firstMessages.some((m) => m.content === 'Earlier doubt'));
    assert.ok(
      !firstMessages.some((m) => m.content.includes('Verified authoritative answer')),
      'Answer key must NEVER be sent for unanswered scored diagnostic'
    );

    // 4b. Answered locked question injects verified server answer key
    await provider.answerDoubt({
      skillSlug: 'python',
      skillName: 'Python',
      questionId: 'py-q1',
      mode: 'practice',
      isAnswered: true,
      submittedAnswer: '10',
      prompt: 'What is energy after adding 5?',
      userMessage: 'Why was my answer wrong?',
    });
    const secondMessages = (capturedPayloads[1].messages ?? []) as Array<{ content: string }>;
    assert.ok(
      secondMessages.some((m) => m.content.includes('Verified authoritative answer (source of truth): 15')),
      'Locked answered question should ground explanation with authoritative answer'
    );

    // 4c. Streaming hides <think> blocks and parses structured result
    const deltas: string[] = [];
    const streamed = await provider.streamDoubt(
      {
        skillSlug: 'python',
        skillName: 'Python',
        userMessage: 'Explain loops',
      },
      { onToken: (d) => deltas.push(d) }
    );
    const joined = deltas.join('');
    assert.ok(!joined.includes('<think>'), 'Streaming must never emit <think> blocks');
    assert.ok(!joined.includes('secret thought'));
    assert.equal(streamed.source, 'ollama');
    assert.equal(streamed.isFallback, false);
    assert.equal(streamed.steps.length, 2);

    console.log('5) Express /api/tutor routes validate, ignore overrides, and stream SSE...');
    const origProvider = config.aiProvider;
    const origUrl = config.ollamaBaseUrl;
    const origModel = config.ollamaModel;
    (config as { aiProvider: string }).aiProvider = 'ollama';
    (config as { ollamaBaseUrl: string }).ollamaBaseUrl = mockOllama.baseUrl;
    (config as { ollamaModel: string }).ollamaModel = 'qwen3:4b';

    const app = createApp();
    const apiSrv = await new Promise<{ server: http.Server; baseUrl: string }>((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => {
        const addr = s.address() as { port: number };
        resolve({ server: s, baseUrl: `http://127.0.0.1:${addr.port}` });
      });
    });

    try {
      const statusResp = await fetch(`${apiSrv.baseUrl}/api/tutor/status`);
      assert.equal(statusResp.status, 200);
      const statusBody = (await statusResp.json()) as { state: string; modelName: string };
      assert.equal(statusBody.state, 'real_ai_connected');
      assert.equal(statusBody.modelName, 'qwen3:4b');
      assert.ok(!JSON.stringify(statusBody).includes('127.0.0.1'), 'Status must not leak internal URL');

      // Invalid payload rejected
      const badResp = await fetch(`${apiSrv.baseUrl}/api/tutor/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userMessage: '' }),
      });
      assert.equal(badResp.status, 400);

      // Client override fields (ollamaBaseUrl / model) ignored cleanly
      const overrideResp = await fetch(`${apiSrv.baseUrl}/api/tutor/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skillSlug: 'javascript',
          skillName: 'JavaScript',
          userMessage: 'Explain array vs object',
          ollamaBaseUrl: 'http://evil.example.com:9999',
          model: 'evil-model',
        }),
      });
      assert.equal(overrideResp.status, 200);
      const overrideData = (await overrideResp.json()) as { source: string; modelLabel: string };
      assert.equal(overrideData.source, 'ollama');
      assert.ok(overrideData.modelLabel.includes('qwen3:4b'));

      // Explicit Guided Lesson fallback is honestly labeled
      const guidedResp = await fetch(`${apiSrv.baseUrl}/api/tutor/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skillSlug: 'logical-reasoning',
          skillName: 'Logical Reasoning',
          userMessage: 'Explain ordering puzzles',
          useGuidedFallback: true,
        }),
      });
      assert.equal(guidedResp.status, 200);
      const guidedData = (await guidedResp.json()) as { isFallback: boolean; modelLabel: string };
      assert.equal(guidedData.isFallback, true);
      assert.ok(guidedData.modelLabel.includes('Not AI Generated'));

      // SSE stream route
      const sseResp = await fetch(`${apiSrv.baseUrl}/api/tutor/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skillSlug: 'python',
          skillName: 'Python',
          userMessage: 'Explain loops',
          stream: true,
        }),
      });
      assert.equal(sseResp.status, 200);
      assert.ok((sseResp.headers.get('content-type') ?? '').includes('text/event-stream'));
      const sseText = await sseResp.text();
      assert.ok(sseText.includes('event: token'));
      assert.ok(sseText.includes('event: done'));
    } finally {
      apiSrv.server.close();
      (config as { aiProvider: string }).aiProvider = origProvider;
      (config as { ollamaBaseUrl: string }).ollamaBaseUrl = origUrl;
      (config as { ollamaModel: string }).ollamaModel = origModel;
    }
  } finally {
    mockOllama.server.close();
  }

  console.log('ALL_OLLAMA_REAL_TUTOR_TESTS_PASSED');
}

run().catch((err) => {
  console.error('TEST_FAILED:', err);
  process.exit(1);
});
