#!/usr/bin/env node
// Cross-platform launcher for the Phase 0 expected-value oracle and its 6 unit tests (PR #32).
// Avoids hardcoding `python3`, which fails on Windows when the Microsoft Store alias is enabled.
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function probePython(candidate) {
    const res = spawnSync(candidate, ['--version'], {
        shell: false,
        encoding: 'utf8',
    });
    if (res.error || res.status !== 0) return false;
    const versionText = `${res.stdout ?? ''}\n${res.stderr ?? ''}`;
    return /^Python 3\./m.test(versionText);
}

/**
 * Resolves a working Python 3 executable without a shell.
 * If `env.PYTHON` is explicitly provided, fails closed if it is not a runnable Python 3 binary.
 */
export function resolvePythonExecutable(env = process.env) {
    const override = env.PYTHON?.trim();
    if (override) {
        if (probePython(override)) return override;
        throw new Error(`Invalid PYTHON override "${override}": executable did not report Python 3.x`);
    }
    for (const candidate of ['python3', 'python']) {
        if (probePython(candidate)) return candidate;
    }
    throw new Error('Could not find a working Python 3 executable (tried python3, python; set PYTHON to override)');
}

function runPythonStep(python, args) {
    const res = spawnSync(python, ['-B', ...args], {
        cwd: root,
        shell: false,
        encoding: 'utf8',
    });
    if (res.stdout) process.stdout.write(res.stdout);
    if (res.stderr) process.stderr.write(res.stderr);
    if (res.error) {
        console.error(`run-oracle: failed to launch ${python}: ${res.error.message}`);
        return 1;
    }
    const combined = `${res.stdout ?? ''}\n${res.stderr ?? ''}`;
    if (res.status !== 0 && /ZoneInfoNotFoundError|No module named ['"]gherkin['"]/.test(combined)) {
        console.error('run-oracle: install oracle Python dependencies with: pip install gherkin-official==42.0.1 tzdata');
    }
    return res.status ?? 1;
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href.toLowerCase() === import.meta.url.toLowerCase();
if (isMain) {
    let python;
    try {
        python = resolvePythonExecutable(process.env);
    } catch (error) {
        console.error(`run-oracle: ${error instanceof Error ? error.message : String(error)}`);
        process.exit(1);
    }
    const unittestStatus = runPythonStep(python, ['-m', 'unittest', 'discover', '-s', 'tools/tests', '-p', 'test_*.py']);
    if (unittestStatus !== 0) process.exit(unittestStatus);
    const oracleStatus = runPythonStep(python, ['tools/check-expected-values.py']);
    process.exit(oracleStatus);
}
