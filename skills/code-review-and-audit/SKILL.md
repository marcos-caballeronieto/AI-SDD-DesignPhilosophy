---
name: code-review-and-audit
description: Review a change or code area for correctness, regressions, maintainability concerns, and relevant security issues. Use when asked to review or audit; do not modify code as part of the review.
---

# Code Review and Audit

Find actionable issues in the requested scope. A review is an evidence-based assessment, not a guarantee that the change is defect-free.

## Workflow

1. Establish the exact review scope, relevant requirements, and baseline. Inspect the diff and enough surrounding code to understand affected behavior.
2. Follow relevant data and control flows, checking edge cases, error handling, compatibility, and tests. Consider security only where relevant to the change.
3. Prioritize confirmed, user-impacting defects. Support each finding with concrete evidence and a precise file and line location.
4. Separate confirmed findings from questions, risks, and suggestions. Do not report style preferences as defects.
5. Do not edit files, fix findings, or expand the review scope unless the user separately requests implementation.

## Output

List findings in severity order. For each, include the location, impact, and concise reasoning. If none are identified, state that explicitly along with the scope reviewed and meaningful limitations; do not claim exhaustive assurance.

If requirements or scope are unclear, ask a focused question when the uncertainty could change whether something is a defect. Do not assume a behavior is wrong solely because it differs from personal preference.
