# Loan Origination Parity — Backlog

**Version:** 20. LOAN-MAINT-02 (Tranche 3) merged on 2026-12-26 in [PR 37](https://github.com/GBrooks1970/loan-origination-parity/pull/37) (`main@8bfbfa4`); exact-head `main` [CI run 51967286568](https://github.com/GBrooks1970/loan-origination-parity/actions/runs/51967286568) passed all 8 jobs including GitHub Pages deployment (live parity evidence HTTP `200`, `105,051` B; `/kanban/` HTTP `200`, `16,053` B). `LOAN-MAINT-02` Tranche 3 plan marked `implemented`; 0 open risks remain and the project rests. Version 19: Potential Next Step 6 delivered on 2026-12-26 under the owner-approved [LOAN-MAINT-02 Tranche 3 plan](implementation-plans/2026-12-23_loan-maint-02-tranche-3-remediation.md) alongside weekly dependency-audit governance (`XPS-01` D6), SHA-pinned CI Actions, API auth-before-validation & OpenAPI closure, Screenplay browser reload elimination, and shell-free Windows portability; 0 open risks remain. Version 18: Risk #5 closed on 2026-12-23 after verification on main (PR 35, `4404e0b`), and removing its Cucumber override is listed as Potential Next Step 7. Version 17: Risk #5 opened on 2026-12-23 for the December audit findings, under the owner-approved [LOAN-MAINT-02 plan](implementation-plans/2026-12-23_loan-maint-02-audit-remediation.md). Version 16: Implementation Kanban board added on 2026-12-23 under the owner-approved portfolio [P-13 stage 4 plan](https://github.com/GBrooks1970/test-automation-portfolio/blob/main/docs/implementation-plans/2026-12-23_p-13-stage-4-boards.md); Risk #4's heading now follows the form the board reads, and its content is unchanged. Version 15: Potential Next Step 5 merged on 2026-12-14 (PR 32, `1223877`); the project returns to resting. Version 14: Potential Next Step 5 delivered on 2026-12-14 under the owner-approved [plan](implementation-plans/2026-12-14_ns5-oracle-empty-input.md): the expected-value oracle fails unless it checks the 40 scenarios the specification records. Version 13: a sixth candidate is listed under Potential Next Steps, from P-15 batch 2 of the portfolio verdict-script survey; it is not requested. Version 12: a fifth candidate is listed under Potential Next Steps, from the portfolio verdict-script survey (P-15); it is not requested. Version 11: Risk #4 closed after verification on main. Version 10 opened the dependency review. Version 9 consolidated documentation under lowercase paths. Version 8 recorded the resolution of Risk #3 (Windows parity and report tooling) with shared `tools/report-paths.mjs`, `fileURLToPath`, shell-free Serenity BDD CLI resolution, and 11 unit/integration tests (`npm run test:tools`); version 7 extended Risk #3 to cover `build-reports.mjs` and `report-timings.mjs`; version 6 added Risk #3; Risk #2 (Ubuntu 26 runner migration) resolved by a green trial run
**Last Updated:** 2026-12-26
**Based on:** [Phase 4 walkthrough](walkthroughs/2026-09-28_phase-4-parity-hardening.md) and the CI warnings on every run since Phase 1; version 2 records the resolution of Risk #1; version 4 adds Risk #2 from the runner notice on every CI job; version 5 records its resolution; version 8 records the resolution of Risk #3 ([Windows report tooling walkthrough](walkthroughs/2026-11-03_risk-3-windows-report-tooling.md))

This backlog tracks the open risks and candidate work left after all four roadmap phases, ordered by priority score (highest first). Only evidence-backed items are listed.

**Priority Scoring System:**
- **Score = Security Impact (0–10) + Breakage Probability (0–10) + Maintenance Burden (0–10)**
- **HIGH (20–30):** Critical — immediate action required
- **MEDIUM (10–19):** Important — schedule within current sprint cycle
- **LOW (0–9):** Desirable — schedule when capacity allows

---

## Outstanding Risks

Risks are ordered by priority score (highest first). Each risk includes a priority score breakdown.

**Status vocabulary.** `READY TO START`, `IN PROGRESS` and `BLOCKED` are stages of open work; `COMPLETE` is a delivery; `RECORDED` is an accepted risk, closed to work but not a delivery. A resolved risk belongs under `### Resolved Risks`.

### HIGH Priority (Score: 20–30)

None.

---

### MEDIUM Priority (Score: 10–19)

None.

---

### LOW Priority (Score: 0–9)

None.

---

### Resolved Risks

#### Risk #5: December 2026 dependency audit findings ✅ Resolved

  - **Status** is COMPLETE. [PR 35](https://github.com/GBrooks1970/loan-origination-parity/pull/35) was merged on the
    owner's authorisation on 23 December 2026.
  - **Original priority** was 11: security impact 2, breakage probability 5,
    maintenance burden 4. No finding was judged exploitable as the project is
    configured, so security scored low. Breakage reflected a new Angular build
    chain. These are judgements.
  - **Baseline** at `0ec20fd` on 23 December was 15 affected package entries:
    2 critical, 5 high and 8 moderate. The production audit had one, moderate.
  - **Resolution.** Angular build and CLI 22.3.2, Serenity/JS 3.49.3, patched
    parsers and semver in the lock, and one npm override for Cucumber. On
    `4404e0b` both audits report zero. All 330 scenario executions passed, and
    the published reports matched the merge. See the
    [delivery checks](implementation-plans/2026-12-23_loan-maint-02-audit-remediation.md#acceptance-on-main).
  - **Follow-up** is Potential Next Step 7, removing the override.

#### Risk #4: Dependency audit failures ✅ Resolved

  - **Status** is COMPLETE. The owner merged [PR 26](https://github.com/GBrooks1970/loan-origination-parity/pull/26) on
    9 December 2026. All four product phases remain complete.
  - **Original priority** was 20. Security impact scores 9 for critical framework and
    Windows tooling findings plus a reachable JSON parser. Exploitability
    varies by configuration. Breakage probability scores 6 because both
    browser frameworks and the API share a lock. Maintenance burden scores
    5 for cross-platform verification and four reports. These are judgements.
  - **Baseline** at `75aa8f1` on 9 December reproduced 13 affected package
    entries, including two critical and eight high. Six entries remained
    without development dependencies. The plan distinguishes exposure
    from package presence and records the version choices.
  - **Resolution.** The three application manifests and shared lock changed
    together. On `6907147` the full audit fell from 13 findings to zero and
    the production audit from six to zero. All 330 scenario executions passed.
    The published reports matched the merge. See the
    [delivery checks](implementation-plans/2026-12-09_loan-maint-01-dependency-repair.md#acceptance-on-main).
  - **Estimate** was one engineering day excluding review. Reassess future
    advisories against the lock in use at that time.

#### Risk #3: the parity gate and report scripts do not run on Windows ✅ Resolved 2026-11-03

**Resolution:** Added [`tools/report-paths.mjs`](../tools/report-paths.mjs) to centralise Cucumber `pickle.uri` normalisation (`featureRelativePath`, `featureFolderAndFile`, `isFeatureInFolder`), negative-check `domain-rules` tamper selection (`tamperFirstFolderPickleInNdjson`), safe directory deletion checks (`assertSafeSubpath`), and shell-free `@serenity-js/serenity-bdd` CLI resolution (`resolveSerenityBddCliPath`). Updated [`tools/check-parity.mjs`](../tools/check-parity.mjs), [`tools/build-reports.mjs`](../tools/build-reports.mjs), and [`tools/report-timings.mjs`](../tools/report-timings.mjs) to convert script URLs via `fileURLToPath`, use the shared URI helper for scenario grouping, identity, and negative-check tampering, and invoke `bin/serenity-bdd` via `process.execPath` with an argument array instead of `npx`. Added 11 unit and integration tests in [`tools/tests/report-tooling.test.mjs`](../tools/tests/report-tooling.test.mjs) (`npm run test:tools`, wired into `npm run test:unit`). Verified on Windows (Node 24.18.0, Temurin 25.0.4.1) across fresh four-surface runs (`core` 33/33 in 7.4 s, `api` 85/85 in 26.1 s, `angular` 106/106 in 143.4 s, `nextjs` 106/106 in 171.1 s), `npm run check:parity` (`PARITY PASS`: 33/33, 52/52, 21/21), `npm run report:timings`, and `npm run report:html` (all 4 Serenity BDD HTML reports + `index.html` generated, with the negative check catching the planted `domain-rules` change with exit 1), and on Linux CI. Actual effort was about 1 hour, against the 2-hour estimate.
**See:** [`docs/implementation-plans/2026-11-03_risk-3-windows-report-tooling.md`](implementation-plans/2026-11-03_risk-3-windows-report-tooling.md), [`docs/implementation-logs/2026-11-03_risk-3-windows-report-tooling.md`](implementation-logs/2026-11-03_risk-3-windows-report-tooling.md), and [`docs/walkthroughs/2026-11-03_risk-3-windows-report-tooling.md`](walkthroughs/2026-11-03_risk-3-windows-report-tooling.md).

#### Risk #2: CI runners move to Ubuntu 26 from 19 October 2026 ✅ Resolved 2026-09-30

**Resolution:** A trial run pinned all five jobs to `runs-on: ubuntu-26.04` (draft PR #16, commit `13a6425`, not merged). Run `36679303197` passed every job on image `ubuntu-26.04` version `20260920.143.1`, whose banner reads 'Ubuntu 26.04.1 LTS'. That covered Playwright's `--with-deps` Chromium install, the Python 3.12 and Temurin 21 tool caches, all four surfaces, PARITY PASS, and the report build with its negative check. No job carried any annotation. `ci.yml` keeps `ubuntu-latest`, so the move on 19 October 2026 needs no change. Actual effort was under 1 hour, against the 1–2 hour estimate.
**See:** PR #16 and run `36679303197`.

#### Risk #1: CI actions run on the deprecated Node 20 runtime ✅ Resolved 2026-09-29

**Resolution:** Moved every action in `.github/workflows/ci.yml` to its first Node 24 major: `checkout@v5`, `setup-node@v5`, `upload-artifact@v6` and `download-artifact@v7`. Each target's `action.yml` declares `using: node24`. `setup-python@v5` also ran on Node 20, although this risk did not list it, so it moved to `setup-python@v6`. Every input the workflow uses (`persist-credentials`, `node-version-file`, `cache`, `python-version`, `name`, `path`, `if-no-files-found`, `pattern`, `merge-multiple`) exists in the new majors. `package.json` has no `packageManager` field, so setup-node v5's automatic caching does not change behaviour. Actual effort was about 1 hour, matching the estimate.
**See:** commit 'ci: move GitHub Actions to their Node 24 majors'.

#### Browser harness early-refusal race ✅ Resolved 2026-09-28

**Resolution:** When a refusal arrived before the triggering click finished, `BrowserBackend` surfaced it as an unhandled rejection. This failed about 1 run in 30 on the Angular and Next.js surfaces. `handledLater()` now marks outcome promises as handled when they are created. After the fix, 60 local runs gave 0 failures.
**See:** PR #9 (`cc98f1d`); [Phase 4 walkthrough](walkthroughs/2026-09-28_phase-4-parity-hardening.md), section 4.

---

## Risk Summary

| Priority | Count | Total Effort | Status Distribution |
|---|---|---|---|
| HIGH (20–30) | 0 | 0 hrs | — |
| MEDIUM (10–19) | 0 | 0 hrs | — |
| LOW (0–9) | 0 | 0 hrs | — |
| **Total Outstanding** | **0** | **0 hrs** | **—** |
| Resolved | 6 | 3 hrs for risks #1–3. Risk #4 had a one-day estimate. Risk #5 was not estimated. | Five numbered risks and the browser race |

---

## Potential Next Steps

These items have not been requested. They are candidates, not commitments.

### LOW Priority

1. **Non-gating Web Vitals job** — effort not estimated, not requested. Measure the Angular and Next.js pages in CI without gating on the result.
2. **`@serenity-js/rest` for the API ability** — effort not estimated, not requested. Replace the hand-written `CallLoanApi` HTTP calls.
3. **`@serenity-js/web` for browser reports** — effort not estimated, not requested. Revisits the trade-off recorded in DR-016.
4. **MSW component-state tier** — effort not estimated, not requested. The optional tier described in DR-011.
5. **Fail the expected-value oracle when it reads no scenarios** — delivered 2026-12-14; see [Delivered from Potential Next Steps](#delivered-from-potential-next-steps). The number is kept so that step 6 keeps its number.
6. **Test the parity gate with empty, malformed and mismatched reports** — delivered 2026-12-26 under `LOAN-MAINT-02` Tranche 3; see [Delivered from Potential Next Steps](#delivered-from-potential-next-steps). The number is kept so that step 7 keeps its number.
7. **Remove the Cucumber override**: effort not estimated, not requested. Added 2026-12-23 from Risk #5. Delete the `overrides` entry from the root `package.json` when a Cucumber release pins semver 7.8.6 or later, then confirm that both audits stay at zero.

---

## Delivered from Potential Next Steps

- **Test the parity gate with empty, malformed and mismatched reports (step 6)** — delivered 2026-12-26 under owner-approved [LOAN-MAINT-02 Tranche 3](implementation-plans/2026-12-23_loan-maint-02-tranche-3-remediation.md) ([log](implementation-logs/2026-12-26_loan-maint-02-tranche-3-remediation.md), [walkthrough](walkthroughs/2026-12-26_loan-maint-02-tranche-3-remediation.md)). Hardened `tools/check-parity.mjs` to fail closed on zero-byte/empty NDJSON, malformed JSON lines, zero-step or unfinished `testCaseStarted` records, zero-scenario Gherkin folders, and surface branching across `step-definitions/`, `screenplay/tasks/`, `screenplay/questions/`, and `ScenarioState.ts`. Added committed synthetic four-surface fixtures under `tools/tests/fixtures/parity/` so `tools/tests/report-tooling.test.mjs` executes all parity negative controls unconditionally in CI `static` with `0` skips (while also exercising real reports when present locally). Source: P-15 batch 2 verdict-script survey and the 2026-12-13 code review (`R-03`).
- **Fail the expected-value oracle when it reads no scenarios (step 5)** — delivered 2026-12-14 at the owner's request and merged in PR 32 (`1223877`) ([plan](implementation-plans/2026-12-14_ns5-oracle-empty-input.md), [log](implementation-logs/2026-12-14_ns5-oracle-empty-input.md)). `tools/check-expected-values.py` printed PASS with 0 scenarios for an empty or missing `features-shared/` folder and for steps it no longer recognised. It now fails unless it checks `EXPECTED_SCENARIOS` (40, as the specification records), with its own message for zero. `tools/tests/test_check_expected_values.py` (6 cases, run first by `npm run check:oracle`) failed 4 of 6 before the rule and passes 6 of 6 after it. Source: the portfolio verdict-script survey (P-15) and the 2026-12-13 code review (R-03).
- **Serenity BDD HTML report** — delivered 2026-09-29 at the owner's request. CI builds one report per surface plus an index page (`npm run report:html`) and publishes them to GitHub Pages from `main`, to give the portfolio landing page a live evidence link.

---

## Maintenance Notes

- Include links or paths to affected files when adding new items.
- Update the version number at the top when items change status.
- Cross-reference code review findings in `.review/`.
- Mark completion dates when items move to ✅ Resolved.
- Update effort estimates with actuals after completion.
- The Kanban board is generated from this file. After an edit, run `npm run kanban:sync` and commit the board. An open item needs the heading `#### Risk <ref>: <title> — Score: N` to get a card. Other headings can be skipped without a warning, so check the ticket count.
- Decisions are recorded in [`docs/decision-register.md`](decision-register.md), not in `docs/adr/`.
