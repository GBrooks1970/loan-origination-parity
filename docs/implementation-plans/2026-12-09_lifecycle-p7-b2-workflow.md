---
version: 1
created: 2026-12-08T20:26Z
updated: 2026-12-09T15:38Z
project: loan-origination-parity
type: implementation-plan
item: LIFECYCLE-P7-B2
status: implemented
approved: "2026-12-08"
approved-by: project owner
merge-authority: owner
delivered: "2026-12-09"
delivered-by: project owner
pull-request: https://github.com/GBrooks1970/loan-origination-parity/pull/24
merge-commit: 97516d64bd96eb3bf97fcbc107d8cad6c505bfcb
local-edition-created: 2026-12-09T14:22Z
language: en-GB
---

# Loan Origination development workflow

## Scope and evidence

A contributor with this checkout needs a clear route from a proposed change
to verified delivery. Keep the completed phases resting. The [path correction](2026-12-08_loan-docs-lowercase.md#outcome)
has passed its integration checks, including the external registry.
Preserve the specification, contract, decisions, pins, CI and implementation.

## Design and order

1. Record the approved version and its [index](_index.md) first. Keep the
   rules in the [README](../../README.md) so the order of checks stays intact.
2. Add Development Workflow with links to the backlog, design, decisions,
   tests and handover evidence. Make the stop and merge decisions explicit.
3. Adapt the [template](../templates/implementation-plan.template.md) for
   this project. Cover revision links, exemptions, verification and rollback.
   Retain older plans and decisions.

## Verification and rollback

Export the tracked revision. Check spelling, links, metadata, confidentiality
and whitespace. Remove the heading and break the index link independently.
Require both failures and repairs. Rehearse a proposal and linked replacement.
Missing or superseded authority must stop implementation on every entry path.

Use the [CI workflow](../../.github/workflows/ci.yml) and README prerequisites.
Run a locked install, verification, timings and HTML reports. Check the oracle,
API contract, all four surfaces, parity and detection of a planted mismatch.
Repeat tooling tests against real reports. Review PR and main jobs, deployed
revision and report links. Record any gap and hold incomplete acceptance.

Submit a draft. After the owner's merge decision append evidence and update
the index through review. Withdraw an unmerged draft or revert the guidance
through review, preserving the decision history. Check navigation again.

## Owner authorisation

The project owner approved version 1 on 8 December 2026, conditional on both
path integrations. The creation and approval dates refer to that design.
The local edition timestamp records this later summary. The maintainer holds
the original decision. Request it if scope is unclear. Seek fresh approval
for material revisions. The owner decides each merge separately.

## Outcome

### 9 December 2026

Local approval record `ed1b319`. Both prerequisite integrations were verified before work began.

On Windows with Node 24.21.0, Python 3.12.16, Chromium and Java 21,
`npm ci` and `npm run verify` passed. The locked install reported 13
advisories including eight high and two critical. No pins changed.

  - The oracle checked 99 values. All 23 core unit and four API contract
    tests passed. The suites passed 33 core, 85 API, 106 Angular and
    106 Next.js scenarios. Step parity passed.
  - Timings and HTML generation completed. The planted mismatch failed
    as required. All 11 tooling tests passed again with zero skips.
  - Check standalone navigation and authority before publication. Review
    the earlier records PR first. Verify the final base, CI, owner merge
    decision, main and deployed reports before recording delivery.

### 9 December 2026 · Workflow accepted

The owner merged [path records 23](https://github.com/GBrooks1970/loan-origination-parity/pull/23) at 15:28:00 UTC, then
[workflow 24](https://github.com/GBrooks1970/loan-origination-parity/pull/24) at 15:28:25 UTC. The second merge `97516d6`
has the same tree as the tested `2c28d83`. Only four workflow documents
changed relative to the first merge `74d7fab`. Both decisions remain indexed.

  - **Standalone checks.** A clean export resolved 18 local references
    across the workflow and planning records. Removing the workflow heading
    and breaking its index link each failed independently. Both repairs
    passed. Git and the Windows checkout use lowercase `docs/`.
    The proposal and replacement exercise used disposable fixtures and
    manual review. No independent agent run is claimed.
  - **Integration.** The [PR run](https://github.com/GBrooks1970/loan-origination-parity/actions/runs/48324630224) passed
    the build and checks. Deployment skipped as expected. Both
    [records main](https://github.com/GBrooks1970/loan-origination-parity/actions/runs/48336650479) and
    [workflow main](https://github.com/GBrooks1970/loan-origination-parity/actions/runs/48336744574) passed all eight jobs.
    The workflow merge passed types, 23 units, four contract tests, the
    99-value oracle, all four surface suites (33, 85, 106 and 106), parity,
    timings, HTML generation and publication.
  - **Report-dependent check.** The static job passed ten tooling tests and
    skipped the planted mismatch before reports existed. The local repeat
    on the identical tree used real reports, rejected the changed step and
    passed all 11 tests. The 13 install advisories remain outside this change.
  - **Publication.** The [evidence page](https://gbrooks1970.github.io/loan-origination-parity/)
    and deployment `8414311295` identified the workflow merge.
    All four linked reports opened with the
    expected counts. The decision register and OpenAPI links returned HTTP 200.

Keep the project resting. Review the evidence separately. The owner retains
the next merge decision.
