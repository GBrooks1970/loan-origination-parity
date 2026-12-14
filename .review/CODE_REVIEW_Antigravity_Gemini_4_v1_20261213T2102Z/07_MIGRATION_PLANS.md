# Migration Plans

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2102Z.md) | [Next: Annex - Validation and Dependency Audit ->](ANNEX/VALIDATION_AND_DEPENDENCY_AUDIT.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T21:02Z

Each plan below reflects the repository's current state (`c92f479`) and follows its resting-project governance: every substantive plan requires explicit owner approval under `docs/implementation-plans/` before implementation begins.

---

## Plan 1: Single Source of Truth Consolidation

`features-shared/` and `packages/domain-core/` already provide an authoritative single source of truth for Gherkin scenarios and lending rules. This plan closes the remaining cross-workspace duplication and contract-drift gaps (R-06, R-07, R-08).

- **Step 1 - Consolidate Cucumber NDJSON parsing into a shared tooling module:** Extract the duplicated NDJSON message reader, status-rank reducer, and quantile calculation from [check-parity.mjs](tools/check-parity.mjs) (lines 24-68), [build-reports.mjs](tools/build-reports.mjs) (lines 73-110), and [report-timings.mjs](tools/report-timings.mjs) (lines 13-44) into a new `tools/ndjson-reader.mjs` helper (alongside [report-paths.mjs](tools/report-paths.mjs)), adding zero-step detection, empty-array guards, and structured JSON-parse error reporting (R-03, R-08).
- **Step 2 - Deduplicate UI formatting and refusal copy (`format.ts`):** Replace the identical 41-line copies in [demoapp002-angular-spa/src/app/format.ts](demo-apps/demoapp002-angular-spa/src/app/format.ts) and [demoapp003-nextjs-bff/lib/format.ts](demo-apps/demoapp003-nextjs-bff/lib/format.ts) with one shared presentation helper (exported either from a lightweight `@lop/ui-shared` workspace or a pure `@lop/domain-core/presentation` subpath) and cover it with fast Node unit tests so refusal-code labels cannot drift between Angular and Next.js (R-07).
- **Step 3 - Reconcile OpenAPI 3.1 contract with `domain-core` and Express:** Update [openapi.yaml](docs/.architecture/openapi.yaml) to declare `Application.applicant`, make `AuditEvent.applicationId` nullable (`[string, 'null']`), add `'400': { $ref: '#/components/responses/Problem' }` to request-parsing operations, and add `additionalProperties: false` on response schemas so [contract.test.ts](demo-apps/demoapp001-node-service/test/contract.test.ts) catches future schema drift immediately (R-06).
- **Step 4 - Normalise domain money inputs and enforce `maxLength: 500`:** In [service.ts](packages/domain-core/src/service.ts) (line 62), normalise applicant money strings (`netMonthlyIncome`, `monthlyCreditCommitments`, `essentialMonthlyExpenditure`) via `formatMoney(parseMoney(...))` to match `openapi.yaml`'s `Money` pattern, and enforce the documented 500-character decline-reason limit after authorisation checks (R-02, R-06).
- **Step 5 - Resolve specification section 10.2 UI scope (owner decision Q-03):** Either implement a shared status filter control and seeded-staff sign-in helper in both UIs with matching `ui-only/` coverage, or amend [loan-origination-platform-specification.md](docs/.design/loan-origination-platform-specification.md) (lines 311-312) and DR-012 ([decision-register.md](docs/decision-register.md) line 380) to record the delivered UI scope explicitly (R-07).
- **Step 6 - Backfill release documentation and verify end-to-end:** Update [CHANGELOG.md](CHANGELOG.md) for merged December PRs (#22-#29) and [README.md](README.md) Results table (`npm run test:tools`), then run `npm run verify`, `npm run report:html`, and `npm run test:tools` to confirm zero parity or contract regressions.

---

## Plan 2: Docker Compose for Local Development (Optional / Opt-In)

**Current status:** No `Dockerfile` or Docker Compose file exists in the repository (verified across all tracked files). Because the entire SUT comprises three lightweight in-memory Node processes without external databases, native execution remains faster and simpler under YAGNI. The plan below is recommended **only as an opt-in reproducibility layer** if contributors need identical Linux runtime/font/Python parity on Windows or macOS.

- **Step 1 - Define a reproducible base toolchain image:** Create a minimal multi-stage `Dockerfile` pinned to Node 24 (`node:24-bookworm-slim`, matching [.nvmrc](.nvmrc)) with Python 3.12, `tzdata`, and `gherkin-official==42.0.1` so `npm run check:oracle` works identically regardless of host OS (eliminating Windows `python3`/`tzdata` friction, R-04).
- **Step 2 - Wire the three SUT services in `compose.yml`:** Define `api` (`@lop/demoapp001-node-service` on port `8000` with `APP_MODE=test` and `TEST_CONTROL_TOKEN`), `angular` (`@lop/demoapp002-angular-spa` built with `build:test` on port `4200`, `LOP_API_URL=http://api:8000`), and `nextjs` (`@lop/demoapp003-nextjs-bff` on port `3000`, `LOP_TEST_MODE=1`, `LOP_API_URL=http://api:8000`, `NEXT_TELEMETRY_DISABLED=1`).
- **Step 3 - Mirror existing readiness probes in Compose healthchecks:** Configure `api` healthcheck against `/health` (`testMode === true`), `angular` against `/` (`<lop-root`), and `nextjs` against `/sign-in` (`<h1>Sign in</h1>`), matching [run-ui-suite.mjs](tools/run-ui-suite.mjs) (lines 17, 26, 83-84) so services start deterministically via `depends_on: { condition: service_healthy }`.
- **Step 4 - Add an opt-in `harness` Compose profile for browser parity runs:** Place a Playwright-capable runner container (using Microsoft's official Playwright image matching `playwright@1.63.0`) behind `profiles: ["test"]`, bind-mounting `test-harnesses/harness-serenity/reports/` and `target/site/serenity/` to export artefacts back to the host for `npm run check:parity` and `npm run report:html`.
- **Step 5 - Preserve native local workflow as the default path:** Keep all existing `npm run test:*` and `npm run verify` scripts untouched and document Docker Compose strictly as an optional alternative in [README.md](README.md) so local development and GitHub Actions CI avoid unnecessary image-build overhead.
- **Step 6 - Validate storage and isolation constraints before adopting:** Ensure `.dockerignore` excludes `node_modules/`, `dist/`, `.next/`, `.review/`, and `target/`, run containers as a non-root user, and verify that Compose teardown leaves zero orphaned volumes or ports.

---

## Plan 3: GitHub Actions / CI Workflow Hardening

**Current status:** [ci.yml](.github/workflows/ci.yml) already implements a mature 5-stage pipeline (`static` -> 4 parallel `surface` matrix jobs -> `parity` fan-in + `report` build -> `deploy` to GitHub Pages) on Node 24 action majors with least-privilege permissions, smart concurrency, and red-build deploy protection (latest run `49120063555` passed in 3m 25s). The plan below closes the four concrete CI gaps identified in this review (R-01, R-03, R-04).

- **Step 1 - Add a scheduled dependency-audit workflow (`.github/workflows/audit.yml`):** Run weekly (plus `workflow_dispatch`) on `ubuntu-latest` with Node from [.nvmrc](.nvmrc): fail hard on `npm audit --omit=dev` (runtime vulnerabilities) and run `npm audit` to surface dev-dependency advisories (such as `css-what@8.0.0`, R-01) in the job summary or tracking log before they drift out of sync with [backlog.md](docs/backlog.md).
- **Step 2 - Eliminate skipped negative-control tests in `static` (R-03):** Commit minimal synthetic NDJSON fixtures under `tools/tests/fixtures/` so `npm run test:tools` inside [ci.yml](.github/workflows/ci.yml) `static` (lines 46-47) tests clean parity, tampered step text, empty/zero-byte files, malformed JSON, zero-step test cases, and scenario count mismatches unconditionally (zero skips).
- **Step 3 - Run `npm run test:tools` against real surface reports in `parity`:** Add a lightweight step after `Download artifact` in [ci.yml](.github/workflows/ci.yml) `parity` (lines 115-124) to rerun `npm run test:tools` with all four real `.ndjson` files present, automating the manual verification step already documented in [README.md](README.md) (line 37).
- **Step 4 - Make partial-surface negative-check skips explicit in `report`:** Update [build-reports.mjs](tools/build-reports.mjs) (lines 182-220) so when [ci.yml](.github/workflows/ci.yml) `report` runs on `if: ${{ !cancelled() }}` after a failed surface job and fewer than four `.ndjson` files exist, the script logs an explicit warning and records the skipped negative check visibly rather than omitting it silently (while keeping `deploy` strictly gated on `needs.parity.result == 'success' && needs.report.result == 'success'`).
- **Step 5 - Cache Playwright Chromium binaries by exact lockfile version:** Cache `~/.cache/ms-playwright` in the `angular` and `nextjs` matrix jobs ([ci.yml](.github/workflows/ci.yml) lines 74-76) keyed on `runner.os` + Playwright version (`1.63.0` from `package-lock.json`), keeping `npx playwright install-deps chromium` for OS libraries to trim ~15-25 s per browser job without compromising determinism.
- **Step 6 - Add an optional path-filtered Windows smoke check (after R-04):** Once [run-api-suite.mjs](tools/run-api-suite.mjs), [run-ui-suite.mjs](tools/run-ui-suite.mjs), and `check:oracle` are hardened for Windows, add a lightweight `windows-latest` job (triggered on `workflow_dispatch` or PRs touching `tools/**` or `package.json`) running `typecheck`, `test:unit`, `check:oracle`, `test:core`, and `test:api` to prevent future Windows portability regressions.

---

[<- Previous: Architecture Assessment](06_ARCHITECTURE_ASSESSMENT.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2102Z.md) | [Next: Annex - Validation and Dependency Audit ->](ANNEX/VALIDATION_AND_DEPENDENCY_AUDIT.md)
