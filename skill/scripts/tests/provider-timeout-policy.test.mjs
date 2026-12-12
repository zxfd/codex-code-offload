import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { runProviderFallback } from '../web-provider-runner.mjs';
import { confirmedAssistantResponseMetadata } from '../provider-response.mjs';
import { waitForAssistantAnswer } from '../provider-utils.mjs';

async function runWithTimeout(timeoutMs) {
  const root = mkdtempSync(join(tmpdir(), 'codex-timeout-policy-'));
  const promptDir = mkdtempSync(join(tmpdir(), 'codex-web-reasoning-prompt-'));
  const promptPath = join(promptDir, 'prompt.txt');
  const configPath = join(root, 'providers.json');
  const stateDir = join(root, 'state');
  writeFileSync(promptPath, 'timeout policy test');
  writeFileSync(configPath, JSON.stringify({
    version: 3,
    routes: {
      text: { priority: ['test-provider'], local_fallback: true },
      multimodal: { priority: ['test-provider'], local_fallback: true },
    },
    providers: {
      'test-provider': {
        adapter: 'qwen-web',
        url: 'https://example.test/',
        target: { models: ['primary', 'fallback'] },
      },
    },
  }));
  let observedTimeoutMs;
  const tab = { async close() {}, playwright: {} };
  const adapter = {
    async run(options) {
      observedTimeoutMs = options.timeoutMs;
      return { provider: 'test', ...confirmedAssistantResponseMetadata(), answer: 'OK' };
    },
    async archiveConversation() {
      return { action: 'archive', confirmed: true, verification: 'test' };
    },
  };
  try {
    await runProviderFallback({
      browser: { tabs: { new: async () => tab } },
      browserChannel: 'chrome',
      promptPath,
      role: 'test',
      configPath,
      stateDir,
      adapterLoader: async () => adapter,
      ...(timeoutMs === undefined ? {} : { timeoutMs }),
    });
    return observedTimeoutMs;
  } finally {
    rmSync(root, { recursive: true, force: true });
    rmSync(promptDir, { recursive: true, force: true });
  }
}

test('runner uses 180 seconds by default', async () => {
  assert.equal(await runWithTimeout(), 180_000);
});

test('runner preserves an explicit longer answer budget', async () => {
  assert.equal(await runWithTimeout(1_200_000), 1_200_000);
});

function visibleLocator(isVisible) {
  const locator = {
    async count() { return 1; },
    first() { return locator; },
    isVisible,
  };
  return locator;
}

test('answer may first appear after the base deadline while generation is still visible', async () => {
  let answerChecks = 0;
  let stopChecks = 0;
  const answer = visibleLocator(async () => {
    answerChecks += 1;
    return answerChecks >= 2;
  });
  answer.innerText = async () => 'COMPLETE';
  const stop = visibleLocator(async () => {
    stopChecks += 1;
    return stopChecks === 2;
  });

  assert.equal(await waitForAssistantAnswer({
    answer,
    stopButtons: [stop],
    timeoutMs: 5,
    generationTimeoutMs: 2_500,
  }), 'COMPLETE');
});

test('answer wait fails at the base deadline without an answer or generation evidence', async () => {
  await assert.rejects(
    waitForAssistantAnswer({
      answer: visibleLocator(async () => false),
      stopButtons: [visibleLocator(async () => false)],
      timeoutMs: 5,
      generationTimeoutMs: 2_500,
    }),
    /did not become visible before timeout/,
  );
});
