# LOAN-MAINT-02 (Tranche 3): Cross-Portfolio Remediation — 2026-12-26

## Session Summary

Executed the owner-approved Tranche 3 remediation plan [`LOAN-MAINT-02 v1`](../implementation-plans/2026-12-23_loan-maint-02-tranche-3-remediation.md) (`D1(a)`, `D2(a)`, `D3(a)`, `D4(a)`, `D5(a)`, approved by Gary Brooks on `2026-12-23`) under umbrella plan `XPS-01 v1`. Before publication, concurrent PRs #34 (`0ec20fd`, P-13 Kanban board + `lint:kanban`), #35 (`4404e0b`, December audit remediation), and #36 (`0bb66da`, Risk #5 close-out) merged to `origin/main`; per Step 1, this branch rebased cleanly onto `origin/main@0bb66da`, preserving PRs #34–#36 intact while completing the `D2(a)` minor-line alignment (`@angular/*` `22.3.4`, `@serenity-js/*` `3.50.0`) and delivering all remaining Tranche 3 workstreams (`WS1` policy/evaluator/weekly CI/SHA-pinning, `WS2` fail-closed parity gate + `0`-skip synthetic fixtures closing Potential Next Step 6, `WS3` API auth-before-validation + OpenAPI 3.1 schema closure + Screenplay browser reload elimination, `WS4` shell-free Windows runners & cross-platform oracle launcher, and `WS5` documentation/backlog/Kanban reconciliation).

---

## Objectives

1. ✅ Commit the owner-approved plan and index alone first on `maint/loan-maint-02-tranche-3-remediation` (`6ecb691`).
2. ✅ Reconcile onto `origin/main@0bb66da` preserving `portfolio-kanban-generator@1.2.1`, `lint:kanban`, Risk #5, and Potential Next Step 7, while completing `D2(a)` dependency alignment (`370ff7c`) with `0/0/0/0` production & full audits and `npm ls --all` exit `0`.
3. ✅ Enforce spec §4.3/§7.2 auth-before-Zod order, guard `decodeURIComponent`, use `timingSafeEqual` for `X-Test-Control-Token`, tighten `openapi.yaml` (`R-06` / `D3(a)`), normalise applicant money to two decimals, eliminate redundant Screenplay browser reloads, align `WorkbenchBackend` LSP types, expose `data-sequence`/`data-at`, harden Next.js PRG waits & explicit readiness locators, assert `#applicantRef` keyboard focus, and guard `After` teardown (`255cf4a`).
4. ✅ Harden `tools/check-parity.mjs` fail-closed controls, commit synthetic parity fixtures under `tools/tests/fixtures/parity/` (0 skips in CI `static`, closing Potential Next Step 6), eliminate Windows `DEP0190` (`shell: true`) via `tools/spawn-utils.mjs`, guard `tools/report-timings.mjs` against empty durations, and wrap `check:oracle` in cross-platform `tools/run-oracle.mjs` preserving all 6 PR #32 oracle tests (`cfc03b2`).
5. ✅ Add `docs/dependency-audit-policy.md`, fail-closed `tools/check-dependency-audit.mjs` + `tools/tests/dependency-audit.test.mjs`, weekly `.github/workflows/dependency-audit.yml` (Mondays 06:00 UTC), and SHA-pin all 8 Node 24 Actions across `.github/workflows/ci.yml` (`3d1d91d`).
6. ✅ Reconcile `CHANGELOG.md` (backfilling PRs #22–#30 + Tranche 3), `README.md`, spec §10.2 & `DR-012` (`D4(a)`), `docs/backlog.md` (v18 → v19, closing Potential Next Step 6, 0 open risks), and `loan-origination-parity_implementation-kanban_v1.html` (`npm run lint:kanban`).

---

## Ordered Commit History (`origin/main@0bb66da..HEAD`)

| Commit | SHA | Scope |
|---|---|---|
| Commit 1 | `6ecb691` | `docs: record owner-approved LOAN-MAINT-02 v1 Tranche 3 plan` (plan + `_index.md` alone) |
| Commit 2 | `370ff7c` | `deps: align Angular 22.3.4 and Serenity/JS 3.50.0 (LOAN-MAINT-02 D2(a))` |
| Commit 3 | `255cf4a` | `fix: harden API auth order, OpenAPI schemas, and Screenplay browser harness` |
| Commit 4 | `cfc03b2` | `fix: harden parity gate fail-closed controls and make runners portable on Windows` |
| Commit 5 | `3d1d91d` | `ci: add fail-closed dependency audit workflow, policy, and SHA-pinned Actions` |
| Commit 6 | *(this commit)* | WS5 documentation, backlog v19, Kanban sync, implementation log, walkthrough, plan Outcome |

---

## Empirical Test & Negative-Control Results

Executed on Windows 11 (Node `v24.18.0`, npm `11.16.0`, Python `3.13.1` in an isolated scratch venv with `gherkin-official==42.0.1` and `tzdata`) inside a clean NTFS export (the host checkout sits on a FAT32 removable volume `F:` which cannot create workspace directory junctions).

### Pre-Fix Must-Fail Negative Controls

| Probe | Pre-fix observed result | Post-fix result |
|---|---|---|
| Baseline lockfile audit (`main@b1e627d`) | Prod exit `1` (`1` moderate: `semver@7.8.5`); full exit `1` (`15` entries: `2` critical, `5` high, `8` moderate) | Both exit `0` (`0/0/0/0`); `npm ls --all` exit `0` |
| WS3 `service.test.ts` money normalisation | Failed `1/24`: `'3000' !== '3000.00'` | Passed `25/25` |
| WS3 `contract.test.ts` auth-before-Zod (`app.ts`) | Failed: `POST /api/v1/applications` with `{}` returned `400` instead of `401 UNAUTHENTICATED` | Passed `7/7`: `401 UNAUTHENTICATED` (no audit) & `403 ROLE_NOT_PERMITTED` + `AUTHORISATION_DENIED` |
| WS3 `contract.test.ts` malformed Cookie (`session.ts`) | Failed: uncaught `URIError: URI malformed` at `decodeURIComponent` returning `500` | Passed: `401 UNAUTHENTICATED` with zero uncaught exceptions |
| WS3 `contract.test.ts` OpenAPI closure (`additionalProperties: false`) | Undeclared extra property previously passed Ajv | `validateApp({ ...body, unexpectedExtraField: true }) === false` |
| WS4 Windows `shell: true` (`DEP0190`) | Pre-fix `run-ui-suite.mjs` emitted `[DEP0190]` and split `\|` in `--name "expires\|keyboard..."` via `cmd.exe` (`exit 255`) | Zero `[DEP0190]` across full 4-surface run; shell-free argv preserved |
| WS1 `tools/tests/dependency-audit.test.mjs` | Covers missing/empty/malformed JSON, missing `metadata.vulnerabilities`, npm error payload, prod moderate, full high/critical, and `--strict-all` moderate | `7/7` pass |
| WS2 `tools/tests/report-tooling.test.mjs` | Covers synthetic clean + tampered step (`DIFFERS from core`), missing file, zero-byte, malformed JSON line, zero-step, missing `testCaseFinished`, count mismatch, zero-scenario folder, and injected `BrowseTheWorkbench` / `Angular` in `tasks/` & `questions/` | `16/16` pass, `0` skips (both without and with real 4-surface reports) |
| WS4 `tools/tests/runner-portability.test.mjs` | Covers `resolveNpmCliPath` zero `DEP0190`, tricky argv preservation, `waitUntilHealthy` immediate abort on child exit (`162 ms`), `stopChildren`, invalid `PYTHON` override fail-closed, empty NDJSON `report-timings.mjs` | `7/7` pass |

### Full Four-Surface Local Verification (Windows NTFS, Node `v24.18.0`)

| Surface / Gate | Result | Measured timings |
|---|---|---|
| `npm run audit:ci` | PASS (`0/0/0/0` prod & full) | — |
| `npm run lint:kanban` | PASS (`kanban: in sync — 6 ticket(s), 6 Done.`) | — |
| `npm run typecheck` (5 workspaces) | PASS | — |
| `npm run test:unit` (`domain-core` 25 + `node-service` 7 + `test:tools` 30) | **62 / 62 PASS, 0 skips** | — |
| `npm run check:oracle` (via `tools/run-oracle.mjs`) | **6 / 6 unit tests + 99 values / 40 scenarios PASS** | `0.064 s` |
| `core` (`domain-rules`) | **33 / 33 PASS** | Suite `2.7 s`, p50 `48 ms`, p95 `101 ms` |
| `api` (`domain-rules` + `workflows`) | **85 / 85 PASS** | Suite `12.4 s`, p50 `131 ms`, p95 `181 ms`, setup p50 `24.21 ms` |
| `angular` (`domain-rules` + `workflows` + `ui-only`) | **106 / 106 PASS** | Suite `81.9 s` (down from `143.4 s` on Risk #3 baseline, −43%), p50 `681 ms`, p95 `1132 ms` |
| `nextjs` (`domain-rules` + `workflows` + `ui-only`) | **106 / 106 PASS** | Suite `89.0 s` (down from `171.1 s` on Risk #3 baseline, −48%), p50 `732 ms`, p95 `1182 ms` |
| `npm run check:parity` | **PARITY PASS** (330/330 executions) | Zero `[DEP0190]` warnings across entire log |

Local JDK was not installed on this workstation (`JAVA_AVAILABLE=False`), so `npm run report:html` (Temurin 21, 4 Serenity BDD HTML reports + `index.html` + built-in planted-mismatch negative check + `/kanban/` copy) is verified on hosted GitHub Actions CI `report` job before merge.

---

## Lessons Learned

  - **Check `origin/main` after any pause:** Fetching `origin/main` caught PRs #34–#36 merged during the session pause, preventing merge conflicts and preserving the P-13 Kanban CI gate (`npm run lint:kanban`).
  - **FAT32 vs NTFS workspace symlinks:** npm workspaces require NTFS junctions on Windows; running `npm ci` and verification on a clean NTFS scratch export keeps authoritative Git edits on `F:` unaffected and fast.
  - **Global `.gitignore` rules:** Because `.gitignore` excludes any `reports/` directory, committed parity fixtures live under `tools/tests/fixtures/parity/ndjson/` rather than `reports/`.
  - **Angular 22.3 Babel alignment:** `@angular/compiler-cli@22.3.4` natively requires `@babel/core@8.1.0`, sharing the hoisted top-level copy cleanly with `@angular/build@22.3.2` without needing `LOAN-MAINT-01`'s legacy Babel 8.0.1 nested workaround.
