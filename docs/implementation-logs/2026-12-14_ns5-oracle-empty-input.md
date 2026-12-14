# Potential Next Step 5: the Expected-Value Oracle Fails When It Reads No Scenarios — 2026-12-14

## Session Summary

`tools/check-expected-values.py` (`npm run check:oracle`) printed PASS after checking only the 11
§13 fixture values when it found no scenario: an empty or missing `features-shared/` folder, or
feature steps it no longer recognises. It now fails unless it checks the 40 scenarios the
specification records, with its own message for zero. Six negative controls in
`tools/tests/test_check_expected_values.py` were written first: 4 failed against the old oracle.
The owner approved the work on 2026-12-14
([plan](../implementation-plans/2026-12-14_ns5-oracle-empty-input.md), D1 to D5 as recommended).

---

## Objectives

1. ✅ Record the approval and commit the plan before any code (`b552ca3`, PR 31).
2. ✅ Let `main()` take the feature folder, keeping the verdict unchanged, so a test can point it
   at a temporary folder.
3. ✅ Write six `unittest` cases, then run the must-fail control.
4. ✅ Add `EXPECTED_SCENARIOS = 40` and the count rule, and run the tests first in `check:oracle`.
5. ✅ Run the probes again, plus `npm run typecheck` and `npm run test:unit`.
6. ⏸️ Potential Next Step 6 (parity-gate fixtures) and the Windows `python3` launcher (review Q-04)
   were out of scope by decision.

---

## Test Results

Python 3.14.10 in a scratch virtual environment with `gherkin-official==42.0.1` (the CI pin) and
`tzdata`, which Windows needs for `Europe/London`.

| Check | Before (`main` `fe4231e`) | After | Status |
|---|---|---|---|
| Oracle on `features-shared/` | 99 values, 40 scenarios, PASS | the same, PASS | ✅ PASS |
| Empty `features-shared/` (copy of the script) | 11 values, 0 scenarios, PASS, exit 0 | "FAIL — no scenario was checked: …", exit 1 | ✅ FIXED |
| No `features-shared/` folder | the same, exit 0 | the same FAIL, exit 1 | ✅ FIXED |
| One feature with renamed steps | the same, exit 0 | the same FAIL, exit 1 | ✅ FIXED |
| `test_check_expected_values.py`, must-fail (folder argument only) | — | 6 ran, 4 failed (empty, missing, renamed, too few); real features and wrong value passed | ✅ as expected |
| `test_check_expected_values.py`, after the rule | — | 6 ran, OK | ✅ PASS |
| `npm run typecheck` | — | exit 0 | ✅ PASS |
| `npm run test:unit` | — | domain-core 23/23, contract 4/4, tools 10 passed and 1 skipped of 11 | ✅ PASS |

The skipped tools test is the existing tampered-step test, which needs real reports (Potential
Next Step 6). It is skipped on `main` too.

---

## Changes Implemented

### Change 1 — the feature folder is a parameter

**Files changed:** `tools/check-expected-values.py`

`main(root: str = ROOT)` globs and names paths under `root`. The CLI calls `main()` with no
argument, so it behaves as before.

### Change 2 — the scenario count is checked

**Files changed:** `tools/check-expected-values.py`

```python
EXPECTED_SCENARIOS = 40
...
if scenarios == 0:
    count_problem = "FAIL — no scenario was checked: the feature folder is empty, missing, or its steps no longer match the oracle."
elif scenarios != EXPECTED_SCENARIOS:
    count_problem = f"FAIL — checked {scenarios} scenarios; the specification records {EXPECTED_SCENARIOS}. ..."
```

Value mismatches are still listed first. A run with mismatches and a wrong count reports both.

### Change 3 — the negative controls run before the oracle

**Files changed:** `tools/tests/test_check_expected_values.py` (new), `package.json`

`check:oracle` is now
`python3 -m unittest discover -s tools/tests -p "test_*.py" && python3 tools/check-expected-values.py`.
CI's "Expected-value oracle" step runs both, with no change to the workflow file. The test file
loads the script with `importlib`, because its name has hyphens, and uses only the standard
library.

---

## Technical Decisions

  - Plan D2: an exact count (40), not a minimum. A scenario added without updating the
    specification fails too, and the message says what to update.
  - Plan D3: Python `unittest`, not `node --test`, so the tests are in the script's language.
  - Plan D4: Potential Next Step 6 stays a separate candidate.

---

## Documentation Updates

  - `docs/backlog.md` v14: step 5 delivered. Its number is kept, so step 6 keeps its number.
  - `CHANGELOG.md`: an Unreleased entry.
  - `docs/implementation-plans/2026-12-14_ns5-oracle-empty-input.md` and `_index.md`.
  - `docs/walkthroughs/2026-12-14_ns5-oracle-empty-input.md`.
  - The README results table is dated 28 September 2026 and still true (99 values across 40
    scenarios), so it is unchanged.

---

## Lessons Learned

  - A gate that counts what it checked should check that count. A scenario counted only when one
    of its steps matched means a step rename quietly turns the gate off.
  - On Windows, `zoneinfo` needs the `tzdata` package. The README already says so; the scratch
    environment needed it before the baseline would run.
