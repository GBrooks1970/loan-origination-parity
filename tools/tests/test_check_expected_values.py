"""Negative controls for the expected-value oracle (Potential Next Step 5).

The oracle checked the section 13 fixtures and then printed PASS when it read no scenario: an
empty or missing features-shared/ folder, or steps it no longer recognises, left the gate green.
Each case runs main() on a temporary folder and reads its exit code and output.

Run: python3 -m unittest discover -s tools/tests -p "test_*.py"  (part of npm run check:oracle)
"""
from __future__ import annotations

import contextlib
import importlib.util
import io
import os
import shutil
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.path.join(HERE, "..", "check-expected-values.py")
FEATURES = os.path.join(HERE, "..", "..", "features-shared")

spec = importlib.util.spec_from_file_location("check_expected_values", SCRIPT)
oracle = importlib.util.module_from_spec(spec)
spec.loader.exec_module(oracle)

APPLICANT = """Feature: One applicant
  Scenario: A standard applicant
    Given the current time is "2026-10-01T09:00:00Z"
    And an applicant with:
      | date of birth                 | 1991-03-15 |
      | credit reference score        | 800        |
      | net monthly income            | 3000.00    |
      | monthly credit commitments    | 450.00     |
      | essential monthly expenditure | 1200.00    |
    When Alex submits an application for 5000.00 over 24 months with a monthly repayment of 300.00
    Then the recommendation is "{recommendation}"
"""

RENAMED = """Feature: Renamed steps
  Scenario: An applicant the oracle cannot read
    Given a person with a net monthly income of 3000.00
    When they apply for 5000.00 over 24 months
    Then the recommendation is "ACCEPT"
"""


def run(root: str) -> tuple[int, str]:
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        code = oracle.main(root)
    return code, out.getvalue()


class OracleNegativeControls(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="oracle-")
        self.addCleanup(shutil.rmtree, self.tmp, ignore_errors=True)

    def folder(self, files: dict[str, str]) -> str:
        root = os.path.join(self.tmp, "features-shared")
        os.makedirs(root, exist_ok=True)
        for name, text in files.items():
            with open(os.path.join(root, name), "w", encoding="utf-8") as f:
                f.write(text)
        return root

    def test_the_real_features_pass_with_the_recorded_counts(self):
        code, out = run(FEATURES)
        self.assertEqual(code, 0, out)
        self.assertIn("Checked 99 expected values across 40 scenarios", out)

    def test_an_empty_folder_fails(self):
        code, out = run(self.folder({}))
        self.assertEqual(code, 1, out)
        self.assertIn("no scenario was checked", out)

    def test_a_missing_folder_fails(self):
        code, out = run(os.path.join(self.tmp, "no-such-folder"))
        self.assertEqual(code, 1, out)
        self.assertIn("no scenario was checked", out)

    def test_steps_the_oracle_does_not_recognise_fail(self):
        code, out = run(self.folder({"renamed.feature": RENAMED}))
        self.assertEqual(code, 1, out)
        self.assertIn("no scenario was checked", out)

    def test_fewer_scenarios_than_the_specification_records_fail(self):
        code, out = run(self.folder({"one.feature": APPLICANT.format(recommendation="ACCEPT")}))
        self.assertEqual(code, 1, out)
        self.assertIn("checked 1 scenarios; the specification records 40", out)

    def test_a_wrong_expected_value_fails_and_is_named(self):
        code, out = run(self.folder({"one.feature": APPLICANT.format(recommendation="DECLINE")}))
        self.assertEqual(code, 1, out)
        self.assertIn("expected in Gherkin 'DECLINE', oracle 'ACCEPT'", out)


if __name__ == "__main__":
    unittest.main()
