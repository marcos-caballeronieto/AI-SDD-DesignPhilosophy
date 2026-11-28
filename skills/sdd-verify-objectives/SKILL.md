---
name: sdd-verify-objectives
description: Verify each SDD acceptance objective against explicit test, command, or manual evidence. Use when checking whether a specified MVP or feature is complete.
---

# SDD Objective Verification

Assess the specified outcome against evidence that can actually be observed. Implementation claims, task status, and plausible-looking code are not proof by themselves.

## Workflow

1. Locate the applicable MVP or feature specification and its `OBJ-xx` objectives, or the Small-tier acceptance checklist. Confirm the scope and version being verified.
2. For each objective or checklist item, identify its stated test, command output, or manual proof. If evidence is unspecified, report the gap rather than inventing a passing check.
3. Run only relevant checks that are available and within the requested scope. Use documented project commands. Do not claim a check passed if it was not run or its result is inconclusive.
4. Record the observed result and link it to the relevant objective. Distinguish:
   - **Verified:** the required evidence was observed and supports the criterion.
   - **Failed:** observed evidence contradicts the criterion or a required check failed.
   - **Not verified:** evidence is missing, unavailable, inconclusive, or could not be run.
5. Report failures and verification gaps without changing criteria to make the result pass. If asked to fix a failure, treat that as implementation work, then rerun the affected checks.

## Output

Provide an objective-by-objective record with the criterion, evidence or missing evidence, status, and any limitations. Include the specification location and the checks actually run. State the overall result without implying that unverified objectives passed.

If the applicable specification cannot be identified, ask which scope to verify rather than choosing an unrelated or stale spec.
