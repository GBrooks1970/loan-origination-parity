# Risks and Issues

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2102Z.md) | [Next: Project Review ->](03_PROJECT_REVIEWS/PROJECT_001_loan-origination-parity.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T21:02Z

Risks are ordered from highest to lowest priority. No HIGH-severity defects were found in the reviewed revision (`c92f479`).

---

## R-01 (MEDIUM - Backlog Contradiction): New Moderate Dev-Dependency Vulnerability (`css-what@8.0.0`) with No CI Audit Gate

### Risk Description/Explanation

[backlog.md](docs/backlog.md) (lines 23-62, 86-95) states that the project has zero outstanding risks after closing Risk #4 (`LOAN-MAINT-01`, PR #26 on 2026-12-09), when both `npm audit` and `npm audit --omit=dev` returned zero findings. Running `npm audit` on 2026-12-13 against the committed [package-lock.json](package-lock.json) now fails with exit code `1`, reporting 1 moderate vulnerability in `css-what@8.0.0` (three advisories). Meanwhile, [ci.yml](.github/workflows/ci.yml) runs no dependency audit (neither on PR/push nor on a schedule), so `main` CI run `49120063555` on 2026-12-13T14:13:37Z completed green without surfacing the advisory.

### Evidence Outline

- [backlog.md](docs/backlog.md) (lines 43-62, 86-95): Risk #4 is marked `COMPLETE` with 0 outstanding risks (last updated `2026-12-13`), noting "Reassess future advisories against the lock in use at that time."
- [package-lock.json](package-lock.json) (lines 180-184, 4927-4931, 5496-5500, 5517-5521): committed lockfile resolves `@angular/build@22.2.8` (`dev: true`) -> `beasties@0.5.4` (`dev: true`) -> `css-select@7.0.0` (`dev: true`) -> `css-what@8.0.0` (`dev: true`).
- Live `npm audit` output on 2026-12-13 (exit `1`):
  - `css-what 2.0.0 - 8.0.0` (Severity: `moderate`, fix available via `npm audit fix`):
    - `GHSA-4x64-245j-54h4` (scope-escape / CSS injection in consumers)
    - `GHSA-2xp8-p559-r942` (deeply nested selectors overflow parser call stack)
    - `GHSA-9j36-46c5-8qff` (serialising deeply nested selector ASTs exhausts call stack)
- Live `npm audit --omit=dev` output on 2026-12-13 (exit `0`): `found 0 vulnerabilities`.
- [ci.yml](.github/workflows/ci.yml) (lines 20-51): `static` job runs typecheck, unit/contract/tooling tests, and oracle only; no audit step or scheduled workflow exists.

### Impact Analysis

Because `css-what` is marked `dev: true` and runs only inside Angular's build-time `beasties` CSS inliner (never exposed to untrusted runtime applicant input), practical exploitability in this repository is low. However, leaving an active `npm audit` failure unrecorded contradicts [backlog.md](docs/backlog.md)'s zero-open-risks posture, and the absence of any scheduled CI audit means future critical or runtime advisories will likewise accumulate silently until a manual review catches them.

### Refactor Recommendation and Strategy

1. Reopen or record a new dependency-audit risk entry in [backlog.md](docs/backlog.md) (scoring it honestly under the backlog's Security + Breakage + Maintenance rubric, distinguishing dev-only presence from runtime exposure).
2. Under an owner-approved maintenance plan (following `LOAN-MAINT-01`'s lock-only discipline), update `css-what` in [package-lock.json](package-lock.json) to the patched `8.x` release and re-verify `npm ls --all`, both audits, and `npm run verify`.
3. Add a scheduled weekly dependency-audit workflow (for example, `.github/workflows/audit.yml` running `npm audit --omit=dev` as a hard check and `npm audit` as an advisory report or issue trigger), matching the portfolio's resting-repo maintenance pattern.

---

## R-02 (MEDIUM): Express Parses Request Bodies Before AuthN/AuthZ Checks and Leaves Malformed Cookies Unhandled

### Risk Description/Explanation

Specification section 4.3 ([loan-origination-platform-specification.md](docs/.design/loan-origination-platform-specification.md) lines 114, 122) and section 7.2 (lines 225-240) mandate that authentication (check 1) and role permission (check 2) run *before* request validation, and that every denial at checks 2-9 writes an `AUTHORISATION_DENIED` audit event. In [app.ts](demo-apps/demoapp001-node-service/src/app.ts), however, Zod parsing (`parse(...)`) is passed inline as an argument to `namespace.service.submit(...)` and `namespace.service.decline(...)`, so JavaScript evaluates `parse(...)` before `submit` or `decline` even executes. Additionally, `DeclineBody` does not enforce `maxLength: 500` from [openapi.yaml](docs/.architecture/openapi.yaml), and [session.ts](demo-apps/demoapp001-node-service/src/session.ts) does not guard `decodeURIComponent` against malformed percent-encoding.

### Evidence Outline

```typescript
// demo-apps/demoapp001-node-service/src/app.ts (lines 100-103, 115-118)
api.post('/applications', (req, res) => {
    const { namespace, user } = context(req);
    res.status(201).json(namespace.service.submit(user, parse(NewApplicationBody, req.body)));
});
...
api.post('/applications/:id/decline', (req, res) => {
    const { namespace, user } = context(req);
    res.json(namespace.service.decline(user, req.params.id, parse(DeclineBody, req.body).reason));
});
```

- [app.ts](demo-apps/demoapp001-node-service/src/app.ts) (line 22): `const DeclineBody = z.object({ reason: z.string() });` omits `maxLength: 500` declared in [openapi.yaml](docs/.architecture/openapi.yaml) (line 182), and [service.ts](packages/domain-core/src/service.ts) (lines 116-118) checks only blankness (`reason.trim().length === 0`).
- [app.ts](demo-apps/demoapp001-node-service/src/app.ts) (line 94): `GET /applications?status=...` validates the query enum before `namespace.service.list(user, ...)`, so an unauthenticated caller probing invalid query values also gets `400 INVALID_REQUEST` before `401 UNAUTHENTICATED`.
- [session.ts](demo-apps/demoapp001-node-service/src/session.ts) (line 36): `if (key === name) return decodeURIComponent(rest.join('='));` throws an unhandled `URIError` on malformed percent-sequences (e.g. `Cookie: lop_session=%E0%A4%A`), caught by [app.ts](demo-apps/demoapp001-node-service/src/app.ts) (lines 165-166) as `500 INTERNAL_ERROR` with a server stack trace logged to stderr.

### Impact Analysis

- An unauthenticated visitor or an `AUDITOR` posting `{}` to `/api/v1/applications` or `/api/v1/applications/:id/decline` receives `400 INVALID_REQUEST` containing internal Zod field-path error messages (`applicant: ...`) instead of `401 UNAUTHENTICATED` or `403 ROLE_NOT_PERMITTED`, leaking schema structure to unauthenticated callers and bypassing `AUTHORISATION_DENIED` audit logging.
- Unbounded `reason` strings up to the 32 KB JSON body limit are accepted and stored in audit logs despite the 500-character OpenAPI cap.
- Malformed `Cookie` headers cause noisy 500 errors instead of clean 401 rejections.

### Refactor Recommendation and Strategy

1. Add a thin `requireAuthenticated(context)` helper (or validate session/role via `domain-core` before invoking `parse(...)`) on authenticated routes so unauthenticated callers always receive `401 UNAUTHENTICATED` and unauthorised roles on `/applications` and `/decline` trigger `ROLE_NOT_PERMITTED` + audit logging before body shape errors.
2. Enforce `maxLength: 500` on decline reasons consistently (either in `domain-core` after checks 1-7 or in `DeclineBody` after auth checks) and document the refusal code in [openapi.yaml](docs/.architecture/openapi.yaml).
3. Wrap `decodeURIComponent` in [session.ts](demo-apps/demoapp001-node-service/src/session.ts) (line 36) in a `try/catch` returning `undefined` on `URIError`.
4. Add negative contract tests in [contract.test.ts](demo-apps/demoapp001-node-service/test/contract.test.ts) covering unauthenticated/auditor malformed bodies, oversized decline reasons, and malformed `Cookie` headers.

---

## R-03 (MEDIUM): Verdict-Script Negative-Control Gaps and Parity-Gate Blind Spots

### Risk Description/Explanation

The repository's primary credibility gates are [check-expected-values.py](tools/check-expected-values.py) and [check-parity.mjs](tools/check-parity.mjs). Both contain edge cases where missing, empty, or structurally altered inputs can pass silently, and the parity gate's surface-branching check covers only one directory of the harness. Two of these gaps are already noted as unrequested LOW candidates (#5 and #6) in [backlog.md](docs/backlog.md) (lines 108-109); this review confirms them and identifies three additional concrete blind spots.

### Evidence Outline

- **Oracle passes on zero feature files:** [check-expected-values.py](tools/check-expected-values.py) (lines 191-212) runs `check_fixtures(failures)` (11 checks) and loops over `glob.glob(os.path.join(ROOT, "**", "*.feature"), recursive=True)`. If `features-shared/` is empty or renamed, `scenarios` is `0`, `failures` is empty, and the script prints `PASS` and exits `0`. (Tracked as unrequested candidate #5 in [backlog.md](docs/backlog.md) line 108.)
- **Zero-step test cases default to `PASSED`:** [check-parity.mjs](tools/check-parity.mjs) (lines 44-52) sets `worst.set(m.testCaseStarted.id, 'PASSED')` on `testCaseStarted` and only worsens it when `testStepFinished` events arrive. A truncated NDJSON stream or a scenario whose steps never finish is counted as `PASSED`.
- **Regex scenario counter and 0-scenario folders:** [check-parity.mjs](tools/check-parity.mjs) (lines 86-110) counts Gherkin scenarios with `/^Scenario:/` and `/^Examples:?/` rather than the official Gherkin parser; `Example:` synonyms, `Rule:` structures, or `Scenario:` lines inside docstrings can be miscounted. If a feature folder has 0 scenarios (`expected === 0`) and reports have 0 scenarios, `r.passed === expected` passes.
- **Incomplete surface-branching scan:** [check-parity.mjs](tools/check-parity.mjs) (lines 136-142) scans only `test-harnesses/harness-serenity/src/step-definitions/` for `SURFACE|surfaceName|CallDomainCore|CallLoanApi|BrowseTheWorkbench|BrowserBackend|nextjs|angular`. A surface branch introduced inside `src/screenplay/tasks/` or `src/screenplay/questions/` is not checked.
- **Skipped negative test in CI static job:** [report-tooling.test.mjs](tools/tests/report-tooling.test.mjs) (lines 207-209) marks the only tampered-step `check-parity.mjs` test `{ skip: !hasRealReports }`. In CI's `static` job ([ci.yml](.github/workflows/ci.yml) lines 46-47), no surface reports exist, so that test is always skipped there; no committed fixture tests exercise empty, zero-byte, malformed NDJSON, or count-mismatch files. (Tracked as unrequested candidate #6 in [backlog.md](docs/backlog.md) line 109.)
- **Silent skip of `build-reports.mjs` negative check on partial surfaces:** [build-reports.mjs](tools/build-reports.mjs) (line 183) runs its tampered-report proof only if all four `.ndjson` files exist. Because [ci.yml](.github/workflows/ci.yml) (lines 141-142) runs `report` with `if: ${{ !cancelled() }}`, a surface job failure that uploads no NDJSON causes `build-reports.mjs` to skip the negative check silently while hiding the `#gate` section on the page.

### Impact Analysis

A parity showcase lives or dies by the trustworthiness of its verdict scripts. If a refactor accidentally empties a feature glob, inserts a surface check into a `Task`, or breaks NDJSON parsing, these blind spots weaken the "fail closed" guarantee that the project's evidence page advertises.

### Refactor Recommendation and Strategy

1. In [check-expected-values.py](tools/check-expected-values.py), fail with exit `1` when `scenarios == 0` (or below a documented minimum) and add a unit test against an empty temporary directory.
2. In [check-parity.mjs](tools/check-parity.mjs):
   - Track step counts per `testCaseStartedId` and reject any scenario with zero `testStepFinished` events.
   - Require `expected > 0` for every folder in `REACH`.
   - Extend the surface-branching scan to cover `src/screenplay/tasks/` and `src/screenplay/questions/` (plus `ScenarioState.ts`), with case-insensitive matching for framework names.
   - Wrap `JSON.parse(line)` with a structured failure citing surface and line number.
3. Add committed minimal synthetic NDJSON fixtures under `tools/tests/fixtures/` so [report-tooling.test.mjs](tools/tests/report-tooling.test.mjs) tests clean parity, tampered step text, empty/zero-byte files, malformed JSON, zero-step test cases, and count mismatches unconditionally inside CI's `static` job (0 skips).

---

## R-04 (MEDIUM): Suite Runners Emit Node 24 `DEP0190` Warnings, Lack Crash/Signal Cleanup, and `check:oracle` Breaks on Windows

### Risk Description/Explanation

While Risk #3 made the parity and report scripts portable and shell-free on Windows, the two suite runner scripts ([run-api-suite.mjs](tools/run-api-suite.mjs) and [run-ui-suite.mjs](tools/run-ui-suite.mjs)) still spawn `npm` with `shell: process.platform === 'win32'`, do not handle `SIGINT`/`SIGTERM`, and do not detect early server crashes during health polling. In addition, [package.json](package.json) hardcodes `python3` for `check:oracle`, causing `npm run verify` to fail on Windows.

### Evidence Outline

- [run-api-suite.mjs](tools/run-api-suite.mjs) (line 12) and [run-ui-suite.mjs](tools/run-ui-suite.mjs) (line 43):
  ```javascript
  const child = spawn(command, args, { stdio: 'inherit', shell: process.platform === 'win32', ...options });
  ```
  Running `PORT=8019 npm run test:api` on Windows Node `v24.18.0` empirically emitted:
  `(node:31192) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.`
  In [run-ui-suite.mjs](tools/run-ui-suite.mjs) (lines 92-93), arbitrary Cucumber passthrough arguments (`-- --name "Debt service ratio"`) are concatenated into this `cmd.exe` command line on Windows, where spaces or shell metacharacters can be misparsed.
- [run-api-suite.mjs](tools/run-api-suite.mjs) (lines 21-46) and [run-ui-suite.mjs](tools/run-ui-suite.mjs) (lines 70-97):
  - Neither script registers `process.on('SIGINT', ...)` or `process.on('SIGTERM', ...)`, so interrupting a local run leaves spawned Node/Angular/Next.js servers orphaned on ports `8000`, `4200`, or `3000`.
  - Neither script checks whether the spawned server exited during the 30-second `healthy()` poll. If another Node service in test mode is already listening on port `8000`, the new child fails with `EADDRINUSE` while `healthy()` immediately succeeds against the *pre-existing* (possibly stale) server.
  - Both scripts call `kill('SIGTERM')` and immediately `process.exit(code)` on the very next line without awaiting child exit.
- [package.json](package.json) (line 19): `"check:oracle": "python3 tools/check-expected-values.py"`. Running `npm run check:oracle` on this Windows machine exited `9009` (`Python was not found; run without arguments to install from the Microsoft Store...`), whereas `python` resolved to `Python 3.13.1` (and failed only due to missing optional `tzdata`, which [README.md](README.md) line 89 already documents).

### Impact Analysis

Local Windows contributors encounter security deprecation warnings, potential argument-splitting bugs when using `-- --name "..."` filtering on `run-ui-suite.mjs`, risk of silent stale-server testing or orphaned background processes, and a broken `npm run verify` pipeline at the `check:oracle` stage.

### Refactor Recommendation and Strategy

1. Eliminate `shell: true` in [run-api-suite.mjs](tools/run-api-suite.mjs) and [run-ui-suite.mjs](tools/run-ui-suite.mjs) by invoking npm's CLI entrypoint via `process.execPath` (using `process.env.npm_execpath` when invoked via `npm run`, or invoking `tsc` and `cucumber-js` binaries resolved via `createRequire` as done in [report-paths.mjs](tools/report-paths.mjs)).
2. Track child exit promises during startup so `healthy()` fails immediately if any server process exits unexpectedly, and install `SIGINT`/`SIGTERM` handlers that await child termination before exiting.
3. Wrap `check:oracle` in a small cross-platform Node script (`tools/run-oracle.mjs`) that tries `python3` then `python` (excluding the Windows Store stub) and prints actionable `tzdata` / `gherkin-official` setup guidance on failure.

---

## R-05 (MEDIUM): Browser Harness Reload Overhead, Synchronisation Hazards, and `WorkbenchBackend` LSP Gaps

### Risk Description/Explanation

The Serenity/JS Screenplay harness achieves clean surface independence, but its browser implementation ([BrowseTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts)) and assertion glue ([TheApplication.ts](test-harnesses/harness-serenity/src/screenplay/questions/TheApplication.ts), [assert.steps.ts](test-harnesses/harness-serenity/src/step-definitions/assert.steps.ts)) exhibit four maintainability and reliability issues: redundant full-page reloads on consecutive `Then` steps, a subtle stale-query-parameter hazard in Next.js `commandOutcome`, brittle waits in two UI-only methods, and synthetic/empty DTO fields returned from browser reads.

### Evidence Outline

- **Redundant full page navigations per assertion:** [TheApplication.ts](test-harnesses/harness-serenity/src/screenplay/questions/TheApplication.ts) (lines 8-9, 38-39, 51-55) calls `OperateTheWorkbench.as(actor).application(...)`, `auditTrail(...)`, and `declineNotice(...)` fresh on every question. In [assert.steps.ts](test-harnesses/harness-serenity/src/step-definitions/assert.steps.ts) (lines 59-71):
  ```typescript
  Then('the audit trail records the rule results:', (table: DataTable) =>
      observer().attemptsTo(
          ...table.hashes().map((row) =>
              Ensure.that(
                  Question.about(`the recorded result for ${row.rule}`, async (actor) => {
                      const found = (await TheAuditTrail.ruleResults().answeredBy(actor)).find((r) => r.rule === row.rule);
  ```
  Each of the 4 rows calls `TheAuditTrail.ruleResults()`, triggering 4 consecutive `page.goto('/applications/' + id + '/audit')` navigations on Angular and Next.js (`BrowseTheWorkbench.ts` line 285). Likewise, scenarios asserting 4-5 properties on an application or decline notice reload the same page 4-5 times, and `submit()`/`clickAction()` (`BrowseTheWorkbench.ts` lines 187, 378) perform an extra `this.get(user, id)` navigation immediately after the browser has already landed on `/applications/${id}`.
- **Next.js `commandOutcome` stale-URL assumption:** [BrowseTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts) (lines 392-404) waits for `url.searchParams.has('done') || url.searchParams.has('refused')`. This works today only because every command first calls `page.goto(...)` without query parameters; if a future scenario triggers two consecutive actions on a page already carrying `?done=` or `?refused=`, `waitForURL` will resolve immediately on the stale query string.
- **Brittle waits in UI-only helpers:**
  - [BrowseTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts) (line 325): `view()` calls `await p.waitForLoadState('networkidle')`, which Playwright explicitly advises against for dynamic apps.
  - [BrowseTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts) (lines 195-204): `submitWithKeyboard()` loops up to 20 `Tab` presses to reach `#applicantRef`, does not assert that `#applicantRef` was actually reached before typing, and assumes all 8 inputs plus Submit are strictly adjacent in Tab order.
- **`WorkbenchBackend` LSP violation:** [BrowseTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts) returns partial/fabricated `Application` and `AuditEvent` objects compared to `CallDomainCore` and `CallLoanApi`:
  - `get()` (lines 248-268) hardcodes empty `applicant` fields, `decidedAt: null`, and derives `humanReviewRequested: reopenedAt !== ''`.
  - `list()` (line 279) casts `{ id } as Application`.
  - `auditTrail()` (lines 288-297) synthesises `sequence: index + 1`, `at: ''`, `applicationId: null` instead of reading the sequence and timestamp columns rendered in the table.
- **Unguarded `After` teardown:** [serenity.ts](test-harnesses/harness-serenity/src/support/serenity.ts) (lines 48-54) runs `await session?.close()` outside `try/finally`, so a teardown exception would skip `session = undefined` and `resetScenario()`.

### Impact Analysis

Redundant reloads directly inflate Angular (83.6 s median) and Next.js (88.3 s median) CI wall time and double browser/network work. The LSP gaps do not fail existing scenarios today only because current `Then` steps never inspect `decidedAt`, `applicant`, `sequence`, or `at`, creating a hidden trap for future test authors.

### Refactor Recommendation and Strategy

1. Fetch the rule-results list once in `the audit trail records the rule results:` (or compare the projected table as a single `Question`), and avoid redundant `page.goto` inside `BrowserBackend.get()` when the page is already settled on `/applications/${id}` with no intervening command or clock change (invalidate cached read state on any `ControlTheTestEnvironment` or `OperateTheWorkbench` mutation).
2. In `BrowserBackend.commandOutcome()`, distinguish new navigations (e.g. compare response/navigation event or clear query state before click) rather than matching any URL carrying `?done=`/`?refused=`.
3. Replace `waitForLoadState('networkidle')` in `view()` with explicit per-page readiness selectors (as `openDetail`, `viewQueue`, and `declineNotice` already do), and assert `document.activeElement?.id === 'applicantRef'` after the keyboard Tab loop.
4. Either narrow `WorkbenchBackend` read return types to the surface-portable projections actually observed by all four surfaces, or populate `sequence` and `applicationId` accurately in `auditTrail()`.
5. Wrap `After` cleanup in [serenity.ts](test-harnesses/harness-serenity/src/support/serenity.ts) in `try/finally`.

---

## R-06 (MEDIUM): OpenAPI 3.1 Contract vs Implementation and Contract-Test Drift

### Risk Description/Explanation

The OpenAPI 3.1 specification ([openapi.yaml](docs/.architecture/openapi.yaml), version `1.3.0`) and the Node service's Ajv contract test ([contract.test.ts](demo-apps/demoapp001-node-service/test/contract.test.ts)) leave several schema and runtime divergences unchecked.

### Evidence Outline

- **Undocumented `applicant` property on `Application`:** [types.ts](packages/domain-core/src/types.ts) (line 69) and [service.ts](packages/domain-core/src/service.ts) (line 62) include the full `applicant` object on every `Application` JSON response, yet [openapi.yaml](docs/.architecture/openapi.yaml) (lines 496-530) omits `applicant` from `components.schemas.Application`. [contract.test.ts](demo-apps/demoapp001-node-service/test/contract.test.ts) passes only because `Application` omits `additionalProperties: false` (unlike `ActionAvailability` at lines 433 and 438).
- **Applicant money fields not normalised to 2 decimal places:** [service.ts](packages/domain-core/src/service.ts) normalises `amount` (line 70) and `monthlyRepayment` (line 72) with `parseMoney(...).toFixed(2)`, but copies `applicant: structuredClone(input.applicant)` raw (line 62). Because `parseMoney` ([money.ts](packages/domain-core/src/money.ts) line 9) accepts `/^\d+(\.\d{1,2})?$/` (0, 1, or 2 decimals), submitting `"3000"` or `"3000.5"` stores and returns non-two-decimal money strings, violating DR-008 and `openapi.yaml` `Money` pattern `^-?[0-9]+\.[0-9]{2}$` (line 385).
- **`AuditEvent.applicationId` nullability and observability gap:** [openapi.yaml](docs/.architecture/openapi.yaml) (line 542) types `AuditEvent.applicationId` as `{ type: string }` (non-nullable), contradicting [types.ts](packages/domain-core/src/types.ts) (line 103) and spec section 8 (line 257, null for refused submissions). Moreover, no HTTP endpoint exposes namespace-level audit events, so refused-submission audit events are tested only in [service.test.ts](packages/domain-core/test/service.test.ts) (lines 100-106), not via API or UI.
- **Missing `400` response declarations and unexercised contract operations:** [openapi.yaml](docs/.architecture/openapi.yaml) (line 377) notes under `components.responses.Problem` that malformed bodies or missing namespaces return `400 INVALID_REQUEST`, yet no operation in `paths:` declares a `'400'` response. [contract.test.ts](demo-apps/demoapp001-node-service/test/contract.test.ts) never validates `400` responses, successful `POST /decline`, `POST /withdraw`, or `POST /__test__/namespaces/{ns}/reset`.

### Impact Analysis

Any generated client or third-party consumer trusting [openapi.yaml](docs/.architecture/openapi.yaml) will receive undeclared fields (`applicant`), lack `400` error typing, and may encounter non-normalised money strings on applicant properties. Closing `additionalProperties` would immediately expose the drift.

### Refactor Recommendation and Strategy

1. Add `applicant: { $ref: '#/components/schemas/Applicant' }` to `Application` in [openapi.yaml](docs/.architecture/openapi.yaml) (or explicitly project it out in the HTTP serialiser if intentionally excluded) and set `additionalProperties: false` on response schemas so Ajv catches future drift.
2. Normalise `netMonthlyIncome`, `monthlyCreditCommitments`, and `essentialMonthlyExpenditure` via `formatMoney(parseMoney(...))` in [service.ts](packages/domain-core/src/service.ts) (line 62).
3. Declare `'400': { $ref: '#/components/responses/Problem' }` on endpoints accepting bodies/query parameters/namespaces, and extend [contract.test.ts](demo-apps/demoapp001-node-service/test/contract.test.ts) to validate `400`, happy-path manual `decline`, `withdraw`, and `reset`.

---

## R-07 (LOW): Specification vs UI Scope Gaps, Term Parsing Edge Cases, and Duplicated UI Modules

### Risk Description/Explanation

Both UI applications deliver clean parity across all 106 scenarios, but deviate slightly from two prose descriptions in the specification, handle malformed integer `termMonths` inconsistently with domain validation, duplicate formatting/error-text helpers, and carry zero workspace unit tests.

### Evidence Outline

- **Missing queue status filter:** Spec section 10.2 ([loan-origination-platform-specification.md](docs/.design/loan-origination-platform-specification.md) line 312) defines `/applications` as `List with status filter`, and the Node API supports `GET /api/v1/applications?status=...` ([app.ts](demo-apps/demoapp001-node-service/src/app.ts) lines 91-98). Neither [queue.ts](demo-apps/demoapp002-angular-spa/src/app/pages/queue.ts) nor [page.tsx](demo-apps/demoapp003-nextjs-bff/app/applications/page.tsx) renders a status filter control.
- **Sign-in page wording vs UI:** Spec section 10.2 (line 311) and DR-012 ([decision-register.md](docs/decision-register.md) line 380) say `/sign-in` lists seeded staff; both [sign-in.ts](demo-apps/demoapp002-angular-spa/src/app/pages/sign-in.ts) (lines 14-18) and [page.tsx](demo-apps/demoapp003-nextjs-bff/app/sign-in/page.tsx) (lines 18-22) render a free-text `Username` input.
- **`Number.parseInt` on `termMonths`:** [new-application.ts](demo-apps/demoapp002-angular-spa/src/app/pages/new-application.ts) (line 80) and [actions.ts](demo-apps/demoapp003-nextjs-bff/lib/actions.ts) (line 66) parse `termMonths` with `Number.parseInt(..., 10)`. Non-numeric or blank input becomes `NaN` (serialised as `null`), producing `400 INVALID_REQUEST` instead of `422 TERM_OUT_OF_RANGE`, while `"36abc"` silently truncates to `36`.
- **Duplicated formatting and `Number(value)` display conversion:** [format.ts](demo-apps/demoapp002-angular-spa/src/app/format.ts) (lines 1-41) and [format.ts](demo-apps/demoapp003-nextjs-bff/lib/format.ts) (lines 1-41) are identical copies. Line 16 in both uses `GBP.format(Number(value))`, which is safe for amounts up to GBP 25,000.00 but strictly relaxes DR-008's rule against parsing money into JS numbers.
- **No UI unit/component tests:** Neither [demoapp002-angular-spa/package.json](demo-apps/demoapp002-angular-spa/package.json) nor [demoapp003-nextjs-bff/package.json](demo-apps/demoapp003-nextjs-bff/package.json) defines a `test:unit` script.
- **URL parameter reflection on Next.js PRG outcomes:** [outcome.tsx](demo-apps/demoapp003-nextjs-bff/lib/outcome.tsx) (lines 16-36) renders `?refused=` and `?done=` query parameters directly as `role="alert"` / `role="status"` banners (safe from XSS due to React escaping and fixed lookup text, though a crafted URL can display an arbitrary known refusal banner -- an inherent trade-off of DR-017).

### Impact Analysis

Low impact on the showcase's primary goals, since all 106 parity scenarios pass identically on both UIs. However, reviewers comparing spec section 10.2 directly against the UI pages will notice the missing status filter, and any future error code added to one UI's `format.ts` can silently drift from the other.

### Refactor Recommendation and Strategy

1. Either implement a minimal status filter `<select>` / link bar in both UIs (with a matching `ui-only/` scenario) or amend spec section 10.2 and DR-012 to record the delivered scope explicitly.
2. Validate `termMonths` as `/^\d+$/` before integer conversion so invalid inputs produce deterministic `TERM_OUT_OF_RANGE` / `INVALID_REQUEST` behaviour without silent prefix truncation.
3. Add a lightweight `test:unit` suite (or shared formatting package/module if desirable) covering `format.ts` and form payload mapping without booting Chromium.

---

## R-08 (LOW): Documentation Drift and Minor Architectural/Tooling Hygiene Items

### Risk Description/Explanation

Several secondary documentation and code-hygiene details have drifted or accumulated minor rough edges since Phases 1-4 and the December maintenance PRs.

### Evidence Outline

- **Stale [CHANGELOG.md](CHANGELOG.md):** Stops at Risk #3 (2026-11-03, lines 14-48) and omits four subsequent merged PRs: lowercase `docs/` consolidation (PR #22, 2026-12-09), Development Workflow documentation (PR #24, 2026-12-09), Risk #4 dependency repair updating Angular 22.2.7/22.2.8, Next.js 16.4.6, and Zod 4.6.7 (PR #26, 2026-12-09), and P-15 backlog candidates (PRs #28-#29, 2026-12-12/13).
- **Outdated Results table in [README.md](README.md) (lines 73-86):** Lists the 28 September 2026 verification snapshot and omits `npm run test:tools` (11 tests added in Risk #3), even though line 98 states `verify` includes `npm run test:tools`.
- **Windows checkout display-case residue:** On this Windows checkout, `Get-ChildItem` displays `DOCS` while Git tracks `docs/` (a known Windows fast-forward artefact explicitly documented in [README.md](README.md) lines 141-148; not a repo-tree defect on Linux, noted for local hygiene).
- **Minor DIP leak in `domain-core`:** [decline-notice.ts](packages/domain-core/src/decline-notice.ts) (line 1) imports `FIXTURE_CREDIT_REFERENCE_AGENCY` from [in-memory.ts](packages/domain-core/src/in-memory.ts) (an adapter module) instead of reading an agency name from `CreditBureauGateway` or a domain constant.
- **Unvalidated calendar dates in `domain-core`:** [time.ts](packages/domain-core/src/time.ts) (lines 21-27) validates only `/^(\d{4})-(\d{2})-(\d{2})$/` and throws a plain `Error` (not `DomainError`); invalid calendar dates like `2000-02-31` are not rejected when calling `domain-core` directly (Zod `z.iso.date()` catches them at the HTTP layer).
- **Non-constant-time token check in test control:** [app.ts](demo-apps/demoapp001-node-service/src/app.ts) (line 180) compares `X-Test-Control-Token` with `!==` instead of `timingSafeEqual` (inconsistent with [session.ts](demo-apps/demoapp001-node-service/src/session.ts) line 24, though restricted to `APP_MODE=test`).
- **Duplicated NDJSON parsing and fragile source-block extraction in `tools/`:** Cucumber NDJSON message parsing and quantile math are duplicated across [check-parity.mjs](tools/check-parity.mjs) (lines 24-68), [build-reports.mjs](tools/build-reports.mjs) (lines 76-110), and [report-timings.mjs](tools/report-timings.mjs) (lines 16-44). [report-timings.mjs](tools/report-timings.mjs) (lines 37-40) yields `NaN` on an empty NDJSON file. [build-reports.mjs](tools/build-reports.mjs) (lines 230-244) uses naive `{`/`}` brace counting on raw TypeScript lines, which would break if a comment or string contained an unmatched brace. [template.html](tools/evidence-page/template.html) (line 341) omits closing `</body></html>` tags, and [page.js](tools/evidence-page/page.js) (lines 201-210) stacks concurrent `setTimeout` loops if "Replay" is clicked repeatedly.
- **Screenplay glue leakage:** [ui.steps.ts](test-harnesses/harness-serenity/src/step-definitions/ui.steps.ts) (lines 44-55) and [assert.steps.ts](test-harnesses/harness-serenity/src/step-definitions/assert.steps.ts) (lines 59-147) define inline `Interaction.where` and `Question.about` logic directly inside step definitions instead of dedicated `src/screenplay/tasks/` and `src/screenplay/questions/` modules.
- **Angular proxy server polish:** [server.mjs](demo-apps/demoapp002-angular-spa/server.mjs) (lines 14-45) buffers request bodies without a size cap (mitigated downstream by Express's `32kb` limit), sends `content-type: application/octet-stream` on `204 No Content` responses, lacks `SIGINT`/`SIGTERM` handlers, and turns malformed URL `URIError` into `502 Bad gateway`.

### Impact Analysis

None of these items threaten current correctness or CI green status, but addressing them improves portfolio polish, contributor onboarding clarity, and resilience against future edits.

### Refactor Recommendation and Strategy

1. Backfill [CHANGELOG.md](CHANGELOG.md) under `[Unreleased]` for PRs #22-#29 and note `npm run test:tools` in the [README.md](README.md) Results summary.
2. Extract shared NDJSON reading/timing utilities into `tools/ndjson-reader.mjs` and guard empty duration arrays in [report-timings.mjs](tools/report-timings.mjs).
3. Move `agencyName` onto `CreditBureauGateway` (or a domain constant outside `in-memory.ts`), validate real calendar dates in `parseIsoDate`, and move inline Screenplay questions/tasks out of step definitions when next touching those files.

---

## Dependency, Security, and Licence Pass

- **Lockfile and dependency freshness:** [package-lock.json](package-lock.json) was refreshed on 2026-12-09 (PR #26, `LOAN-MAINT-01`) with exact direct pins across all workspaces (Node `24.21.0` in [.nvmrc](.nvmrc), TypeScript `6.0.3`, Angular `22.2.7`/`22.2.8`, Next.js `16.4.6`, React `19.3.0`, Express `5.2.1`, Zod `4.6.7`, Serenity/JS `3.48.0`, Cucumber `13.2.1`, Playwright `1.63.0`, `decimal.js` `10.6.0`). Note that `typescript@6.0.3` is intentionally held below `7.x` because Angular 22.2 requires `>=6.0 <6.1` (recorded in DR-009).
- **Audit results (2026-12-13, npm `11.16.0`):**
  - `npm audit`: **1 moderate vulnerability** (`css-what@8.0.0`, `dev: true`, advisories `GHSA-4x64-245j-54h4`, `GHSA-2xp8-p559-r942`, `GHSA-9j36-46c5-8qff`; see R-01 and [Annex](ANNEX/VALIDATION_AND_DEPENDENCY_AUDIT.md)).
  - `npm audit --omit=dev`: **0 vulnerabilities** across 115 production dependencies.
- **Secrets scan:** Scanned all tracked non-lockfile text files across the repository. Zero real credentials, API tokens, or private keys exist in the tree. The only string-pattern matches are intentional local test placeholders (`local-test-token` in [run-api-suite.mjs](tools/run-api-suite.mjs) line 7, [run-ui-suite.mjs](tools/run-ui-suite.mjs) line 37, [surfaces.ts](test-harnesses/harness-serenity/src/support/surfaces.ts) line 60, [demoapp001-node-service/package.json](demo-apps/demoapp001-node-service/package.json) line 13; `contract-secret` and `s` in [contract.test.ts](demo-apps/demoapp001-node-service/test/contract.test.ts) lines 86 and 198).
- **Injection and unsafe-input surfaces:**
  - Test-control and fixture sign-in routes are proven absent (`404`) when `APP_MODE !== 'test'` ([contract.test.ts](demo-apps/demoapp001-node-service/test/contract.test.ts) lines 196-213) and `LOP_TEST_MODE !== '1'` ([route.ts](demo-apps/demoapp003-nextjs-bff/app/api/v1/session/route.ts) line 13, [sign-in/page.tsx](demo-apps/demoapp003-nextjs-bff/app/sign-in/page.tsx) line 14).
  - [build-reports.mjs](tools/build-reports.mjs) (line 291) escapes `</script` sequences before inlining JSON/JS, and [page.js](tools/evidence-page/page.js) (line 11) HTML-escapes dynamic values in `innerHTML` templates.
  - Remaining input/shell surfaces to harden: `shell: process.platform === 'win32'` in suite runners (R-04), pre-auth Zod parsing and unguarded `decodeURIComponent` in the Node service (R-02), and unescaped attribute interpolation in [BrowseTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts) lines 344, 358, 384 (low risk; glossary-controlled values).
- **Licence:** [LICENSE](LICENSE) declares the MIT License (`Copyright (c) 2026 Gary Brooks`), consistent with `"license": "MIT"` in [package.json](package.json) (line 5), all five workspace `package.json` files, and [README.md](README.md) (line 152).

---

## Recorded Questions (Unattended Review)

Because this review ran unattended, the following owner decisions are recorded rather than blocking execution:

1. **Q-01 (Backlog triage for `css-what@8.0.0`):** Should the new moderate dev-only advisory in `css-what@8.0.0` (`npm audit` exit 1, `npm audit --omit=dev` exit 0) reopen a maintenance item in [backlog.md](docs/backlog.md), or be recorded as an accepted dev-only risk until the next scheduled maintenance window?
2. **Q-02 (CI dependency audit policy):** Should a weekly scheduled audit workflow (or non-blocking CI job) be added so new npm advisories are surfaced automatically without surprising future reviews?
3. **Q-03 (Spec section 10.2 alignment):** Should the queue status filter and seeded-staff sign-in list described in [loan-origination-platform-specification.md](docs/.design/loan-origination-platform-specification.md) (section 10.2) and DR-012 be implemented in both UIs, or should those documents be amended to match the delivered UI scope?
4. **Q-04 (Windows `check:oracle` launcher):** Should `"check:oracle"` in [package.json](package.json) (line 19) be wrapped in a cross-platform Node launcher that resolves `python3` or `python`, so `npm run verify` runs unmodified on Windows as well as Linux?

---

[<- Previous: Executive Summary](01_EXECUTIVE_SUMMARY.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2102Z.md) | [Next: Project Review ->](03_PROJECT_REVIEWS/PROJECT_001_loan-origination-parity.md)
