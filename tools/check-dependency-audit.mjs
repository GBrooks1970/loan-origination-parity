#!/usr/bin/env node
// Fail-closed npm dependency audit evaluator (Workstream 1 / XPS-01 D6).
// Evaluates both production (`--omit=dev`) and full lockfile audits using `--package-lock-only --ignore-scripts --json`,
// or pre-captured JSON files supplied via `--prod-json` / `--full-json` for deterministic testing.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolveNpmCliPath } from './spawn-utils.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const SEVERITIES = ['critical', 'high', 'moderate', 'low'];

function parseArgs(argv) {
    const opts = {
        strictAll: false,
        outDir: join(root, 'target', 'audit'),
        prodJson: null,
        fullJson: null,
    };
    for (let i = 0; i < argv.length; i += 1) {
        const arg = argv[i];
        if (arg === '--strict-all') {
            opts.strictAll = true;
        } else if (arg === '--out') {
            opts.outDir = resolve(argv[++i] ?? '');
        } else if (arg === '--prod-json') {
            opts.prodJson = resolve(argv[++i] ?? '');
        } else if (arg === '--full-json') {
            opts.fullJson = resolve(argv[++i] ?? '');
        } else {
            throw new Error(`Unknown argument: ${arg}`);
        }
    }
    return opts;
}

function captureAuditJson(extraArgs) {
    const npmCli = resolveNpmCliPath();
    const args = ['audit', '--package-lock-only', ...extraArgs, '--ignore-scripts', '--json'];
    const res = spawnSync(process.execPath, [npmCli, ...args], {
        cwd: root,
        encoding: 'utf8',
        shell: false,
        maxBuffer: 32 * 1024 * 1024,
    });
    if (res.error) {
        return { raw: '', error: `failed to launch npm audit: ${res.error.message}`, exitCode: null };
    }
    return { raw: res.stdout ?? '', stderr: res.stderr ?? '', exitCode: res.status };
}

function readJsonInput(filePath, label) {
    if (!existsSync(filePath)) {
        return { raw: '', error: `${label} audit JSON file is missing: ${filePath}` };
    }
    try {
        return { raw: readFileSync(filePath, 'utf8'), error: null };
    } catch (error) {
        return { raw: '', error: `cannot read ${label} audit JSON (${error instanceof Error ? error.message : String(error)})` };
    }
}

/**
 * Validates raw npm audit JSON strictly (fail-closed) and extracts severity counts.
 */
export function parseAuditCounts(rawText, label) {
    if (typeof rawText !== 'string' || !rawText.trim()) {
        return { ok: false, error: `${label} audit output is empty` };
    }
    let data;
    try {
        data = JSON.parse(rawText);
    } catch (error) {
        return {
            ok: false,
            error: `${label} audit output is malformed JSON (${error instanceof Error ? error.message : String(error)})`,
        };
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return { ok: false, error: `${label} audit JSON root must be an object` };
    }
    if (data.error) {
        const summary = typeof data.error === 'object' ? data.error.summary ?? data.error.code ?? JSON.stringify(data.error) : String(data.error);
        return { ok: false, error: `${label} npm audit returned an error payload: ${summary}` };
    }
    const vulns = data.metadata?.vulnerabilities;
    if (!vulns || typeof vulns !== 'object') {
        return { ok: false, error: `${label} audit JSON is missing metadata.vulnerabilities` };
    }
    const counts = {};
    for (const severity of SEVERITIES) {
        const value = vulns[severity];
        if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
            return {
                ok: false,
                error: `${label} audit JSON has missing or non-numeric metadata.vulnerabilities.${severity}`,
            };
        }
        counts[severity] = value;
    }
    counts.total = typeof vulns.total === 'number' ? vulns.total : counts.critical + counts.high + counts.moderate + counts.low;
    const packages = Object.keys(data.vulnerabilities ?? {});
    return { ok: true, counts, packages };
}

/**
 * Evaluates both production and full audit reports against docs/dependency-audit-policy.md.
 */
export function evaluatePolicy(prodParsed, fullParsed, { strictAll = false } = {}) {
    const failures = [];
    if (!prodParsed.ok) {
        failures.push(prodParsed.error);
    } else {
        const prodTotal =
            prodParsed.counts.critical +
            prodParsed.counts.high +
            prodParsed.counts.moderate +
            prodParsed.counts.low;
        if (prodTotal > 0) {
            failures.push(
                `production vulnerabilities exceed policy limit of 0 (critical=${prodParsed.counts.critical}, high=${prodParsed.counts.high}, moderate=${prodParsed.counts.moderate}, low=${prodParsed.counts.low})`,
            );
        }
    }

    if (!fullParsed.ok) {
        failures.push(fullParsed.error);
    } else {
        if (fullParsed.counts.critical > 0 || fullParsed.counts.high > 0) {
            failures.push(
                `full lockfile critical/high vulnerabilities exceed policy limit of 0 (critical=${fullParsed.counts.critical}, high=${fullParsed.counts.high})`,
            );
        }
        if (strictAll && fullParsed.counts.moderate > 0) {
            failures.push(
                `full lockfile moderate vulnerabilities exceed --strict-all policy limit of 0 (moderate=${fullParsed.counts.moderate})`,
            );
        }
    }

    return { passed: failures.length === 0, failures };
}

function renderMarkdown(prodParsed, fullParsed, verdict, strictAll) {
    const row = (label, parsed) => {
        if (!parsed.ok) return `| ${label} | ERROR | — | — | — | — | ${parsed.error} |`;
        const c = parsed.counts;
        return `| ${label} | ${c.critical} | ${c.high} | ${c.moderate} | ${c.low} | ${c.total} | ${parsed.packages.length ? parsed.packages.join(', ') : 'none'} |`;
    };
    const lines = [
        '## Dependency audit summary',
        '',
        `- **Verdict:** ${verdict.passed ? 'PASS' : 'FAIL'}`,
        `- **Policy mode:** production \`0/0/0/0\`; full lockfile ${strictAll ? '`0` critical, `0` high, `0` moderate (`--strict-all`)' : '`0` critical, `0` high'}`,
        `- **Evaluated (UTC):** ${new Date().toISOString()}`,
        '',
        '| Scope | Critical | High | Moderate | Low | Total | Affected packages |',
        '|---|---:|---:|---:|---:|---:|---|',
        row('Production (`--omit=dev`)', prodParsed),
        row('Full lockfile', fullParsed),
    ];
    if (verdict.failures.length > 0) {
        lines.push('', '### Policy failures', '', ...verdict.failures.map((f) => `- ${f}`));
    }
    return `${lines.join('\n')}\n`;
}

function main(argv) {
    let opts;
    try {
        opts = parseArgs(argv);
    } catch (error) {
        console.error(`check-dependency-audit: ${error instanceof Error ? error.message : String(error)}`);
        process.exit(1);
    }

    const prodInput = opts.prodJson ? readJsonInput(opts.prodJson, 'production') : captureAuditJson(['--omit=dev']);
    const fullInput = opts.fullJson ? readJsonInput(opts.fullJson, 'full') : captureAuditJson([]);

    const prodParsed = prodInput.error ? { ok: false, error: prodInput.error } : parseAuditCounts(prodInput.raw, 'production');
    const fullParsed = fullInput.error ? { ok: false, error: fullInput.error } : parseAuditCounts(fullInput.raw, 'full');
    const verdict = evaluatePolicy(prodParsed, fullParsed, { strictAll: opts.strictAll });
    const summary = renderMarkdown(prodParsed, fullParsed, verdict, opts.strictAll);

    mkdirSync(opts.outDir, { recursive: true });
    writeFileSync(join(opts.outDir, 'prod-audit.json'), prodInput.raw || '');
    writeFileSync(join(opts.outDir, 'full-audit.json'), fullInput.raw || '');
    writeFileSync(join(opts.outDir, 'audit-summary.md'), summary);

    process.stdout.write(summary);
    if (!verdict.passed) {
        console.error(`\nDEPENDENCY AUDIT FAIL\n- ${verdict.failures.join('\n- ')}`);
        process.exit(1);
    }
    console.log('\nDEPENDENCY AUDIT PASS');
    process.exit(0);
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href.toLowerCase() === import.meta.url.toLowerCase();
if (isMain) {
    main(process.argv.slice(2));
}
