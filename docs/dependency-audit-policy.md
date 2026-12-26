---
version: 1
created: 2026-12-26T12:36Z
updated: 2026-12-26T12:36Z
project: loan-origination-parity
type: policy
language: en-GB
---

# Dependency Audit Policy — Loan Origination Parity

This policy governs recurring npm dependency audits for `loan-origination-parity`, established under umbrella plan `XPS-01 v1` (Decision D6) and child plan [`LOAN-MAINT-02 v1`](implementation-plans/2026-12-23_loan-maint-02-tranche-3-remediation.md) (Decision D1(a)).

## Scope

The repository maintains a single shared lockfile at the repository root (`package-lock.json`) covering root scripts and all five workspaces (`@lop/domain-core`, `@lop/demoapp001-node-service`, `@lop/demoapp002-angular-spa`, `@lop/demoapp003-nextjs-bff`, and `@lop/harness-serenity`). Audits run lockfile-only with `--package-lock-only --ignore-scripts --json` so no packages are installed and no lifecycle scripts execute during audit evaluation.

## Gate thresholds (fail-closed)

Both checks are executed by [`tools/check-dependency-audit.mjs`](../tools/check-dependency-audit.mjs) (`npm run audit:ci`) and [`.github/workflows/dependency-audit.yml`](../.github/workflows/dependency-audit.yml):

| Scope | Command | Blocking threshold |
|---|---|---|
| Production dependencies | `npm audit --package-lock-only --omit=dev --ignore-scripts --json` | **0 vulnerabilities at all severities** (`critical`, `high`, `moderate`, `low`) |
| Full lockfile (prod + dev) | `npm audit --package-lock-only --ignore-scripts --json` | **0 critical, 0 high, and 0 moderate** (`--strict-all`, Decision D1(a)) |

Fail-closed rules:

  - Missing, empty, or malformed audit JSON exits non-zero (`1`).
  - Registry error payloads (`{"error": ...}`) or missing numeric `metadata.vulnerabilities` fields (`critical`, `high`, `moderate`, `low`) exit non-zero (`1`).
  - Passing locally or in CI requires both commands to return valid JSON and satisfy the thresholds above.

## Weekly CI cadence and triggers

[`.github/workflows/dependency-audit.yml`](../.github/workflows/dependency-audit.yml) runs:

  - **Scheduled:** every Monday at `06:00 UTC` (`0 6 * * 1`).
  - **Manual:** on demand via `workflow_dispatch`.
  - **Pull requests:** whenever `package.json`, `package-lock.json`, any workspace `package.json`, this policy, the evaluator, its tests, or the workflow itself changes.

The workflow runs with least-privilege `contents: read`, `persist-credentials: false`, `timeout-minutes: 10`, and SHA-pinned Node 24 Actions. It executes the fail-closed evaluator unit tests (`tools/tests/dependency-audit.test.mjs`) before running the live audit, writes a Markdown verdict to `$GITHUB_STEP_SUMMARY`, and uploads `target/audit/` as a 7-day evidence artefact.

## Temporary exception schema

No dependency exceptions are currently active. If an upstream-blocked development-only advisory ever requires a bounded temporary waiver, explicit owner approval is required and the exception record must include every field below:

  - `advisory`: GitHub Advisory (`GHSA-…`) or CVE identifier.
  - `packagePath`: exact dependency chain in `package-lock.json`.
  - `owner`: identity of the approving project owner.
  - `reason`: technical rationale showing why no compatible fix exists and why runtime exposure is bounded.
  - `expiry`: ISO date (`YYYY-MM-DD`) at most **90 days** from approval; expired exceptions fail closed.
  - `trackingLink`: link to the upstream issue/PR or repository backlog risk entry.

Production (`--omit=dev`) findings and `critical`/`high` findings are not eligible for routine waiver; remediate or isolate immediately.

## Active lockfile overrides and removal trigger

Root `package.json` carries one scoped patch override approved under `LOAN-MAINT-02` Decision D1(a):

```json
"overrides": {
  "@cucumber/cucumber": {
    "semver": "7.8.6"
  }
}
```

  - **Reason:** `@cucumber/cucumber@13.2.1` (and upstream `13.3.0` as of December 2026) pins exact `semver@7.8.5`, which is covered by moderate advisory `GHSA-rfgr-cjwv-66j6` (`7.0.0 - 7.8.5`). All other direct consumers (`sharp@0.35.5`, `@angular/build@22.3.2`, `@angular/cli@22.3.2`, `@serenity-js/core@3.50.0`) already resolve `semver@7.8.6`.
  - **Removal trigger:** remove `overrides["@cucumber/cucumber"].semver` during the next scheduled maintenance pass once an upstream `@cucumber/cucumber` release updates its `semver` pin to `>= 7.8.6` (or a compatible caret range) and `npm audit --package-lock-only` returns `0/0/0/0` without the override.
