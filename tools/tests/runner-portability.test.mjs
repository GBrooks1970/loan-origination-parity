// Unit and negative-control tests for shell-free suite runners, cross-platform oracle launcher,
// and empty-input timings safety (Workstream 4 / R-04).
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { assertSafeSubpath } from '../report-paths.mjs';
import { resolvePythonExecutable } from '../run-oracle.mjs';
import { resolveNpmCliPath, stopChildren, trackChild, waitUntilHealthy } from '../spawn-utils.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));

describe('spawn-utils.mjs — shell-free npm invocation & server lifecycle', () => {
    it('resolves npm-cli.js and executes npm --version with shell: false and zero DEP0190 warnings', () => {
        const npmCli = resolveNpmCliPath();
        assert.equal(existsSync(npmCli), true);
        assert.match(npmCli, /\.(?:[cm]?js)$/i);

        const res = spawnSync(process.execPath, [npmCli, '--version'], {
            encoding: 'utf8',
            shell: false,
        });
        assert.equal(res.error, undefined);
        assert.equal(res.status, 0);
        assert.match(res.stdout.trim(), /^\d+\.\d+\.\d+/);
        assert.equal(res.stderr.includes('DEP0190'), false, `Unexpected DEP0190 warning:\n${res.stderr}`);
    });

    it('preserves argument boundaries containing spaces, quotes, and shell metacharacters without DEP0190', () => {
        const tempDir = mkdtempSync(join(tmpdir(), 'lop-shell-free-'));
        try {
            const echoScript = join(tempDir, 'echo.mjs');
            writeFileSync(echoScript, 'console.log(JSON.stringify(process.argv.slice(2)));\n');
            const trickyArg = 'Debt service ratio | "quoted" & check';
            const res = spawnSync(process.execPath, [echoScript, '--name', trickyArg], {
                encoding: 'utf8',
                shell: false,
            });
            assert.equal(res.status, 0);
            assert.deepEqual(JSON.parse(res.stdout.trim()), ['--name', trickyArg]);
            assert.equal(res.stderr.includes('DEP0190'), false);
        } finally {
            assertSafeSubpath(tmpdir(), tempDir);
            rmSync(tempDir, { recursive: true, force: true });
        }
    });

    it('waitUntilHealthy aborts immediately when a tracked child server exits early', async () => {
        const child = trackChild(
            spawn(process.execPath, ['-e', 'process.exit(42)'], { stdio: 'ignore', shell: false }),
            'failing-server',
        );
        const started = Date.now();
        await assert.rejects(
            () => waitUntilHealthy('http://127.0.0.1:1/health', async () => true, [child], 30_000, 50),
            /Server "failing-server" exited unexpectedly.*exit code 42/,
        );
        const elapsedMs = Date.now() - started;
        assert.ok(elapsedMs < 5_000, `Expected immediate abort on child exit, took ${elapsedMs} ms`);
    });

    it('stopChildren cleanly terminates running child processes and awaits exit', async () => {
        const child = trackChild(
            spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore', shell: false }),
            'idle-server',
        );
        assert.equal(child.exited, false);
        await stopChildren([child], 2_000);
        assert.equal(child.exited, true);
    });

    it('run-api-suite.mjs and run-ui-suite.mjs contain no shell: true / win32 shell branching', () => {
        for (const rel of ['tools/run-api-suite.mjs', 'tools/run-ui-suite.mjs', 'tools/spawn-utils.mjs']) {
            const text = readFileSync(join(root, rel), 'utf8');
            assert.equal(/shell\s*:\s*(?:true|process\.platform)/.test(text), false, `Found forbidden shell option in ${rel}`);
        }
    });
});

describe('run-oracle.mjs — cross-platform Python resolution & fail-closed override', () => {
    it('fails closed when PYTHON points to a non-existent executable', () => {
        assert.throws(
            () => resolvePythonExecutable({ PYTHON: '/nonexistent-python-binary-for-lop-test' }),
            /Invalid PYTHON override/,
        );

        const res = spawnSync(process.execPath, [join(root, 'tools/run-oracle.mjs')], {
            cwd: root,
            encoding: 'utf8',
            shell: false,
            env: { ...process.env, PYTHON: '/nonexistent-python-binary-for-lop-test' },
        });
        assert.equal(res.status, 1);
        assert.match(res.stderr, /Invalid PYTHON override/);
        assert.equal(res.stderr.includes('DEP0190'), false);
    });
});

describe('report-timings.mjs — empty NDJSON safety', () => {
    it('emits null metrics rather than NaN when a report has zero completed scenarios', () => {
        const tempDir = mkdtempSync(join(tmpdir(), 'lop-empty-timings-'));
        try {
            writeFileSync(join(tempDir, 'core.ndjson'), '');
            const res = spawnSync(process.execPath, [join(root, 'tools/report-timings.mjs')], {
                cwd: root,
                encoding: 'utf8',
                shell: false,
                env: { ...process.env, TIMINGS_REPORTS_DIR: tempDir },
            });
            assert.equal(res.status, 0, res.stderr);
            assert.equal(res.stdout.includes('NaN'), false, `Unexpected NaN in output:\n${res.stdout}`);
            const summary = JSON.parse(readFileSync(join(tempDir, 'timings-summary.json'), 'utf8'));
            assert.equal(summary.length, 1);
            assert.deepEqual(summary[0], {
                surface: 'core',
                scenarios: 0,
                suiteSeconds: null,
                scenarioP50Ms: null,
                scenarioP95Ms: null,
                scenarioMaxMs: null,
                setupP50Ms: null,
                setupP95Ms: null,
            });
        } finally {
            assertSafeSubpath(tmpdir(), tempDir);
            rmSync(tempDir, { recursive: true, force: true });
        }
    });
});
