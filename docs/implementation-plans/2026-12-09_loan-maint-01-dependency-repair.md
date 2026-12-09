---
version: 1
created: 2026-12-09T18:15Z
updated: 2026-12-09T18:40Z
project: loan-origination-parity
type: implementation-plan
item: LOAN-MAINT-01
status: approved
approved: "2026-12-09"
approved-by: project owner
merge-authority: owner
delivered: pending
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

Planning only. The investigation used read-only inspection, existing verification
evidence, registry metadata and disposable audit outputs. No candidate has
been installed, tested or published. The routine planning exemption covers
this proposal and its index entry only.
