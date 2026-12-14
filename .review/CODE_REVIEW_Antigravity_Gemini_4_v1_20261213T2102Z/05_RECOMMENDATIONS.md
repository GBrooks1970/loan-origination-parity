# Recommendations

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2102Z.md) | [Next: Architecture Assessment ->](06_ARCHITECTURE_ASSESSMENT.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T21:02Z

All recommendations respect the resting-project governance documented in [README.md](README.md) (lines 12-43): no implementation change should start until the owner triages these findings, updates [backlog.md](docs/backlog.md), and approves a scoped implementation plan under `docs/implementation-plans/`.

---

## Recommended Refactors

- **Remediate `css-what@8.0.0` and automate dependency visibility (R-01):** Refresh `css-what` to `>=8.1.0` in [package-lock.json](package-lock.json) under a scoped lock-only maintenance plan (mirroring `LOAN-MAINT-01`) and add a scheduled weekly audit workflow so future npm advisories cannot silently contradict [backlog.md](docs/backlog.md).
- **Restore spec section 4.3/7.2 auth-before-validation order and close OpenAPI drift (R-02, R-06):** Run authentication and role checks before Zod `parse(...)` on `POST /api/v1/applications`, `POST /api/v1/applications/:id/decline`, and `GET /api/v1/applications?status=...` in [app.ts](demo-apps/demoapp001-node-service/src/app.ts); wrap `decodeURIComponent` in [session.ts](demo-apps/demoapp001-node-service/src/session.ts) (line 36); normalise applicant money strings in [service.ts](packages/domain-core/src/service.ts) (line 62); reconcile [openapi.yaml](docs/.architecture/openapi.yaml) (`Application.applicant`, `DeclineBody.reason` `maxLength: 500`, nullable `AuditEvent.applicationId`, `'400'` responses, `additionalProperties: false`); and add negative plus missing happy-path assertions to [contract.test.ts](demo-apps/demoapp001-node-service/test/contract.test.ts).
- **Close verdict-script negative-control blind spots (R-03, aligning with backlog candidates #5 and #6):** Fail [check-expected-values.py](tools/check-expected-values.py) when `scenarios == 0`; harden [check-parity.mjs](tools/check-parity.mjs) to reject zero-step test cases, zero-scenario folders, malformed JSON lines, and surface branching inside `src/screenplay/tasks/` and `src/screenplay/questions/`; and add committed synthetic NDJSON fixtures under `tools/tests/fixtures/` so [report-tooling.test.mjs](tools/tests/report-tooling.test.mjs) runs all negative-control tests unconditionally inside CI's `static` job (zero skips).
- **Complete Windows portability and runner lifecycle hardening (R-04, R-08):** Remove `shell: process.platform === 'win32'` from [run-api-suite.mjs](tools/run-api-suite.mjs) and [run-ui-suite.mjs](tools/run-ui-suite.mjs) (eliminating Node 24's `DEP0190` warning and `cmd.exe` argument-concatenation risks), add `SIGINT`/`SIGTERM` handlers and early-exit server detection during health polling, wrap `check:oracle` ([package.json](package.json) line 19) in a cross-platform Node launcher that resolves `python3` or `python`, and consolidate duplicated NDJSON reading/timing logic into a shared `tools/ndjson-reader.mjs` helper.
- **Trim browser assertion reloads and tighten Screenplay/UI contracts (R-05, R-07, R-08):** Batch `TheAuditTrail.ruleResults()` lookups in [assert.steps.ts](test-harnesses/harness-serenity/src/step-definitions/assert.steps.ts) (lines 59-71) and avoid redundant `page.goto(...)` calls when the browser is already settled on the target page with no intervening mutation or clock change; replace `waitForLoadState('networkidle')` in [BrowseTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts) (line 325) with explicit readiness selectors; harden Next.js `commandOutcome()` against stale `?done=`/`?refused=` query parameters; narrow or accurately populate `WorkbenchBackend` read DTOs; wrap `After` teardown in [serenity.ts](test-harnesses/harness-serenity/src/support/serenity.ts) in `try/finally`; and eliminate the `format.ts` duplicate between Angular and Next.js while adding strict `/^\d+$/` `termMonths` handling.

---

## Next Steps

- **Resolve the four recorded owner questions (Q-01 to Q-04):** Review [02_RISKS_AND_ISSUES.md](02_RISKS_AND_ISSUES.md) (`Recorded Questions`) and decide: (1) whether `css-what@8.0.0` reopens a maintenance item in [backlog.md](docs/backlog.md) or is logged as an accepted dev-only risk, (2) whether to add a weekly CI dependency-audit workflow, (3) whether to implement or doc-align specification section 10.2's queue status filter and seeded-staff sign-in list, and (4) whether to wrap `check:oracle` for Windows.
- **Reconcile governance and release documentation:** Update [backlog.md](docs/backlog.md) to version 14 reflecting the owner's triage of R-01 through R-08, backfill [CHANGELOG.md](CHANGELOG.md) under `[Unreleased]` for merged December PRs (#22, #24, #26, #28-#29), and add `npm run test:tools` (11 tests) to the [README.md](README.md) Results table.
- **Prioritise the first approved remediation plan:** If the owner elects to open a small maintenance cycle, combine the highest-leverage correctness and trust items into one or two tightly bounded implementation plans under `docs/implementation-plans/` -- specifically Batch A (R-01 lockfile/audit workflow + R-02/R-06 API auth-order and OpenAPI parity) and Batch B (R-03 verdict-script negative controls + R-04 Windows runner/oracle portability).
- **Verify end-to-end before dating any future delivery:** For every approved implementation PR, run the full validation cadence required by [README.md](README.md) (lines 34-39) -- `npm run verify`, `npm run report:html`, `npm run test:tools` with all four reports present, plus both `npm audit` and `npm audit --omit=dev` -- before updating plan outcomes or backlog status.

---

## Future Project Ideas

- **Non-gating Web Vitals comparison across web paradigms (backlog candidate #1):** Add an informational Lighthouse/Playwright Web Vitals measurement job comparing Angular SPA (client hydration) against Next.js BFF (Server Components + PRG) and display the empirical metrics alongside suite timings on the published evidence page.
- **Opt-in `@serenity-js/rest` and `@serenity-js/web` evaluation branch (backlog candidates #2 and #3):** Build a bounded spike revisiting DR-016 to quantify the maintenance cost vs Serenity HTML report step-granularity gain when driving API calls through `@serenity-js/rest` and browser clicks through `@serenity-js/web`.
- **Fast UI unit/component tier (aligning with backlog candidate #4 / DR-011):** Add lightweight Node/Vitest unit tests covering shared UI formatting (`format.ts`), form payload parsing (`termMonths`), and optional MSW-backed component state rendering so the UI layer of the test pyramid no longer relies solely on full Chromium runs.
- **Cross-language fifth surface over the same OpenAPI 1.3.0 contract:** Implement a minimal fifth backend or UI surface in another ecosystem (for example, a Python FastAPI or .NET service backed by the same rule set 2026.10) and run the existing TypeScript Serenity/JS suite and parity gate unchanged to prove code-agnosticism beyond the Node ecosystem.
- **Optional non-blocking Windows CI verification job:** Once R-04 removes `shell: true` and adds a cross-platform oracle launcher, add an on-demand or path-filtered (`tools/**`, `package.json`) `windows-latest` smoke job running `static`, `core`, and `api` to catch OS-specific regressions before release.

---

[<- Previous: Cross-Project Analysis](04_CROSS_PROJECT_ANALYSIS.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2102Z.md) | [Next: Architecture Assessment ->](06_ARCHITECTURE_ASSESSMENT.md)
