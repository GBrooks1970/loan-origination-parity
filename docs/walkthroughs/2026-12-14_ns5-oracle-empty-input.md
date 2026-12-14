# Walkthrough — Potential Next Step 5: the expected-value oracle fails when it reads no scenarios

## Executive Summary

This change is one implementation pull request in `loan-origination-parity`, after plan PR 31.
The owner approved it on 14 December 2026. The expected-value oracle used to print PASS when it
checked no scenario. Now it fails unless it checks the 40 scenarios the specification records.
Six new negative controls run first in `npm run check:oracle`. On the real features the oracle
still checks 99 values across 40 scenarios, and the project returns to resting.

---

## 1. Changes Implemented

- `tools/check-expected-values.py`:
    - `main(root)` takes the feature folder;
    - `EXPECTED_SCENARIOS = 40`;
    - a FAIL message when no scenario, or a number other than 40, was checked.
- `tools/tests/test_check_expected_values.py` (new) covers six cases:
    - the real features;
    - an empty folder;
    - a missing folder;
    - renamed steps;
    - too few scenarios;
    - a wrong expected value.
- `package.json`: `check:oracle` runs the tests, then the oracle.

---

## 2. Verification

- **Must-fail:** with only the folder argument added, the 6 tests ran and 4 failed (the 4
  bad-input cases).
- **After the rule:** 6 of 6 pass.
- **Probes:** an empty folder, a missing folder and renamed steps each exited 0 before and exit 1
  now.
- **Other checks:** `npm run typecheck` exits 0. `npm run test:unit` gives 23/23 and 4/4, and the
  tools tests give 10 passed and 1 skipped, as on `main`.
- **Hosted CI:** recorded in the plan's Outcome.

---

## 3. Records

- The plan, approved (index v10).
- Backlog v14.
- CHANGELOG.
- Implementation log `docs/implementation-logs/2026-12-14_ns5-oracle-empty-input.md`.
