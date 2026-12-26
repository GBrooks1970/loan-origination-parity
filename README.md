# Loan Origination Parity

**Status:** Phases 0–4 complete (28 September 2026). The parity gate passed on 10 of 10 CI runs with no retries.
**Origin:** seeded from `project-specs/loan-origination-parity/` in [`test-automation-portfolio`](https://github.com/GBrooks1970/test-automation-portfolio) at `e4b915d` (DR-001)
**Test reports:** [parity evidence page](https://gbrooks1970.github.io/loan-origination-parity/) with Serenity BDD HTML reports for all four surfaces, published from CI on every green build of `main`
**Kanban board:** [backlog board](https://gbrooks1970.github.io/loan-origination-parity/kanban/), generated from [`docs/backlog.md`](docs/backlog.md)
**Why this project:** [`multi-stack-parity-outlines-critique.md`](https://github.com/GBrooks1970/test-automation-portfolio/blob/main/project-specs/potential-project-outlines/multi-stack-parity-outlines-critique.md) §5

A UK unsecured personal loan origination workbench. One domain engine is exercised through four surfaces (in-memory core, Node.js REST API, Angular SPA, Next.js backend-for-frontend) by one Serenity/JS Screenplay harness reading one Gherkin store. The showcase proves **surface portability across three web paradigms** and **server-side authorisation that holds when the UI is bypassed**.

The rules are modelled on UK consumer credit obligations and simplified for testability. They are not a compliance implementation.

## Development Workflow

Phases 0 to 4 are complete. Keep the project resting until the owner selects
new work. A passing build or an old worklist grants no implementation authority.

  - **What is current?** Compare Git, open PRs, the [backlog](docs/backlog.md)
    and [plan index](docs/implementation-plans/_index.md). Read the
    [specification](docs/.design/loan-origination-platform-specification.md),
    [OpenAPI contract](docs/.architecture/openapi.yaml) and
    [decision register](docs/decision-register.md) before proposing a change.
    Request missing handover or approval evidence from the maintainer.
  - **Does this need a plan?** Record the reason for routine read-only work,
    planning, typo corrections or factual records. For substantive changes,
    use the [template](docs/templates/implementation-plan.template.md).
    Save and index the full design under lowercase `docs/implementation-plans/`.
    Present the exact version and stop for explicit owner approval.
  - **May implementation start?** Record scope, version, owner, date and
    merge authority. Keep private evidence with the maintainer. Commit the
    approved plan and index first. Recheck on resume, each loop and before
    delegation. Stop if evidence is absent, withdrawn, stale or superseded.
    Link material revisions both ways and obtain fresh approval. Report holds
    and skip dependent work when unattended.
  - **What proves delivery?** Follow [Run it](#run-it) and the
    [workflow](.github/workflows/ci.yml). Check contract, oracle, all four
    surfaces, parity and rejection of the planted mismatch. Generate timings
    and HTML, then rerun `npm run test:tools` with reports available. Record
    skips or gaps. Obtain a separate owner decision for each merge. Verify
    main, deployed revision and links before dating delivery.
  - **What should the next engineer know?** Append results, SHAs, deviations
    and remaining decisions to Outcome. Update the index through review.
    Link [implementation logs](docs/implementation-logs/) and
    [walkthroughs](docs/walkthroughs/) where available. Preserve earlier evidence.

## Surfaces

| Surface | Package | Phase | Status |
| :--- | :--- | :--- | :--- |
| Domain core (in-process) | [`packages/domain-core`](packages/domain-core) | 1 | Built |
| Node.js REST API | [`demo-apps/demoapp001-node-service`](demo-apps/demoapp001-node-service) | 1 | Built |
| Angular SPA (underwriter workbench) | [`demo-apps/demoapp002-angular-spa`](demo-apps/demoapp002-angular-spa) | 2 | Built |
| Next.js backend-for-frontend | [`demo-apps/demoapp003-nextjs-bff`](demo-apps/demoapp003-nextjs-bff) | 3 | Built |

## Stability and measured timings (Phase 4, 28 September 2026)

Ten CI runs, started by hand on `main` at `126f304`: **10 of 10 green on the first attempt**, and PARITY PASS (counts and step text) in every run. That is 1,060 scenario executions each on Angular and Next.js, 850 on the API and 330 on the core, with no failures and no retries. Raw per-run data: [`docs/evidence/2026-09-28_phase-4-stability-runs.json`](docs/evidence/2026-09-28_phase-4-stability-runs.json).

Medians of the 10 runs (range in brackets). Suite and scenario times come from the Cucumber message timestamps; set-up is the per-scenario test-control cost.

| Surface | Scenarios | Suite | Scenario p50 | Scenario p95 | Set-up p50 | Set-up p95 |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| Domain core | 33 | 4.0 s (3.6–4.2) | 110 ms | 162 ms | — | — |
| API | 85 | 12.0 s (11.5–12.9) | 146 ms | 174 ms | 3.5 ms | 6.5 ms |
| Angular | 106 | 83.6 s (69.7–89.2) | 688 ms | 1,362 ms | 3.4 ms | 6.3 ms |
| Next.js | 106 | 88.3 s (73.4–93.7) | 718 ms | 1,448 ms | 3.4 ms | 6.8 ms |

- **CI run duration:** median 219 s (197–336 s) from start to finish. The three longest runs waited up to about 2.5 minutes for a free runner; their test steps took as long as the others'.
- **Job durations (median):** static 37 s, core 33 s, API 44 s, Angular 149 s, Next.js 160 s, parity gate 11 s.
- **Runner time:** 4,328 job-seconds (72 minutes) across the 10 runs; 101 minutes when each job is rounded up to a whole minute.
- **Set-up target (spec §11: under 200 ms per scenario):** met, with a worst p95 of 8.84 ms in any run.
- **Intermittent harness failure found afterwards:** the next CI run (PR #8) hit a race in the browser harness that about 1 run in 30 triggers. A refusal that arrives before a click finishes surfaced as an unhandled rejection. It was fixed in PR #9 and the fix is carried into PR #8; see the Phase 4 walkthrough, section 4.

## Results (28 September 2026: after a clean `npm ci`, `npm run verify` exited 0 in 290 s)

| Check | Result |
| :--- | :--- |
| domain-core unit tests | 23 / 23 pass |
| Node service contract tests (responses validated against OpenAPI 1.3.0) | 4 / 4 pass |
| Expected-value oracle | 99 values across 40 scenarios agree |
| Domain core surface: `domain-rules` | 33 / 33 |
| API surface: `domain-rules` + `workflows` | 85 / 85 |
| Angular surface: `domain-rules` + `workflows` + `ui-only` | 106 / 106 (1 m 47 s) |
| Next.js surface: `domain-rules` + `workflows` + `ui-only` | 106 / 106 (1 m 53 s) |
| Parity gate (four surfaces, per folder: counts and step text) | PASS |
| Per-scenario set-up, API / Angular / Next.js | p50 6.41 / 5.76 / 6.09 ms, p95 9.66 / 10.56 / 10.40 ms (target under 200 ms) |

Current verification suite additions (reconciled 26 December 2026 under `LOAN-MAINT-02` Tranche 3): `domain-core` runs **25** unit tests, `demoapp001-node-service` runs **7** contract tests against closed OpenAPI 3.1 schemas, `npm run test:tools` runs **30** tooling tests with **0 skips** (`report-tooling.test.mjs`, `runner-portability.test.mjs`, `dependency-audit.test.mjs`), `npm run check:oracle` runs **6** oracle negative-control tests plus **99** expected values across **40** scenarios, and `npm run audit:ci` enforces `0/0/0/0` production and full lockfile dependency audits.

## Run it

Requires Node.js 24 LTS (see `.nvmrc`; Node 22.22.3+ also works: Angular CLI 22.3 needs it) and Python 3 for the oracle (`npm run check:oracle` automatically resolves `python3` or `python` on Windows and Linux, or honours an explicit `PYTHON` override; on Windows install `tzdata` alongside `gherkin-official`).

```
npm ci
pip install gherkin-official==42.0.1 tzdata
npx playwright install chromium        # or set PLAYWRIGHT_CHROMIUM_EXECUTABLE to an existing Chromium
npm run audit:ci
npm run verify
```

`verify` runs typecheck, unit, contract and tooling tests (`npm run test:tools`, 0 skips), the oracle (`npm run check:oracle`), all four surfaces and the parity gate. Suite runners use shell-free `tools/spawn-utils.mjs` (zero `DEP0190` warnings on Windows). Individual steps:
- `npm run audit:ci`: fail-closed lockfile audit against [`docs/dependency-audit-policy.md`](docs/dependency-audit-policy.md) (`0/0/0/0` prod and full lockfile).
- `npm run lint:kanban`: verifies `loan-origination-parity_implementation-kanban_v1.html` matches `docs/backlog.md`.
- `npm run test:core`
- `npm run test:api`: starts the Node service in test mode for the run.
- `npm run test:angular`: builds the SPA with the test configuration and starts the Node service and the SPA's same-origin server. Cucumber arguments go after `--`, e.g. `node tools/run-ui-suite.mjs angular -- --name "Decline notice"`.
- `npm run test:nextjs`: builds the Next.js app (production build) and starts it with `LOP_TEST_MODE=1` next to the Node service. Same `--` pass-through: `node tools/run-ui-suite.mjs nextjs -- --name "ratio of"`.
- `npm run check:parity`: per folder, every targeted surface must pass every scenario, and the passed scenarios must be identical across surfaces (feature file, name, step text and step arguments). Fails closed on empty/malformed NDJSON, zero-step or unfinished test cases, zero-scenario folders, and surface branching across `step-definitions/`, `screenplay/tasks/`, `screenplay/questions/`, and `ScenarioState.ts`.
- `npm run report:timings`: measured suite, scenario and set-up timings per surface, from the run's own reports.
- `npm run report:html`: one Serenity BDD HTML report per surface that has run, plus the parity evidence page as the index, in `test-harnesses/harness-serenity/target/site/report/`. The page is generated from the run's own reports (`tools/evidence-page/`). Building it also runs the parity gate on a copy of the reports with one planted step-text change, and stops if the gate does not fail. It needs Java 17 or later; the Serenity BDD CLI jar comes with `npm ci`.

## CI

All Actions in both workflows are pinned to verified 40-character Node 24 commit SHAs with `contents: read` least-privilege defaults.

`.github/workflows/ci.yml` runs on pushes to `main`, on pull requests and by hand (`workflow_dispatch`):

1. **Static:** the Kanban board check (`npm run lint:kanban`), typecheck, unit, contract and tooling tests (`0` skips), and the oracle (`6` negative controls + `99` expected values).
2. **Surface (core / api / angular / nextjs):** the four surfaces in parallel, each uploading its Cucumber messages and Serenity/JS JSON.
3. **Parity gate and measured timings:** after all of the above, collects the four reports, runs the gate and writes the timings table to the job summary.
4. **Serenity BDD HTML reports:** builds the per-surface reports and index page on every run, then adds the Kanban board at `/kanban/`.
5. **Publish reports to GitHub Pages:** on `main` only, and only when the parity gate and the report build both passed.

`.github/workflows/dependency-audit.yml` runs every Monday at `06:00 UTC`, on `workflow_dispatch`, and on pull requests touching manifests, the lockfile, or audit tooling: it runs `tools/tests/dependency-audit.test.mjs`, evaluates lockfile-only production and full audits against [`docs/dependency-audit-policy.md`](docs/dependency-audit-policy.md) (`--strict-all`), writes a job summary, and uploads evidence to `target/audit/`.

## Layout

| Path | What it is |
| :--- | :--- |
| [`docs/.design/loan-origination-platform-specification.md`](docs/.design/loan-origination-platform-specification.md) | The platform specification (v1.5) |
| [`docs/decision-register.md`](docs/decision-register.md) | DR-001 – DR-018 Accepted; DR-009 records resolved versions |
| [`docs/dependency-audit-policy.md`](docs/dependency-audit-policy.md) | Fail-closed npm lockfile audit policy, exception schema, and override removal trigger |
| [`docs/.architecture/openapi.yaml`](docs/.architecture/openapi.yaml) | OpenAPI 3.1 contract (1.3.0) |
| [`features-shared/`](features-shared/) | 19 feature files: `domain-rules/` (33), `workflows/` (52), `ui-only/` (21) |
| [`test-harnesses/harness-serenity/`](test-harnesses/harness-serenity/) | Screenplay harness: `CallDomainCore`, `CallLoanApi` and `BrowseTheWorkbench` implement one abstract `OperateTheWorkbench` ability; `UseTheScreens` adds UI-only interactions |
| [`tools/`](tools/) | Oracle, API and UI suite runners, parity gate, timings report, HTML report builder |
| [`docs/walkthroughs/`](docs/walkthroughs/) | Dated delivery records |

### Finding earlier documentation

Use [docs/](docs/) for all current documentation. For an older path beginning
with `DOCS/`, replace that prefix with `docs/` and keep the rest unchanged.
This applies to the specification, API contract, decisions, implementation
plans, logs and templates. The [backlog](docs/backlog.md) and walkthroughs
already used lowercase.

For links in immutable records, open the [last main tree before the move](https://github.com/GBrooks1970/loan-origination-parity/tree/71089cabb56b527ffaf222dc2fc8af90ec864a97)
or read the [3 November walkthrough with its original links](https://github.com/GBrooks1970/loan-origination-parity/blob/71089cabb56b527ffaf222dc2fc8af90ec864a97/docs/walkthroughs/2026-11-03_risk-3-windows-report-tooling.md).
The [plan index](docs/implementation-plans/_index.md) records the move.

**Existing Windows checkouts.** A fast-forward can leave the directory
displayed as `DOCS` even when Git tracks only `docs/`. Check the actual name
with `Get-ChildItem -Directory` and the committed names with
`git ls-tree -d --name-only HEAD`. If only the displayed spelling is stale,
check for local work, hidden files and collisions first. Rename the single
directory through an unused temporary name and then to `docs`. Never replace
a separate directory. Verify the spelling and a clean `git status`. A fresh
checkout already uses the lowercase name.

## Licence

[MIT](LICENSE), Copyright (c) 2026 Gary Brooks. This matches the portfolio convention for original project code (P-04 decision matrix in `test-automation-portfolio`). Each portfolio repository's own licence is authoritative. Third-party dependencies keep their own terms.
