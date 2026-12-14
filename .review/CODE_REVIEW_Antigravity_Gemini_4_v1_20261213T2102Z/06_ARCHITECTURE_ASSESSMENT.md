# Architecture Assessment

[<- Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2102Z.md) | [Next: Migration Plans ->](07_MIGRATION_PLANS.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T21:02Z

This section evaluates `loan-origination-parity` against the seven architectural pillars required by the portfolio review framework, contrasting proven alignment with concrete, evidence-backed gaps.

---

## 1. Test Pyramid

- **Alignment:** The repository maintains a disciplined, well-balanced multi-layer pyramid rather than an inverted E2E ice-cream cone:
  - **Static & mathematical oracle layer:** Strict TypeScript compilation (`npm run typecheck`) across all 5 workspaces plus 99 independent Python decimal checks across 40 Gherkin scenarios and section 13 fixtures ([check-expected-values.py](tools/check-expected-values.py)).
  - **Fast unit & tooling layer:** 23 pure in-memory domain tests in [service.test.ts](packages/domain-core/test/service.test.ts) and 11 Node tests for path/URI/CLI tooling in [report-tooling.test.mjs](tools/tests/report-tooling.test.mjs).
  - **API contract layer:** 4 Ajv 2020 schema-validation tests verifying at least 18 response bodies and production-mode route suppression in [contract.test.ts](demo-apps/demoapp001-node-service/test/contract.test.ts).
  - **Layered BDD parity tiers:** 33 in-process `core` scenarios (~4.0 s CI median), 85 HTTP `api` scenarios (~12.0 s CI median), and 106 full-browser scenarios on `angular` (~83.6 s) and `nextjs` (~88.3 s). Every precondition on browser surfaces bypasses the UI via `arranging()` (direct API), keeping set-up p95 under 7 ms in CI.
- **Gaps:**
  - Both frontend workspaces ([demoapp002-angular-spa/package.json](demo-apps/demoapp002-angular-spa/package.json) and [demoapp003-nextjs-bff/package.json](demo-apps/demoapp003-nextjs-bff/package.json)) have zero unit or component tests, leaving `format.ts` and `termMonths` parsing verified only via full Chromium runs (R-07).
  - No code-coverage collection is wired into unit or contract suites, and [report-tooling.test.mjs](tools/tests/report-tooling.test.mjs) (line 209) skips its tampered-step `check-parity.mjs` test in CI's `static` job (R-03).
  - Per-`Then` browser page reloads inflate the top of the pyramid unnecessarily (R-05).

---

## 2. SOLID Principles

- **Single Responsibility Principle (SRP):**
  - *Alignment:* [packages/domain-core/src/](packages/domain-core/src/) cleanly separates decimal arithmetic ([money.ts](packages/domain-core/src/money.ts)), London calendar age/date logic ([time.ts](packages/domain-core/src/time.ts)), lending rules ([rules.ts](packages/domain-core/src/rules.ts)), deterministic checks 1-9 ([authorisation.ts](packages/domain-core/src/authorisation.ts)), customer-facing decline notices ([decline-notice.ts](packages/domain-core/src/decline-notice.ts)), error-to-HTTP mapping ([errors.ts](packages/domain-core/src/errors.ts)), and orchestration ([service.ts](packages/domain-core/src/service.ts)). Express separates config, namespace registry, HMAC session cookies, and routes cleanly.
  - *Gap:* [BrowseTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts) (581 lines) concentrates browser context/session management, Playwright form/page driving, DOM DTO parsing, Next.js donor-namespace form capture, forced-command replay, axe-core scanning, and UI-only queries into a single `BrowserBackend` class.
- **Open/Closed Principle (OCP):**
  - *Alignment:* Adding a fifth surface requires implementing `WorkbenchBackend`, subclassing [OperateTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/OperateTheWorkbench.ts), and registering a profile in [cucumber.mjs](test-harnesses/harness-serenity/cucumber.mjs) and [surfaces.ts](test-harnesses/harness-serenity/src/support/surfaces.ts) -- zero edits to [features-shared/](features-shared/), `step-definitions/`, or `tasks/`. Domain rules and role permissions use declarative lookup maps (`DSR_PASS_LIMIT`, `DECLINE_REASON_FOR`, `ROLE_PERMITS`, `STATES_PERMITTING`).
  - *Gap:* [build-reports.mjs](tools/build-reports.mjs) (lines 224-252) hardcodes method-name regexes for each ability file to populate the evidence page's code comparison, coupling the report script to internal helper names (`clickAction`, `call<`).
- **Liskov Substitution Principle (LSP):**
  - *Alignment:* All three concrete abilities (`CallDomainCore`, `CallLoanApi`, `BrowseTheWorkbench`) are fully substitutable across all 106 current scenarios without any conditional logic in tasks or step definitions.
  - *Gap (R-05):* `BrowserBackend` partially violates the [WorkbenchBackend](test-harnesses/harness-serenity/src/screenplay/backend.ts) (lines 8-19) return-type contract: `get()` returns blank `applicant` fields and `decidedAt: null` (lines 248-268), `list()` casts `{ id } as Application` (line 279), and `auditTrail()` fabricates `sequence: index + 1`, `at: ''`, and `applicationId: null` (lines 288-297). Additionally, unknown usernames return `undefined` cookies in [CallLoanApi.ts](test-harnesses/harness-serenity/src/screenplay/abilities/CallLoanApi.ts) (line 96) but throw an error in [BrowseTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts) (line 113).
- **Interface Segregation Principle (ISP):**
  - *Alignment:* [ports.ts](packages/domain-core/src/ports.ts) defines five narrow, cohesive ports (`Clock`, `CreditBureauGateway`, `StaffDirectory`, `ApplicationRepository`, `AuditLog`). In the harness, [OperateTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/OperateTheWorkbench.ts), [ControlTheTestEnvironment.ts](test-harnesses/harness-serenity/src/screenplay/abilities/ControlTheTestEnvironment.ts), and [UseTheScreens.ts](test-harnesses/harness-serenity/src/screenplay/abilities/UseTheScreens.ts) cleanly segregate domain operations, test control, and browser-only inspection so non-browser actors never receive UI methods.
  - *Gap:* `WorkbenchBackend` requires browser implementations to return full `Application` and `AuditEvent` domain entities even though browser views legitimately expose a narrower projection; splitting or narrowing the observed read projection would eliminate the synthetic stubs in `BrowserBackend`.
- **Dependency Inversion Principle (DIP):**
  - *Alignment:* [LoanOriginationService](packages/domain-core/src/service.ts) (line 37) depends strictly on the abstract `Ports` interfaces; Screenplay tasks ([Arrange.ts](test-harnesses/harness-serenity/src/screenplay/tasks/Arrange.ts), [Commands.ts](test-harnesses/harness-serenity/src/screenplay/tasks/Commands.ts), [Submit.ts](test-harnesses/harness-serenity/src/screenplay/tasks/Submit.ts)) and questions ([TheApplication.ts](test-harnesses/harness-serenity/src/screenplay/questions/TheApplication.ts)) depend only on abstract `OperateTheWorkbench` and `ControlTheTestEnvironment`.
  - *Gap (R-08):* [decline-notice.ts](packages/domain-core/src/decline-notice.ts) (line 1) imports `FIXTURE_CREDIT_REFERENCE_AGENCY` directly from the concrete in-memory adapter [in-memory.ts](packages/domain-core/src/in-memory.ts) rather than obtaining the agency name through `CreditBureauGateway` or a pure domain constant.

---

## 3. KISS (Keep It Simple, Stupid)

- **Alignment:** Simplicity is a defining strength of this codebase. Every architectural decision favours directness over ceremony: in-memory per-namespace state instead of heavyweight database containers (DR-005), folder-based reach instead of complex Cucumber tag algebra (DR-006), server-computed affordances instead of client-side rule engines (DR-015), Playwright-direct browser interactions instead of verbose Screenplay UI wrappers (DR-016), and native `node:test` instead of adding Jest/Vitest toolchains.
- **Gaps:** Simple, cohesive utilities have been duplicated in two places where a tiny shared module would be simpler to maintain: [format.ts](demo-apps/demoapp002-angular-spa/src/app/format.ts) vs [format.ts](demo-apps/demoapp003-nextjs-bff/lib/format.ts) (R-07), and Cucumber NDJSON message parsing across [check-parity.mjs](tools/check-parity.mjs), [build-reports.mjs](tools/build-reports.mjs), and [report-timings.mjs](tools/report-timings.mjs) (R-08).

---

## 4. YAGNI (You Aren't Gonna Need It)

- **Alignment:** The repository shows strong YAGNI discipline throughout. It deliberately avoids premature abstractions -- no database migrations, no real OAuth/OIDC identity provider (DR-012), no Docker/Kubernetes scaffolding where three local Node processes suffice, no multi-language harness duplication (DR-013), and no speculative implementation of the four optional backlog ideas (Web Vitals, `@serenity-js/rest`, `@serenity-js/web`, MSW tier). Every module present in the tree serves an active, verified requirement.
- **Gaps:** None of significance. One small corollary of disciplined YAGNI is ensuring prose specifications stay aligned with deliberately omitted UI niceties: spec section 10.2 and DR-012 still mention a queue status filter and seeded-staff sign-in list that were rightly left out to stay focused on parity (R-07).

---

## 5. REST + OpenAPI

- **Alignment:** The HTTP surface ([app.ts](demo-apps/demoapp001-node-service/src/app.ts)) follows clean RESTful conventions: plural resource nouns (`/api/v1/applications`), focused sub-resources (`/actions`, `/audit`, `/decline-notice`), explicit state-transition command endpoints (`/approve`, `/decline`, `/withdraw`, `/human-review`), standard status codes (`200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `422`), RFC 9457 `application/problem+json` error payloads, and an OpenAPI 3.1.0 specification ([openapi.yaml](docs/.architecture/openapi.yaml)) continuously verified by Ajv 2020 in [contract.test.ts](demo-apps/demoapp001-node-service/test/contract.test.ts).
- **Gaps:**
  - `POST /api/v1/applications`, `POST /api/v1/applications/:id/decline`, and `GET /api/v1/applications?status=...` validate inputs via Zod/enum checks before verifying authentication and role permission (R-02).
  - [openapi.yaml](docs/.architecture/openapi.yaml) omits `Application.applicant`, lacks `'400'` operation responses, marks `AuditEvent.applicationId` non-nullable, and leaves `additionalProperties` open on response objects; meanwhile `DeclineBody` omits `maxLength: 500` and [service.ts](packages/domain-core/src/service.ts) (line 62) does not normalise applicant money strings to 2 decimal places (R-06).
  - Unauthenticated malformed `Cookie` headers throw an uncaught `URIError` in [session.ts](demo-apps/demoapp001-node-service/src/session.ts) (line 36), returning `500 INTERNAL_ERROR` instead of `401 UNAUTHENTICATED` (R-02).

---

## 6. ISTQB Strategies

- **Alignment:** The feature store and unit tests demonstrate textbook-grade, authentic application of ISTQB test design techniques:
  - **Boundary Value Analysis (BVA):** Credit score band cut-offs (`0, 560, 561, 720, 721, 880, 881, 999` in [credit-band-mapping.feature](features-shared/domain-rules/credit-band-mapping.feature)); exact age-18 boundaries including London BST midnight (`22:59:59Z` vs `23:00:00Z`) and 29 February leap-day rules ([age-eligibility.feature](features-shared/domain-rules/age-eligibility.feature)); DSR thresholds + 5% refer margins + the IEEE 754 float-trap boundary (`35.01` vs `35.02` in [dsr-rounding.feature](features-shared/domain-rules/dsr-rounding.feature)); residual income `GBP 299.99` vs `GBP 300.00` ([residual-income.feature](features-shared/domain-rules/residual-income.feature)); approval authority limits (`10000.00`/`10000.01`, `20000.00`/`20000.01`, `25000.00`); loan amount/term limits; and strict 30-day expiry / human-review windows to the second.
  - **Equivalence Partitioning (EP):** Clean partitioning across credit bands (`A`-`D`), staff roles (`LOAN_OFFICER`, `UNDERWRITER`, `SENIOR_UNDERWRITER`, `AUDITOR`, unauthenticated `Visitor`), invalid/negative/over-precision money inputs, and automated vs manual declines.
  - **Decision Table Testing:** Multi-rule precedence (`FAIL > REFER > PASS` in [rule-combination.feature](features-shared/domain-rules/rule-combination.feature)), deterministic authorisation check ordering (checks 1-9 in [service.test.ts](packages/domain-core/test/service.test.ts) lines 58-97), and the role x state x ownership x limit affordance matrix ([role-based-affordances.feature](features-shared/ui-only/role-based-affordances.feature)).
  - **State Transition Testing:** Complete coverage of valid transitions (`AWAITING_APPROVAL`, `REFERRED`, `APPROVED`, `DECLINED`, `WITHDRAWN`, `EXPIRED`), forbidden transitions (`409 INVALID_STATE`), and human-review reopening resetting the lazy expiry clock ([human-review-request.feature](features-shared/workflows/human-review-request.feature), [withdrawal-and-expiry.feature](features-shared/workflows/withdrawal-and-expiry.feature)).
  - **Use Case, Security, and Non-Functional Testing:** End-to-end lending workflows, 19 forced-command UI-bypass security tests across API/Angular/Next.js, WCAG 2.0/2.1/2.2 AA axe-core scans + keyboard-only submission ([accessibility.feature](features-shared/ui-only/accessibility.feature)), and `en-GB`/`Europe/London` formatting + zero browser console errors ([value-formatting.feature](features-shared/ui-only/value-formatting.feature)).
- **Gaps:** Negative HTTP robustness cases (unauthenticated malformed JSON, oversized 500+ char decline reasons, malformed percent-encoded cookies -- R-02/R-06), invalid calendar date inputs at the `domain-core` boundary (`2000-02-31` in [time.ts](packages/domain-core/src/time.ts) lines 21-27 -- R-08), and negative-control test cases for the verdict scripts themselves (`0`-scenario oracle run, empty/zero-byte/malformed/zero-step NDJSON parity inputs -- R-03).

---

## 7. Pedagogical Comments

- **Alignment:** Source comments across `packages/domain-core`, `demo-apps`, `test-harnesses`, and `tools/` consistently explain *why* decisions exist and link directly to specification sections and accepted decision records:
  - [money.ts](packages/domain-core/src/money.ts) (line 5) explains why `Decimal.clone(...)` isolates rounding/precision settings from third-party libraries.
  - [BrowseTheWorkbench.ts](test-harnesses/harness-serenity/src/screenplay/abilities/BrowseTheWorkbench.ts) (lines 65-70, 436-440, 487-490) lucidly explains the `handledLater()` unhandled-rejection race and the donor-namespace Next.js Server Action capture technique.
  - [cucumber.mjs](test-harnesses/harness-serenity/cucumber.mjs) (lines 3-4) explains why `@serenity-js/cucumber` must own Cucumber's stdout formatter so Serenity scene-dismissal lifecycle hooks fire.
  - [actions.ts](demo-apps/demoapp003-nextjs-bff/lib/actions.ts) (lines 9-14) and [api.ts](demo-apps/demoapp003-nextjs-bff/lib/api.ts) (lines 14-20) clearly contrast Next.js BFF server-side auth/PRG mechanics against client-rendered SPAs.
- **Gaps:** Two places would benefit from brief clarifying comments (or refactors): documenting why `BrowserBackend.get()` and `auditTrail()` leave `applicant`/`decidedAt`/`at` unpopulated if the interface is not narrowed (R-05), and clarifying expected `termMonths` coercion behaviour in [new-application.ts](demo-apps/demoapp002-angular-spa/src/app/pages/new-application.ts) (line 80) and [actions.ts](demo-apps/demoapp003-nextjs-bff/lib/actions.ts) (line 66) (R-07).

---

[<- Previous: Recommendations](05_RECOMMENDATIONS.md) | [Back to Index](00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2102Z.md) | [Next: Migration Plans ->](07_MIGRATION_PLANS.md)
