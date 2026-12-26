#!/usr/bin/env node
// Builds and starts the Node service in test mode, waits for /health, runs the harness
// against the API surface, then stops the service cleanly. Exit code is the harness's.
import { spawn } from 'node:child_process';
import { installSignalHandlers, runNpm, stopChildren, trackChild, waitUntilHealthy } from './spawn-utils.mjs';

const port = process.env.PORT ?? '8000';
const token = process.env.TEST_CONTROL_TOKEN ?? 'local-test-token';
const baseUrl = `http://127.0.0.1:${port}`;

for (const workspace of ['@lop/domain-core', '@lop/demoapp001-node-service']) {
    const code = await runNpm(['run', 'build', '-w', workspace]);
    if (code !== 0) process.exit(code);
}

const service = trackChild(
    spawn(process.execPath, ['demo-apps/demoapp001-node-service/dist/server.js'], {
        stdio: 'inherit',
        shell: false,
        env: { ...process.env, APP_MODE: 'test', TEST_CONTROL_TOKEN: token, PORT: port },
    }),
    'demoapp001-node-service',
);
const children = [service];
const removeSignals = installSignalHandlers(children);

let exitCode = 1;
try {
    await waitUntilHealthy(`${baseUrl}/health`, async (res) => (await res.json()).testMode === true, children);
    exitCode = await runNpm(['run', 'test:api', '-w', '@lop/harness-serenity'], {
        env: { ...process.env, LOP_API_URL: baseUrl, TEST_CONTROL_TOKEN: token },
    });
} catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    exitCode = 1;
} finally {
    removeSignals();
    await stopChildren(children);
}
process.exit(exitCode);
