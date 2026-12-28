import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PLUGIN_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'rakha-studio-os-test-'));

function runHook(stdinText) {
  const res = spawnSync('node', ['./scripts/studio-hooks.mjs'], {
    cwd: PLUGIN_DIR,
    input: stdinText,
    encoding: 'utf8',
    timeout: 4000
  });
  assert.equal(res.status, 0, `Expected exit 0, got ${res.status}, stderr=${res.stderr}`);
  return JSON.parse(res.stdout.trim());
}

try {
  const artDir = path.join(tmpRoot, 'artifacts');
  fs.mkdirSync(artDir, { recursive: true });

  const wsWithState = path.join(tmpRoot, 'ws-with-state');
  fs.mkdirSync(wsWithState, { recursive: true });
  fs.writeFileSync(path.join(wsWithState, 'PROJECT_STATE.md'), '# State\n', 'utf8');

  const wsWithAgents = path.join(tmpRoot, 'ws-with-agents');
  fs.mkdirSync(wsWithAgents, { recursive: true });
  fs.writeFileSync(path.join(wsWithAgents, 'PROJECT_STATE.md'), '# State\n', 'utf8');
  fs.writeFileSync(path.join(wsWithAgents, 'AGENTS.md'), 'Read @PROJECT_STATE.md on Turn 1.\n', 'utf8');

  const wsWithHub = path.join(tmpRoot, 'ws-with-hub');
  fs.mkdirSync(wsWithHub, { recursive: true });
  fs.writeFileSync(path.join(wsWithHub, 'STUDIO_PROJECT_HUB.md'), '# Hub\n', 'utf8');

  const subTranscript = path.join(tmpRoot, 'subagent.jsonl');
  fs.writeFileSync(
    subTranscript,
    JSON.stringify({ step_index: 0, source: 'SYSTEM', type: 'SYSTEM_MESSAGE', content: 'sub' }) + '\n',
    'utf8'
  );

  // 1. Subagent via rootConversationId !== conversationId -> {}
  const t1 = runHook(
    JSON.stringify({
      hookEventName: 'PreInvocation',
      conversationId: 'sub-123',
      rootConversationId: 'root-999',
      invocationNum: 0,
      workspacePaths: [wsWithState],
      artifactDirectoryPath: artDir
    })
  );
  assert.deepEqual(t1, {}, 'Test 1 failed: subagent root!=conv must return {}');
  console.log('PASS 1/10: Subagent excluded via rootConversationId !== conversationId');

  // 2. Subagent fallback via transcript step-0 source === SYSTEM -> {}
  const t2 = runHook(
    JSON.stringify({
      hookEventName: 'SessionStart',
      conversationId: 'sub-456',
      transcriptPath: subTranscript,
      workspacePaths: [wsWithState],
      artifactDirectoryPath: artDir
    })
  );
  assert.deepEqual(t2, {}, 'Test 2 failed: subagent fallback step-0 SYSTEM must return {}');
  console.log('PASS 2/10: Subagent excluded via step-0 source fallback');

  // 3. SessionStart detects unreferenced PROJECT_STATE.md
  const t3 = runHook(
    JSON.stringify({
      hookEventName: 'SessionStart',
      conversationId: 'main-100',
      rootConversationId: 'main-100',
      workspacePaths: [wsWithState],
      artifactDirectoryPath: artDir
    })
  );
  assert.equal(t3.injectSteps?.length, 1);
  assert.match(t3.injectSteps[0].systemMessage.systemMessage, /PROJECT_STATE\.md/);
  console.log('PASS 3/10: SessionStart detects unreferenced PROJECT_STATE.md');

  // 4. SessionStart stays silent when AGENTS.md already points to PROJECT_STATE.md
  const t4 = runHook(
    JSON.stringify({
      hookEventName: 'SessionStart',
      conversationId: 'main-agents',
      rootConversationId: 'main-agents',
      workspacePaths: [wsWithAgents],
      artifactDirectoryPath: artDir
    })
  );
  assert.deepEqual(t4, {}, 'Test 4 failed: referenced PROJECT_STATE.md must not duplicate reminder');
  console.log('PASS 4/10: SessionStart skips duplicate when AGENTS.md references PROJECT_STATE.md');

  // 5. SessionStart dynamically detects *_PROJECT_HUB.md without hardcoded names
  const t5 = runHook(
    JSON.stringify({
      hookEventName: 'SessionStart',
      conversationId: 'main-hub',
      rootConversationId: 'main-hub',
      workspacePaths: [wsWithHub],
      artifactDirectoryPath: artDir
    })
  );
  assert.equal(t5.injectSteps?.length, 1);
  assert.match(t5.injectSteps[0].systemMessage.systemMessage, /STUDIO_PROJECT_HUB\.md/);
  console.log('PASS 5/10: SessionStart dynamically detects *_PROJECT_HUB.md');

  // 6. PreInvocation invocationNum !== 0 at 450K -> {}
  const txPath = path.join(tmpRoot, 'tx-telemetry.jsonl');
  const writeLines = (lines) =>
    fs.writeFileSync(txPath, lines.map((o) => JSON.stringify(o)).join('\n') + '\n', 'utf8');

  writeLines([
    { step_index: 0, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>start</USER_REQUEST>' },
    { step_index: 1, type: 'PLANNER_RESPONSE', input_tokens: 50_000, cache_read_tokens: 400_000 }
  ]);
  const t6 = runHook(
    JSON.stringify({
      hookEventName: 'PreInvocation',
      conversationId: 'conv-t6',
      invocationNum: 1,
      transcriptPath: txPath,
      artifactDirectoryPath: artDir
    })
  );
  assert.deepEqual(t6, {}, 'Test 6 failed: invocationNum !== 0 must return {}');
  console.log('PASS 6/10: PreInvocation ignores non-zero invocationNum');

  // 7. PreInvocation below 350K -> {}
  writeLines([
    { step_index: 0, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>start</USER_REQUEST>' },
    { step_index: 1, type: 'PLANNER_RESPONSE', input_tokens: 30_000, cache_read_tokens: 150_000 }
  ]);
  const t7 = runHook(
    JSON.stringify({
      hookEventName: 'PreInvocation',
      conversationId: 'conv-t7',
      invocationNum: 0,
      transcriptPath: txPath,
      artifactDirectoryPath: artDir
    })
  );
  assert.deepEqual(t7, {}, 'Test 7 failed: 180K must not fire telemetry alert');
  console.log('PASS 7/10: PreInvocation stays silent below 350K (180K)');

  // 8. 368K fires warn once -> 375K debounces -> CHECKPOINT resets -> 360K fires -> 440K fires high
  writeLines([
    { step_index: 0, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>start</USER_REQUEST>' },
    { step_index: 1, type: 'PLANNER_RESPONSE', input_tokens: 18_000, cache_read_tokens: 350_000 }
  ]);
  const t8a = runHook(
    JSON.stringify({
      hookEventName: 'PreInvocation',
      conversationId: 'conv-t8',
      invocationNum: 0,
      transcriptPath: txPath,
      artifactDirectoryPath: artDir
    })
  );
  assert.match(t8a.injectSteps?.[0]?.systemMessage?.systemMessage || '', /368K.*74%/);
  assert.match(t8a.injectSteps?.[0]?.systemMessage?.metadata?.user_markdown || '', /368K.*74%/);

  writeLines([
    { step_index: 0, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>start</USER_REQUEST>' },
    { step_index: 1, type: 'PLANNER_RESPONSE', input_tokens: 25_000, cache_read_tokens: 350_000 }
  ]);
  const t8b = runHook(
    JSON.stringify({
      hookEventName: 'PreInvocation',
      conversationId: 'conv-t8',
      invocationNum: 0,
      transcriptPath: txPath,
      artifactDirectoryPath: artDir
    })
  );
  assert.deepEqual(t8b, {}, 'Test 8b failed: 375K in same bucket should debounce');

  writeLines([
    { step_index: 0, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>start</USER_REQUEST>' },
    { step_index: 1, type: 'PLANNER_RESPONSE', input_tokens: 25_000, cache_read_tokens: 350_000 },
    { step_index: 2, type: 'CHECKPOINT' },
    { step_index: 3, type: 'PLANNER_RESPONSE', input_tokens: 10_000, cache_read_tokens: 350_000 }
  ]);
  const t8c = runHook(
    JSON.stringify({
      hookEventName: 'PreInvocation',
      conversationId: 'conv-t8',
      invocationNum: 0,
      transcriptPath: txPath,
      artifactDirectoryPath: artDir
    })
  );
  assert.match(t8c.injectSteps?.[0]?.systemMessage?.systemMessage || '', /360K.*72%/);

  writeLines([
    { step_index: 0, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>start</USER_REQUEST>' },
    { step_index: 1, type: 'PLANNER_RESPONSE', input_tokens: 25_000, cache_read_tokens: 350_000 },
    { step_index: 2, type: 'CHECKPOINT' },
    { step_index: 3, type: 'PLANNER_RESPONSE', input_tokens: 40_000, cache_read_tokens: 400_000 }
  ]);
  const t8d = runHook(
    JSON.stringify({
      hookEventName: 'PreInvocation',
      conversationId: 'conv-t8',
      invocationNum: 0,
      transcriptPath: txPath,
      artifactDirectoryPath: artDir
    })
  );
  assert.match(t8d.injectSteps?.[0]?.systemMessage?.systemMessage || '', /440K.*88%/);
  console.log('PASS 8/10: Telemetry warn (368K), debounce (375K), CHECKPOINT reset (360K), and high tier (440K)');

  // 9. Micro-turn streak at 280K ignores approvals & slash commands, unwraps XML, debounces
  const txMicro = path.join(tmpRoot, 'tx-micro.jsonl');
  fs.writeFileSync(
    txMicro,
    [
      { step_index: 0, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>gas</USER_REQUEST>\n<ADDITIONAL_METADATA>metadata padding....................................................................................................................</ADDITIONAL_METADATA>' },
      { step_index: 1, type: 'PLANNER_RESPONSE', input_tokens: 20_000, cache_read_tokens: 260_000 },
      { step_index: 2, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>1A 2B</USER_REQUEST>' }
    ]
      .map((o) => JSON.stringify(o))
      .join('\n') + '\n',
    'utf8'
  );
  const t9a = runHook(
    JSON.stringify({
      hookEventName: 'PreInvocation',
      conversationId: 'conv-t9a',
      invocationNum: 0,
      transcriptPath: txMicro,
      lastUserInput: '<USER_REQUEST>/compact</USER_REQUEST>',
      artifactDirectoryPath: artDir
    })
  );
  assert.deepEqual(t9a, {}, 'Test 9a failed: approvals & slash commands must not trigger micro-turn tip');

  fs.writeFileSync(
    txMicro,
    [
      { step_index: 0, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>change accent color</USER_REQUEST>\n<ADDITIONAL_METADATA>metadata padding....................................................................................................................</ADDITIONAL_METADATA>' },
      { step_index: 1, type: 'PLANNER_RESPONSE', input_tokens: 20_000, cache_read_tokens: 260_000 }
    ]
      .map((o) => JSON.stringify(o))
      .join('\n') + '\n',
    'utf8'
  );
  const t9b = runHook(
    JSON.stringify({
      hookEventName: 'PreInvocation',
      conversationId: 'conv-t9b',
      invocationNum: 0,
      transcriptPath: txMicro,
      lastUserInput: '<USER_REQUEST>shift left 8px</USER_REQUEST>',
      artifactDirectoryPath: artDir
    })
  );
  assert.equal(t9b.injectSteps?.length, 1);
  assert.equal(t9b.injectSteps[0].systemMessage.systemMessage, '');
  assert.match(t9b.injectSteps[0].systemMessage.metadata.user_markdown, /Tip Hemat Kuota.*280K/);

  fs.appendFileSync(
    txMicro,
    JSON.stringify({ step_index: 2, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>shift left 8px</USER_REQUEST>' }) + '\n',
    'utf8'
  );
  const t9c = runHook(
    JSON.stringify({
      hookEventName: 'PreInvocation',
      conversationId: 'conv-t9b',
      invocationNum: 0,
      transcriptPath: txMicro,
      lastUserInput: '<USER_REQUEST>make it smaller</USER_REQUEST>',
      artifactDirectoryPath: artDir
    })
  );
  assert.deepEqual(t9c, {}, 'Test 9c failed: consecutive micro-turn tip must debounce');
  console.log('PASS 9/10: Micro-turn streak ignores approvals/slash, unwraps XML, emits 0-model-tok tip, debounces');

  // 10. Malformed stdin fails open AND spawn-handoff.mjs --help exits 0 cleanly
  const t10 = runHook('{invalid json payload');
  assert.deepEqual(t10, {}, 'Test 10a failed: malformed stdin must emit {}');
  const helpRes = spawnSync('node', ['./scripts/spawn-handoff.mjs', '--help'], {
    cwd: PLUGIN_DIR,
    encoding: 'utf8',
    timeout: 4000
  });
  assert.equal(helpRes.status, 0, `Expected exit 0 from --help, got ${helpRes.status}`);
  assert.match(helpRes.stdout, /Usage:/);
  assert.match(helpRes.stdout, /--project-id/);
  console.log('PASS 10/10: Malformed stdin fails open & spawn-handoff.mjs --help exits 0 (incl. --project-id)');

  console.log('\nALL 10 TESTS PASSED!');
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}
