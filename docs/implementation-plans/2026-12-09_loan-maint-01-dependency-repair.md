---
version: 1
created: 2026-12-09T18:15Z
updated: 2026-12-09T19:39Z
project: loan-origination-parity
type: implementation-plan
item: LOAN-MAINT-01
status: implemented
approved: "2026-12-09"
approved-by: project owner
merge-authority: owner
delivered: "2026-12-09"
delivered-by: project owner
pull-request: https://github.com/GBrooks1970/loan-origination-parity/pull/26
merge-commit: 69071471bd3e4cbea9c787b7c5d02786449ad63c
language: en-GB
---

# LOAN-MAINT-01 v1 · Repair the Loan dependency audit

**Recommendation.** Reopen maintenance only to clear the current npm findings.
Use one reviewable change with separate commits for runtime and tooling updates
where the shared lock permits. Keep the four completed phases at rest.

  - **Success** means zero findings in both fresh audits, unchanged application
    contracts, all four suites passing and verified published parity evidence.
  - **Scope** covers three application manifests, the shared lock, this plan,
    its [index](_index.md), the [risk backlog](../backlog.md) and a dated
    maintenance note in the [decision register](../decision-register.md).
  - **Excluded** are feature changes, real customer data, public test targets,
    new CI policy, releases and changes to other repositories.

## Evidence gathered before planning

On 9 December 2026 I inspected main `75aa8f1`, the tracked source and the
locked tree on Windows. I matched the exported lock to main before using
Node 24.21.0 and npm 11.19.1. Both audit commands returned valid findings.
The counts below are affected package entries. One entry can carry several
advisories and a parent can inherit a child's severity.

| Command | Critical | High | Moderate | Low | Entries | Distinct advisory links |
|---|---:|---:|---:|---:|---:|---:|
| `npm audit --json` | 2 | 8 | 2 | 1 | 13 | 42 |
| `npm audit --omit=dev --json` | 1 | 4 | 1 | 0 | 6 | 22 |

The counts come from the lock on the review date. Save fresh JSON with the
implementation evidence and compare like for like.

The production tree includes Next, Angular Router, body-parser, Zod,
source-map-js and qs. A package's presence alone cannot establish exposure.
The [last main run](https://github.com/GBrooks1970/loan-origination-parity/actions/runs/48344364642)
passed all eight jobs with this lock. The existing workflow does not enforce
a clean audit. No exploit was attempted.

  - **Next.js.** The [configuration](../../demo-apps/demoapp003-nextjs-bff/next.config.ts)
    does not enable Cache Components. I found no application `use cache`
    function matching the [typed-array advisory](https://github.com/advisories/GHSA-673q-mjm6-r5xr).
    For the [Linux image issue](https://github.com/advisories/GHSA-2464-fhr4-w9xw),
    the lock already contains the stated mitigation, sharp 0.35.5. Confirm
    the installed Linux tree. Absence of an image component alone cannot
    exclude framework endpoints. The app does use [Server Actions](../../demo-apps/demoapp003-nextjs-bff/lib/actions.ts),
    so the [availability advisory](https://github.com/advisories/GHSA-p3m5-59mp-jv5r)
    deserves attention. Later advisories also cover 16.4.4, including the
    [image filtering bypass](https://github.com/advisories/GHSA-7qx7-33qx-rqx2).
  - **Node service.** The [request handler](../../demo-apps/demoapp001-node-service/src/app.ts)
    uses Express JSON parsing before route handling. Its 32 KB limit does
    not establish protection from the [compressed-body fault](https://github.com/advisories/GHSA-27r3-jxmh-p828).
    Zod validates requests. The staff array matching a possible
    [collection risk](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)
    belongs to the token-protected test surface. Keep that surface isolated.
  - **Angular.** The router advisories concern server rendering
    ([outlet matching](https://github.com/advisories/GHSA-62vg-58rm-qff7),
    [query retention](https://github.com/advisories/GHSA-57xq-rjx2-v5xh)).
    This SPA builds for the browser and its Node host serves static assets.
    I found no SSR path. Trace source-map-js through PostCSS and qs through
    Express when reviewing the resolved graph.
  - **Windows tooling.** cross-env brings in the second critical package,
    [cross-spawn](https://github.com/advisories/GHSA-w3gc-668g-rf8f).
    Batch-file execution with untrusted arguments is the concern. The
    reviewed scripts use fixed commands. I found no direct applicant input
    to that path. Retest Windows command handling and argument boundaries.
    The Angular CLI, MCP server, Vite and redirect tooling also need attention.

The published Pages site contains reports. Keep demos on an isolated test
network with synthetic fixtures pending repair. The review establishes
dependency risk only. It does not establish a compromise or public exposure.

## Proposed versions and alternatives

I checked npm registry metadata and the existing parent ranges. These are
**candidates**. Resolution, compatibility and clean audits remain to be proved.
Use exact direct pins. Let npm resolve indirect packages within existing
compatible ranges and record the exact result in the shared lock.

| File | Current | Proposed |
|---|---|---|
| [Next manifest](../../demo-apps/demoapp003-nextjs-bff/package.json) | next 16.3.6 | 16.4.6. Keep React and React DOM 19.3.0. Check sharp is at least 0.35.5 where installed. |
| [Node manifest](../../demo-apps/demoapp001-node-service/package.json) | zod 4.6.5 | 4.6.7. Check the CLI's own Zod copy independently. |
| [Angular manifest](../../demo-apps/demoapp002-angular-spa/package.json) | All nine Angular pins 22.2.0 | Pin common, compiler, core, forms, platform-browser, router and compiler-cli to 22.2.7. Pin build and cli to 22.2.8. Keep TypeScript 6.0.3. |

  - **Tool chain.** The proposed build declares Vite 8.3.5. The proposed
    CLI declares MCP server 2.3.1 and Zod 4.6.6. Check every nested copy.
  - **Lock targets.** Prefer body-parser 2.4.0, qs 6.17.1, source-map-js
    1.3.0, cross-spawn 7.1.2, fast-uri 3.1.9 and follow-redirects 1.16.3.
    Accept a compatible indirect patch within the same major only if it
    clears the audits, preserves engine support and its selection is recorded.
    Check all parent paths, optional native packages and peer constraints.
  - **Trade-off.** A lock-only refresh leaves vulnerable exact direct pins.
    npm suggests newer Next and Angular minor lines. The proposed versions
    limit migration while covering the observed ranges. A runtime-only first
    release would leave Windows tooling exposed. If a split becomes necessary,
    return with the residual findings and a revised decision.

## Ordered work after explicit approval

1. Fetch main and reconcile open work, the [specification](../.design/loan-origination-platform-specification.md),
   [OpenAPI](../.architecture/openapi.yaml) and decisions DR-004, 006, 009,
   010 and the test-control rules. Record version, owner role, scope, date
   and merge authority here and in the index. Keep original private wording
   with the maintainer. Commit the approved plan first on a dedicated
   `codex/loan-maint-01` branch. Recheck approval on every restart or delegation.
2. Capture current and production audits, npm versions and the dependency
   paths on a fresh export. Record the next available risk in the backlog
   using its scoring rules. Preserve earlier completed items. Check for
   changed advisories, registry integrity, engine constraints and release notes.
3. In an isolated copy change only the named exact pins. Resolve the root
   [package-lock.json](../../package-lock.json) with the pinned toolchain,
   starting from the existing lock. Use `npm install --package-lock-only`
   after editing the three manifests. Use targeted lock-only updates for
   remaining indirect findings. Inspect every changed subtree, source URL,
   integrity value and platform entry. Require a reason for each change.
   Keep Node 24.21.0, the existing Node 22 floor, npm workspace layout,
   Cucumber, Serenity, Playwright and CI unchanged. No forced fixes, broad
   updates, new overrides, audit suppressions or threshold changes.
4. Preserve the original DR-009 version table. Append the maintenance
   versions, rationale and evidence. Keep the domain rules, session and
   test-control boundaries, browser-only Server Action testing, OpenAPI,
   Gherkin, report format and parity rules unchanged. If the supported
   engines, direct targets, behaviour or approved scope must change, stop
   for a linked revision. Do the same for unresolved findings.

## Verification

  - **Negative control.** On the original export require valid audit JSON
    and non-zero exits naming the affected versions. Check both severity
    maps and advisory identities. On the candidate require both commands
    to exit zero with all counts zero. Reject missing data, registry errors
    and warnings masquerading as success. If the feed changes, document
    the delta and test the rejection against preserved baseline JSON.
  - **Clean installation.** Run normal `npm ci` twice in independent exports.
    Check unchanged manifests and lock after install, `npm ls --all`,
    `npm explain` for the affected paths and both audits. Compare the
    Windows and Linux resolutions, including sharp and compiler binaries.
    Verify supported engine ranges and exercise the Node 22 compatibility
    claim before retaining it. Do not claim an untested platform.
  - **Behaviour.** Follow the [README](../../README.md#run-it) and
    [CI](../../.github/workflows/ci.yml). Use Python 3.12 with
    `gherkin-official==42.0.1` and Windows timezone data, Chromium and JDK 21.
    Run `npm run verify`. Require types, 23 core units, four API contracts,
    99 oracle values, 33 core, 85 API, 106 Angular and 106 Next scenarios,
    and identical targeted steps. Check valid JSON, ordinary invalid input,
    unauthorised operations and disabled production test controls. Check
    session separation, both production builds and browser submissions.
    Use only disposable services and close those started for the run.
  - **Reports.** Run `npm run report:timings`, `npm run report:html` and
    `npm run test:tools` again with generated reports. Require four linked
    reports, detection of the planted mismatch, recovery on clean data and
    all 11 tooling tests with zero skips. An early skip requires this repeat.

## Delivery and rollback

Record exact commands, versions, audit counts, failures, skips, hashes and
remaining risk in Outcome. Check links, whitespace, metadata and privacy.
Publish one scoped draft only after approval and verification. Hold for
the owner's separate merge decision. Recheck the merged tree, both audits,
all applicable jobs and the [published revision](https://gbrooks1970.github.io/loan-origination-parity/),
including the four reports, decision register and API links. Deployment
skips on PRs are expected. Date delivery only after acceptance. Update the
index and backlog through reviewed records. Return the project to rest.

Before merge withdraw the draft if checks fail. After merge seek a reviewed
revert of all affected manifests and the shared lock together. Preserve
the decision trail, reopen the risk, repeat audits and parity checks, and
verify the resulting reports. The earlier tree restores known findings.
Keep it isolated pending a replacement.

## Decisions for the owner

  - **Scope.** Approve one maintenance change covering runtime and tooling?
  - **Versions.** Approve the exact direct pins and bounded indirect resolution above?
  - **Acceptance.** Require both audits to be clean and every existing functional gate to pass?
  - **Publication.** Authorise scoped commits, pushes and draft reviews, retaining each merge and material revision decision?

I recommend all four. A separate CI audit policy can be considered later.

## Owner authorisation

The maintainer retains the original wording privately. Public summary follows.

> On 9 December 2026 the project owner approved LOAN-MAINT-01 v1 in full.

  - Repair the specified direct and indirect dependencies under the stated bounds.
  - Require clean audits and the existing functional and publication checks.
  - Authorise scoped commits, publication and a draft review.
  - Reserve each merge and material revision for a separate owner decision.

## Outcome

**Delivered on 9 December 2026.** Both audits passed on main and the published reports matched the merge. See [acceptance evidence](#acceptance-on-main).

### Planning baseline

The initial investigation used read-only inspection, existing verification
evidence, registry metadata and disposable audit outputs. No candidate had
been installed, tested or published at that point. The routine planning exemption covers
this proposal and its index entry only.

### 9 December 2026 · Resolution and audit evidence

Approval commit `fe16193` precedes dependency commit `21008cd`. The latter
keeps the three manifests and their shared lock together. The API and CLI
require different exact Zod versions. Splitting the repair would require
testing an intermediate shared resolution. No product code, CI, test,
specification or audit threshold changed.

#### Controls and results

On an export of `75aa8f1`, Node 24.21.0 and npm 11.19.1 reproduced both
failures after a normal `npm ci`. Advisory identities matched the planning
reports. On independent repaired exports both commands returned valid JSON
with zero findings. Raw JSON is retained with the local verification files.
The table gives the ordered counts for critical, high, moderate and low.

| Command | Baseline exit and counts | Repaired exit and counts |
|---|---|---|
| `npm audit --json` | 1 · 2 / 8 / 2 / 1 | 0 · 0 / 0 / 0 / 0 |
| `npm audit --omit=dev --json` | 1 · 1 / 4 / 1 / 0 | 0 · 0 / 0 / 0 / 0 |

These checks describe the feed on the review date. The final checks below cover the integrated lock.

  - **Original lock SHA-256** `f3ddf336b69dc7846da63b410378ad598593238a885bb7633cace62b5ffcc32e`.
  - **Repaired lock SHA-256** `e1bec0f0001c84dceb2c691f308d7a364b4476ef6d838d094c83180db6dbe031`.

Both hashes use the Git blob contents with repository line endings.

#### How the resolution was selected

The initial exact-pin install left affected transitive versions. Targeting
them cleared the audit but duplicated Angular tooling. I stopped a separate
npm comparison that repeatedly replaced competing Angular peers. A smaller
trial omitted required packages despite a clean audit. A later trial exposed
Babel 7 to Angular's Babel 8 consumer. `npm ls --all` rejected that tree on
Windows and Linux. None of those trial locks was selected.

The following steps produced the selected resolution in a disposable copy
with npm 11.19.1.

1. Start from the original lock and the three approved manifest changes.
   Keep the nested compiler dependencies. Omit only the 14 top-level lock
   entries for the nine Angular pins, the three Angular DevKit packages,
   `@schematics/angular` and Zod from the resolver input. Preserve everything
   else, including optional platform entries.
2. Run `npm install --package-lock-only --ignore-scripts --no-audit --no-fund`.
   Then run `npm update --package-lock-only --ignore-scripts --no-audit --no-fund body-parser qs cross-spawn fast-uri follow-redirects vite source-map-js`.
3. Restore the original nested `@babel/code-frame`,
   `@babel/helper-validator-identifier` and `js-tokens` records under
   `@angular/compiler-cli/node_modules` if npm dropped them. Run the lock-only
   install again to validate and serialise. Registry selection can change.
   Compare with the committed graph and use normal `npm ci` for installs.

#### Review of the resulting graph

  - All proposed direct pins and all six preferred indirect targets resolved
    exactly. Angular CLI uses Zod 4.6.6 and MCP server 2.3.1. The API uses
    Zod 4.6.7. Angular build uses Vite 8.3.5. Express remains 5.2.1.
  - The lock changed 87 existing records, added nine and removed one.
    Three changed records describe workspaces. For the other 93 added or
    changed packages, the npm registry tarball URL and SHA-512 integrity
    matched. Declared Node ranges accepted 22.22.3, 24.15.0 and 24.21.0.
  - Framework changes account for Angular DevKit, schematics, MCP core,
    Next environment and native SWC packages. The CSS and build chains
    account for PostCSS, Nano ID, Rolldown, Oxc, native bindings and WebAssembly
    support. Shared Oxc types replaced the redundant nested copy. npm also
    refreshed peer metadata on 12 unchanged Parcel watcher platform versions.
    No override, forced installation or exception was needed.
  - The Windows checkouts passed `npm ls --all`. I inspected package paths
    with `npm explain`. The selected lock and manifests survived clean installs
    unchanged. The working checkout was refreshed from the same lock and
    passed both audits.
  - The plan and index use planning metadata. The backlog and decision
    register keep their established public document headers. The maintainer
    keeps the original decision privately.

### 9 December 2026 · Verification before review

Two independent Windows exports used npm 11.19.1, Python 3.12.16,
gherkin-official 42.0.1, timezone data, Chromium and OpenJDK 21.0.13.1.
Both exports used the submitted manifests and lock. Tests used disposable services
and separate ports. Elapsed times below are seconds for these local runs.

| Node | `npm run verify` | `report:timings` | `report:html` | `test:tools` repeat |
|---|---:|---:|---:|---:|
| 24.21.0 | 315.130 | 0.482 | 105.721 | 2.077 |
| 22.22.3 | 298.004 | 0.522 | 108.646 | 1.362 |

  - **Both runtimes** passed types, 23 core units, four API contracts and
    the oracle's 99 expected values. Each passed all 330 executions across
    core (33), API (85), Angular (106) and Next.js (106). Step parity held.
    The browser suites exercised Server Actions. The contracts covered
    self-approval refusal, namespace separation and disabled production
    test controls.
  - **Input checks** against disposable loopback services returned 400 for
    malformed JSON and an invalid request shape. An unknown fixture user
    received 401 with both plain and compressed JSON. Health remained 200.
  - **Negative control.** Before reports existed, the tooling run passed ten
    tests and skipped one. After generating timings and HTML, each local
    index linked all four reports with the expected counts. Both repeats
    passed all 11 tests without skips, including clean parity and rejection
    of the deliberately changed step. Both HTML builds observed exit 1
    for that negative control. The Windows argument tests passed.
  - **Linux.** A disposable x64 Debian container used Node 24.21.0 and
    npm 11.19.1. A normal clean install preserved the manifests and lock.
    `npm ls --all`, both audits, `npm run typecheck` and the production
    `npm run build` commands for Angular and Next passed. Windows and Linux resolved the
    expected native packages for SWC 16.4.6, Rolldown 1.2.16 and Oxc 0.156.0.
    Linux resolved sharp 0.35.5 on both the original and repaired installs.
    The compatibility check at the Node 22 floor ran on Windows. No other
    platform or Node minor is claimed as exercised here.
  - **Install notices.** npm reported four install scripts without explicit
    allowScripts coverage (Parcel watcher, esbuild, lmdb and msgpackr-extract).
    The existing policy was unchanged. Both platforms built successfully.
  - **Review scope.** The eight files are the three manifests, the shared lock
    and four records. The original decision table and approved design are
    preserved. The local link, privacy, metadata and whitespace checks passed.

### Acceptance on main

  - **Integration.** The project owner merged [PR 26](https://github.com/GBrooks1970/loan-origination-parity/pull/26) on
    9 December 2026 at 19:33:12 UTC. The merge and reviewed head
    `241b228` share Git tree `35d9bd8e00cb5676c1f443bf52daeb3ecb8e4133`.
    The committed lock matches the repaired SHA-256 above.
  - **Dependency checks.** On the clean merged checkout, Node 24.21.0 and
    npm 11.19.1 returned exit 0 for `npm ls --all`, `npm audit --json`
    and `npm audit --omit=dev --json`. Both saved audit responses showed
    zero findings at every severity.
  - **Hosted checks.** The [PR run](https://github.com/GBrooks1970/loan-origination-parity/actions/runs/48379852729)
    passed seven jobs. Pages correctly skipped the PR. The [main run](https://github.com/GBrooks1970/loan-origination-parity/actions/runs/48387256923)
    passed all eight jobs, including publication. Types, 23 units, four API
    contracts and 99 expected values passed. The early tooling run passed
    ten tests and skipped one that needed reports. Both local repeats above
    covered all 11. The hosted report build detected the planted mismatch.
  - **Publication.** Pages deployment `8420636389` succeeded. The
    [evidence page](https://gbrooks1970.github.io/loan-origination-parity/)
    identified this exact merge and main run with parity passing. All six
    links returned HTTP 200. The decision register and OpenAPI contract
    opened. All four reports matched the passing counts below.

| Surface | Passing executions | Main suite duration |
|---|---:|---:|
| Core | 33 of 33 | 4.008 s |
| API | 85 of 85 | 12.487 s |
| Angular | 106 of 106 | 70.924 s |
| Next.js | 106 of 106 | 66.783 s |

**Decision.** Close backlog risk 4 and return the project to rest. The
audits describe the registry on 9 December. Keep demo services isolated
and reassess new advisories separately. The owner retains authority over
each merge.
