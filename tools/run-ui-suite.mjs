#!/usr/bin/env node
// Builds domain-core, the Node service and a UI, starts the service in test mode and the UI's
// same-origin server, runs the harness against that UI surface, then stops both cleanly.
// Usage: node tools/run-ui-suite.mjs <angular|nextjs> [-- <cucumber arguments>]
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { installSignalHandlers, runNpm, stopChildren, trackChild, waitUntilHealthy } from './spawn-utils.mjs';

const require = createRequire(import.meta.url);

const surface = process.argv[2] ?? 'angular';
const UIS = {
    angular: {
        workspace: '@lop/demoapp002-angular-spa',
        build: 'build:test',
        port: '4200',
        start: (port) => [process.execPath, ['demo-apps/demoapp002-angular-spa/server.mjs'], { PORT: port }],
        ready: { path: '/', text: '<lop-root' },
    },
    // Test mode is a runtime switch for Next.js (fixture sign-in, namespaces), so the build is the production build.
    nextjs: {
        workspace: '@lop/demoapp003-nextjs-bff',
        build: 'build',
        port: '3000',
        // Next's own binary, not `npm run start`, so stopping the child stops the server.
        start: (port) => [
            process.execPath,
            [require.resolve('next/dist/bin/next'), 'start', 'demo-apps/demoapp003-nextjs-bff', '-p', port, '-H', '127.0.0.1'],
            { LOP_TEST_MODE: '1' },
        ],
        ready: { path: '/sign-in', text: '<h1>Sign in</h1>' },
    },
};
const ui = UIS[surface];
if (!ui) {
    console.error(`Unknown UI surface ${surface}`);
    process.exit(2);
}

const apiPort = process.env.API_PORT ?? '8000';
const uiPort = process.env.UI_PORT ?? ui.port;
const token = process.env.TEST_CONTROL_TOKEN ?? 'local-test-token';
const apiUrl = `http://127.0.0.1:${apiPort}`;
const uiUrl = `http://127.0.0.1:${uiPort}`;

for (const [workspace, script] of [
    ['@lop/domain-core', 'build'],
    ['@lop/demoapp001-node-service', 'build'],
    [ui.workspace, ui.build],
]) {
    const code = await runNpm(['run', script, '-w', workspace]);
    if (code !== 0) process.exit(code);
}

const [uiCommand, uiArgs, uiEnv] = ui.start(uiPort);
const children = [
    trackChild(
        spawn(process.execPath, ['demo-apps/demoapp001-node-service/dist/server.js'], {
            stdio: 'inherit',
            shell: false,
            env: { ...process.env, APP_MODE: 'test', TEST_CONTROL_TOKEN: token, PORT: apiPort },
        }),
        'demoapp001-node-service',
    ),
    trackChild(
        spawn(uiCommand, uiArgs, {
            stdio: 'inherit',
            shell: false,
            env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', LOP_API_URL: apiUrl, ...uiEnv },
        }),
        ui.workspace,
    ),
];
const removeSignals = installSignalHandlers(children);

let exitCode = 1;
try {
    await waitUntilHealthy(`${apiUrl}/health`, async (res) => (await res.json()).testMode === true, children);
    await waitUntilHealthy(`${uiUrl}${ui.ready.path}`, async (res) => (await res.text()).includes(ui.ready.text), children);

    // Anything after `--` is passed to Cucumber, e.g. `-- --name "Debt service ratio"`.
    const passThrough = process.argv.includes('--') ? process.argv.slice(process.argv.indexOf('--') + 1) : [];
    exitCode = await runNpm(
        ['run', `test:${surface}`, '-w', '@lop/harness-serenity', ...(passThrough.length ? ['--', ...passThrough] : [])],
        {
            env: { ...process.env, LOP_API_URL: apiUrl, LOP_UI_URL: uiUrl, TEST_CONTROL_TOKEN: token },
        },
    );
} catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    exitCode = 1;
} finally {
    removeSignals();
    await stopChildren(children);
}
process.exit(exitCode);
