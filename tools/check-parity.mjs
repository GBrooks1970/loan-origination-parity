#!/usr/bin/env node
// Parity gate (DR-006): per feature folder, every surface that targets the folder must pass
// every scenario; the passed counts must match each other and the expanded Gherkin count; and the
// passed scenarios must be the same scenarios, compared by feature file, name, step text and step
// arguments. Fails closed on empty/malformed NDJSON, zero-step or unfinished test cases, zero-scenario
// folders, and surface branching across step-definitions, screenplay tasks/questions, and ScenarioState.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { featureFolderAndFile, featureRelativePath } from './report-paths.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
// Optional overrides let build-reports.mjs and automated negative-control tests inject fixture directories.
const reports = process.env.PARITY_REPORTS_DIR ?? join(root, 'test-harnesses/harness-serenity/reports');
const featuresDir = process.env.PARITY_FEATURES_DIR ?? join(root, 'features-shared');
const harnessSrcDir = process.env.PARITY_HARNESS_SRC_DIR ?? join(root, 'test-harnesses/harness-serenity/src');

/** Which surfaces target which folder (spec §10.1). */
const REACH = {
    'domain-rules': ['core', 'api', 'angular', 'nextjs'],
    workflows: ['api', 'angular', 'nextjs'],
    'ui-only': ['angular', 'nextjs'],
};

const SURFACE_BRANCH_CASE_SENSITIVE = /SURFACE|surfaceName|CallDomainCore|CallLoanApi|BrowseTheWorkbench|BrowserBackend/;
const SURFACE_BRANCH_CASE_INSENSITIVE = /\b(?:nextjs|next\.js|angular)\b/i;

const failures = [];

function results(surface) {
    const file = join(reports, `${surface}.ndjson`);
    if (!existsSync(file)) {
        failures.push(`missing ${relative(root, file)}; run the ${surface} suite first`);
        return new Map();
    }
    const raw = readFileSync(file, 'utf8');
    if (!raw.trim()) {
        failures.push(`${surface}.ndjson is empty (zero bytes or whitespace only)`);
        return new Map();
    }
    const pickles = new Map();
    const signatures = new Map();
    const testCases = new Map();
    const started = new Map();
    const worst = new Map();
    const stepCounts = new Map();
    const finished = new Set();
    const rank = { PASSED: 0, SKIPPED: 1, PENDING: 2, UNDEFINED: 3, AMBIGUOUS: 4, FAILED: 5, UNKNOWN: 6 };
    let messageCount = 0;

    const lines = raw.split('\n');
    for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i].trim();
        if (!line) continue;
        let m;
        try {
            m = JSON.parse(line);
        } catch (error) {
            failures.push(`${surface}.ndjson line ${i + 1}: malformed JSON (${error instanceof Error ? error.message : String(error)})`);
            continue;
        }
        if (!m || typeof m !== 'object') {
            failures.push(`${surface}.ndjson line ${i + 1}: expected JSON object`);
            continue;
        }
        messageCount += 1;
        if (m.pickle) {
            pickles.set(m.pickle.id, m.pickle.uri);
            signatures.set(m.pickle.id, signature(m.pickle));
        }
        if (m.testCase) testCases.set(m.testCase.id, m.testCase.pickleId);
        if (m.testCaseStarted) {
            started.set(m.testCaseStarted.id, m.testCaseStarted.testCaseId);
            worst.set(m.testCaseStarted.id, 'PASSED');
            stepCounts.set(m.testCaseStarted.id, 0);
        }
        if (m.testStepFinished) {
            const id = m.testStepFinished.testCaseStartedId;
            const status = m.testStepFinished.testStepResult?.status ?? 'UNKNOWN';
            stepCounts.set(id, (stepCounts.get(id) ?? 0) + 1);
            const currentWorst = worst.get(id) ?? 'UNKNOWN';
            const statusRank = rank[status] ?? rank.UNKNOWN;
            const currentRank = rank[currentWorst] ?? rank.UNKNOWN;
            if (statusRank > currentRank) worst.set(id, status);
        }
        if (m.testCaseFinished) {
            finished.add(m.testCaseFinished.testCaseStartedId);
        }
    }

    if (messageCount === 0) {
        failures.push(`${surface}.ndjson contains zero valid Cucumber messages`);
        return new Map();
    }

    const perFolder = new Map();
    for (const [startedId, rawStatus] of worst) {
        const testCaseId = started.get(startedId);
        const pickleId = testCases.get(testCaseId);
        const pickleUri = pickles.get(pickleId);
        if (!pickleUri) {
            failures.push(`${surface}: testCaseStarted ${startedId} references unknown testCase/pickle`);
            continue;
        }
        let status = rawStatus;
        if ((stepCounts.get(startedId) ?? 0) === 0) {
            failures.push(`${surface}: testCaseStarted ${startedId} recorded zero finished steps`);
            status = 'FAILED';
        }
        if (!finished.has(startedId)) {
            failures.push(`${surface}: testCaseStarted ${startedId} is missing testCaseFinished`);
            status = 'FAILED';
        }
        const { folder } = featureFolderAndFile(pickleUri);
        const entry = perFolder.get(folder) ?? { passed: 0, total: 0, scenarios: new Map() };
        entry.total += 1;
        if (status === 'PASSED') {
            entry.passed += 1;
            const key = signatures.get(pickleId);
            entry.scenarios.set(key, (entry.scenarios.get(key) ?? 0) + 1);
        }
        perFolder.set(folder, entry);
    }
    return perFolder;
}

/** A scenario's identity for step-text parity: feature file, name, and every step's text and argument. */
function signature(pickle) {
    const feature = featureRelativePath(pickle.uri);
    const steps = (pickle.steps ?? []).map((step) => `${step.text}${step.argument ? ` ${JSON.stringify(step.argument)}` : ''}`);
    return [feature, pickle.name, ...steps].join('\n  ');
}

/** Scenarios in `a` that `b` lacks (counting duplicates). */
function missingFrom(a, b) {
    const missing = [];
    for (const [key, count] of a) {
        if ((b.get(key) ?? 0) < count) missing.push(key);
    }
    return missing;
}

function expandedScenarioCount(folder) {
    let count = 0;
    const dir = join(featuresDir, folder);
    let entries;
    try {
        entries = readdirSync(dir);
    } catch (error) {
        failures.push(`missing or unreadable feature folder ${folder}: ${error instanceof Error ? error.message : String(error)}`);
        return 0;
    }
    for (const file of entries.filter((f) => f.endsWith('.feature'))) {
        const lines = readFileSync(join(dir, file), 'utf8').split('\n');
        let inExamples = false;
        let sawHeader = false;
        for (const raw of lines) {
            const line = raw.trim();
            if (/^Scenario:/.test(line)) count += 1;
            if (/^Examples:?/.test(line)) {
                inExamples = true;
                sawHeader = false;
                continue;
            }
            if (inExamples && line.startsWith('|')) {
                if (sawHeader) count += 1;
                else sawHeader = true;
            } else if (inExamples && line && !line.startsWith('#')) {
                inExamples = false;
            }
        }
    }
    if (count === 0) {
        failures.push(`${folder}: zero expanded scenarios found in ${dir}`);
    }
    return count;
}

function scanSurfaceBranching() {
    const targets = [
        { path: join(harnessSrcDir, 'step-definitions'), isDir: true },
        { path: join(harnessSrcDir, 'screenplay', 'tasks'), isDir: true },
        { path: join(harnessSrcDir, 'screenplay', 'questions'), isDir: true },
        { path: join(harnessSrcDir, 'screenplay', 'ScenarioState.ts'), isDir: false },
    ];
    for (const target of targets) {
        if (!existsSync(target.path)) {
            failures.push(`missing surface-agnostic harness path for scan: ${target.path}`);
            continue;
        }
        const files = target.isDir
            ? readdirSync(target.path)
                  .map((name) => join(target.path, name))
                  .filter((p) => statSync(p).isFile())
            : [target.path];
        for (const filePath of files) {
            const text = readFileSync(filePath, 'utf8');
            if (SURFACE_BRANCH_CASE_SENSITIVE.test(text) || SURFACE_BRANCH_CASE_INSENSITIVE.test(text)) {
                const label = relative(harnessSrcDir, filePath).replace(/\\/g, '/');
                failures.push(`surface-agnostic harness code must not branch on surface: ${label}`);
            }
        }
    }
}

const bySurface = Object.fromEntries(['core', 'api', 'angular', 'nextjs'].map((s) => [s, results(s)]));
const rows = [];
for (const [folder, surfaces] of Object.entries(REACH)) {
    const expected = expandedScenarioCount(folder);
    const [reference] = surfaces;
    const referenceScenarios = bySurface[reference].get(folder)?.scenarios ?? new Map();
    for (const surface of surfaces) {
        const r = bySurface[surface].get(folder) ?? { passed: 0, total: 0, scenarios: new Map() };
        const missing = missingFrom(referenceScenarios, r.scenarios);
        const extra = missingFrom(r.scenarios, referenceScenarios);
        const same = missing.length === 0 && extra.length === 0;
        rows.push(
            `${folder.padEnd(14)} ${surface.padEnd(7)} ${String(r.passed).padStart(3)} passed / ${String(r.total).padStart(3)} run / ${expected} in Gherkin · step text ${same ? 'identical to' : 'DIFFERS from'} ${reference}`,
        );
        if (r.passed !== expected || r.total !== expected) {
            failures.push(`${folder} on ${surface}: ${r.passed}/${r.total} passed, Gherkin has ${expected}`);
        }
        for (const [label, list] of [['passed on ' + reference + ' but not on ' + surface, missing], ['passed on ' + surface + ' but not on ' + reference, extra]]) {
            for (const key of list.slice(0, 3)) failures.push(`${folder}: scenario ${label}:\n    ${key}`);
            if (list.length > 3) failures.push(`${folder}: … and ${list.length - 3} more ${label}`);
        }
    }
}

scanSurfaceBranching();

console.log(rows.join('\n'));
if (failures.length) {
    console.error(`\nPARITY FAIL\n- ${failures.join('\n- ')}`);
    process.exit(1);
}
console.log('\nPARITY PASS — every targeted surface passes the same scenarios, with identical step text, in each of its folders; no step definition, task, question or scenario state branches on surface.');
