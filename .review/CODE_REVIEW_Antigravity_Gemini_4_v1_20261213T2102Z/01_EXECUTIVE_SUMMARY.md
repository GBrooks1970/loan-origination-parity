# Executive Summary

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2102Z.md) | [Next: Risks and Issues ->](02_RISKS_AND_ISSUES.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T21:02Z
**Repository:** `loan-origination-parity` (`main` at `c92f479`)

---

## Overall Verdict

`loan-origination-parity` is a standout, senior-level test-automation showcase. It proves a genuinely difficult architectural claim -- that one canonical Gherkin store (19 features, 106 expanded scenarios) and one TypeScript Serenity/JS Screenplay harness can exercise a single UK lending domain engine across four distinct paradigms (in-process core, Node.js REST API, Angular 22 SPA, and Next.js 16 backend-for-frontend) without step definitions knowing which surface is running. Zero HIGH-severity defects were found. However, this review identifies six MEDIUM-severity and two LOW-severity improvements, including one live contradiction with [backlog.md](docs/backlog.md): a newly published moderate dev-dependency vulnerability in `css-what@8.0.0` that CI does not currently detect.

---

## Design Quality

- **Single state authority and clean architectural seams (DR-004, DR-015):** Business rules, state transitions, lazy expiry, authorisation checks, and server-computed UI affordances live exclusively in [packages/domain-core](packages/domain-core). Neither Angular nor Next.js re-implements lending or authorisation rules, eliminating cross-stack rule drift by design.
- **Honest parity contract (DR-006, DR-007):** Reach is governed strictly by folder (`domain-rules/` across 4 surfaces, `workflows/` across 3, `ui-only/` across 2) rather than error-prone tags. Controls use ARIA role/name locators and parity values read `data-value` attributes rather than locale-formatted display text, avoiding brittle CSS union selectors.
- **Authentic UI-bypass security testing (DR-010, DR-017, DR-018):** Forced-command scenarios test real server-side enforcement across every transport: direct API calls, authenticated SPA-cookie calls on Angular, and runtime-captured React Server Action forms replayed without JavaScript from a donor namespace on Next.js.
- **Strong determinism and isolation (DR-005, DR-008):** Every scenario allocates a UUID test namespace with its own virtual clock, staff directory, and fixture credit bureau scores, eliminating global-reset contention. Decimal arithmetic (`decimal.js` with `ROUND_HALF_EVEN`) avoids IEEE 754 rounding errors and is verified independently by a Python reference oracle.
- **Targeted design gaps remain:** Express parses JSON bodies before checking authentication/authorisation on `POST /applications` and `/decline` (R-02), `BrowserBackend` returns synthetic stub fields that partially violate the `WorkbenchBackend` contract (R-05), and `openapi.yaml` omits the returned `applicant` property and `400` responses (R-06).

---

## Code Quality

- **Concise, idiomatic TypeScript with strict compiler checks:** [tsconfig.base.json](tsconfig.base.json) enables `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, and `verbatimModuleSyntax`. Every workspace typechecks cleanly (`npm run typecheck` exited `0`), and code across all five workspaces is remarkably compact and readable.
- **Sound cryptographic session handling:** [session.ts](demo-apps/demoapp001-node-service/src/session.ts) binds HMAC-SHA256 signatures to both `namespace` and `username` and verifies digests with `timingSafeEqual`, while resolving roles server-side on every request (DR-012).
- **Strong Windows portability hardening on reporting scripts (Risk #3):** [report-paths.mjs](tools/report-paths.mjs) centralises `pickle.uri` normalisation, subpath deletion guards, and shell-free `@serenity-js/serenity-bdd` CLI launching, backed by 11 dedicated tests in [report-tooling.test.mjs](tools/tests/report-tooling.test.mjs).
- **Duplicated logic and minor rough edges in tooling and UI layers:** Cucumber NDJSON parsing is duplicated across three tool scripts ([check-parity.mjs](tools/check-parity.mjs), [build-reports.mjs](tools/build-reports.mjs), [report-timings.mjs](tools/report-timings.mjs)); [format.ts](demo-apps/demoapp002-angular-spa/src/app/format.ts) and [format.ts](demo-apps/demoapp003-nextjs-bff/lib/format.ts) are byte-for-byte duplicates; and the suite runner scripts ([run-api-suite.mjs](tools/run-api-suite.mjs), [run-ui-suite.mjs](tools/run-ui-suite.mjs)) still trigger Node 24's `DEP0190` warning on Windows via `shell: true`.
- **Browser assertion overhead:** Every `Then` assertion in [assert.steps.ts](test-harnesses/harness-serenity/src/step-definitions/assert.steps.ts) re-navigates the browser from scratch via `page.goto(...)`, multiplying page loads on browser surfaces without improving isolation.

---

## Main Highlights

- **Evidence-backed parity gate with built-in negative control:** [build-reports.mjs](tools/build-reports.mjs) (lines 182-220) plants a single step-text mutation into a copy of the Next.js report on every site build and aborts if [check-parity.mjs](tools/check-parity.mjs) fails to catch it (`exit 1`), proving the gate actively detects drift even when scenario counts stay identical.
- **Measured, uninflated stability proof:** Ten manually dispatched CI runs on `main` at `126f304` passed 10/10 on first attempt (3,300 scenario executions total), backed by raw JSON evidence in [2026-09-28_phase-4-stability-runs.json](docs/evidence/2026-09-28_phase-4-stability-runs.json) and honest documentation of the 1-in-30 `handledLater()` race discovered and fixed immediately afterwards.
- **Clean multi-paradigm discipline:** Next.js 16 uses genuine Server Components with `await connection()` (preventing build-time API coupling) and progressive-enhancement Server Actions with post/redirect/get, while Angular 22 uses zoneless change detection, signals, and an explicit test-mode build define (`LOP_TEST_MODE`).
- **Exemplary decision governance:** Eighteen accepted decision records ([decision-register.md](docs/decision-register.md)), an independent Python oracle checking 99 expected values, and rigorous implementation plans with recorded outcomes make every trade-off auditable.

---

## Pedagogical Value

- **Teaches real-world Screenplay abstraction:** The single abstract ability [OperateTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/OperateTheWorkbench.ts) paired with three concrete implementations (`CallDomainCore`, `CallLoanApi`, `BrowseTheWorkbench`) is one of the clearest portfolio demonstrations of how Screenplay separates business intent from transport and rendering paradigms.
- **Exposes concrete engineering traps rather than textbook toys:** The IEEE 754 float trap (`(400.30 + 300.00) / 2000.00 x 100` formatting as `35.01` vs half-even decimal `35.02`), London BST boundary age checks, lazy expiry restarted by human review, and Next.js Server Action replay without touching build hashes teach practical lessons that mid-level QA engineers rarely encounter in standard demos.
- **Clear documentation of scope limits:** Every public document explicitly labels the UK consumer credit rules (FCA CONC 5.2A, Consumer Duty, CCA 1974 s.157, UK GDPR Article 22) as simplified models for testability rather than compliance software.
- **Published interactive evidence site:** The static parity evidence page ([template.html](tools/evidence-page/template.html), [page.js](tools/evidence-page/page.js)) lets a reviewer inspect every scenario, trace a single step across all four ability implementations read from live source, filter all 19 forced-command refusal scenarios, and replay the tampered-report negative check.

---

## Validation and Backlog Alignment Snapshot

- **Executed locally (Windows 11, Node `v24.18.0`, npm `11.16.0`, Python `3.13.1`):**
  - `npm run typecheck`: **PASS** (exit `0`, all 5 workspaces).
  - `npm run test:unit`: **PASS** (exit `0`: 23/23 `@lop/domain-core`, 4/4 `@lop/demoapp001-node-service` contract tests, 11/11 `npm run test:tools`).
  - `npm run test:core`: **PASS** (exit `0`: 33/33 scenarios in 10.47 s real time).
  - `PORT=8019 npm run test:api`: **PASS** (exit `0`: 85/85 scenarios in 26.76 s real time; set-up p50 31.27 ms, p95 51.91 ms; emitted Node `DEP0190` warning).
  - `npm run check:parity`: **PASS** (exit `0`: `PARITY PASS` across all four surfaces, using fresh `core`/`api` reports and pre-existing `2026-11-03` `angular`/`nextjs` reports in `test-harnesses/harness-serenity/reports/`).
  - `npm audit --omit=dev`: **PASS** (exit `0`, 0 vulnerabilities).
  - `npm audit`: **FAIL** (exit `1`, 1 moderate dev-dependency vulnerability: `css-what@8.0.0`).
  - `npm run check:oracle`: **FAIL on Windows** (exit `9009`, `python3` resolves to disabled Microsoft Store alias); `python tools/check-expected-values.py`: **FAIL on Windows** (exit `1`, `ZoneInfoNotFoundError` because `tzdata` is not installed in global Python 3.13.1).
- **Skipped locally:** Full-browser `npm run test:angular` (106 Chromium scenarios) and `npm run test:nextjs` (106 Chromium scenarios), plus `npm run report:html` (Serenity BDD Java CLI), were intentionally skipped per review scope to avoid multi-minute browser builds/runs. GitHub Actions CI run `49120063555` on `main` (`c92f479`, 2026-12-13T14:13:37Z) completed `success` in 3m 25s across all jobs.
- **Backlog alignment:** [backlog.md](docs/backlog.md) (v13) accurately reflects zero open product defects and already records two unrequested verdict-script candidates (#5 and #6) that overlap with R-03. However, its "0 outstanding risks / Risk #4 COMPLETE" claim is now contradicted by the newly published `css-what@8.0.0` advisory (R-01), and [CHANGELOG.md](CHANGELOG.md) lags behind four merged December PRs (R-08).

---

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2102Z.md) | [Next: Risks and Issues ->](02_RISKS_AND_ISSUES.md)
