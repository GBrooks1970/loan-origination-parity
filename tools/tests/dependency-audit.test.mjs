// Unit and fail-closed negative-control tests for tools/check-dependency-audit.mjs (WS1 / XPS-01 D6).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { assertSafeSubpath } from '../report-paths.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const script = join(root, 'tools/check-dependency-audit.mjs');

function reportJson({ critical = 0, high = 0, moderate = 0, low = 0, packages = [] } = {}) {
    const total = critical + high + moderate + low;
    const vulnerabilities = Object.fromEntries(packages.map((name) => [name, { name }]));
    return JSON.stringify({
        auditReportVersion: 2,
        vulnerabilities,
        metadata: {
            vulnerabilities: { info: 0, low, moderate, high, critical, total },
        },
    });
}

function runEvaluator({ prodContent, fullContent, missingProd = false, strictAll = false }) {
    const tempDir = mkdtempSync(join(tmpdir(), 'lop-audit-eval-'));
    const prodPath = join(tempDir, 'prod.json');
    const fullPath = join(tempDir, 'full.json');
    const outDir = join(tempDir, 'out');
    try {
        if (!missingProd) writeFileSync(prodPath, prodContent);
        writeFileSync(fullPath, fullContent);
        const args = [script, '--prod-json', prodPath, '--full-json', fullPath, '--out', outDir];
        if (strictAll) args.push('--strict-all');
        const res = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', shell: false });
        const summaryPath = join(outDir, 'audit-summary.md');
        const summary = existsSync(summaryPath) ? readFileSync(summaryPath, 'utf8') : '';
        return { status: res.status, stdout: res.stdout, stderr: res.stderr, summary };
    } finally {
        assertSafeSubpath(tmpdir(), tempDir);
        rmSync(tempDir, { recursive: true, force: true });
    }
}

describe('check-dependency-audit.mjs — fail-closed policy & negative controls', () => {
    it('exits 0 on clean 0/0/0/0 production and full audit reports and writes audit-summary.md', () => {
        const res = runEvaluator({
            prodContent: reportJson(),
            fullContent: reportJson(),
            strictAll: true,
        });
        assert.equal(res.status, 0, res.stderr);
        assert.match(res.stdout, /DEPENDENCY AUDIT PASS/);
        assert.match(res.summary, /\*\*Verdict:\*\* PASS/);
    });

    it('fails closed on a missing audit JSON file', () => {
        const res = runEvaluator({
            missingProd: true,
            fullContent: reportJson(),
            strictAll: true,
        });
        assert.equal(res.status, 1);
        assert.match(res.stderr, /DEPENDENCY AUDIT FAIL/);
        assert.match(res.stderr, /missing/);
    });

    it('fails closed on empty and malformed JSON payloads', () => {
        const emptyRes = runEvaluator({
            prodContent: '   \n',
            fullContent: reportJson(),
            strictAll: true,
        });
        assert.equal(emptyRes.status, 1);
        assert.match(emptyRes.stderr, /production audit output is empty/);

        const malformedRes = runEvaluator({
            prodContent: reportJson(),
            fullContent: '{truncated json',
            strictAll: true,
        });
        assert.equal(malformedRes.status, 1);
        assert.match(malformedRes.stderr, /full audit output is malformed JSON/);
    });

    it('fails closed when metadata.vulnerabilities or severity fields are missing or npm returns an error payload', () => {
        const missingMeta = runEvaluator({
            prodContent: JSON.stringify({ auditReportVersion: 2 }),
            fullContent: reportJson(),
            strictAll: true,
        });
        assert.equal(missingMeta.status, 1);
        assert.match(missingMeta.stderr, /missing metadata\.vulnerabilities/);

        const nonNumeric = runEvaluator({
            prodContent: reportJson(),
            fullContent: JSON.stringify({ metadata: { vulnerabilities: { critical: 0, high: 'none', moderate: 0, low: 0 } } }),
            strictAll: true,
        });
        assert.equal(nonNumeric.status, 1);
        assert.match(nonNumeric.stderr, /missing or non-numeric metadata\.vulnerabilities\.high/);

        const registryError = runEvaluator({
            prodContent: JSON.stringify({ error: { code: 'ENOTFOUND', summary: 'registry unavailable' } }),
            fullContent: reportJson(),
            strictAll: true,
        });
        assert.equal(registryError.status, 1);
        assert.match(registryError.stderr, /error payload.*registry unavailable/);
    });

    it('fails closed when production reports any moderate or low vulnerability', () => {
        const prodMod = runEvaluator({
            prodContent: reportJson({ moderate: 1, packages: ['semver'] }),
            fullContent: reportJson({ moderate: 1, packages: ['semver'] }),
            strictAll: false,
        });
        assert.equal(prodMod.status, 1);
        assert.match(prodMod.stderr, /production vulnerabilities exceed policy limit of 0/);
    });

    it('fails closed when full lockfile reports high or critical vulnerabilities', () => {
        const fullHigh = runEvaluator({
            prodContent: reportJson(),
            fullContent: reportJson({ high: 1, packages: ['axios'] }),
            strictAll: false,
        });
        assert.equal(fullHigh.status, 1);
        assert.match(fullHigh.stderr, /full lockfile critical\/high vulnerabilities exceed policy limit of 0/);

        const fullCritical = runEvaluator({
            prodContent: reportJson(),
            fullContent: reportJson({ critical: 1, packages: ['vite'] }),
            strictAll: false,
        });
        assert.equal(fullCritical.status, 1);
        assert.match(fullCritical.stderr, /full lockfile critical\/high vulnerabilities exceed policy limit of 0/);
    });

    it('gates full-lockfile moderate findings under --strict-all (D1(a))', () => {
        const nonStrict = runEvaluator({
            prodContent: reportJson(),
            fullContent: reportJson({ moderate: 1, packages: ['semver'] }),
            strictAll: false,
        });
        assert.equal(nonStrict.status, 0);

        const strict = runEvaluator({
            prodContent: reportJson(),
            fullContent: reportJson({ moderate: 1, packages: ['semver'] }),
            strictAll: true,
        });
        assert.equal(strict.status, 1);
        assert.match(strict.stderr, /--strict-all policy limit of 0/);
    });
});
