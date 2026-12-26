# Walkthrough: LOAN-MAINT-02 (Tranche 3) — Cross-Portfolio Remediation

**Date:** 26 December 2026
**Owner approval:** Gary Brooks (`2026-12-23`), approving [`LOAN-MAINT-02 v1`](../implementation-plans/2026-12-23_loan-maint-02-tranche-3-remediation.md) with Decisions `D1(a)`, `D2(a)`, `D3(a)`, `D4(a)`, and `D5(a)` under umbrella plan `XPS-01 v1`. Owner retains exclusive merge authority.
**Reconciled base commit:** `0bb66da` (`origin/main`, including PR #34 P-13 Kanban board and PR #35/#36 December audit remediation / Risk #5).

---

## 1. Summary of Delivered Changes

1. **Commit 1 (`6ecb691`) — Owner-approved plan & index:**
   - Recorded owner approval (`Gary Brooks`, `2026-12-23`, `D1(a)`–`D5(a)`) and base reconciliation onto `origin/main@0bb66da` in [`docs/implementation-plans/2026-12-23_loan-maint-02-tranche-3-remediation.md`](../implementation-plans/2026-12-23_loan-maint-02-tranche-3-remediation.md) and [`docs/implementation-plans/_index.md`](../implementation-plans/_index.md) alone before any code or manifest changes.
2. **Commit 2 (`370ff7c`) — Isolated `D2(a)` dependency alignment & `DR-009` update:**
   - Aligned all 7 Angular framework/compiler-cli packages from `22.2.7` to `22.3.4` alongside `@angular/build`/`@angular/cli` `22.3.2` (`vite@8.3.8`, `parse5@8.1.1`) and all 5 `@serenity-js/*` harness packages from `3.49.3` to `3.50.0` (`axios@1.22.0`), preserving `portfolio-kanban-generator@1.2.1`, `typescript@6.0.3`, `next@16.4.6`, `react@19.3.0`, and `overrides["@cucumber/cucumber"].semver = "7.8.6"`.
   - Verified `npm ls --all` exits `0`, zero lockfile orphans, and both `npm audit --package-lock-only --omit=dev` and `npm audit --package-lock-only` report `0/0/0/0`.
   - Appended the 26 December 2026 maintenance note under `DR-009` in [`docs/decision-register.md`](../decision-register.md).
3. **Commit 3 (`255cf4a`) — API security, OpenAPI 3.1 tightening (`R-02`/`R-06`), and Screenplay harness (`R-05`):**
   - Added `authorizeRead`, `authorizeSubmit`, and `authorizeDecline` in [`packages/domain-core/src/service.ts`](../../packages/domain-core/src/service.ts) and invoked them before Zod parsing and query-filter validation in [`demo-apps/demoapp001-node-service/src/app.ts`](../../demo-apps/demoapp001-node-service/src/app.ts) (spec §4.3/§7.2).
   - Guarded `decodeURIComponent` in [`demo-apps/demoapp001-node-service/src/session.ts`](../../demo-apps/demoapp001-node-service/src/session.ts) against malformed cookies, switched `X-Test-Control-Token` checks to constant-time `timingSafeEqual`, enforced `.max(500)` on `DeclineBody.reason`, and normalised applicant money fields to two decimal places via `formatMoney(parseMoney(...))`.
   - Closed response schemas (`additionalProperties: false`), added `Application.applicant`, made `AuditEvent.applicationId` nullable, and declared `'400'` Problem responses in [`docs/.architecture/openapi.yaml`](../.architecture/openapi.yaml).
   - Eliminated redundant Screenplay browser reloads via single-fetch `TheAuditTrail.ruleResultsFor(...)` and mutation-epoch-invalidated settled DOM reads (`CallLoanApi.ts` + `BrowseTheWorkbench.ts`, preserving `build-reports.mjs` snippet anchors `approve = (user` and `private async clickAction(`), exposed real `data-sequence`/`data-at` attributes on Angular and Next.js audit tables, narrowed `WorkbenchBackend` to honest `ObservedApplication` / `ApplicationSummary` types, hardened Next.js `commandOutcome()` to wait for the fresh `Next-Action` POST & redirect navigation, replaced `networkidle` with explicit readiness locators in `view()`, added an `#applicantRef` focus assertion in `submitWithKeyboard()`, and wrapped `After` teardown in `try/finally`.
4. **Commit 4 (`cfc03b2`) — Fail-closed parity gate (`Potential Next Step 6`) & Windows portable runners (`R-04`):**
   - Hardened [`tools/check-parity.mjs`](../../tools/check-parity.mjs) to fail closed on zero-byte/empty NDJSON, malformed JSON lines, zero-step or unfinished `testCaseStarted` records, zero-scenario Gherkin folders, and surface branching across `step-definitions/`, `screenplay/tasks/`, `screenplay/questions/`, and `ScenarioState.ts`.
   - Committed synthetic four-surface fixtures under [`tools/tests/fixtures/parity/`](../../tools/tests/fixtures/parity/) and updated [`tools/tests/report-tooling.test.mjs`](../../tools/tests/report-tooling.test.mjs) to run all parity negative controls unconditionally in CI `static` with **0 skips**.
   - Created shell-free [`tools/spawn-utils.mjs`](../../tools/spawn-utils.mjs) (`shell: false`, zero `DEP0190`), refactored [`tools/run-api-suite.mjs`](../../tools/run-api-suite.mjs) and [`tools/run-ui-suite.mjs`](../../tools/run-ui-suite.mjs) with immediate child-exit detection and `SIGINT`/`SIGTERM` cleanup, guarded [`tools/report-timings.mjs`](../../tools/report-timings.mjs) against empty durations, and added cross-platform [`tools/run-oracle.mjs`](../../tools/run-oracle.mjs) preserving all 6 PR #32 oracle tests.
5. **Commit 5 (`3d1d91d`) — Audit policy, fail-closed evaluator, weekly workflow (`XPS-01` D6), and SHA-pinned CI Actions:**
   - Added [`docs/dependency-audit-policy.md`](../dependency-audit-policy.md), fail-closed [`tools/check-dependency-audit.mjs`](../../tools/check-dependency-audit.mjs) (`npm run audit:ci`), [`tools/tests/dependency-audit.test.mjs`](../../tools/tests/dependency-audit.test.mjs), and [`.github/workflows/dependency-audit.yml`](../../.github/workflows/dependency-audit.yml) (Mondays 06:00 UTC, `contents: read`, `timeout-minutes: 10`, `--package-lock-only --strict-all`).
   - Pinned all 8 Node 24 Actions across all 18 `uses:` entries in [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) (preserving PR #34's `lint:kanban` and `/kanban/` site steps) and 3 `uses:` entries in `dependency-audit.yml` to verified 40-char commit SHAs.
6. **Commit 6 — Governance, docs, backlog v19 & Kanban sync:**
   - Doc-aligned spec §10.2 and `DR-012` to the delivered UIs (`D4(a)`), backfilled December PRs (#22–#30) and Tranche 3 in [`CHANGELOG.md`](../../CHANGELOG.md), reconciled [`README.md`](../../README.md), updated [`docs/backlog.md`](../backlog.md) to v19 (moving Potential Next Step 6 to delivered while preserving Risk #5 and Potential Next Step 7, 0 open risks), and synced [`loan-origination-parity_implementation-kanban_v1.html`](../../loan-origination-parity_implementation-kanban_v1.html).

---

## 2. Verification Evidence

### Local Windows 11 Verification (`v24.18.0`, npm `11.16.0`, Python `3.13.1` venv)

  - **Pre-fix must-fail proofs captured:**
      - `main@b1e627d` audits: prod exit `1` (`1` moderate), full exit `1` (`15` entries: `2` critical, `5` high, `8` moderate).
      - `service.test.ts` failed `1/24` (`'3000' !== '3000.00'`); `contract.test.ts` failed `3/7` (pre-auth `400`, uncaught `URIError` `500` on malformed cookie, un-normalised money).
      - Pre-fix `run-ui-suite.mjs` emitted `[DEP0190]` and broke `|` arguments under `cmd.exe` (`exit 255`).
  - **Post-fix full local suite:**
      - `npm run audit:ci`: **PASS** (`0/0/0/0` prod and full lockfile).
      - `npm run lint:kanban`: **PASS** (`kanban: in sync — 6 ticket(s), 6 Done.`).
      - `npm run typecheck`: **PASS** across all 5 workspaces.
      - `npm run test:unit`: **62 / 62 PASS, 0 skips** (`domain-core` 25/25, `demoapp001-node-service` 7/7, `test:tools` 30/30 across `report-tooling.test.mjs`, `runner-portability.test.mjs`, and `dependency-audit.test.mjs`).
      - `npm run check:oracle`: **6 / 6 unittest negative controls + 99 expected values across 40 scenarios PASS**.
      - Four-surface parity run (`npm run verify` + `npm run report:timings`):

| Surface | Scenarios | Suite | Scenario p50 | Scenario p95 | Scenario max | Set-up p50 | Set-up p95 |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `core` | 33 / 33 | 2.7 s | 48 ms | 101 ms | 103 ms | — | — |
| `api` | 85 / 85 | 12.4 s | 131 ms | 181 ms | 265 ms | 24.21 ms | 42.9 ms |
| `angular` | 106 / 106 | 81.9 s | 681 ms | 1,132 ms | 2,641 ms | 27.98 ms | 46.7 ms |
| `nextjs` | 106 / 106 | 89.0 s | 732 ms | 1,182 ms | 2,741 ms | 27.66 ms | 45.9 ms |

  - `npm run check:parity`: **PARITY PASS** across all 330 executions; **0** `[DEP0190]` warnings emitted.
  - `npm run test:tools` repeated with generated four-surface reports present: **30 / 30 PASS, 0 skips**.
  - Local JDK is absent (`JAVA_AVAILABLE=False`); `npm run report:html` (Temurin 21 + built-in planted-mismatch check + `/kanban/` copy) is verified by hosted GitHub Actions CI on the pull request.

---

## 3. Recommended Next Actions

  - Review the unmerged pull request and its green hosted `CI` (7 PR jobs; `deploy` skipped on PR) and `Dependency audit` workflow runs.
  - Grant explicit owner merge authority when satisfied; after merge, confirm `main` `CI` (all 8 jobs including GitHub Pages deployment) and `workflow_dispatch` on `Dependency audit` succeed, then date delivery in `_index.md` and refresh paired handover `v5` in the portfolio root repository.
