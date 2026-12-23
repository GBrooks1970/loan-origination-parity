# Changelog

All notable changes to Loan Origination Parity will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

The project has no tagged releases, so every change so far sits under [Unreleased]. Entries were backfilled from the merged pull requests at portfolio onboarding (29 September 2026), newest first.

---

## [Unreleased]

### Added

- Added `loan-origination-parity_implementation-kanban_v1.html`, a Kanban board generated from `docs/backlog.md` by `portfolio-kanban-generator` 1.2.1 (`npm run kanban:sync`). The static CI job fails when the board and backlog differ (`npm run lint:kanban`), and the published site carries the board at `/kanban/` (portfolio P-13 stage 4, 2026-12-23).
- Added `tools/tests/test_check_expected_values.py`, six negative controls for the expected-value oracle, which `npm run check:oracle` now runs first. The oracle now fails when it checks no scenario, or a number other than the 40 the specification records (`EXPECTED_SCENARIOS`). Before, an empty or missing `features-shared/` folder, or renamed steps, printed PASS (Potential Next Step 5, 2026-12-14).
- Added `tools/report-paths.mjs` and `tools/tests/report-tooling.test.mjs` (`npm run test:tools`, wired into `npm run test:unit`) to test portable Cucumber feature URI normalisation, `domain-rules` negative-check selection across Windows backslash and POSIX slash streams, safe subpath deletion guards, and shell-free Serenity BDD CLI resolution.
- Added the parity evidence page as the index of the published site: a parity matrix of every scenario on every surface, the same step traced through all four abilities (code read from the harness source), the forced-command authorisation scenarios, this run's timings beside the Phase 4 medians, and a negative check that plants a step-text change in a copy of the reports and requires the real parity gate to fail. It is built by `npm run report:html` from the run's own artefacts (`tools/evidence-page/`).
- Added Serenity BDD HTML reports: the harness now writes Serenity/JS JSON per surface, `npm run report:html` (`tools/build-reports.mjs`) builds one report per surface plus an index page, and CI publishes them to GitHub Pages from `main` when the parity gate and report build both pass.
- Added `docs/backlog.md` (version 1) and this changelog as part of portfolio onboarding.
- Added the Phase 4 stability evidence: raw data for 10 manually dispatched CI runs, all green on the first attempt, in `docs/evidence/2026-09-28_phase-4-stability-runs.json`. Also added the median timings to the README and the Phase 4 walkthrough (#8).
- Added step-text parity to the parity gate. It now compares feature file, scenario name, step text and step arguments per folder, not only counts (#7).
- Added a timings reporter (`npm run report:timings`) that writes suite and scenario p50/p95/max and harness set-up times to the job summary and `timings-summary.json` (#7).
- Added a parallel CI matrix: static checks, one job per surface (core, API, Angular, Next.js), and a fan-in parity job; `workflow_dispatch` is enabled (#7).
- Added the Next.js 16 backend-for-frontend (`demo-apps/demoapp003-nextjs-bff`), the fourth surface, with Server Components and Server Actions using post/redirect/get (#5).
- Added the Next.js surface to the Serenity/JS harness, with forced commands that replay captured Server Action forms, and extended the parity gate to four surfaces (#5).
- Added decision records DR-017 (Next.js post/redirect/get) and DR-018 (forced commands through captured forms) (#5); both were accepted in #6.
- Added the Angular 22 workbench SPA (`demo-apps/demoapp002-angular-spa`) and the Angular surface of the harness, running the domain-rules, workflows and ui-only folders (#4).
- Added the MIT licence (#3).
- Added the headless system under test: the `@lop/domain-core` engine, the Node.js/Express service with its test-control API, and the core and API surfaces of the Serenity/JS Screenplay harness, with the first parity gate (#1).
- Added the accepted Phase 0 pack: specification, OpenAPI contract, Gherkin feature store, expected-value oracle check (`tools/check-expected-values.py`) and decision register (initial commit).

### Changed

- Changed the Angular build tooling to 22.3.2 and Serenity/JS to 3.49.3, refreshed patched transitive packages, and added a scoped npm override giving Cucumber semver 7.8.6. This clears the 15 audit findings of 23 December 2026 (LOAN-MAINT-02, backlog Risk #5).
- Changed the CI workflow's GitHub Actions from Node 20 majors to their first Node 24 majors (`checkout@v5`, `setup-node@v5`, `setup-python@v6`, `upload-artifact@v6`, `download-artifact@v7`), which removes the Node 20 deprecation warning; closes backlog Risk #1.
- Changed the application expiry rule so that a human review restarts the 30-day window: applications carry `reopenedAt`, and expiry runs from it when set (spec v1.3, OpenAPI 1.2.0) (#2).
- Changed the status of decisions DR-014 to DR-016 (#5) and DR-017 to DR-018 (#6) from Proposed to Accepted.

### Removed

- Removed `.github/workflows/nextjs.yml`, GitHub's Next.js Pages starter workflow added in `7d68d4c`. It ran `next build` at the repository root, where there is no Next.js app, and failed on every push to `main`. It also targeted the same Pages site as the Serenity BDD reports, which `ci.yml` publishes.
- Removed the Angular compiler cache from version control (#4).

### Fixed

- Fixed Windows portability in `tools/check-parity.mjs`, `tools/build-reports.mjs`, and `tools/report-timings.mjs` (closes backlog Risk #3): replaced `new URL(..., import.meta.url).pathname` with `fileURLToPath`, normalised Cucumber `pickle.uri` separators through `tools/report-paths.mjs` so scenario grouping, identity, and negative-check `domain-rules` tampering work identically on backslash and forward-slash URIs, and replaced `spawnSync('npx', ['serenity-bdd', ...])` with `process.execPath` and the locally resolved `@serenity-js/serenity-bdd` CLI entry (`bin/serenity-bdd`).
- Fixed the changelog having two Removed sections; they are now one.
- Fixed an intermittent harness race on the browser surfaces. A refusal that arrived before the triggering click finished was reported as an unhandled rejection and failed the scenario in about 1 run in 30 (#9).
- Fixed CI on a clean checkout by building `@lop/domain-core` before typecheck and tests (#1).
