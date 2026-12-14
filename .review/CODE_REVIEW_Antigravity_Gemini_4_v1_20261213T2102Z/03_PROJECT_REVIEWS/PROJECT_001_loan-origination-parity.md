# Project Review: loan-origination-parity

[<- Back to Index](../00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2102Z.md) | [Next: Cross-Project Analysis ->](../04_CROSS_PROJECT_ANALYSIS.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T21:02Z
**Repository:** `GBrooks1970/loan-origination-parity` (`main` at `c92f479`)

---

## Scope and Stack Overview

`loan-origination-parity` is a single-repository npm workspaces monorepo implementing a modelled UK unsecured personal loan origination workbench across four surfaces driven by one shared Gherkin feature store and one TypeScript Serenity/JS Screenplay harness:

- **Domain core:** [packages/domain-core](packages/domain-core) (`@lop/domain-core`, TypeScript 6.0.3, `decimal.js` 10.6.0, zero I/O).
- **Surface 2 (REST API):** [demo-apps/demoapp001-node-service](demo-apps/demoapp001-node-service) (Express 5.2.1, Zod 4.6.7, Ajv 8.20.0 contract tests against [openapi.yaml](docs/.architecture/openapi.yaml)).
- **Surface 3 (Client SPA):** [demo-apps/demoapp002-angular-spa](demo-apps/demoapp002-angular-spa) (Angular 22.2.7/22.2.8, zoneless signals, thin same-origin Node proxy [server.mjs](demo-apps/demoapp002-angular-spa/server.mjs)).
- **Surface 4 (Server BFF):** [demo-apps/demoapp003-nextjs-bff](demo-apps/demoapp003-nextjs-bff) (Next.js 16.4.6, React 19.3.0, Server Components with `await connection()`, PRG Server Actions).
- **Test harness:** [test-harnesses/harness-serenity](test-harnesses/harness-serenity) (Serenity/JS 3.48.0, Cucumber.js 13.2.1, Playwright 1.63.0, `@axe-core/playwright` 4.13.0).
- **Verification and reporting tooling:** [tools/](tools/) (Python decimal oracle, parity gate, timings reporter, Serenity BDD HTML + interactive evidence-page builder, suite runners, and 11 Node tests).

---

## Architecture and Design Patterns

- **Hexagonal domain engine:** [ports.ts](packages/domain-core/src/ports.ts) cleanly isolates time (`Clock`), bureau lookup (`CreditBureauGateway`), persistence (`ApplicationRepository`), staff directory (`StaffDirectory`), and audit logging (`AuditLog`). All rules (`R01_AGE`..`R04_RESIDUAL_INCOME`), deterministic check order (spec section 7.2 checks 0-9), and dry-run affordances (`availableActions`, `staffActions`) live in [service.ts](packages/domain-core/src/service.ts), [rules.ts](packages/domain-core/src/rules.ts), and [authorisation.ts](packages/domain-core/src/authorisation.ts). One minor leak exists: [decline-notice.ts](packages/domain-core/src/decline-notice.ts) (line 1) imports `FIXTURE_CREDIT_REFERENCE_AGENCY` from [in-memory.ts](packages/domain-core/src/in-memory.ts).
- **Screenplay pattern fidelity:** [OperateTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/OperateTheWorkbench.ts) defines one abstract `Ability` with three explicit routes (`backend` for normal user flow, `arranging()` for API/core preconditions, `forcing()` for UI-bypass security checks). Tasks ([Arrange.ts](test-harnesses/harness-serenity/src/screenplay/tasks/Arrange.ts), [Commands.ts](test-harnesses/harness-serenity/src/screenplay/tasks/Commands.ts), [Submit.ts](test-harnesses/harness-serenity/src/screenplay/tasks/Submit.ts)) and core Questions ([TheApplication.ts](test-harnesses/harness-serenity/src/screenplay/questions/TheApplication.ts)) depend only on `OperateTheWorkbench` and `ControlTheTestEnvironment`.
- **Minor Screenplay glue leaks:** [ui.steps.ts](test-harnesses/harness-serenity/src/step-definitions/ui.steps.ts) (lines 44-55) directly mutates `scenario()` inside an inline `Interaction.where(...)` for keyboard submission, and [assert.steps.ts](test-harnesses/harness-serenity/src/step-definitions/assert.steps.ts) (lines 59-147) defines several `Question.about(...)` helpers inline instead of placing them under `src/screenplay/questions/`.
- **Pragmatic Playwright wrapper (DR-016):** Implementing browser actions directly with Playwright inside [BrowseTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts) preserves a single task layer across all four surfaces at the explicit, documented trade-off of coarser Serenity step-level reporting (task-level rather than per-click).
- **Genuine paradigm differentiation:** Angular calls `/api/v1/*` from the browser through a thin same-origin proxy ([server.mjs](demo-apps/demoapp002-angular-spa/server.mjs)), while Next.js reads on the server via `cookies()` + `fetch(..., { cache: 'no-store' })` ([api.ts](demo-apps/demoapp003-nextjs-bff/lib/api.ts)) and writes via Server Actions that call `revalidatePath` and redirect (`?done=` / `?refused=`) ([actions.ts](demo-apps/demoapp003-nextjs-bff/lib/actions.ts)).
- **Realistic Server Action forcing (DR-018):** [BrowseTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts) (lines 441-548) captures real `$ACTION_ID_*` form fields once per run from a separate donor namespace and replays them as `multipart/form-data` from the forcing actor's Playwright `APIRequestContext` with `maxRedirects: 0`, proving server-side enforcement without reading build artefacts.

---

## Code Quality and Maintainability

- **Strict, readable TypeScript across workspaces:** Shared [tsconfig.base.json](tsconfig.base.json) enforces strict nullability, indexed access checks, and explicit `override`. No `any` abuse exists in production code (`contract.test.ts` uses narrow `Record<string, any>` for untyped OpenAPI YAML traversal).
- **Express check-order bug and cookie edge case:** [app.ts](demo-apps/demoapp001-node-service/src/app.ts) (lines 102, 117) parses Zod bodies before `submit`/`decline` authenticate or authorise the caller (R-02), and [session.ts](demo-apps/demoapp001-node-service/src/session.ts) (line 36) leaves `decodeURIComponent` unguarded.
- **Applicant money normalisation gap:** [service.ts](packages/domain-core/src/service.ts) (line 62) stores `input.applicant` without normalising its money fields to `.toFixed(2)`, unlike `amount` (line 70) and `monthlyRepayment` (line 72) (R-06).
- **Code duplication in two clear hotspots:** [format.ts](demo-apps/demoapp002-angular-spa/src/app/format.ts) and [format.ts](demo-apps/demoapp003-nextjs-bff/lib/format.ts) are identical 41-line files, and Cucumber NDJSON message parsing + quantile helpers are duplicated across [check-parity.mjs](tools/check-parity.mjs), [build-reports.mjs](tools/build-reports.mjs), and [report-timings.mjs](tools/report-timings.mjs) (R-07, R-08).
- **Fragile source parsing in report builder:** [build-reports.mjs](tools/build-reports.mjs) (lines 224-252) extracts TypeScript method snippets with regexes and naive `{`/`}` brace counting for the interactive evidence page (R-08).
- **Consistent error/problem-details model:** [errors.ts](packages/domain-core/src/errors.ts) maps every `DomainErrorCode` cleanly to RFC 9457 `application/problem+json` HTTP statuses (`401`, `403`, `404`, `409`, `422`), and both UIs render uniform `data-testid="error" data-reason="<code>"` markers.

---

## Test Coverage, Executable Specifications, and Deferred Work Assessment

- **Business-readable Gherkin store (19 files, 106 expanded scenarios):**
  - `features-shared/domain-rules/` (8 files, 33 scenarios): age eligibility including BST boundary and 29 February leap-day rule, credit band boundaries, DSR thresholds by band, half-even rounding float trap, residual income boundary, rule combination precedence, and rule-level audit trace.
  - `features-shared/workflows/` (8 files, 52 scenarios): submission validation, approval authority limits, maker-checker, referral handling, server-side authorisation enforcement (19 forced-command scenarios across workflow features), decline notice content/non-disclosure, human review window + expiry restart, withdrawal, and lazy 30-day expiry.
  - `features-shared/ui-only/` (3 files, 21 scenarios): axe-core WCAG 2.0/2.1/2.2 AA serious/critical scans across all 5 pages, keyboard-only submission, server-driven role affordances, `en-GB` GBP/`Europe/London` display formatting, and zero browser console errors.
- **No quarantined, `@skip`, or `@wip` scenarios:** All 106 scenarios are active and required by the parity gate (`strict: true` in [cucumber.mjs](test-harnesses/harness-serenity/cucumber.mjs) line 6).
- **Unit, contract, oracle, and tooling coverage:** 23 unit tests in [service.test.ts](packages/domain-core/test/service.test.ts), 4 OpenAPI Ajv contract tests (18+ validated bodies) in [contract.test.ts](demo-apps/demoapp001-node-service/test/contract.test.ts), 99 oracle checks across 40 explicit-applicant scenarios plus section 13 fixtures in [check-expected-values.py](tools/check-expected-values.py), and 11 tooling tests in [report-tooling.test.mjs](tools/tests/report-tooling.test.mjs). Zero unit/component tests exist for Angular or Next.js.
- **Assessment of planned, deferred, and unimplemented items:**
  - [backlog.md](docs/backlog.md) lists 6 unrequested LOW candidates under `Potential Next Steps`: (1) non-gating Web Vitals CI job, (2) `@serenity-js/rest` API ability, (3) `@serenity-js/web` browser reporting, (4) optional MSW component-state tier, (5) fail `check-expected-values.py` on zero scenarios, and (6) test `check-parity.mjs` against empty/malformed/mismatched reports.
  - Repo inspection confirms none of #1-#6 is implemented, accurately matching the backlog's "not requested" status. Candidates #5 and #6 correspond directly to verified negative-control gaps (R-03), while #1-#4 are genuinely optional enhancements.
  - One unplanned spec divergence was found outside the backlog: spec section 10.2 specifies a status filter on `/applications` and a seeded-staff list on `/sign-in`, neither of which is implemented in Angular or Next.js (R-07).

---

## Runtime Lifecycle, Isolation, Synchronisation, and Data/Auth Assumptions

- **Namespace isolation (DR-005):** Each API/browser scenario allocates a unique `s-${randomUUID()}` namespace ([CallLoanApi.ts](test-harnesses/harness-serenity/src/screenplay/abilities/CallLoanApi.ts) line 21) and resets it in `After` ([serenity.ts](test-harnesses/harness-serenity/src/support/serenity.ts) lines 48-54, [surfaces.ts](test-harnesses/harness-serenity/src/support/surfaces.ts) lines 87-100). Each staff actor on browser surfaces gets a separate Playwright `BrowserContext` with `locale: 'en-GB'`, `timezoneId: 'Europe/London'`, and a `test-namespace` cookie ([BrowseTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts) lines 94-127).
- **Parallelism nuance:** Because [ScenarioState.ts](test-harnesses/harness-serenity/src/screenplay/ScenarioState.ts) (line 30) and [serenity.ts](test-harnesses/harness-serenity/src/support/serenity.ts) (lines 27-28) hold module-level mutable state and `AfterAll` writes a single `reports/setup-timings-${surface}.json`, running Cucumber with `--parallel` workers would overwrite timing files across worker processes (currently serial per surface; CI parallelises across surfaces instead).
- **Synchronisation and waits:** The early-refusal `handledLater()` fix ([BrowseTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts) lines 71-74) cleanly prevents unhandled rejections when refusals arrive before clicks settle. Remaining weaknesses: `view()` uses `waitForLoadState('networkidle')` (line 325), `submitWithKeyboard()` has an unasserted 20-Tab loop (lines 195-197), `commandOutcome()` on Next.js assumes no pre-existing `?done=`/`?refused=` query string (line 396), and every `Then` assertion reloads the page via `page.goto(...)` (R-05).
- **Data setup and API/auth assumptions:** Preconditions always go through `ControlTheTestEnvironment` (`PUT /__test__/namespaces/{ns}/{staff,clock,bureau}`) and `arranging()` (direct API/core submission), keeping measured set-up well below the 200 ms spec target (3.4-6.8 ms p95 on CI; 51.91 ms p95 on local Windows API run). Fixture auth cookies (`lop_session`) are HMAC-SHA256 signed with `namespace + '\0' + username` and set `httpOnly: true, sameSite: 'lax'` (no `secure` flag because local/CI runs use plain loopback HTTP). Unknown users return `undefined` cookie in `CallLoanApi` (line 96) but throw in `BrowserBackend.session()` (line 113) because browser tests represent unauthenticated visitors explicitly via `VISITOR` (`username: undefined`).
- **Runner process lifecycle:** [run-api-suite.mjs](tools/run-api-suite.mjs) and [run-ui-suite.mjs](tools/run-ui-suite.mjs) do not trap `SIGINT`/`SIGTERM`, do not abort health polling if a child crashes (`EADDRINUSE`), and spawn `npm` with `shell: true` on Windows (R-04).

---

## CI and Local Reproducibility Assessment

- **Workflow design ([ci.yml](.github/workflows/ci.yml)):** Well-structured 5-stage pipeline (`static` -> 4 parallel `surface` matrix jobs -> `parity` fan-in + `report` build -> `deploy` to GitHub Pages). Uses Node 24-native action majors (`checkout@v5`, `setup-node@v5`, `setup-python@v6`, `setup-java@v5`, `upload-artifact@v6`, `download-artifact@v7`, `upload-pages-artifact@v5`, `deploy-pages@v5`), `persist-credentials: false`, explicit least-privilege `permissions`, sensible timeouts (`10`-`15` min), and smart `concurrency` grouping so `workflow_dispatch` runs do not cancel each other.
- **Publishing safety:** `deploy` runs only on `main` pushes when *both* `needs.parity.result == 'success'` and `needs.report.result == 'success'`, preventing red builds from overwriting public evidence.
- **CI gaps:**
  - No `npm audit` or scheduled dependency-check job (R-01).
  - `report` runs on `if: ${{ !cancelled() }}` after `surface`, so a failed surface job that produces no `.ndjson` silently bypasses `build-reports.mjs`'s negative check (R-03).
  - `npm run test:tools` runs inside `static`, where its tampered-step `check-parity.mjs` integration test is skipped (`!hasRealReports`); no CI job reruns `npm run test:tools` after reports are downloaded (R-03).
  - No Playwright browser binary cache (each `angular` and `nextjs` job runs `npx playwright install --with-deps chromium` fresh) and no Windows CI job (acceptable cost trade-off for a resting showcase, worth noting).
- **Local reproducibility:** Clean on Linux/macOS with Node 24.21.0 + Python 3 + Java 17+. On Windows, `npm run typecheck`, `npm run test:unit`, `npm run test:core`, `npm run test:api`, and `npm run check:parity` work, but `npm run verify` fails at `npm run check:oracle` because `package.json` invokes `python3` directly and default Windows Python lacks `tzdata` (R-04).

---

## Documentation Quality and Backlog Alignment

- **Strong canonical documentation:** [README.md](README.md), [loan-origination-platform-specification.md](docs/.design/loan-origination-platform-specification.md) (v1.5), [decision-register.md](docs/decision-register.md) (DR-001..DR-018), [openapi.yaml](docs/.architecture/openapi.yaml) (1.3.0), [docs/implementation-plans/_index.md](docs/implementation-plans/_index.md), and the five dated walkthroughs provide unusually thorough traceability.
- **Confirmed alignment gaps:**
  - [backlog.md](docs/backlog.md) (v13) claims 0 outstanding risks and Risk #4 `COMPLETE`, contradicted by today's `npm audit` finding on `css-what@8.0.0` (R-01).
  - [CHANGELOG.md](CHANGELOG.md) is missing PRs #22-#29 from December 2026 (R-08).
  - [README.md](README.md) Results table (lines 73-86) omits `npm run test:tools` (11 tests) added in Risk #3 (R-08).
  - [openapi.yaml](docs/.architecture/openapi.yaml) omits `Application.applicant` and `400` responses and declares non-nullable `AuditEvent.applicationId` (R-06).
  - Spec section 10.2 and DR-012 mention a queue status filter and seeded-staff sign-in list not present in the UIs (R-07).

---

## Summary of Strengths and Weaknesses

### Strengths

- Single domain engine (`decimal.js`, pure ports, deterministic check order) shared faithfully across four runtime paradigms with zero rule duplication.
- Single Gherkin store (106 scenarios) and one Screenplay harness with folder-based reach and automated step-text parity verification plus a built-in negative control.
- Real server-side authorisation proof across API, Angular (cookie-bearing direct API call), and Next.js (runtime-captured donor Server Action form replay).
- Independent Python decimal oracle checking 99 expected values directly from the `.feature` files.
- High-trust evidence culture: raw stability run JSON, honest disclosure of the `handledLater()` race, exact dependency pins, and published Serenity BDD + parity evidence reports.

### Weaknesses

- No CI dependency-audit check; new moderate dev-dependency advisory (`css-what@8.0.0`) contradicts the zero-risk backlog state.
- Express parses JSON request bodies ahead of authentication/authorisation on two mutating routes and leaves `decodeURIComponent` unguarded on cookies.
- Verdict-script negative controls (`check-expected-values.py` on empty folders, `check-parity.mjs` on zero-step/empty/malformed inputs and `tasks/`/`questions/` surface checks) have measurable blind spots.
- Windows suite runners still trigger Node 24 `DEP0190` via `shell: true`, lack signal/crash cleanup, and `check:oracle` fails on Windows `python3`.
- Browser assertions reload full pages redundantly per `Then` step and return partial/synthetic `WorkbenchBackend` DTOs.

---

[<- Previous: Risks and Issues](../02_RISKS_AND_ISSUES.md) | [Back to Index](../00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2102Z.md) | [Next: Cross-Project Analysis ->](../04_CROSS_PROJECT_ANALYSIS.md)
