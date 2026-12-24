---
version: 1
created: 2026-12-23T17:40Z
updated: 2026-12-23T22:13Z
project: loan-origination-parity
type: implementation-plan
item: LOAN-MAINT-02
status: implemented
approved: "2026-12-23"
approved-by: project owner
merge-authority: owner
delivered: "2026-12-23"
delivered-by: project owner
pull-request: https://github.com/GBrooks1970/loan-origination-parity/pull/35
merge-commit: 4404e0b4b74bf8b1ed1ec80fc5ff6fb2da635ca3
language: en-GB
---

# LOAN-MAINT-02 v1 · Clear the December 2026 audit findings

**Goal.** Return both npm audits to zero, as Risk #4 left them on 9 December
2026, using version changes within the current majors.

  - **In scope** are the Angular build tooling pins, the Serenity/JS pins, one
    scoped override for Cucumber, the shared lock and the related records.
  - **Unchanged** are product code, the Angular framework, Next.js, React,
    Express, Zod, Cucumber, Playwright, TypeScript, Node, CI, the OpenAPI
    contract, the Gherkin and the parity rules.
  - **Acceptance** is zero findings in both audits, a valid dependency tree,
    every existing check passing and verified published reports.

**Assessment.** I found no finding that an outside party can exploit in this
project as it is configured. The repair is maintenance and is not an emergency.
No finding needs a breaking change.

## Evidence gathered before planning

Inspected on 23 December 2026 at main `0ec20fd`, which includes PR 34. The
counts are the same at `b1e627d`, so PR 34 did not affect them. Local tools
were Node 24.18.0 and npm 11.16.0 on Windows.

| Command | Critical | High | Moderate | Entries |
|---|---:|---:|---:|---:|
| `npm audit` | 2 | 5 | 8 | 15 |
| `npm audit --omit=dev` | 0 | 0 | 1 | 1 |

The 15 entries come from six vulnerable packages. The other nine entries are
parents that inherit a finding. The advisories were published between
19 November and 22 December 2026.

### Findings and reachability

Reachability is a judgement from reading the installed source and this
project's configuration. No exploit was attempted.

| Package and version | Severity | Reached through | Reachable here? | Fixed in |
|---|---|---|---|---|
| vite 8.3.5 | Critical | `@angular/build` | **No.** See [Vite](#vite). | 8.3.7 |
| axios 1.20.0 | High | `@serenity-js/rest`, `@serenity-js/serenity-bdd` | **No.** See [axios](#axios). | 1.21.0 |
| domutils 4.0.2 | High | `beasties`, through `css-select` and `htmlparser2` | **Trusted input only.** See [HTML and CSS parsers](#html-and-css-parsers). | 4.1.0 |
| parse5 8.0.1 | High | `parse5-html-rewriting-stream`, used by `@angular/build` | **Trusted input only.** Same section. | 8.1.1 |
| css-what 8.0.0 | Moderate | `beasties`, `css-select` | **Trusted input only.** Same section. | 8.1.0 |
| semver 7.8.5 | Moderate | Angular tooling, Serenity/JS core, Cucumber, and `sharp` under Next.js | **Trusted input only.** See [semver](#semver). | 7.8.6 |

The inheriting entries are `@angular/build` (critical, from Vite),
`@angular/cli`, `@cucumber/cucumber`, `@serenity-js/core`, `assertions`,
`console-reporter` and `cucumber` (moderate, from semver), and
`@serenity-js/rest` and `serenity-bdd` (high, from axios).

#### Vite

[GHSA-p4f5-76q4-ffq7](https://github.com/advisories/GHSA-p4f5-76q4-ffq7)
allows remote code execution only when the Vite development server is
explicitly exposed to the network.

  - [`angular.json`](../../demo-apps/demoapp002-angular-spa/angular.json)
    defines a `build` target only. There is no `serve` target and no script
    runs `ng serve`.
  - The SPA is built, then served by
    [`server.mjs`](../../demo-apps/demoapp002-angular-spa/server.mjs), which
    uses Node's own HTTP server. No Vite server starts in CI or in the suites.
  - **Residual risk.** A developer who adds a serve target and exposes it with
    `--host` would be affected.

#### axios

[GHSA-6746-99mh-37fc](https://github.com/advisories/GHSA-6746-99mh-37fc)
needs a separate prototype-pollution fault, the fetch adapter and a caller
supplying an abort signal.

  - No first-party file imports axios or `@serenity-js/rest`.
  - In `@serenity-js/serenity-bdd` the axios client belongs to the `update`
    command, which downloads the report tool.
    [`build-reports.mjs`](../../tools/build-reports.mjs) calls `run` only.
  - Neither Serenity/JS package selects the fetch adapter or passes a signal.

#### HTML and CSS parsers

These run inside `ng build`, when Angular rewrites `index.html` and inlines
critical CSS. Their only input is this repository's own
[`index.html`](../../demo-apps/demoapp002-angular-spa/src/index.html) and
styles. No applicant or staff data reaches them, and they are not shipped to
the browser.

  - **parse5** crashes on malformed surrogate pairs
    ([GHSA-wp8c-jm64-5g84](https://github.com/advisories/GHSA-wp8c-jm64-5g84)).
  - **domutils** has six advisories for excessive work or stack overflow on
    hostile documents:
    [42h4](https://github.com/advisories/GHSA-42h4-gpjh-8xhf) and
    [67qx](https://github.com/advisories/GHSA-67qx-9g9r-35qr) (high),
    [qx47](https://github.com/advisories/GHSA-qx47-vpjg-465w),
    [f3vc](https://github.com/advisories/GHSA-f3vc-4w2g-4762),
    [5pwf](https://github.com/advisories/GHSA-5pwf-qwq7-cwxj) and
    [pvqx](https://github.com/advisories/GHSA-pvqx-4ghw-x6gp) (moderate).
  - **css-what** has three advisories for hostile selectors:
    [4x64](https://github.com/advisories/GHSA-4x64-245j-54h4),
    [2xp8](https://github.com/advisories/GHSA-2xp8-p559-r942) and
    [9j36](https://github.com/advisories/GHSA-9j36-46c5-8qff).

#### semver

[GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) needs
an untrusted version range of roughly 16,000 characters or more.

  - **Production.** This is the one finding in the production audit. Next.js
    loads `sharp` for its image endpoint, and `sharp` checks the Node version
    against the range in its own `package.json`. No request data is involved.
  - **Test tooling.** Cucumber checks the Node version against ranges in its
    own `package.json`. Angular checks constant framework ranges.

### Which changes fix each finding

| Fix | Clears | Type of change |
|---|---|---|
| `@angular/build` and `@angular/cli` 22.2.8 to 22.3.2 | vite, and semver in the Angular tools | Minor |
| Serenity/JS 3.48.0 to 3.49.3 (five pins) | axios, and semver in Serenity/JS | Minor |
| Lock refresh of `parse5`, `domutils`, `css-what` | those three | Within existing ranges |
| semver 7.8.6 in the lock | the production finding | Within the range of `sharp` |
| Cucumber's own semver | `@cucumber/cucumber` | **No release fixes it yet** |

  - **Angular.** 22.2.8 is the last 22.2 release and pins vite 8.3.5 and semver
    7.8.5 exactly, so a patch cannot fix this. 22.3.2 pins vite 8.3.8. Its peer
    range accepts the framework packages at 22.2.7, so they can stay.
  - **Serenity/JS.** 3.49.2 is the first release with a fixed axios. 3.49.3 is
    the last of that line. Both 3.48.0 and 3.49.3 ship the same report tool,
    `serenity-cli-5.3.11.jar`.
  - **Cucumber.** Versions 13.2.1 and 13.3.0, the latest, both pin semver 7.8.5
    exactly. The fix was [merged upstream](https://github.com/cucumber/cucumber-js/pull/2999)
    on 7 November and is unreleased. `npm audit fix --force` offers Cucumber
    7.3.2, a downgrade across six majors, which this plan rejects.

### Trial in disposable copies

I resolved and tested the proposed versions outside the repository. No
dependency file in the repository has changed.

| Check on the trial | Result |
|---|---|
| `npm audit` and `npm audit --omit=dev` | 0 findings each |
| Two independent `npm ci` runs; `npm ls --all` | Both installs passed. Tree valid, checked in one copy. |
| Typecheck, unit, contract, tooling and Kanban checks | Pass |
| Oracle | 99 values across 40 scenarios agree |
| Core, API, Angular, Next.js | 33, 85, 106 and 106 scenarios pass |
| Parity gate | PARITY PASS |

  - **One failed attempt.** The first API run stopped before any scenario
    because Docker Desktop held port 8000 on this machine, and the parity gate
    then failed for want of an API report. With `PORT=8102` both passed. The
    dependencies were not the cause.

  - **The obvious route fails.** Editing the pins and running `npm install`
    gave clean audits but an invalid tree: `npm ls --all` rejected `chokidar`
    5.0.0 where Angular's tooling needs 6. LOAN-MAINT-01 recorded a similar
    trap. A clean audit is therefore not enough to accept a lock.
  - **The lock change is large.** 143 records change version, 58 are added and
    5 removed. Most are per-platform copies of the Angular build chain. All
    201 new or changed tarballs come from the npm registry with SHA-512
    integrity. No newly added package has an install script.
  - **Prerelease transitives.** The Angular toolchain brings in
    `@emnapi/core` and `@emnapi/runtime` 2.0.0-beta.2 and `get-tsconfig`
    5.0.0-beta.6. These are upstream choices in build tooling.
  - **Not covered.** The HTML reports need Java, which this machine lacks.
    Node 24.21.0, Node 22.22.3 and Linux were not tested. CI covers the
    reports, Node 24.21.0 and Linux.

## Proposed design

| File | Change |
|---|---|
| [`demoapp002-angular-spa/package.json`](../../demo-apps/demoapp002-angular-spa/package.json) | `@angular/build` and `@angular/cli` to 22.3.2 |
| [`harness-serenity/package.json`](../../test-harnesses/harness-serenity/package.json) | `@serenity-js/assertions`, `console-reporter`, `core`, `cucumber` and `serenity-bdd` to 3.49.3 |
| [`package.json`](../../package.json) | `"overrides": { "@cucumber/cucumber": { "semver": "7.8.6" } }` |
| [`package-lock.json`](../../package-lock.json) | Resolved as described in step 3 |

  - **The override is new here.** LOAN-MAINT-01 excluded overrides. This one
    applies to Cucumber only and uses the version upstream has already merged.
    Remove it when a Cucumber release pins semver 7.8.6 or later.
  - **Alternative without the override.** I resolved this too. The production
    audit is still zero, but the full audit keeps two moderate entries, Cucumber
    and semver, until Cucumber releases.
  - **Alternative of waiting.** This is defensible on exposure alone. It
    leaves a critical entry in a public repository and lets findings build up.
  - **Alternative of Serenity/JS 3.50.0.** It also clears the findings. It is
    two days old and adds features this project does not need.
  - **Main risk.** The Angular build chain changes underneath the SPA. The 106
    Angular scenarios and the parity gate are the control for that.

## Steps

1. Fetch main. Confirm it is still `0ec20fd` or reconcile the difference.
   Record the approval here and in the [index](_index.md), and commit both
   first on `plan/loan-maint-02-audit-remediation`.
2. Re-run both audits. If advisories have changed, stop and report if the
   approved versions no longer clear them.
3. Edit the three manifests. From the existing lock, remove only the entries
   for `@angular/build`, `@angular/cli`, `@angular-devkit/*`,
   `@schematics/angular` and `chokidar`, including those nested beneath them.
   Then run:

   ```
   npm install --package-lock-only --ignore-scripts --no-audit --no-fund
   npm update --package-lock-only --ignore-scripts --no-audit --no-fund css-what domutils parse5 semver
   ```

   Do not use `npm audit fix --force`.
4. Compare the result with the trial and explain any difference. Commit the
   manifests and lock together.
5. Add Risk #5 to the [backlog](../backlog.md) with a proposed score of 11
   (security 2, breakage 5, maintenance 4). Run `npm run kanban:sync` and commit
   the board. Append a maintenance note to DR-009 in the
   [decision register](../decision-register.md), including the override and
   the condition for removing it.
6. Verify, then open one draft PR and stop for the merge decision.

## Verification

  - **Control that must fail.** On `0ec20fd` both audits exit non-zero with the
    counts above. On the change both exit zero with zero findings.
  - **Installation.** `npm ci` leaves the lock unchanged. `npm ls --all` exits
    zero. This check rejected the first trial lock.
  - **Behaviour.** `npm run verify` and `npm run lint:kanban` pass: 33 core, 85
    API, 106 Angular and 106 Next.js scenarios, 99 oracle values across 40
    scenarios, and PARITY PASS.
  - **Reports.** In CI, `npm run report:html` builds four reports and detects
    the planted mismatch.
  - **Node 22.** Run `npm ci` and `npm run verify` once on Node 22.22.3 before
    keeping the README's compatibility claim.
  - **After merge.** All main jobs pass, both audits are zero on the merged
    tree and the [published reports](https://gbrooks1970.github.io/loan-origination-parity/)
    match the merge commit.

## Delivery and rollback

One draft PR from `plan/loan-maint-02-audit-remediation`. The owner decides
the merge separately. To reverse it, revert the manifests and lock together,
then run `npm ci` and `npm run verify`. That restores the known findings.

## Decisions put to the owner

  - **Cucumber override.** Use the scoped override, or accept two moderate
    entries until Cucumber releases? I recommend the override. It is small,
    matches the upstream fix and gives a clean audit.
  - **Whole plan.** Approve LOAN-MAINT-02 v1, including scoped commits, a push
    and one draft PR, with the merge reserved?

## Owner authorisation

> On 2026-12-23 the project owner approved LOAN-MAINT-02 v1, including the scoped
> Cucumber override.

  - Scoped commits, a push and one draft PR are authorised.
  - The merge and any material revision need a separate owner decision.

## Outcome

Delivered on 23 December 2026. The owner authorised the merge separately, and
the checks on main passed.

### 23 December 2026 · Verification before review

Main was still `0ec20fd` and the advisories matched the plan. The approval
commit `3aa5eef` precedes the dependency commit `99e93c0`. Its lock is
identical to the lock tested in the trial, apart from line endings.

| Check | Node 24.18.0 | Node 22.22.3 |
|---|---|---|
| `npm ci`, lock unchanged, `npm ls --all` | Pass | Pass |
| Typecheck and Kanban check | Pass | Pass |
| Core unit and API contract tests | 23 and 4 pass | 23 and 4 pass |
| Tooling tests with reports present | 11 pass, 0 skipped | 11 pass, 0 skipped |
| Oracle | 99 values, 40 scenarios | 99 values, 40 scenarios |
| Core, API, Angular, Next.js scenarios | 33, 85, 106, 106 pass | 33, 85, 106, 106 pass |
| Parity gate | PARITY PASS | PARITY PASS |

  - **Audits.** Both exited non-zero on `0ec20fd`, with 15 and 1 findings.
    Both report zero on the change.
  - **Method.** I ran the steps of `npm run verify` separately, on Windows, in
    disposable copies. The API suite used port 8102 because Docker Desktop
    held port 8000.
  - **Left to CI.** Linux, Node 24.21.0 and the HTML reports with their planted
    mismatch.
  - **Additional record.** The changelog was updated as well. Step 5 did not
    name it.

### Acceptance on main

  - **Integration.** [PR 35](https://github.com/GBrooks1970/loan-origination-parity/pull/35)
    was merged on 23 December 2026 at 21:32:02 UTC as `4404e0b`. The merge and
    the reviewed head `686dfd3` share Git tree
    `6ba72ff3cd75061da98fae6bc968de08c5ad1013`.
  - **Audits.** On an export of the merged tree, `npm audit` and
    `npm audit --omit=dev` both exited zero with zero findings.
  - **Hosted checks.** The [PR run](https://github.com/GBrooks1970/loan-origination-parity/actions/runs/51404330592)
    passed seven jobs, and Pages correctly skipped the PR. The
    [main run](https://github.com/GBrooks1970/loan-origination-parity/actions/runs/51442962029)
    passed all eight, on Linux with Node 24.21.0. Scenarios passed 33 of 33 on
    core, 85 of 85 on the API, and 106 of 106 on both Angular and Next.js, with
    PARITY PASS. The report build detected the planted mismatch.
  - **Publication.** The [evidence page](https://gbrooks1970.github.io/loan-origination-parity/)
    names this merge and main run. The four reports and the Kanban board
    returned HTTP 200, and the board matched the merged file.

**Decision.** Close backlog Risk #5. The audits describe the registry on
23 December. Removing the Cucumber override is kept as Potential Next Step 7
in the [backlog](../backlog.md).
