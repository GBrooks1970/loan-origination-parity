---
version: 1
created: 2026-12-23T11:08Z
updated: 2026-12-26T15:30Z
project: loan-origination-parity
type: implementation-plan
item: LOAN-MAINT-02
status: implemented
approved: "2026-12-23"
approved-by: Gary Brooks
merge-authority: owner
delivered: "2026-12-26"
language: en-GB
---

# Implementation plan: LOAN-MAINT-02 - Tranche 3 Cross-Portfolio Remediation

**Goal.** Execute the bounded Tranche 3 remediation for `loan-origination-parity` under owner-approved umbrella plan `XPS-01 v1` (Decisions D1, D2, and D6 approved by Gary Brooks on 2026-12-14): eliminate newly disclosed production and development npm vulnerabilities, establish a fail-closed weekly dependency-audit workflow and policy, close the remaining parity-gate negative-control gaps (including Potential Next Step 6), enforce specification section 4.3/7.2 auth-before-validation order and malformed-cookie safety in the Node service, resolve Screenplay browser reload overhead and `WorkbenchBackend` LSP gaps, remove Windows `shell: true` (`DEP0190`) and `python3` runner failures, SHA-pin all CI Actions, and reconcile canonical documentation and backlog records before returning the repository to resting.

  - **In scope:**
      - **Workstream 1 (Theme 1 & XPS-01 D6 - Dependencies, Audit Policy & Weekly CI Audit):** Remediate all live npm vulnerabilities across the shared root lockfile (`1` production moderate; `15` full entries including `2` critical and `5` high across `6` leaf packages), add `docs/dependency-audit-policy.md`, add fail-closed `tools/check-dependency-audit.mjs` with unit/negative tests, add weekly `.github/workflows/dependency-audit.yml` (Mondays 06:00 UTC), and SHA-pin all 8 Node 24 Actions in `.github/workflows/ci.yml`.
      - **Workstream 2 (Theme 2 residual delta post-PR #32 & Potential Next Step 6 - Fail-Closed Parity Gate):** Harden [`tools/check-parity.mjs`](../../tools/check-parity.mjs) to reject zero-step/incomplete test cases, zero-scenario folders, empty/zero-byte and malformed NDJSON files, and surface branching inside `tasks/`, `questions/`, and `ScenarioState.ts`; add committed synthetic fixtures so [`tools/tests/report-tooling.test.mjs`](../../tools/tests/report-tooling.test.mjs) runs tampered-step and negative-control parity tests unconditionally in CI `static` (zero skips).
      - **Workstream 3 (Theme 3 - API Security, OpenAPI Tightening & Screenplay Harness):** Run authentication and role/command authorisation before Zod `parse(...)` in [`demo-apps/demoapp001-node-service/src/app.ts`](../../demo-apps/demoapp001-node-service/src/app.ts), guard `decodeURIComponent` in [`demo-apps/demoapp001-node-service/src/session.ts`](../../demo-apps/demoapp001-node-service/src/session.ts), use `timingSafeEqual` for `X-Test-Control-Token`, align [`docs/.architecture/openapi.yaml`](../.architecture/openapi.yaml) and applicant money normalisation (`R-06`, subject to Decision D3), eliminate redundant per-`Then` `page.goto()` reloads in [`test-harnesses/harness-serenity/src/step-definitions/assert.steps.ts`](../../test-harnesses/harness-serenity/src/step-definitions/assert.steps.ts) and [`test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts`](../../test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts), resolve `WorkbenchBackend` LSP gaps, replace `networkidle`, guard keyboard focus and stale Next.js query parameters, and wrap `After` teardown in `try/finally`.
      - **Workstream 4 (Theme 5.3 - Windows Portability & Suite Runner Lifecycle):** Eliminate `shell: process.platform === 'win32'` (`DEP0190`) in [`tools/run-api-suite.mjs`](../../tools/run-api-suite.mjs) and [`tools/run-ui-suite.mjs`](../../tools/run-ui-suite.mjs) via shell-free `npm-cli.js` invocation on `process.execPath`, add early-exit server crash detection and `SIGINT`/`SIGTERM` cleanup, and wrap `check:oracle` in a cross-platform `tools/run-oracle.mjs` launcher that preserves the 6 PR #32 oracle tests on Windows and Linux.
      - **Workstream 5 (Theme 4 & Section D - Governance, Docs & Backlog Reconciliation):** Append the `DR-009` maintenance note in [`docs/decision-register.md`](../decision-register.md), backfill December PRs and `LOAN-MAINT-02` in [`CHANGELOG.md`](../../CHANGELOG.md), reconcile the Verification/Results summary in [`README.md`](../../README.md), align spec section 10.2 and `DR-012` wording (Decision D4), update [`docs/backlog.md`](../backlog.md) to v16 (recording/closing Risk #5 and promoting Potential Next Step 6 to delivered), and write the immutable implementation log and walkthrough.
  - **Exclusions (strictly unchanged):**
      - **Already delivered post-review (deduplicated):** Potential Next Step 5 (`tools/check-expected-values.py` `EXPECTED_SCENARIOS = 40` fail-closed guard and 6 unit tests in `tools/tests/test_check_expected_values.py`, merged in PR #31/#32/#33 at `1223877` / `b1e627d`). Only the cross-platform `check:oracle` launcher wrapper (`R-04` / `Q-04`) is in scope; the Python oracle logic and its 6 tests remain untouched.
      - **Optional unrequested backlog candidates:** Potential Next Steps #1-#4 in [`docs/backlog.md`](../backlog.md) (Web Vitals CI job, `@serenity-js/rest` API ability, `@serenity-js/web` browser reporting, MSW component-state tier).
      - **Existing domain rules, Gherkin scenarios, and major framework baselines:** Rule set `2026.10`, all 19 feature files / 106 expanded scenarios, `next@16.4.6`, `react@19.3.0`, `express@5.2.1`, `zod@4.6.7`, `typescript@6.0.3`, `playwright@1.63.0`, `@cucumber/cucumber@13.2.1`, Node `.nvmrc` `24.21.0`, and the Node 22.22.3+ engine floor remain unchanged.
      - **Out-of-repo control-plane updates:** Paired handover `v5` in portfolio root `session-notes/` and `portfolio-prompts/registry.yml` sync occur in separate follow-up passes after owner merge, never inside this repository's PR.
      - **Owner merge authority:** No merge may happen without separate, explicit owner instruction after inspecting green hosted CI.
  - **Acceptance criteria:**
      - `npm audit --package-lock-only --omit=dev` exits `0` with `0` vulnerabilities across all severities; `npm audit --package-lock-only` exits `0` with `0` critical and `0` high findings (and `0` moderate/low under recommended Decision D1(a)).
      - `npm ls --all` exits `0` on clean `npm ci` without mutating manifests or `package-lock.json`.
      - `npm run audit:ci`, `npm run typecheck`, `npm run test:unit` (including `npm run test:tools` with `0` skipped tests), `npm run check:oracle` (on both Windows and Linux), all four surface suites (`core` 33/33, `api` 85/85, `angular` 106/106, `nextjs` 106/106; 330 executions total), `npm run check:parity` (`PARITY PASS`), `npm run report:timings`, and `npm run report:html` (including its planted-mismatch negative check) all exit `0` with zero `DEP0190` warnings.
      - Every mandatory failing negative control listed in the Verification table proves failure before/against the invalid input and passes under the hardened implementation.
      - Hosted PR workflows (`CI` and `Dependency audit`) pass 100% of jobs; after owner merge, `main` `CI` (including `Publish reports to GitHub Pages`) passes and the live Pages site serves HTTP 200 across the index and all four reports.

## Evidence gathered before planning

All evidence was gathered strictly read-only on `2026-12-23` against local and remote `main` at `b1e627dde6090e43eb2f080619863b0e27cdf1cb` (`b1e627d`), with a clean working tree (`git status --short` empty), `0` open pull requests, and `0` GitHub rulesets or branch-protection status checks (`gh api repos/GBrooks1970/loan-origination-parity/rulesets` returned `[]`; branch protection returned `404`). Latest `main` `CI` run [`49494335087`](https://github.com/GBrooks1970/loan-origination-parity/actions/runs/49494335087) completed `success` on `2026-12-15` in `2m59s`. Paired handover `v4` (`2026-12-23T08:17Z`) is current at `b1e627d`. Docker Desktop is stopped locally and is not required by any suite or check in this repository.

> **Execution-day base reconciliation (`2026-12-26`, Step 1):** Before implementation publication, three concurrent PRs merged to `origin/main` advancing `main` from `b1e627d` to `0bb66da`: PR #34 (`0ec20fd`, P-13 Kanban board + `portfolio-kanban-generator@1.2.1` + `lint:kanban` CI gate) and PR #35/`#36` (`4404e0b`/`0bb66da`, December npm audit remediation bumping `@angular/build` & `@angular/cli` to `22.3.2`, `@serenity-js/*` to `3.49.3`, adding `overrides["@cucumber/cucumber"].semver = "7.8.6"`, and opening/closing Risk #5 + Potential Next Step 7). Per Step 1, this branch reconciles cleanly onto `origin/main@0bb66da`, preserving PRs #34–#36 intact (including `lint:kanban`, Risk #5, and Potential Next Step 7), completing approved `D2(a)` alignment (`@angular/*` `22.3.4`, `@serenity-js/*` `3.50.0`), and delivering all remaining Tranche 3 workstreams (`WS1` policy/evaluator/weekly CI/SHA-pinning, `WS2`, `WS3`, `WS4`, and `WS5`).

### 1. Strict deduplication against post-review merges on `main@b1e627d`

| Review / `XPS-01` item | State at 2026-12-13 review (`c92f479`) | Live state at `main@b1e627d` (2026-12-23) | Plan action |
|---|---|---|---|
| `R-03` part 1 / Potential Next Step 5: `tools/check-expected-values.py` passes on 0 scenarios | Open; no tests | **ALREADY DELIVERED** in PR #31 (`d29fc24`), PR #32 (`1223877`), PR #33 (`b1e627d`). `EXPECTED_SCENARIOS = 40` and 6 tests in [`tools/tests/test_check_expected_values.py`](../../tools/tests/test_check_expected_values.py) are live; `CHANGELOG.md` and `docs/backlog.md` v15 record delivery. | **Excluded (deduplicated).** Keep oracle logic and its 6 tests intact; wrap only the Windows/POSIX launcher in Workstream 4. |
| `LOAN-DOCS` (PR #22/#23), `LIFECYCLE-P7-B2` (PR #24/#25), `LOAN-MAINT-01` (PR #26/#27), Code Review (PR #30) | Merged on `main` | Confirmed intact on `main@b1e627d`; missing entries remain in [`CHANGELOG.md`](../../CHANGELOG.md). | Preserve delivered work; backfill missing December entries in `CHANGELOG.md` (Workstream 5). |
| `R-03` part 2 / Potential Next Step 6: `tools/check-parity.mjs` blind spots & skipped tampered-step test | Open | **STILL OPEN** at `b1e627d`: lines 44-52 default `worst` to `PASSED` without step/finish counts; line 38 uses bare `JSON.parse`; line 115 allows `expected === 0`; lines 136-142 scan only `step-definitions/`; [`tools/tests/report-tooling.test.mjs`](../../tools/tests/report-tooling.test.mjs) line 209 skips tampered test when `!hasRealReports`. | **In scope** (Workstream 2). |
| `R-01` & `XPS-01` D6: npm vulnerabilities & weekly audit workflow | `0` prod; `1` moderate dev (`css-what@8.0.0`); no audit workflow | **WORSENED** at `b1e627d` (see live audit table below): `1` prod moderate (`semver@7.8.5`) and `15` full entries (`2` critical, `5` high, `8` moderate); still no audit workflow or policy. | **In scope** (Workstream 1). |
| `R-02` & `R-06`: API auth-before-Zod, `decodeURIComponent`, OpenAPI drift | Open | **STILL OPEN** at `b1e627d`: [`app.ts`](../../demo-apps/demoapp001-node-service/src/app.ts) lines 94, 102, 117 validate before auth/role checks; [`session.ts`](../../demo-apps/demoapp001-node-service/src/session.ts) line 36 leaves `decodeURIComponent` unguarded; [`service.ts`](../../packages/domain-core/src/service.ts) line 62 stores un-normalised applicant money; [`openapi.yaml`](../.architecture/openapi.yaml) omits `Application.applicant`, `'400'` responses, nullable `AuditEvent.applicationId`, and `additionalProperties: false`. | **In scope** (Workstream 3; `R-06` confirmed via Decision D3). |
| `R-05`: Browser reloads, `WorkbenchBackend` LSP gaps, sync hazards | Open | **STILL OPEN** at `b1e627d`: [`assert.steps.ts`](../../test-harnesses/harness-serenity/src/step-definitions/assert.steps.ts) lines 59-71 reload audit trail once per rule row; [`BrowseTheWorkbench.ts`](../../test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts) reloads on every `get`/`auditTrail`/`declineNotice` and after `submit`/`clickAction`, uses `networkidle` (line 325), unasserted Tab focus (lines 195-197), stale `?done`/`?refused` check (lines 395-402), and synthetic `Application`/`AuditEvent` stubs; [`serenity.ts`](../../test-harnesses/harness-serenity/src/support/serenity.ts) lines 48-54 lack `try/finally`. | **In scope** (Workstream 3). |
| `R-04` / `Q-04`: Windows `shell: true` (`DEP0190`), runner cleanup, `python3` in `check:oracle` | Open | **STILL OPEN** at `b1e627d`: [`run-api-suite.mjs`](../../tools/run-api-suite.mjs) line 12 and [`run-ui-suite.mjs`](../../tools/run-ui-suite.mjs) line 43 pass `shell: process.platform === 'win32'`, lack crash/signal cleanup; [`package.json`](../../package.json) line 19 hardcodes `python3`. | **In scope** (Workstream 4). |

### 2. Live read-only `npm audit` findings (`2026-12-23T11:02Z`, Node `v24.18.0`, npm `11.16.0`)

Lockfile inventory check (`git ls-files '*lock*'` plus workspace filesystem check): the repository contains exactly **one** lockfile, root [`package-lock.json`](../../package-lock.json), shared across root and all 5 workspaces (`@lop/domain-core`, `@lop/demoapp001-node-service`, `@lop/demoapp002-angular-spa`, `@lop/demoapp003-nextjs-bff`, `@lop/harness-serenity`). Zero nested `package-lock.json` files exist.

| Read-only audit command | Exit | Critical | High | Moderate | Low | Total entries | Production / Dev scope |
|---|---:|---:|---:|---:|---:|---:|---|
| `npm audit --package-lock-only --omit=dev` | `1` | `0` | `0` | `1` | `0` | `1` | `115` prod packages (`semver@7.8.5` via `sharp@0.35.5`) |
| `npm audit --package-lock-only` | `1` | `2` | `5` | `8` | `0` | `15` | `661` total packages (`6` distinct leaf advisory packages) |

Exact leaf advisory chains traced directly from [`package-lock.json`](../../package-lock.json) and checked read-only against live `npm view`:

| Leaf package (locked) | Severity | Advisory IDs | Consumers in `package-lock.json` | Verified patched target (`npm view`) | Resolution mechanism |
|---|---|---|---|---|---|
| `vite@8.3.5` (`dev`) | **Critical** | `GHSA-p4f5-76q4-ffq7` (`8.3.0 - 8.3.6`) | `@angular/build@22.2.8` (exact pin `8.3.5`) | `vite@8.3.8` via `@angular/build@22.3.2` | Bump `@angular/build` & `@angular/cli` `22.2.8 -> 22.3.2` (plus `@angular/*` `22.2.7 -> 22.3.4`, Decision D2). |
| `axios@1.20.0` (`dev`) | **High** | `GHSA-6746-99mh-37fc` (`1.7.6 - 1.20.0`) | `@serenity-js/rest@3.48.0`, `@serenity-js/serenity-bdd@3.48.0` (exact pin `1.20.0`) | `axios@1.22.0` via `@serenity-js/*@3.50.0` | Bump all 5 `@serenity-js/*` pins in `harness-serenity/package.json` `3.48.0 -> 3.50.0`. |
| `domutils@4.0.2` (`dev`) | **High** | `GHSA-42h4-gpjh-8xhf`, `GHSA-qx47-vpjg-465w`, `GHSA-f3vc-4w2g-4762`, `GHSA-5pwf-qwq7-cwxj`, `GHSA-pvqx-4ghw-x6gp`, `GHSA-67qx-9g9r-35qr` (`<=4.0.2`) | `css-select@7.0.0` (`^4.0.2`), `htmlparser2@12.0.0` (`^4.0.2`) | `domutils@4.1.2` | In-range lockfile refresh. |
| `parse5@8.0.1` (`dev`) | **High** | `GHSA-wp8c-jm64-5g84` (`7.0.0 - 8.1.0`) | `parse5-html-rewriting-stream@8.0.1` (`^8.0.0`), `parse5-sax-parser@8.0.0` (`^8.0.0`) | `parse5@8.1.1` (pulled by `@angular/build@22.3.2` / `parse5-html-rewriting-stream@8.1.1`) | Direct via Angular `22.3.2` + in-range lockfile refresh. |
| `css-what@8.0.0` (`dev`) | **Moderate** | `GHSA-4x64-245j-54h4`, `GHSA-2xp8-p559-r942`, `GHSA-9j36-46c5-8qff` (`2.0.0 - 8.0.0`) | `beasties@0.5.4` (`^8.0.0`), `css-select@7.0.0` (`^8.0.0`) | `css-what@8.1.0` | In-range lockfile refresh (also `beasties@0.5.5` under `@angular/build@22.3.2`). |
| `semver@7.8.5` (`prod` & `dev`) | **Moderate** | `GHSA-rfgr-cjwv-66j6` (`7.0.0 - 7.8.5`) | **Prod:** `sharp@0.35.5` (`^7.8.5`). **Dev:** `@angular/build@22.2.8` (`7.8.5`), `@angular/cli@22.2.8` (`7.8.5`), `@serenity-js/core@3.48.0` (`7.8.5`), **`@cucumber/cucumber@13.2.1` (exact `7.8.5`)** | `semver@7.8.6` (`^7.8.5` for `sharp`, exact in Angular `22.3.2` & Serenity `3.50.0`; note upstream `@cucumber/cucumber@13.3.0` still pins exact `7.8.5`) | Top-level `semver@7.8.6` clears `--omit=dev` to `0`; scoped override `"@cucumber/cucumber": { "semver": "7.8.6" }` clears full lockfile to `0` (Decision D1(a)). |

### 3. Live verification of GitHub Action SHAs and Windows CLI resolution

Every Action currently used in [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) was queried live via `gh api` on `2026-12-23`:

| Action & current major in `ci.yml` | Verified 40-char commit SHA | Exact release tag | Verified `action.yml` runtime |
|---|---|---|---|
| `actions/checkout@v5` | `fbc6f3992d24b796d5a048ff273f7fcc4a7b6c09` | `v5.1.0` | `node24` |
| `actions/setup-node@v5` | `a0853c24544627f65ddf259abe73b1d18a591444` | `v5.0.0` | `node24` |
| `actions/setup-python@v6` | `ece7cb06caefa5fff74198d8649806c4678c61a1` | `v6.3.0` | `node24` |
| `actions/setup-java@v5` | `b6effb05e454b25005698d916606bdc6ffcbf961` | `v5.7.0` | `node24` |
| `actions/upload-artifact@v6` | `b7c566a772e6b6bfb58ed0dc250532a479d7789f` | `v6.0.0` | `node24` |
| `actions/download-artifact@v7` | `37930b1c2abaa49bbe596cd826c3c89aef350131` | `v7.0.0` | `node24` |
| `actions/upload-pages-artifact@v5` | `184611a949513b20f61dfa428290541c8711cfdf` | `v5.0.1` | `composite` |
| `actions/deploy-pages@v5` | `368f82528645a54fb793d4d04e342629a3f51346` | `v5.0.1` | `node24` |

Additional read-only probes on `main@b1e627d`:
  - **Shell-free `npm-cli.js` path on Windows:** Verified empirically on the local Windows Node 24 installation that `join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js')` resolves to an existing script alongside `node.exe`, so both `npm run` invocations (via `process.env.npm_execpath`) and direct `node tools/run-ui-suite.mjs` invocations can launch `npm` via `process.execPath` with zero `shell: true`.
  - **Surface-branching regex scan check:** Scanning `step-definitions/`, `screenplay/tasks/`, `screenplay/questions/`, and `ScenarioState.ts` confirmed benign doc comments contain lowercase `"every surface"`. Keeping `SURFACE|surfaceName|CallDomainCore|CallLoanApi|BrowseTheWorkbench|BrowserBackend` case-sensitive while matching `/\b(?:nextjs|next\.js|angular)\b/i` case-insensitively prevents false positives while catching framework leaks.
  - **`build-reports.mjs` source-extraction coupling:** [`tools/build-reports.mjs`](../../tools/build-reports.mjs) lines 245-246 extract `private async clickAction(` and `approve = (user` directly from `BrowseTheWorkbench.ts` via regex and brace-depth scanning; Workstream 3 must preserve both declarations intact.

## Proposed design

### Workstream 1 - Dependencies, Audit Policy & Weekly CI Audit (Theme 1 & XPS-01 D6)

1. **Exact manifest updates and shared lockfile resolution:**
   - In [`demo-apps/demoapp002-angular-spa/package.json`](../../demo-apps/demoapp002-angular-spa/package.json): bump `@angular/build` and `@angular/cli` from `22.2.8` to `22.3.2`, and (under Decision D2(a)) align `@angular/common`, `@angular/compiler`, `@angular/core`, `@angular/forms`, `@angular/platform-browser`, `@angular/router`, and `@angular/compiler-cli` from `22.2.7` to `22.3.4`. Keep `typescript@6.0.3`, `rxjs@7.8.2`, `tslib@2.8.1`.
   - In [`test-harnesses/harness-serenity/package.json`](../../test-harnesses/harness-serenity/package.json): bump `@serenity-js/assertions`, `@serenity-js/console-reporter`, `@serenity-js/core`, `@serenity-js/cucumber`, and `@serenity-js/serenity-bdd` from `3.48.0` to `3.50.0`. Keep `@cucumber/cucumber@13.2.1`, `playwright@1.63.0`, `@axe-core/playwright@4.13.0`, `typescript@6.0.3`.
   - In root [`package.json`](../../package.json) (under Decision D1(a)): add `"overrides": { "@cucumber/cucumber": { "semver": "7.8.6" } }` so the upstream exact pin inside `@cucumber/cucumber@13.2.1` resolves to the non-breaking patch `7.8.6`.
   - Refresh root [`package-lock.json`](../../package-lock.json) using the disciplined lock-only procedure established in [`LOAN-MAINT-01`](2026-12-09_loan-maint-01-dependency-repair.md#how-the-resolution-was-selected) (verifying `npm ls --all` preserves nested Babel 8 dependencies under `@angular/compiler-cli`, optional native packages for SWC/Rolldown/Oxc/sharp across Windows and Linux, and SHA-512 integrity fields). Verify `semver@7.8.6`, `vite@8.3.8`, `axios@1.22.0`, `css-what@8.1.0`, `domutils@4.1.2`, and `parse5@8.1.1`.
2. **Audit policy and fail-closed evaluator:**
   - Create `docs/dependency-audit-policy.md`: defines thresholds (`0` vulnerabilities at all severities for `--omit=dev`; `0` critical/high for full lockfile, with `--strict-all` gating `0` moderate as well when Decision D1(a) is active), exception schema (`advisory`, `packagePath`, `owner`, `reason`, `expiry <= 90 days`, `trackingLink`), and the explicit removal trigger for `overrides["@cucumber/cucumber"].semver`.
   - Create `tools/check-dependency-audit.mjs` (pure Node ESM, zero external packages): runs `npm audit --package-lock-only --omit=dev --ignore-scripts --json` and `npm audit --package-lock-only --ignore-scripts --json` (or evaluates pre-captured JSON paths for deterministic testing/CI), fails closed (exit `1`) on missing/empty/malformed JSON, missing numeric `metadata.vulnerabilities` fields, any production vulnerability (`> 0`), or any blocking full-graph finding (`high`/`critical` > 0, plus `moderate` > 0 when `--strict-all` is set), and writes a Markdown summary + raw evidence JSON to `target/audit/`.
   - Add `tools/tests/dependency-audit.test.mjs` covering clean reports, missing/empty/malformed files, missing metadata fields, prod moderate failure, dev high/critical failure, and `--strict-all` moderate failure; include it in `npm run test:tools`. Add `"audit:ci": "node tools/check-dependency-audit.mjs --strict-all"` (or without `--strict-all` if D1(b)) to root `package.json`.
3. **Weekly workflow and CI SHA-pinning:**
   - Create `.github/workflows/dependency-audit.yml`:
     - Triggers: `schedule: [{ cron: '0 6 * * 1' }]` (Mondays 06:00 UTC), `workflow_dispatch`, and `pull_request` on paths `.github/workflows/dependency-audit.yml`, `package.json`, `package-lock.json`, `demo-apps/*/package.json`, `packages/*/package.json`, `test-harnesses/*/package.json`, `docs/dependency-audit-policy.md`, `tools/check-dependency-audit.mjs`, `tools/tests/dependency-audit.test.mjs`.
     - Hardening: `permissions: { contents: read }`, `concurrency: { group: dependency-audit-${{ github.ref }}, cancel-in-progress: false }`, `timeout-minutes: 10`, `persist-credentials: false`, Node from `.nvmrc`, runs `node --test tools/tests/dependency-audit.test.mjs` then `node tools/check-dependency-audit.mjs --out target/audit`, appends `target/audit/audit-summary.md` to `$GITHUB_STEP_SUMMARY` (`if: always()`), and uploads `target/audit/` via SHA-pinned `actions/upload-artifact` (`if: always()`, `retention-days: 7`, `if-no-files-found: error`). Uses `--package-lock-only --ignore-scripts` so no `npm ci` or lifecycle scripts run.
   - Update [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml): pin all 8 existing Actions to their verified 40-char commit SHAs with `# vX.Y.Z` trailing comments while preserving every existing job name, `persist-credentials: false`, `timeout-minutes`, `permissions`, and `concurrency` invariant.

### Workstream 2 - Fail-Closed Parity Gate & Unconditional CI Fixtures (Theme 2 & Potential Next Step 6)

1. **Harden [`tools/check-parity.mjs`](../../tools/check-parity.mjs):**
   - **Zero-step and unfinished scenarios:** Track `stepCount` (incremented on each `testStepFinished`) and `finished` (`testCaseFinished`) per `testCaseStartedId`. Any started test case with `stepCount === 0` or missing `testCaseFinished` is recorded as `FAILED` with an explicit failure entry citing the surface and test-case ID.
   - **Structured NDJSON parse errors & empty files:** Wrap `JSON.parse(line)` in `try/catch`, recording `${surface}.ndjson line ${lineNo}: malformed JSON (${err.message})` into `failures` rather than throwing an uncaught stack trace. Fail explicitly if a report file is zero bytes or contains zero parsed messages.
   - **Zero-scenario folders:** Require `expected > 0` for every folder in `REACH`, and catch missing/unreadable `features-shared/<folder>` directories as explicit failures rather than letting `0 === 0` pass.
   - **Surface-branching scan expansion:** Extend the static source scan from `step-definitions/` alone to all four surface-agnostic harness locations:
     - `test-harnesses/harness-serenity/src/step-definitions/`
     - `test-harnesses/harness-serenity/src/screenplay/tasks/`
     - `test-harnesses/harness-serenity/src/screenplay/questions/`
     - `test-harnesses/harness-serenity/src/screenplay/ScenarioState.ts`
     Check `/SURFACE|surfaceName|CallDomainCore|CallLoanApi|BrowseTheWorkbench|BrowserBackend/` (case-sensitive) and `/\b(?:nextjs|next\.js|angular)\b/i` (case-insensitive).
   - **Injectable directories for subprocess negative controls:** Honour optional `PARITY_FEATURES_DIR` and `PARITY_HARNESS_SRC_DIR` environment variables (defaulting to `features-shared` and `test-harnesses/harness-serenity/src`) alongside existing `PARITY_REPORTS_DIR`, keeping default CLI invocations unchanged.
2. **Unconditional static-CI negative controls (`Potential Next Step 6`):**
   - Add minimal committed synthetic fixtures under `tools/tests/fixtures/parity/` (covering `domain-rules`, `workflows`, and `ui-only` mini feature files plus matching synthetic `core.ndjson`, `api.ndjson`, `angular.ndjson`, and `nextjs.ndjson` streams with valid `pickle`, `testCase`, `testCaseStarted`, `testStepFinished`, and `testCaseFinished` messages).
   - Update [`tools/tests/report-tooling.test.mjs`](../../tools/tests/report-tooling.test.mjs) so the `check-parity.mjs` subprocess test suite runs **unconditionally in CI `static` with 0 skipped tests** against temporary copies of the synthetic fixtures (clean pass, tampered step text -> `DIFFERS from core`, missing surface file, empty/zero-byte file, malformed JSON line, zero-step / truncated `testCaseStarted`, count mismatch, zero-scenario feature folder, and injected surface token in `tasks/` and `questions/`). When real four-surface reports are present locally, also assert clean + tampered parity on the real reports without skipping when absent (use an explicit conditional assertion or separate opt-in check only when present, keeping `node --test` skip count at `0`).

### Workstream 3 - API Auth-Before-Validation, OpenAPI Tightening & Screenplay Harness (Theme 3)

1. **Node service security & spec section 4.3/7.2 order (`R-02`):**
   - [`demo-apps/demoapp001-node-service/src/session.ts`](../../demo-apps/demoapp001-node-service/src/session.ts) (line 36): guard `decodeURIComponent(rest.join('='))` in `try/catch`, returning `undefined` on `URIError` so malformed percent-encoded cookies yield `401 UNAUTHENTICATED` with no stack trace.
   - [`packages/domain-core/src/service.ts`](../../packages/domain-core/src/service.ts): keep all enforcement exclusively in `domain-core` (DR-004) by adding thin authorisation pre-check methods sharing the exact same internal logic as `submit`, `decline`, and `list`:
     - `authorizeRead(actor: string | undefined): void` (runs `readAs(actor)` -- check 1 & check 2).
     - `authorizeSubmit(actor: string | undefined): void` (runs check 1 + audited check 2 for `'submit'`).
     - `authorizeDecline(actor: string | undefined, id: string): void` (runs check 1 + `load(id)` check 0 + audited checks 2-7 for `'decline'`).
     When an authorised caller proceeds to `submit(...)` or `decline(...)`, the subsequent domain call re-checks deterministically without emitting duplicate audit events (denials throw before `parse(...)` runs and emit exactly one `AUTHORISATION_DENIED` event where checks 2-7 apply).
   - [`demo-apps/demoapp001-node-service/src/app.ts`](../../demo-apps/demoapp001-node-service/src/app.ts):
     - Call `namespace.service.authorizeRead(user)` before validating `req.query.status` on `GET /applications` (line 94).
     - Call `namespace.service.authorizeSubmit(user)` before `parse(NewApplicationBody, req.body)` on `POST /applications` (line 102).
     - Call `namespace.service.authorizeDecline(user, req.params.id)` before `parse(DeclineBody, req.body)` on `POST /applications/:id/decline` (line 117).
     - Add `.max(500)` to `DeclineBody = z.object({ reason: z.string().max(500) })` (matching OpenAPI line 182; enforced after checks 1-7).
     - Replace `req.header('X-Test-Control-Token') !== token` (line 180) with constant-time `timingSafeEqual` over UTF-8 buffers of equal length (matching `session.ts` line 24).
2. **OpenAPI 3.1 contract & applicant money normalisation (`R-06`, subject to Decision D3(a)):**
   - [`packages/domain-core/src/service.ts`](../../packages/domain-core/src/service.ts) (line 62): normalise `applicant.netMonthlyIncome`, `applicant.monthlyCreditCommitments`, and `applicant.essentialMonthlyExpenditure` using `formatMoney(parseMoney(...))` so inputs like `"3000"` or `"3000.5"` are stored and returned as exact two-decimal strings per DR-008.
   - [`docs/.architecture/openapi.yaml`](../.architecture/openapi.yaml):
     - Add `applicant: { $ref: '#/components/schemas/Applicant' }` to `Application` (and `required`).
     - Type `AuditEvent.applicationId` as `{ type: [string, 'null'] }` (matching spec section 8 and `types.ts` line 103).
     - Declare `'400': { $ref: '#/components/responses/Problem' }` on operations accepting JSON bodies, query filters, or required test-mode namespaces.
     - Set `additionalProperties: false` on response schemas (`Application`, `Applicant`, `RuleResult`, `StaffMember`, `AuditEvent`, `DeclineNotice`, `Problem`) so Ajv catches future contract drift automatically.
   - Extend [`demo-apps/demoapp001-node-service/test/contract.test.ts`](../../demo-apps/demoapp001-node-service/test/contract.test.ts) and [`packages/domain-core/test/service.test.ts`](../../packages/domain-core/test/service.test.ts) with tests for unauthenticated/auditor malformed bodies (`401`/`403` + `AUTHORISATION_DENIED` audit check), malformed `Cookie` header (`401`, no `500`), oversized 501-char decline reason (`400 INVALID_REQUEST`), happy-path manual `decline`, `withdraw`, `reset`, and `"3000"` -> `"3000.00"` applicant money normalisation.
3. **Screenplay browser reload elimination, `WorkbenchBackend` LSP fix & sync hardening (`R-05`):**
   - **Audit-trail single-fetch question:** Move rule-result table projection into [`test-harnesses/harness-serenity/src/screenplay/questions/TheApplication.ts`](../../test-harnesses/harness-serenity/src/screenplay/questions/TheApplication.ts) (e.g. `TheAuditTrail.ruleResultMap()` or `TheAuditTrail.ruleResultsFor(rules)`) so [`test-harnesses/harness-serenity/src/step-definitions/assert.steps.ts`](../../test-harnesses/harness-serenity/src/step-definitions/assert.steps.ts) (lines 59-71) reads the audit trail **once** instead of navigating 4 times per table.
   - **Epoch-invalidated settled-page reads in `BrowserBackend`:** Add a monotonic `mutationEpoch` counter on `ApiBackend` (incremented on every `setClock`, `setStaff`, `changeRole`, `setCreditScore`, `submit`, `approve`, `decline`, `withdraw`, `requestHumanReview`) and increment a companion browser-mutation epoch inside `BrowserBackend` on every command (normal or forced). Track each user context's last settled `(pathname, epoch)` plus cached read projection for that exact epoch:
     - When `get(user, id)`, `auditTrail(user, id)`, or `declineNotice(user, id)` is called for the same `(user, pathname)` at the same epoch, reuse the settled DOM / projection without repeating `page.goto(...)`.
     - After `submit()` / `submitWithKeyboard()`, the browser has already landed on `/applications/${created.id}` -- settle on `[data-testid="status"]` and read directly from the current DOM without an extra `page.goto(...)`.
     - After `clickAction()` / `decline()`, wait cleanly for the updated view to settle (on Angular, await the post-command `GET /api/v1/applications/${id}` refresh triggered by `application-detail.ts` line 142; on Next.js, await the PRG redirect settle) and read directly without an extra `page.goto(...)`.
     - On ANY intervening mutation or clock/role/bureau change (including lazy expiry), the epoch advances and forces a fresh `page.goto(...)`, preserving fresh-read correctness.
     - Preserve `private async clickAction(` and `approve = (user` declarations in `BrowseTheWorkbench.ts` so `tools/build-reports.mjs` lines 245-246 continue extracting the live code comparison cleanly.
   - **`WorkbenchBackend` LSP & ISP alignment:**
     - Add `data-sequence` and `data-at` attributes onto the `<tr data-testid="audit-event">` row in [`demo-apps/demoapp002-angular-spa/src/app/pages/audit-trail.ts`](../../demo-apps/demoapp002-angular-spa/src/app/pages/audit-trail.ts) (line 23) and `demo-apps/demoapp003-nextjs-bff/app/applications/[id]/audit/page.tsx` (line 41). Update `BrowserBackend.auditTrail()` to read the real `Number(row.getAttribute('data-sequence'))`, real ISO `row.getAttribute('data-at')`, and real `applicationId: id` (removing synthetic `index + 1`, `''`, and `null`).
     - In [`test-harnesses/harness-serenity/src/screenplay/backend.ts`](../../test-harnesses/harness-serenity/src/screenplay/backend.ts), narrow `WorkbenchBackend` read return types to honest surface-portable projections: `ObservedApplication` (omitting unrendered `applicant` and `decidedAt` fields that `Application` naturally satisfies via structural typing), `ApplicationSummary` (`{ id: string }`, eliminating the unsafe `{ id } as Application` cast in `BrowserBackend.list()`), and `AuditEvent` (now genuinely populated by all surfaces). Update [`OperateTheWorkbench.ts`](../../test-harnesses/harness-serenity/src/screenplay/abilities/OperateTheWorkbench.ts) and [`TheApplication.ts`](../../test-harnesses/harness-serenity/src/screenplay/questions/TheApplication.ts) signatures accordingly.
   - **Synchronisation and teardown fixes:**
     - In `BrowserBackend.commandOutcome()` (lines 392-404), on Next.js server rendering wait for a *new* navigation triggered by the click/submit (using a pre-registered `page.waitForEvent('framenavigated', ...)` / `page.waitForResponse` for the Server Action POST paired with URL extraction) rather than matching any already-present `?done=`/`?refused=` query parameter.
     - In `BrowserBackend.view()` (line 325), replace `await p.waitForLoadState('networkidle')` with an explicit per-page readiness locator map (`application queue` -> `table`, `new application` -> `button[type="submit"]`, `application detail` -> `[data-testid="status"], [data-testid="error"]`, `audit trail` -> `table`, `decline notice` -> `[data-testid="human-review-offer"], [data-testid="error"]`).
     - In `BrowserBackend.submitWithKeyboard()` (lines 195-197), assert after the Tab loop that `(await page.evaluate(() => document.activeElement?.id)) === 'applicantRef'`, throwing a descriptive error if focus did not reach the first form input.
     - In [`test-harnesses/harness-serenity/src/support/serenity.ts`](../../test-harnesses/harness-serenity/src/support/serenity.ts) (lines 48-54), wrap `await session?.close()` in `try { ... } finally { session = undefined; resetScenario(); }`.

### Workstream 4 - Windows Portability & Suite Runner Hardening (Theme 5.3 / R-04)

1. **Shell-free process helper (`tools/spawn-utils.mjs`):**
   - Resolve `npm-cli.js` shell-free: prefer `process.env.npm_execpath` when present (if it ends with `.js` / `.cjs` / `.mjs`), else probe `join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js')` (Windows) and `join(dirname(process.execPath), '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js')` (POSIX). Fail with a clear diagnostic error if no npm CLI script is found.
   - Spawn `process.execPath` with `[npmCliPath, ...args]` and `shell: false` -- zero `DEP0190` warnings and exact argument boundary preservation for passthrough flags such as `-- --name "Debt service ratio"`.
   - Provide a shared `waitUntilHealthy(url, check, children, timeoutMs)` helper that tracks `exit` / `error` listeners on every spawned server child and aborts immediately if any child exits unexpectedly (e.g. `EADDRINUSE`), plus a `stopChildren(children)` helper registered on `SIGINT`/`SIGTERM` that terminates children and awaits exit (with a short force-kill fallback) before exiting.
2. **Refactor [`tools/run-api-suite.mjs`](../../tools/run-api-suite.mjs) and [`tools/run-ui-suite.mjs`](../../tools/run-ui-suite.mjs):**
   - Adopt `tools/spawn-utils.mjs`, removing all `shell: process.platform === 'win32'` calls, wiring `SIGINT`/`SIGTERM` handlers, checking child liveness during startup health polling, and awaiting child shutdown before exiting.
3. **Cross-platform oracle launcher (`tools/run-oracle.mjs` + [`package.json`](../../package.json)):**
   - Replace `"check:oracle"` in `package.json` with `"node tools/run-oracle.mjs"`.
   - `tools/run-oracle.mjs` probes `process.env.PYTHON` (if explicitly set, fails closed if invalid rather than falling back silently), then `python3`, then `python` using `spawnSync(candidate, ['--version'], { shell: false })`, verifying exit `0` and stdout/stderr matching `/^Python 3\./` (which cleanly skips the Windows Store `python3` stub).
   - Executes both `<python> -m unittest discover -s tools/tests -p test_*.py` and `<python> tools/check-expected-values.py` in sequence with `shell: false`. If `ZoneInfoNotFoundError` or `No module named 'gherkin'` appears, prints actionable guidance (`pip install gherkin-official==42.0.1 tzdata`) before returning exit `1`.
   - Also guard [`tools/report-timings.mjs`](../../tools/report-timings.mjs) lines 37-40 against empty `durations` arrays (failing cleanly or emitting `null` instead of `NaN`).
   - Add `tools/tests/runner-portability.test.mjs` (wired into `npm run test:tools`) testing `resolveNpmCliPath`, shell-free argv forwarding with spaces/quotes (zero `DEP0190`), immediate failure when a child server exits early during health polling, and `run-oracle.mjs` failing closed on an invalid `PYTHON` override.

### Workstream 5 - Governance, Documentation & Backlog Reconciliation (Theme 4 & Section D)

  - [`docs/decision-register.md`](../decision-register.md): append a dated maintenance update under `DR-009` documenting the `LOAN-MAINT-02` versions (preserving the Phase 1 table and 9 December 2026 note intact); under Decision D4(a), append a brief scope-alignment note to `DR-012`.
  - [`docs/.design/loan-origination-platform-specification.md`](../.design/loan-origination-platform-specification.md): under Decision D4(a), clarify section 10.2 table rows for `/sign-in` (username text input) and `/applications` (full namespace queue in UI; optional `?status=` filter on REST API).
  - [`CHANGELOG.md`](../../CHANGELOG.md): backfill merged December PRs (`LOAN-DOCS` PR #22/#23, `LIFECYCLE-P7-B2` PR #24/#25, `LOAN-MAINT-01` PR #26/#27, P-15 candidates PR #28/#29, code review PR #30) and record `LOAN-MAINT-02` under `[Unreleased]`.
  - [`README.md`](../../README.md): update the Verification/Results section to list `npm run test:tools` and the 6 oracle tests alongside existing suite counts, document `npm run audit:ci`, `.github/workflows/dependency-audit.yml`, and `docs/dependency-audit-policy.md`, and note cross-platform `npm run check:oracle`.
  - [`docs/backlog.md`](../backlog.md) (v15 -> v16): record Risk #5 (December 2026 npm advisories + missing weekly audit workflow) and move it to `Resolved Risks` on verified delivery; move Potential Next Step 6 (`Test the parity gate with empty, malformed and mismatched reports`) to `Delivered from Potential Next Steps` (keeping item numbering intact); retain Potential Next Steps #1-#4 as unrequested optional candidates; return project posture to **resting** with `0` open risks.
  - Author immutable `docs/implementation-logs/YYYY-MM-DD_loan-maint-02-tranche-3-remediation.md` and `docs/walkthroughs/YYYY-MM-DD_loan-maint-02-tranche-3-remediation.md`, append the `Outcome` section to this plan, and update [`_index.md`](_index.md) after verified delivery.

### Alternatives considered, trade-offs and risks

  - **Alternative 1 (Docs-only / defer runtime & harness fixes):** Rejected under approved `XPS-01` D1; would leave 1 production moderate + 2 critical + 5 high npm findings, pre-auth Zod schema disclosure, and Windows `DEP0190` / `check:oracle` breakage unfixed.
  - **Alternative 2 (Split into 4-5 separate PRs per theme):** Rejected under `XPS-01` D1 to avoid repeated lockfile/backlog churn and review fatigue; mitigated by strict single-concern commits inside one consolidated maintenance PR (with D5(b) available if the owner prefers a separate plan PR).
  - **Risk 1 - Angular `22.3.x` nested Babel resolution in shared `package-lock.json`:** `LOAN-MAINT-01` observed npm occasionally dropping nested Babel 8 records under `@angular/compiler-cli/node_modules`. *Mitigation:* Follow `LOAN-MAINT-01`'s exact lock-only refresh sequence, validate `npm ls --all` on clean `npm ci` on both Windows and Linux CI, and isolate dependency updates in Commit 2.
  - **Risk 2 - Browser read caching masking lazy expiry or cross-actor changes:** *Mitigation:* Epoch counter increments on every `TestControlBackend` call (`setClock`, `setStaff`, `changeRole`, `setCreditScore`) and every `OperateTheWorkbench` mutation (normal, arranging, forcing), guaranteeing a fresh `page.goto(...)` after any state or clock transition.
  - **Risk 3 - Breaking `build-reports.mjs` source-snippet extraction:** *Mitigation:* Preserve exact method signatures (`private async clickAction(`, `approve = (user`) in `BrowseTheWorkbench.ts` and verify `npm run report:html` locally and in CI.
  - **Risk 4 - Advisory feed drift between planning (`2026-12-23`) and execution:** *Mitigation:* Step 0 re-runs live `npm audit` and checks `origin/main` before Commit 2; if new advisories require out-of-scope major upgrades, pause for a linked revision.

## Steps

Execute strictly in order only after explicit owner approval of `LOAN-MAINT-02 v1` and Decisions D1-D5:

1. **Pre-implementation check (read-only):** Fetch `origin/main`, confirm HEAD matches `b1e627d` (or reconcile any concurrent commits), confirm zero open PRs, and re-run read-only `npm audit --package-lock-only --omit=dev` and `npm audit --package-lock-only` to capture exact execution-day baseline JSON. Review [`docs/.design/loan-origination-platform-specification.md`](../.design/loan-origination-platform-specification.md) (sections 4.3, 7.2, 8, 10.2), [`docs/.architecture/openapi.yaml`](../.architecture/openapi.yaml), and [`docs/decision-register.md`](../decision-register.md) (`DR-004` through `DR-018`).
2. **Commit 1 - Owner-approved plan & index (branch `maint/loan-maint-02-tranche-3-remediation`):** Record the owner's verbatim decision, date, identity, version, and Decisions D1-D5 in this plan (`status: approved`, `approved: "YYYY-MM-DD"`, `approved-by: Gary Brooks`), update [`_index.md`](_index.md), and commit these two planning files alone before any code or manifest edit. Then transition `status` and `delivered` to `in-progress`.
3. **Commit 2 - Isolated dependency remediation:**
   - Update [`demo-apps/demoapp002-angular-spa/package.json`](../../demo-apps/demoapp002-angular-spa/package.json), [`test-harnesses/harness-serenity/package.json`](../../test-harnesses/harness-serenity/package.json), and (if D1(a)) root [`package.json`](../../package.json) `overrides`.
   - Refresh [`package-lock.json`](../../package-lock.json) lock-only; verify `npm ci`, `npm ls --all`, `npm audit --package-lock-only --omit=dev` (exit `0`, `0` findings), `npm audit --package-lock-only` (exit `0` under D1(a); `0` critical/high under D1(b)), and `npm run typecheck`.
   - Append the dated maintenance note under `DR-009` in [`docs/decision-register.md`](../decision-register.md).
4. **Commit 3 - API security, OpenAPI contract & Screenplay harness fixes:**
   - Update [`packages/domain-core/src/service.ts`](../../packages/domain-core/src/service.ts), [`demo-apps/demoapp001-node-service/src/session.ts`](../../demo-apps/demoapp001-node-service/src/session.ts), [`demo-apps/demoapp001-node-service/src/app.ts`](../../demo-apps/demoapp001-node-service/src/app.ts), and (if D3(a)) [`docs/.architecture/openapi.yaml`](../.architecture/openapi.yaml).
   - Add negative and happy-path contract/unit tests in [`demo-apps/demoapp001-node-service/test/contract.test.ts`](../../demo-apps/demoapp001-node-service/test/contract.test.ts) and [`packages/domain-core/test/service.test.ts`](../../packages/domain-core/test/service.test.ts) (run must-fail checks before enabling fixes).
   - Add `data-sequence` and `data-at` attributes in [`demo-apps/demoapp002-angular-spa/src/app/pages/audit-trail.ts`](../../demo-apps/demoapp002-angular-spa/src/app/pages/audit-trail.ts) and `demo-apps/demoapp003-nextjs-bff/app/applications/[id]/audit/page.tsx`.
   - Update [`test-harnesses/harness-serenity/src/screenplay/backend.ts`](../../test-harnesses/harness-serenity/src/screenplay/backend.ts), [`OperateTheWorkbench.ts`](../../test-harnesses/harness-serenity/src/screenplay/abilities/OperateTheWorkbench.ts), `CallLoanApi.ts`, [`BrowseTheWorkbench.ts`](../../test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts), [`TheApplication.ts`](../../test-harnesses/harness-serenity/src/screenplay/questions/TheApplication.ts), [`assert.steps.ts`](../../test-harnesses/harness-serenity/src/step-definitions/assert.steps.ts), and [`serenity.ts`](../../test-harnesses/harness-serenity/src/support/serenity.ts).
5. **Commit 4 - Fail-closed parity gate, synthetic fixtures & Windows portable runners/oracle:**
   - Harden [`tools/check-parity.mjs`](../../tools/check-parity.mjs) and guard [`tools/report-timings.mjs`](../../tools/report-timings.mjs); commit minimal synthetic fixtures under `tools/tests/fixtures/parity/`.
   - Create `tools/spawn-utils.mjs` and `tools/run-oracle.mjs`; update [`tools/run-api-suite.mjs`](../../tools/run-api-suite.mjs), [`tools/run-ui-suite.mjs`](../../tools/run-ui-suite.mjs), and root [`package.json`](../../package.json) (`check:oracle`, `test:tools`).
   - Update [`tools/tests/report-tooling.test.mjs`](../../tools/tests/report-tooling.test.mjs) and create `tools/tests/runner-portability.test.mjs` proving all failing negative controls with `0` skips.
6. **Commit 5 - Audit policy, fail-closed evaluator & hardened CI workflows:**
   - Create `docs/dependency-audit-policy.md`, `tools/check-dependency-audit.mjs`, and `tools/tests/dependency-audit.test.mjs`; add `"audit:ci"` to root [`package.json`](../../package.json) and include `dependency-audit.test.mjs` in `test:tools`.
   - Create `.github/workflows/dependency-audit.yml` (Mondays 06:00 UTC, SHA-pinned Actions, read-only permissions, `timeout-minutes: 10`).
   - SHA-pin all 8 Actions in [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml).
7. **Commit 6 - Governance, docs, backlog & delivery records:**
   - Reconcile [`CHANGELOG.md`](../../CHANGELOG.md), [`README.md`](../../README.md), [`docs/backlog.md`](../backlog.md) (v16), and (if D4(a)) [`docs/.design/loan-origination-platform-specification.md`](../.design/loan-origination-platform-specification.md) section 10.2 & [`docs/decision-register.md`](../decision-register.md) `DR-012`.
   - Write `docs/implementation-logs/YYYY-MM-DD_loan-maint-02-tranche-3-remediation.md` and `docs/walkthroughs/YYYY-MM-DD_loan-maint-02-tranche-3-remediation.md`.
   - Run full end-to-end verification locally (`npm run audit:ci`, `npm run verify`, `npm run report:timings`, `npm run report:html`, repeat `npm run test:tools`), open the PR without merging, verify all hosted CI jobs (`CI` and `Dependency audit`) pass, and present evidence to the owner for separate merge authorisation.

## Verification

### Mandatory failing negative controls

Every hardened guard and defect fix below MUST be proven with an automated or captured negative control that fails deterministically on the bad/pre-fix input:

| Target / Workstream | Failing negative-control probe | Expected fail-closed result |
|---|---|---|
| **WS1 - Baseline lockfile audit** | Run `npm audit --package-lock-only --omit=dev` and `npm audit --package-lock-only` on pre-fix `main@b1e627d` | Both exit `1` (`1` prod moderate `semver@7.8.5`; `15` full entries incl. `2` critical `vite`, `5` high `axios`/`domutils`/`parse5`). Post-fix: exit `0`, `0` blocking findings. |
| **WS1 - `tools/check-dependency-audit.mjs`** | Feed (a) missing file, (b) empty/malformed JSON, (c) JSON missing `metadata.vulnerabilities`, (d) prod JSON with `moderate: 1`, (e) full JSON with `high: 1`, and (f) full JSON with `moderate: 1` under `--strict-all` (`tools/tests/dependency-audit.test.mjs`) | Every case exits non-zero (`1`) with explicit diagnostic reason; clean `0/0/0/0` JSON exits `0`. |
| **WS2 - `tools/check-parity.mjs` tampered step** | Tamper one `domain-rules` step text in synthetic `nextjs.ndjson` (runs unconditionally in CI `static`, 0 skips) | Exits `1` with `DIFFERS from core`, `(tampered)`, and `PARITY FAIL`. |
| **WS2 - `tools/check-parity.mjs` empty / malformed / zero-step / mismatch / zero-folder** | Subprocess calls with: (a) zero-byte `api.ndjson`, (b) malformed JSON line in `angular.ndjson`, (c) `testCaseStarted` with `0` `testStepFinished` or missing `testCaseFinished`, (d) dropped scenario count mismatch, (e) empty `features-shared/domain-rules` temp folder | Every single case exits `1` with structured `PARITY FAIL` naming the surface/folder/line; clean synthetic 4-surface fixture exits `0` (`PARITY PASS`). |
| **WS2 - `tools/check-parity.mjs` surface branching in `tasks/` & `questions/`** | Inject `BrowseTheWorkbench` or `Angular` into a temp copy of `screenplay/tasks/Submit.ts` and `screenplay/questions/TheApplication.ts` via `PARITY_HARNESS_SRC_DIR` | Exits `1` with `PARITY FAIL` naming the offending file; real harness exits `0`. |
| **WS3 - Auth-before-Zod (`app.ts`)** | (a) Unauthenticated `POST /api/v1/applications` with `{}`, `POST /api/v1/applications/:id/decline` with `{}`, and `GET /api/v1/applications?status=BOGUS`; (b) `AUDITOR` posting `{}` to `/applications` and `/decline` (`contract.test.ts`) | Fails before fix (`400 INVALID_REQUEST` leaking Zod paths); after fix returns `401 UNAUTHENTICATED` (no audit) for (a) and `403 ROLE_NOT_PERMITTED` + `AUTHORISATION_DENIED` audit event for (b). |
| **WS3 - Malformed `Cookie` (`session.ts`)** | Send `Cookie: lop_session=%E0%A4%A` to `GET /api/v1/me` (`contract.test.ts`) | Fails before fix (`500 INTERNAL_ERROR` + `URIError` stack trace); after fix returns `401 UNAUTHENTICATED` with zero uncaught errors. |
| **WS3 - Oversized decline reason & OpenAPI closure (`R-06`)** | Authorised underwriter posts `{ reason: 'x'.repeat(501) }` to `/decline`; Ajv validates all responses against closed schemas (`contract.test.ts`) | Returns `400 INVALID_REQUEST` validated against OpenAPI `'400'` Problem schema; injecting an undeclared response key fails Ajv `additionalProperties: false`. |
| **WS3 - Screenplay epoch invalidation & keyboard focus (`R-05`)** | (a) Advance virtual clock past 30-day expiry between two reads on the same application; (b) break focus target in `submitWithKeyboard` | (a) Epoch invalidation forces fresh navigation and observes `EXPIRED` (all 106 Angular & 106 Next.js scenarios pass); (b) unreached `#applicantRef` throws immediately instead of typing blindly. |
| **WS4 - Windows shell-free runner & `run-oracle.mjs`** | (a) Spawn `run-api-suite.mjs` / `run-ui-suite.mjs` with a failing child process (`EADDRINUSE` / immediate exit) and inspect stderr for `DEP0190`; (b) run `tools/run-oracle.mjs` with `PYTHON=/nonexistent-python-binary` (`runner-portability.test.mjs`) | (a) Aborts immediately without waiting 30 s and emits zero `DEP0190` warnings; (b) exits non-zero cleanly naming the invalid `PYTHON` override. Real `npm run check:oracle` runs 6 unittest negative controls + 99 oracle checks across 40 scenarios on Windows and Linux. |

### Full positive verification suite

  - **Clean install & graph integrity:** `npm ci` on clean tree -> `git diff --exit-code package.json package-lock.json` -> `npm ls --all` -> `npm run audit:ci` -> `npm audit --package-lock-only --omit=dev` -> `npm audit --package-lock-only`.
  - **Local full parity & reports (Windows, Node 24 LTS + Python 3 with `gherkin-official==42.0.1` and `tzdata` + Java 21):**
      - `npm run verify` (typecheck across 5 workspaces, domain-core unit tests, Node service contract tests, `npm run test:tools` with `0` skips, `npm run check:oracle` with 6 tests + 99 values across 40 scenarios, `core` 33/33, `api` 85/85, `angular` 106/106, `nextjs` 106/106, and `PARITY PASS`, zero `DEP0190` warnings).
      - `npm run report:timings` and `npm run report:html` (4 Serenity BDD HTML reports + `index.html`, built-in planted-mismatch negative check exiting `1`, live source-snippet extraction from `BrowseTheWorkbench.ts` succeeding).
      - Repeat `npm run test:tools` with generated reports present (confirm `0` skips and all assertions green).
  - **Hosted GitHub Actions (PR & post-merge `main`):**
      - PR triggers both `CI` (all 7 PR jobs green; `deploy` skipped as expected) and `Dependency audit` (green, evidence artifact uploaded, summary written).
      - After explicit owner merge: `main` `CI` passes all 8 jobs including `Publish reports to GitHub Pages`, `workflow_dispatch` on `Dependency audit` passes on `main`, and live `https://gbrooks1970.github.io/loan-origination-parity/` + all four report links return HTTP 200.

## Delivery and rollback

  - **Repository & branch boundary:** Only `GBrooks1970/loan-origination-parity` is modified, on topic branch `maint/loan-maint-02-tranche-3-remediation` cut from `main@b1e627d`, submitted as one consolidated PR (Decision D5(a); or a separate preparatory plan PR if D5(b) is chosen). Never push directly to `main`.
  - **Merge authority:** **Owner (`Gary Brooks`) retains exclusive merge authority** for every PR, granted separately after reviewing green hosted CI evidence.
  - **Post-merge follow-up (separate repositories/PRs):**
      - Refresh paired handover `v5` in portfolio root `session-notes/` (with `build-handover-manifest.py --check`) per `XPS-01` Decision D2.
      - Sync the `loan-origination-parity` row in `portfolio-prompts/registry.yml` and regenerate `portfolio-prompts/README.md` (`check-library.py`).
  - **Rollback:**
      - Before merge: revert individual commits cleanly (dependency changes are isolated in Commit 2, runtime/harness in Commit 3, tooling in Commit 4, CI in Commit 5, docs in Commit 6) or close the draft PR.
      - After merge: revert the merge commit (`git revert -m 1 <merge-sha>`) via a reviewed revert PR. Re-verify `npm ci`, `npm run verify`, `npm run report:html`, and `main` Pages deployment; note that reverting Commit 2 would re-expose the documented December npm advisories and must reopen Risk #5 in `docs/backlog.md`.

## Decisions put to the owner

Umbrella decisions already settled on 2026-12-14 under `XPS-01 v1`: D1 (consolidated per-repo child plan + PR), D2 (selective paired handover refresh for modified repos), and D6 (uniform weekly scheduled dependency-audit workflow). The following local decisions apply specifically to `LOAN-MAINT-02 v1`:

  - **D1 - Scoped patch override for upstream `@cucumber/cucumber` exact pin on `semver@7.8.5` (`GHSA-rfgr-cjwv-66j6`):**
      - (a) Add `"overrides": { "@cucumber/cucumber": { "semver": "7.8.6" } }` in root `package.json` with a documented removal trigger in `docs/dependency-audit-policy.md` (matching Tranche 2 precedent `SGR-MAINT-06` Q2(a)). Clears BOTH `--omit=dev` and full `npm audit` to `0/0/0/0` without downgrading Cucumber.
      - (b) Add no `overrides` entry; clear `--omit=dev` to `0` and full Critical/High to `0`, and record `@cucumber/cucumber -> semver@7.8.5` as a dated 90-day dev-only moderate policy exception.
      - Recommended: **(a)**.
  - **D2 - Angular `22.3.x` minor-line alignment to clear critical `vite@8.3.5` (`GHSA-p4f5-76q4-ffq7`):**
      - (a) Bump `@angular/build` and `@angular/cli` (`22.2.8 -> 22.3.2`) AND align the 7 `@angular/*` framework/compiler-cli pins (`22.2.7 -> 22.3.4`), preserving `typescript@6.0.3` and Node `^22.22.3 || ^24.15.0`.
      - (b) Bump only `@angular/build` and `@angular/cli` (`22.2.8 -> 22.3.2`), holding the 7 `@angular/*` packages at `22.2.7`.
      - Recommended: **(a)**.
  - **D3 - Pair `R-06` OpenAPI 3.1 contract & applicant money normalisation with `R-02` in Workstream 3:**
      - (a) Include `R-06` alongside `R-02` (`'400'` Problem responses, `Application.applicant`, nullable `AuditEvent.applicationId`, `additionalProperties: false`, `DeclineBody.reason` `maxLength: 500`, and two-decimal applicant money normalisation in `domain-core`).
      - (b) Restrict Workstream 3 to `R-02` and `R-05` only, deferring `R-06`.
      - Recommended: **(a)** (Ajv in `contract.test.ts` already requires OpenAPI `'400'` declarations to test `400 INVALID_REQUEST`).
  - **D4 - Specification section 10.2 & `DR-012` wording vs delivered UIs (`R-07` / review `Q-03`):**
      - (a) Amend spec section 10.2 and `DR-012` wording to record the delivered parity UI scope (username input on `/sign-in`; full queue on `/applications`, keeping `?status=` on the REST API), preserving YAGNI.
      - (b) Build new queue status filter and seeded-staff sign-in UI controls across both Angular and Next.js with new `ui-only/` scenarios.
      - Recommended: **(a)**.
  - **D5 - Pull-request cadence:**
      - (a) One consolidated branch and PR (`maint/loan-maint-02-tranche-3-remediation`) with Commit 1 carrying the owner-approved plan + `_index.md` alone, followed by scoped Commits 2-6, returning the repository to resting after verified `main` merge.
      - (b) Two PRs: a preparatory plan-approval PR followed by the implementation PR.
      - Recommended: **(a)**.

| Decision | Options | Recommended | Owner's answer |
|---|---|---|---|
| **D1 - `@cucumber/cucumber` `semver@7.8.6` override** | (a) Scoped override + removal trigger (`0/0/0/0`); (b) 90-day dev-only moderate exception | **(a)** | **(a)** — Gary Brooks (2026-12-23) |
| **D2 - Angular `22.3.x` alignment** | (a) All 9 Angular pins to `22.3.4`/`22.3.2`; (b) Only `build`/`cli` to `22.3.2` | **(a)** | **(a)** — Gary Brooks (2026-12-23) |
| **D3 - Include `R-06` OpenAPI & money tightening** | (a) Include with `R-02`; (b) Defer `R-06` | **(a)** | **(a)** — Gary Brooks (2026-12-23) |
| **D4 - Spec 10.2 & `DR-012` alignment (`Q-03`)** | (a) Doc-align to delivered UIs; (b) Add new UI controls | **(a)** | **(a)** — Gary Brooks (2026-12-23) |
| **D5 - PR cadence** | (a) One consolidated PR (Commit 1 = plan alone); (b) Two PRs (plan PR + code PR) | **(a)** | **(a)** — Gary Brooks (2026-12-23) |

## Owner authorisation

> On 23 December 2026 the project owner (`Gary Brooks`) approved `LOAN-MAINT-02 v1` in full with Decisions `D1(a)`, `D2(a)`, `D3(a)`, `D4(a)`, and `D5(a)` under umbrella plan `XPS-01 v1`.

  - Execute the bounded Tranche 3 remediation on branch `maint/loan-maint-02-tranche-3-remediation` in ordered single-concern commits, starting with this approval commit alone.
  - Require clean production and full lockfile audits (`0/0/0/0`), all positive gates, and every mandatory failing negative control to pass.
  - Publish one consolidated unmerged pull request for review; separate explicit owner authority is required before any merge.

## Outcome

**Implemented and locally verified on 26 December 2026** on branch `maint/loan-maint-02-tranche-3-remediation` (reconciled onto `origin/main@0bb66da`); unmerged pull request opened for owner review and separate merge authority.

  - **Ordered commits:** `6ecb691` (Commit 1: approved plan + index), `370ff7c` (Commit 2: `D2(a)` Angular `22.3.4` + Serenity `3.50.0` + `DR-009`), `255cf4a` (Commit 3: WS3 API security + OpenAPI closure + Screenplay harness), `cfc03b2` (Commit 4: WS2 fail-closed parity gate + synthetic fixtures + WS4 shell-free Windows runners & oracle launcher), `3d1d91d` (Commit 5: WS1 audit policy, evaluator, weekly workflow & SHA-pinned CI Actions), followed by Commit 6 (WS5 docs, backlog v19, Kanban sync, implementation log, and walkthrough).
  - **Local verification (`v24.18.0`, npm `11.16.0`, Python `3.13.1` scratch venv):** `npm run audit:ci` PASS (`0/0/0/0` prod & full), `npm ls --all` exit `0`, `npm run lint:kanban` PASS (`kanban: in sync`), `npm run typecheck` PASS, `npm run test:unit` `62/62` PASS with `0` skips (`25` domain-core, `7` Node contract, `30` tools), `npm run check:oracle` `6/6` unittest + `99/40` PASS, full four-surface run `core` `33/33` (`2.7 s`), `api` `85/85` (`12.4 s`), `angular` `106/106` (`81.9 s`), `nextjs` `106/106` (`89.0 s`), `PARITY PASS`, `0` `[DEP0190]` warnings.
  - **Records:** [implementation log](../implementation-logs/2026-12-26_loan-maint-02-tranche-3-remediation.md), [walkthrough](../walkthroughs/2026-12-26_loan-maint-02-tranche-3-remediation.md).
  - **Post-merge verification (`2026-12-26`):** Merged on owner authority in [PR 37](https://github.com/GBrooks1970/loan-origination-parity/pull/37) at `main@8bfbfa4`. Exact-head `main` `CI` run [`51967286568`](https://github.com/GBrooks1970/loan-origination-parity/actions/runs/51967286568) passed all 8 jobs including GitHub Pages deployment; live parity evidence HTTP `200` (`105,051` B) and `/kanban/` HTTP `200` (`16,053` B) verified. Repository returns to resting with `0` open risks and `0/0` audit.
