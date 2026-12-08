---
version: 1
created: 2026-12-08T20:34Z
updated: 2026-12-08T20:45Z
project: loan-origination-parity
type: implementation-plan
item: LOAN-DOCS
status: in-progress
approved: "2026-12-08"
approved-by: project owner
merge-authority: owner
delivered: in-progress
language: en-GB
---

# Use one lowercase documentation tree

## Scope and evidence

At `71089ca`, Git tracks seven paths under each of two case variants. Windows
presents one directory. A clean case-sensitive checkout distinguishes them.
Use `docs/` throughout. Keep the approved specification, OpenAPI contents,
decisions, application behaviour, pins and immutable records intact. The
project stays resting. A second alias would perpetuate ambiguous paths.

## Design and order

1. Commit this local decision and the adjacent index first. Inventory tracked,
   hidden, ignored and untracked contents. Stop on collisions or unrelated edits.
2. Move every uppercase child, including this record, to the identical suffix
   under the lowercase directory. Use a temporary spelling. Preserve existing
   lowercase children. Check the physical Windows name and the staged Git tree.
3. Repair navigation in the README, backlog and plan template. Update the API
   test loader and comment, the domain types comment and both report links.
   Link the old revision for archived paths. Keep dated evidence unchanged.
4. Use a draft PR. Coordinate the external registry correction after integration.
   Suspend dependent automation until both agree. The owner decides each merge.

## Verification and rollback

Compare exact names and blob IDs. Check whitespace and active links. In a
disposable case-sensitive tree restore the old loader spelling, require the
contract test to fail, then repair it and require success. Check Windows too.
Follow the [CI workflow](../../.github/workflows/ci.yml) for locked dependencies,
the oracle, Chromium and Java. Run verification, timings and HTML reporting.
Require four surfaces, parity and rejection of the planted mismatch. Verify
main CI and open the published links against the actual merge.

Withdraw an unmerged change or coordinate reviewed reversions of paths,
consumers and registry. Preserve decisions and evidence. Repeat all checks.

## Owner authorisation

The project owner approved version 1 for this scope on 8 December 2026.
This local edition was recorded afterwards. The maintainer holds the original
decision. Request it if authority is unclear. Each merge requires a separate
owner decision. Present material changes in a linked revision for fresh approval.

## Outcome

### 8 December 2026

Local approval record `dc3801a`.

Git and the Windows working directory now use one lowercase documentation
tree. The staged move preserved the original blobs. The README maps older
references to the pre-move snapshot. Dated evidence is unchanged.

On Node 24.21.0 the locked install and verification completed. The oracle
checked 99 values. All four API contract tests passed. The core, API,
Angular and Next.js runs passed 33, 85, 106 and 106 scenarios respectively.
Parity, timings and HTML generation passed. The report caught the planted
mismatch. The tooling test that initially needed the completed reports
passed on rerun with all 11 tests and no skips.

The negative loader check used a disposable Windows copy with specification
reads checked against exact Git spelling. The old path failed and the
repair passed all four tests. Native case-sensitive checkout evidence is
required from Linux CI. The install reported 13 advisories. Pins are unchanged.

Review the draft and obtain the owner merge decision. Verify main, the
physical checkout and both published links before registry integration.
Reconcile the outcome and index after both changes are verified.

A disposable Windows fast-forward from the original main to `47b4bbe`
retained the uppercase display name despite the lowercase Git tree.
Renaming through an unused intermediate name corrected it with a clean
working tree. A fresh checkout used lowercase directly. The README now
explains this distinction for existing checkouts.
