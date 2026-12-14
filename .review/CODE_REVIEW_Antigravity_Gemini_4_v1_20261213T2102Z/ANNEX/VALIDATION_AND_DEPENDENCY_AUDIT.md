# Annex: Validation and Dependency Audit

[<- Back to Index](../00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2102Z.md)

**Reviewer:** AI assistant (Antigravity Gemini 4)
**Date:** 2026-12-13T21:02Z
**Commit Reviewed:** `c92f4795282d328cc72a71d02ab95e765773c3ca` (`main`)

This annex records the exact validation commands executed during this review, skipped heavyweight suites with rationale, live `npm audit` and lockfile trace data, the canonical 19-feature / 106-scenario inventory, and recorded unattended owner questions.

---

## 1. Validation Commands Executed and Skipped

### Local Environment

- **OS:** Windows 11
- **Node.js:** `v24.18.0` ([.nvmrc](.nvmrc) specifies `24.21.0`; root [package.json](package.json) allows `^22.22.3 || ^24.15.0`)
- **npm:** `11.16.0`
- **Python:** `Python 3.13.1` (`python` on PATH; `python3` resolves to disabled Microsoft Store alias)

### Executed Lightweight Checks

| Command | Exit Code | Outcome | Observed Evidence and Notes |
| :--- | ---: | :--- | :--- |
| `npm run typecheck` | `0` | PASS | All 5 workspaces compiled with zero TypeScript errors (`@lop/domain-core`, `demoapp001-node-service`, `demoapp002-angular-spa`, `demoapp003-nextjs-bff`, `harness-serenity`). |
| `npm run test:unit` | `0` | PASS | 23/23 `@lop/domain-core` unit tests, 4/4 `@lop/demoapp001-node-service` OpenAPI contract tests, and 11/11 `npm run test:tools` tests passed. |
| `npm run test:core` | `0` | PASS | 33/33 `domain-rules/` scenarios passed in 10.47 s real time; wrote fresh `core.ndjson` (2026-12-13). |
| `PORT=8019 npm run test:api` | `0` | PASS | 85/85 `domain-rules/` + `workflows/` scenarios passed in 26.76 s real time; measured set-up timings (`setup-timings-api.json`): p50 `31.27 ms`, p95 `51.91 ms`, max `79.43 ms`, mean `33.21 ms` (spec section 11 target: under 200 ms). Emitted Node 24 `[DEP0190]` deprecation warning from `shell: true` (R-04). |
| `npm run check:parity` | `0` | PASS | Printed `PARITY PASS` across all four surfaces using freshly generated `2026-12-13` `core.ndjson`/`api.ndjson` alongside pre-existing `2026-11-03` `angular.ndjson`/`nextjs.ndjson` in `test-harnesses/harness-serenity/reports/`. |
| `npm audit --omit=dev` | `0` | PASS | `found 0 vulnerabilities` across 115 production dependencies. |
| `npm audit` | `1` | FAIL | 1 moderate dev-dependency vulnerability in `css-what@8.0.0` (3 advisories, `fixAvailable: true`; see section 2 and R-01). |
| `npm run check:oracle` | `9009` | FAIL | Failed on Windows because [package.json](package.json) (line 19) hardcodes `python3`, which triggers the disabled Microsoft Store alias (R-04). |
| `python tools/check-expected-values.py` | `1` | FAIL | Failed on Windows Python 3.13.1 with `ZoneInfoNotFoundError` for `Europe/London` because optional `tzdata` package is not installed in the host global Python environment (requirement already documented in [README.md](README.md) line 89). |

### Intentionally Skipped Suites and CI Reference

- **Skipped locally:** `npm run test:angular` (Angular production/test build + 106 Chromium scenarios), `npm run test:nextjs` (Next.js production build + 106 Chromium scenarios), and `npm run report:html` (Java Serenity BDD CLI report generation) were skipped per review scope to avoid multi-minute local browser builds/runs and keep the review lightweight.
- **Latest CI run on `main`:** GitHub Actions run `49120063555` (`https://github.com/GBrooks1970/loan-origination-parity/actions/runs/49120063555`) on commit `c92f4795282d328cc72a71d02ab95e765773c3ca` ran from `2026-12-13T14:13:37Z` to `2026-12-13T14:17:02Z` (3m 25s) and finished `completed` / `success` across all jobs (`static`, all 4 `surface` matrix jobs, `parity`, `report`, and `deploy`).

---

## 2. Dependency, Security, and Licence Audit

### Lockfile Dependency Footprint (`npm audit --json`)

| Category | Package Count | Vulnerabilities |
| :--- | ---: | ---: |
| Production (`prod`) | 115 | 0 |
| Development (`dev`) | 498 | 1 moderate (`css-what@8.0.0`) |
| Optional (`optional`) | 187 | 0 |
| Peer (`peer`) | 2 | 0 |
| **Total resolved packages** | **661** | **1 moderate (dev-only)** |

### Active Advisory Detail (`css-what@8.0.0`, R-01)

- **Resolved lockfile dependency chain ([package-lock.json](package-lock.json)):**
  - `node_modules/@angular/build` (`22.2.8`, `dev: true`, lines 180-184)
  - `-> node_modules/beasties` (`0.5.4`, `dev: true`, lines 4927-4931)
  - `-> node_modules/css-select` (`7.0.0`, `dev: true`, lines 5496-5500)
  - `-> node_modules/css-what` (`8.0.0`, `dev: true`, lines 5517-5521)
- **Affected range:** `2.0.0 - 8.0.0` (fixed in `>=8.1.0`; `npm audit fix` reports `fixAvailable: true`).
- **Practical exposure:** Build-time only inside Angular's `beasties` critical-CSS inliner; never deployed to runtime Node/Next.js/browser processes or fed untrusted applicant input.

| Advisory ID | Severity | CVSS v3.1 | CWE | Affected Range | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GHSA-4x64-245j-54h4` | Moderate | `5.3` (`AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:L/A:N`) | `CWE-116` | `>=3.0.0 <8.1.0` | `css-what` accepts and re-emits raw CSS structural delimiters in selectors (scope-escape / CSS injection in consumers). |
| `GHSA-2xp8-p559-r942` | Moderate | `5.3` (`AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:L`) | `CWE-674` | `>=2.0.0 <8.1.0` | Deeply nested selectors overflow the parser call stack. |
| `GHSA-9j36-46c5-8qff` | Moderate | `5.3` (`AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:L`) | `CWE-674` | `>=3.0.0 <8.1.0` | Serialising deeply nested selector ASTs exhausts the call stack. |

### Key Direct Dependency Pins (Refreshed 2026-12-09 in PR #26)

| Workspace / Tool | Package / Runtime | Pinned Version | Notes |
| :--- | :--- | :--- | :--- |
| Root runtime | Node.js ([.nvmrc](.nvmrc)) | `24.21.0` | `engines.node`: `^22.22.3 \|\| ^24.15.0` |
| `@lop/domain-core` | `decimal.js`, `typescript` | `10.6.0`, `6.0.3` | TS held on `6.0.x` per Angular 22.2 peer range (DR-009) |
| `@lop/demoapp001-node-service` | `express`, `zod`, `ajv`, `yaml` | `5.2.1`, `4.6.7`, `8.20.0`, `2.9.1` | Runtime audit clean (0 vulnerabilities) |
| `@lop/demoapp002-angular-spa` | `@angular/*`, `@angular/build`, `rxjs` | `22.2.7`, `22.2.8`, `7.8.2` | `@angular/build@22.2.8` pulls `css-what@8.0.0` (dev) |
| `@lop/demoapp003-nextjs-bff` | `next`, `react`, `react-dom` | `16.4.6`, `19.3.0`, `19.3.0` | Runtime audit clean (0 vulnerabilities) |
| `@lop/harness-serenity` | `@serenity-js/*`, `@cucumber/cucumber`, `playwright`, `@axe-core/playwright` | `3.48.0`, `13.2.1`, `1.63.0`, `4.13.0` | Dev-only harness workspace |
| CI Python oracle | `gherkin-official` ([ci.yml](.github/workflows/ci.yml) line 41) | `42.0.1` | Pinned exact version in `static` job |

### Secrets and Licence Summary

- **Secrets:** Zero committed real credentials, tokens, or private keys across all tracked non-lockfile files. Only documented local test placeholders exist (`local-test-token`, `contract-secret`, `s`).
- **Licence:** Root [LICENSE](LICENSE) (`MIT`, `Copyright (c) 2026 Gary Brooks`) matches `"license": "MIT"` in root [package.json](package.json) (line 5), all five workspace `package.json` manifests, and [README.md](README.md) (line 152).

---

## 3. Canonical Gherkin Feature and Scenario Inventory

All 19 feature files under [features-shared/](features-shared/) expand to **106 unique scenarios**, producing **330 surface scenario executions** per full parity run (`33 core + 85 api + 106 angular + 106 nextjs`). Zero scenarios are tagged `@skip`, `@wip`, or quarantined.

| Folder (Surfaces) | Feature File | Feature Title | Scenarios | Outlines | Expanded | Forced-Command |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| `domain-rules/` (4) | [age-eligibility.feature](features-shared/domain-rules/age-eligibility.feature) | Minimum age eligibility | 0 | 1 | 6 | 0 |
| `domain-rules/` (4) | [audit-rule-trace.feature](features-shared/domain-rules/audit-rule-trace.feature) | Rule-level audit trace | 2 | 0 | 2 | 0 |
| `domain-rules/` (4) | [credit-band-mapping.feature](features-shared/domain-rules/credit-band-mapping.feature) | Credit band mapping | 0 | 1 | 8 | 0 |
| `domain-rules/` (4) | [debt-service-ratio.feature](features-shared/domain-rules/debt-service-ratio.feature) | Debt service ratio | 0 | 1 | 5 | 0 |
| `domain-rules/` (4) | [dsr-rounding.feature](features-shared/domain-rules/dsr-rounding.feature) | Debt service ratio rounding | 0 | 1 | 3 | 0 |
| `domain-rules/` (4) | [dsr-thresholds-by-band.feature](features-shared/domain-rules/dsr-thresholds-by-band.feature) | Debt service ratio thresholds by credit band | 0 | 1 | 4 | 0 |
| `domain-rules/` (4) | [residual-income.feature](features-shared/domain-rules/residual-income.feature) | Residual income | 0 | 1 | 3 | 0 |
| `domain-rules/` (4) | [rule-combination.feature](features-shared/domain-rules/rule-combination.feature) | Combining rule results | 2 | 0 | 2 | 0 |
| **Subtotal `domain-rules/`** | **8 files** | | **4** | **6** | **33** | **0** |
| `workflows/` (3) | [application-submission.feature](features-shared/workflows/application-submission.feature) | Application submission | 3 | 2 | 9 | 0 |
| `workflows/` (3) | [approval-authority-limits.feature](features-shared/workflows/approval-authority-limits.feature) | Approval authority limits | 2 | 2 | 9 | 4 |
| `workflows/` (3) | [authorisation-enforcement.feature](features-shared/workflows/authorisation-enforcement.feature) | Server-side authorisation enforcement | 2 | 1 | 6 | 5 |
| `workflows/` (3) | [decline-notice.feature](features-shared/workflows/decline-notice.feature) | Decline notice | 3 | 1 | 6 | 0 |
| `workflows/` (3) | [human-review-request.feature](features-shared/workflows/human-review-request.feature) | Human review of automated declines | 3 | 2 | 8 | 2 |
| `workflows/` (3) | [maker-checker.feature](features-shared/workflows/maker-checker.feature) | Maker-checker | 1 | 1 | 4 | 3 |
| `workflows/` (3) | [referral-handling.feature](features-shared/workflows/referral-handling.feature) | Referral handling | 2 | 1 | 4 | 2 |
| `workflows/` (3) | [withdrawal-and-expiry.feature](features-shared/workflows/withdrawal-and-expiry.feature) | Withdrawal and expiry | 4 | 1 | 6 | 3 |
| **Subtotal `workflows/`** | **8 files** | | **20** | **11** | **52** | **19** |
| `ui-only/` (2) | [accessibility.feature](features-shared/ui-only/accessibility.feature) | Accessibility | 1 | 1 | 6 | 0 |
| `ui-only/` (2) | [role-based-affordances.feature](features-shared/ui-only/role-based-affordances.feature) | Role-based affordances | 4 | 2 | 12 | 0 |
| `ui-only/` (2) | [value-formatting.feature](features-shared/ui-only/value-formatting.feature) | Value formatting | 3 | 0 | 3 | 0 |
| **Subtotal `ui-only/`** | **3 files** | | **8** | **3** | **21** | **0** |
| **Total** | **19 files** | | **32** | **20** | **106** | **19** |

---

## 4. Recorded Unattended Owner Questions

Mirrored from [02_RISKS_AND_ISSUES.md](../02_RISKS_AND_ISSUES.md) (`Recorded Questions`) for quick owner triage:

1. **Q-01 (`css-what@8.0.0` triage):** Reopen a backlog maintenance item in [backlog.md](docs/backlog.md) or record it as an accepted dev-only risk until the next scheduled maintenance window?
2. **Q-02 (CI dependency audit policy):** Add a weekly scheduled `.github/workflows/audit.yml` workflow (or non-blocking CI job) so new npm advisories surface automatically?
3. **Q-03 (Spec section 10.2 UI scope):** Implement the queue status filter and seeded-staff sign-in list in both UIs, or amend [loan-origination-platform-specification.md](docs/.design/loan-origination-platform-specification.md) (section 10.2) and DR-012 to reflect the delivered UI scope?
4. **Q-04 (Windows `check:oracle` launcher):** Wrap `"check:oracle"` ([package.json](package.json) line 19) in a cross-platform Node launcher resolving `python3` or `python` so `npm run verify` runs unmodified on Windows?

---

[<- Previous: Migration Plans](../07_MIGRATION_PLANS.md) | [Back to Index](../00_CODE_REVIEW_Antigravity_Gemini_4_v1_20261213T2102Z.md)
