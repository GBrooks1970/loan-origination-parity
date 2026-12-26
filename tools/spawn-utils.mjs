// Shell-free process helpers for local and CI test-suite runners (Workstream 4 / R-04).
// Avoids spawning through a command shell (Node DEP0190) on Windows by invoking npm-cli.js directly on process.execPath.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

/**
 * Resolves npm's JavaScript CLI entry (`npm-cli.js`) without needing a shell or `.cmd` shim.
 */
export function resolveNpmCliPath(env = process.env, execPath = process.execPath) {
    const fromEnv = env.npm_execpath;
    if (typeof fromEnv === 'string' && /\.(?:[cm]?js)$/i.test(fromEnv) && existsSync(fromEnv)) {
        return fromEnv;
    }
    const nodeDir = dirname(execPath);
    const candidates = [
        join(nodeDir, 'node_modules', 'npm', 'bin', 'npm-cli.js'),
        join(nodeDir, '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js'),
        join(nodeDir, '..', 'node_modules', 'npm', 'bin', 'npm-cli.js'),
    ];
    for (const candidate of candidates) {
        if (existsSync(candidate)) return candidate;
    }
    throw new Error(
        `Could not locate npm-cli.js alongside ${execPath} (checked: ${candidates.join(', ')})`,
    );
}

/**
 * Runs an npm CLI command directly via `process.execPath` (`shell: false`, zero DEP0190).
 */
export function runNpm(args, options = {}) {
    const npmCli = resolveNpmCliPath(options.env ?? process.env);
    return new Promise((resolve) => {
        const child = spawn(process.execPath, [npmCli, ...args], {
            stdio: 'inherit',
            ...options,
            shell: false,
        });
        child.on('error', (error) => {
            console.error(`Failed to launch npm (${args.join(' ')}): ${error.message}`);
            resolve(1);
        });
        child.on('exit', (code) => resolve(code ?? 1));
    });
}

/**
 * Wraps a spawned server ChildProcess so early exit/error events are captured before health polling starts.
 */
export function trackChild(child, name) {
    const state = {
        child,
        name,
        exited: false,
        code: null,
        signal: null,
        error: null,
    };
    const done = new Promise((resolve) => {
        child.once('error', (error) => {
            state.exited = true;
            state.error = error;
            resolve();
        });
        child.once('exit', (code, signal) => {
            state.exited = true;
            state.code = code;
            state.signal = signal;
            resolve();
        });
    });
    return {
        ...state,
        get exited() {
            return state.exited;
        },
        exitInfo() {
            if (state.error) return `spawn error: ${state.error.message}`;
            if (state.signal) return `signal ${state.signal}`;
            return `exit code ${state.code ?? 'unknown'}`;
        },
        done,
    };
}

/**
 * Polls `url` until `check(res)` returns true, aborting immediately if any tracked child exits early.
 */
export async function waitUntilHealthy(url, check, trackedChildren = [], timeoutMs = 30_000, pollMs = 200) {
    const deadline = Date.now() + timeoutMs;
    for (;;) {
        for (const tracked of trackedChildren) {
            if (tracked.exited) {
                throw new Error(
                    `Server "${tracked.name}" exited unexpectedly before ${url} became healthy (${tracked.exitInfo()})`,
                );
            }
        }
        try {
            const res = await fetch(url);
            if (res.ok && (await check(res))) return;
        } catch {
            // not listening yet
        }
        if (Date.now() > deadline) {
            throw new Error(`${url} did not become healthy within ${timeoutMs} ms`);
        }
        await new Promise((r) => setTimeout(r, pollMs));
    }
}

/**
 * Stops all tracked child processes cleanly, awaiting exit with a short force-kill fallback.
 */
export async function stopChildren(trackedChildren, graceMs = 3_000) {
    const alive = trackedChildren.filter((t) => !t.exited);
    if (alive.length === 0) return;
    for (const tracked of alive) {
        try {
            tracked.child.kill('SIGTERM');
        } catch {
            // already gone
        }
    }
    let timer;
    const grace = new Promise((resolve) => {
        timer = setTimeout(resolve, graceMs);
        timer.unref?.();
    });
    await Promise.race([Promise.all(alive.map((t) => t.done)), grace]);
    clearTimeout(timer);
    for (const tracked of alive) {
        if (!tracked.exited) {
            try {
                tracked.child.kill('SIGKILL');
            } catch {
                // already gone
            }
        }
    }
    let killTimer;
    const killGrace = new Promise((resolve) => {
        killTimer = setTimeout(resolve, 1_000);
        killTimer.unref?.();
    });
    await Promise.race([Promise.all(alive.map((t) => t.done)), killGrace]);
    clearTimeout(killTimer);
}

/**
 * Registers SIGINT and SIGTERM handlers to tear down spawned servers before exiting.
 */
export function installSignalHandlers(trackedChildren) {
    let stopping = false;
    const handle = (signal, exitCode) => {
        if (stopping) return;
        stopping = true;
        console.error(`Received ${signal}; stopping child servers…`);
        void stopChildren(trackedChildren).finally(() => process.exit(exitCode));
    };
    const onSigInt = () => handle('SIGINT', 130);
    const onSigTerm = () => handle('SIGTERM', 143);
    process.once('SIGINT', onSigInt);
    process.once('SIGTERM', onSigTerm);
    return () => {
        process.off('SIGINT', onSigInt);
        process.off('SIGTERM', onSigTerm);
    };
}
