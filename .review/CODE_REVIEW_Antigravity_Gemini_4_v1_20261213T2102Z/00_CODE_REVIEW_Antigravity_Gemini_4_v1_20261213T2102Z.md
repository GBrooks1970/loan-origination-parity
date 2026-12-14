# Code Review: Loan Origination Parity

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T21:02Z
**Commit Reviewed:** `c92f4795282d328cc72a71d02ab95e765773c3ca` (`main`)
**Scope:** Full repository code review against [backlog.md](docs/backlog.md) (v13, updated 2026-12-13)

---

## Table of Contents

1. [Executive Summary](01_EXECUTIVE_SUMMARY.md) - High-level verdict on design quality, code quality, strengths, pedagogical value, backlog alignment, and validation run outcomes.
2. [Risks and Issues](02_RISKS_AND_ISSUES.md) - Eight prioritised findings (R-01 to R-08) from medium to low severity with file/line evidence, impact analysis, remediation strategies, dependency/security/licence pass, and recorded owner questions.
3. [Project Review: loan-origination-parity](03_PROJECT_REVIEWS/PROJECT_001_loan-origination-parity.md) - Single-repository deep review covering domain core, Node.js REST API, Angular SPA, Next.js BFF, Serenity/JS Screenplay harness, Gherkin feature store, runtime lifecycle, data/auth assumptions, CI pipeline, and documentation alignment.
4. [Cross-Cutting Analysis](04_CROSS_PROJECT_ANALYSIS.md) - Nine cross-cutting evaluations spanning tool/code agnosticism, single source of truth, OpenAPI compliance, Screenplay parity, runner/tooling script design, documentation alignment, logging alignment, and quantitative test coverage metrics.
5. [Recommendations](05_RECOMMENDATIONS.md) - Prioritised refactors, immediate next steps, and optional long-term enhancements aligned with the repository's resting status.
6. [Architecture Assessment](06_ARCHITECTURE_ASSESSMENT.md) - Evaluation against Test Pyramid, SOLID, KISS, YAGNI, REST + OpenAPI, ISTQB test design techniques, and pedagogical comments.
7. [Migration Plans](07_MIGRATION_PLANS.md) - Three structured plans covering Single Source of Truth consolidation, optional local containerisation, and CI/CD workflow hardening.
8. [Annex: Validation and Dependency Audit](ANNEX/VALIDATION_AND_DEPENDENCY_AUDIT.md) - Exact validation commands executed on Windows, skipped full-browser suites, live `npm audit` and lockfile trace, feature/scenario inventory, and recorded unattended questions.

---

## Structure Summary

This single-repository review follows the shared portfolio code review contract (`templates/code-review.template.md` in the portfolio root) with single-repository customisations applied:

- `03_PROJECT_REVIEWS/` contains a single project review file ([PROJECT_001_loan-origination-parity.md](03_PROJECT_REVIEWS/PROJECT_001_loan-origination-parity.md)) because `loan-origination-parity` is a single cohesive monorepo.
- `04_CROSS_PROJECT_ANALYSIS.md` evaluates cross-cutting concerns across the five workspaces (`@lop/domain-core`, `@lop/demoapp001-node-service`, `@lop/demoapp002-angular-spa`, `@lop/demoapp003-nextjs-bff`, `@lop/harness-serenity`), the shared Gherkin store (`features-shared/`), the tooling scripts (`tools/`), CI (`.github/workflows/ci.yml`), and documentation (`docs/`).
- No implementation files were modified; this review produces evidence-only artefacts on a dedicated branch.

---

## Key Findings

- **R-01 (MEDIUM - Backlog Contradiction):** [backlog.md](docs/backlog.md) (v13, 2026-12-13) reports zero open risks after closing Risk #4 on 2026-12-09, yet `npm audit` against the committed [package-lock.json](package-lock.json) (lines 5517-5521) now exits `1` with 1 moderate vulnerability in dev dependency `css-what@8.0.0` (3 advisories: `GHSA-4x64-245j-54h4`, `GHSA-2xp8-p559-r942`, `GHSA-9j36-46c5-8qff`, pulled via `@angular/build@22.2.8` -> `beasties@0.5.4` -> `css-select@7.0.0`). Production runtime audit (`npm audit --omit=dev`) remains clean (0 vulnerabilities). [ci.yml](.github/workflows/ci.yml) runs no dependency audit, so CI stayed green without flagging the new advisory.
- **R-02 (MEDIUM):** In [app.ts](demo-apps/demoapp001-node-service/src/app.ts) (lines 100-103, 115-118), Zod request-body parsing executes before authentication and role checks on `POST /api/v1/applications` and `POST /api/v1/applications/:id/decline`, inverting specification section 4.3/7.2 check order and suppressing `AUTHORISATION_DENIED` audit events on malformed bodies from unauthenticated or unauthorised callers. Separately, [session.ts](demo-apps/demoapp001-node-service/src/session.ts) (line 36) calls `decodeURIComponent` without error handling, turning malformed cookies into HTTP 500 responses.
- **R-03 (MEDIUM):** Verdict-script negative-control gaps exist in [check-expected-values.py](tools/check-expected-values.py) (lines 191-212, passes with 0 scenarios) and [check-parity.mjs](tools/check-parity.mjs) (lines 46, 86-110, 136-142: defaults zero-step test cases to `PASSED`, uses a regex Gherkin counter that passes on 0/0 folders, and scans only `step-definitions/` rather than `tasks/` or `questions/` for surface branching). The only tampered-step parity integration test in [report-tooling.test.mjs](tools/tests/report-tooling.test.mjs) (line 209) is skipped in CI's `static` job because surface reports do not yet exist there. (Partly acknowledged as unrequested candidates #5 and #6 in [backlog.md](docs/backlog.md) lines 108-109.)
- **R-04 (MEDIUM):** [run-api-suite.mjs](tools/run-api-suite.mjs) (line 12) and [run-ui-suite.mjs](tools/run-ui-suite.mjs) (line 43) spawn `npm` with `shell: process.platform === 'win32'`, triggering Node 24's `DEP0190` security deprecation warning during local Windows runs (observed empirically on `npm run test:api`), lack `SIGINT`/`SIGTERM` cleanup and early-exit server checks, and [package.json](package.json) (line 19) hardcodes `python3` for `check:oracle`, breaking `npm run verify` out of the box on Windows.
- **R-05 (MEDIUM):** On browser surfaces, [TheApplication.ts](test-harnesses/harness-serenity/src/screenplay/questions/TheApplication.ts) (lines 8-9, 38-39, 51-55) and [assert.steps.ts](test-harnesses/harness-serenity/src/step-definitions/assert.steps.ts) (lines 59-71) trigger a fresh full `page.goto(...)` for every individual `Then` assertion (four separate page loads for a single 4-row rule-trace table); [BrowseTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts) also contains `WorkbenchBackend` Liskov Substitution gaps (synthetic/empty `applicant`, `decidedAt`, `sequence`, and `at` fields) and a `waitForLoadState('networkidle')` call (line 325).

---

## Navigation Guide

- **Hiring managers and technical leads:** Start with [Executive Summary](01_EXECUTIVE_SUMMARY.md) and [Architecture Assessment](06_ARCHITECTURE_ASSESSMENT.md) to evaluate senior test-automation judgement and multi-paradigm parity credibility.
- **Maintainers triaging next work:** Read [Risks and Issues](02_RISKS_AND_ISSUES.md) (especially R-01 through R-06 and the recorded owner questions) alongside [Recommendations](05_RECOMMENDATIONS.md).
- **Engineers onboarding to the codebase:** Read [Project Review](03_PROJECT_REVIEWS/PROJECT_001_loan-origination-parity.md), [Cross-Cutting Analysis](04_CROSS_PROJECT_ANALYSIS.md), and the [Validation and Dependency Audit Annex](ANNEX/VALIDATION_AND_DEPENDENCY_AUDIT.md).

---

[Next: Executive Summary ->](01_EXECUTIVE_SUMMARY.md)
