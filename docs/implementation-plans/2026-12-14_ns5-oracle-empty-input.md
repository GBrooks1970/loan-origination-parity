---
version: 2
created: 2026-12-14T21:05Z
updated: 2026-12-14T21:38Z
project: loan-origination-parity
type: implementation-plan
item: Potential Next Step 5
status: implemented
approved: "2026-12-14"
approved-by: project owner
merge-authority: owner
delivered: "2026-12-14"
delivered-by: pull-request
pull-request: 32
merge-commit: 1223877
language: en-GB
---

# Potential Next Step 5: the expected-value oracle fails when it reads no scenarios

**Goal.** `tools/check-expected-values.py` (`npm run check:oracle`, the CI step "Expected-value
oracle") passes when it checks no scenario. Make it fail when the number of scenarios it checked
is not the number the specification records, and prove that with tests that fail first.

  - **In scope:**
      - the oracle's end-of-run decision;
      - a way to point it at another feature folder;
      - a Python test file;
      - the `check:oracle` script;
      - the records.
  - **Unchanged:**
      - the reference model (specification §5), the §13 fixtures, the feature files and the
        four surfaces;
      - the parity gate (Potential Next Step 6) and the CI workflow file;
      - the Windows launcher for `check:oracle` (review question Q-04).
  - **Acceptance:**
      - the new tests fail against today's oracle and pass after the change;
      - the oracle still prints "Checked 99 expected values across 40 scenarios" and PASS on
        the real features;
      - hosted CI passes.

## Evidence gathered before planning

Read on 14 December 2026 at `main` `fe4231e`, in a separate worktree (`C:\_dev\GitHub\loan-plan`).
No project file was changed.

  - **Status.** The project is resting: "Keep the project resting until the owner selects new
    work" (README). The item is Potential Next Step 5 in backlog v13, "not requested". The
    2026-12-13 code review (`.review/…`, R-03) recommends the same fix.
  - **How the oracle works.**
      1. It checks the 11 values in the §13 fixtures.
      2. It parses every `*.feature` under `features-shared/` (a path fixed relative to the
         script).
      3. It counts a scenario only when at least one expected value in it was checked.
      4. It prints PASS when there were no mismatches. Nothing looks at the scenario count.
  - **Baseline.** Run with Python 3.14.10 in a scratch virtual environment with the CI pin
    `gherkin-official==42.0.1`, plus `tzdata`, which Windows needs for `Europe/London`:
    "Checked 99 expected values across 40 scenarios and the §13 fixtures.", PASS, exit 0. The 19
    feature files are unchanged. The same 99 and 40 are recorded in the README (line 79), the
    specification (§13 checklist) and three walkthroughs.
  - **Probes.** Each ran a copy of the script in a scratch folder; the repository was not touched.

    | Case | Output | Exit |
    |---|---|---|
    | Empty `features-shared/` | "Checked 11 expected values across 0 scenarios", PASS | 0 |
    | No `features-shared/` folder | the same | 0 |
    | One feature whose steps the oracle does not recognise (renamed wording) | the same | 0 |

    The third case matters most. A rename of the applicant or submit steps would silently stop
    the oracle checking anything, while the four surfaces still pass.
  - **Where it runs.** CI's static job installs `gherkin-official==42.0.1`, then runs
    `npm run check:oracle` (`python3 tools/check-expected-values.py`). No test covers the oracle
    today, and `test:tools` (`node --test`) covers only the report tooling.

## Proposed design

  - **Expected count (D2).** Add `EXPECTED_SCENARIOS = 40` beside the other constants. At the
    end of the run, fail when:
      - no scenario was checked: "FAIL — no scenario was checked: the feature folder is empty,
        missing, or its steps no longer match the oracle";
      - otherwise, the count is not 40: "FAIL — checked N scenarios; the specification records
        40. Update EXPECTED_SCENARIOS only with a matching change to the feature files and the
        specification §13."
      - Mismatches are reported as today, and the count message is printed after them.
  - **A folder to check.** `main(root=ROOT, expected=EXPECTED_SCENARIOS)`, so a test can pass a
    temporary folder. The CLI behaves as today.
  - **Tests (D3).** A new `tools/tests/test_check_expected_values.py` uses the standard library's
    `unittest` and loads the script with `importlib`, because its file name has hyphens. The
    cases:
      - the real features: 40 scenarios, 99 values, exit 0;
      - an empty folder, exit 1 with the "no scenario" message;
      - a missing folder, exit 1 with the same message;
      - a feature with unrecognised steps, exit 1 with the same message;
      - a folder with one real feature file copied in, exit 1 with "checked N scenarios … 40";
      - a feature whose Gherkin value is wrong, exit 1 naming the mismatch (an existing rule, now
        under test).
  - **How the tests run (D3).** `check:oracle` becomes
    `python3 -m unittest discover -s tools/tests -p "test_*.py" && python3 tools/check-expected-values.py`.
    CI's existing step then runs the tests, with no workflow change.
  - **Alternatives considered:**
      - fail only on zero scenarios: this misses a partly dropped folder or one renamed step;
      - derive the count from the files: this agrees with itself and catches no drop;
      - a `node --test` file that runs Python: this crosses languages for a Python script.
  - **Risks:**
      - **A legitimate scenario change now needs `EXPECTED_SCENARIOS` updated.** That is
        intended: the count is already a recorded fact in three places, and the message says
        what to update.
      - **`python3` on Windows** is unchanged (Q-04, out of scope). Local Windows runs use
        `python` and need `tzdata`, as the README already says.

## Steps

1. Record the owner's decision on D1 to D5 in this plan and the index, and commit them before
   any code.
2. On a branch cut from the plan branch, write `tools/tests/test_check_expected_values.py`.
   Support the folder argument with the smallest change that keeps today's verdict. Run the
   tests and record the failures (the must-fail control).
3. Add `EXPECTED_SCENARIOS` and the count rule, and change `check:oracle` in `package.json`.
4. Run the tests, the oracle on the real features, `npm run typecheck` and `npm run test:unit`.
5. Update the records:
      - backlog v14: Step 5 moved to "Delivered from Potential Next Steps";
      - the README verification table, if its wording needs the test count;
      - a CHANGELOG entry;
      - an implementation log and a walkthrough in `docs/`;
      - this plan's Outcome.
   Then open the PR and check hosted CI.

## Verification

  - **Must-fail control.** Before the count rule:
      - the empty, missing, unrecognised-steps and partial-folder cases fail;
      - the real-features and wrong-value cases pass.
    After the rule, all pass. The counts go in the implementation log.
  - **Local:**
      - the test file and the oracle, with the scratch virtual environment's Python;
      - `npm run typecheck` and `npm run test:unit`.
    The four surfaces and parity are not affected and are left to CI.
  - **Hosted CI:**
      - the static job's "Expected-value oracle" step shows the unit tests passing, then
        "Checked 99 expected values across 40 scenarios";
      - every other job passes.

## Delivery and rollback

  - **Pull requests:**
      - **Plan:** `docs/loan-ns5-oracle-plan`, this plan and the index row.
      - **Implementation:** `fix/loan-ns5-oracle-empty-input`, cut from it, in one PR (D5).
  - **Merge:** the owner decides each merge, the plan PR first.
  - **Rollback:** revert the implementation merge commit. The oracle and `check:oracle` return
    to today's behaviour, and nothing else depends on them.

## Decisions put to the owner

  - **D1. Authority.**
      - (a) Select Potential Next Step 5 as the owner's new work; the project returns to resting
        afterwards.
      - (b) Leave it unrequested.
      - Recommended (a): it is a real false pass in the project's primary credibility gate, and
        the 2026-12-13 review flagged it too.
  - **D2. The rule.**
      - (a) The exact count the specification records (40), with a separate message for zero.
      - (b) Fail only on zero.
      - (c) A minimum of 40.
      - Recommended (a): only (a) catches a renamed step that drops some scenarios, and a scenario
        added without updating the specification.
  - **D3. Tests.**
      - (a) A Python `unittest` file, run by `check:oracle` before the oracle, with no workflow
        change.
      - (b) A `node --test` file that runs Python.
      - (c) A separate CI step.
      - Recommended (a): same language as the script, standard library only, and already on
        CI's path.
  - **D4. Potential Next Step 6 (parity-gate fixtures).**
      - (a) A separate plan later.
      - (b) Include it here.
      - Recommended (a): it is test-only and larger (committed ndjson fixtures for four cases), and
        it is not a false pass.
  - **D5. Pull requests.**
      - (a) One implementation PR.
      - (b) Split the test file and the rule.
      - Recommended (a): about 60 lines, one CI run.

## Owner authorisation

The project owner approved version 1 in full on 2026-12-14:

> Approve as recommended

  - **D1 (a):** Potential Next Step 5 is selected as new work. The project returns to resting
    afterwards.
  - **D2 (a):** the exact count the specification records (40), with a separate message for zero.
  - **D3 (a):** a Python `unittest` file, run by `check:oracle` before the oracle.
  - **D4 (a):** Potential Next Step 6 is left for a separate plan.
  - **D5 (a):** one implementation PR.
  - **Merge authority:** not given here; each merge needs the owner's own decision.

## Outcome

Delivered on 2026-12-14 as designed, with no change of scope. Both merges were made on the
owner's instruction "Merge both".

| Pull request | Content | Merged (UTC) | Merge commit |
|---|---|---|---|
| 31 | This plan, the approval and index v10 | 2026-12-14 21:36 | `d29fc24` |
| 32 | The count rule, the six negative controls, `check:oracle` and the records | 2026-12-14 21:37 | `1223877` |

  - **Must-fail:** with only the folder argument added, 4 of the 6 tests failed: empty folder,
    missing folder, renamed steps and too few scenarios. After the rule, 6 of 6 pass.
  - **Probes:** an empty folder, a missing folder and renamed steps each exited 0 before and exit
    1 now.
  - **Local:** `npm run typecheck` exits 0. `npm run test:unit` gives 23/23 and 4/4; the tools
    tests give 10 passed and 1 skipped, the same as before.
  - **Hosted CI on PR 32 (run 49395909586):** every job passed. The "Expected-value oracle" step
    printed "Ran 6 tests", then "Checked 99 expected values across 40 scenarios and the §13
    fixtures", then PASS.
  - **Main CI at `1223877`:** run 49399094771 passed every job, including Publish reports to GitHub Pages. The oracle step printed "Ran 6 tests", then "Checked 99 expected values across 40 scenarios".
  - **Remaining:**
      - Potential Next Step 6 (parity-gate fixtures) stays a candidate (D4).
      - The Windows `python3` launcher (review Q-04) is unchanged.
      - The project returns to resting.
  - **Evidence:** the
    [implementation log](../implementation-logs/2026-12-14_ns5-oracle-empty-input.md) and the
    [walkthrough](../walkthroughs/2026-12-14_ns5-oracle-empty-input.md).
